using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using IndustrialPlatform.API.Hubs;

namespace IndustrialPlatform.API.Services;

public class PlcSimulatorService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IHubContext<FactoryHub> _hub;
    private readonly ILogger<PlcSimulatorService> _logger;
    private readonly Random _rng = new();
    private bool _isRunning = true;
    private readonly Dictionary<int, SimState> _states = new();
    private int _globalTick = 0;

    public bool IsRunning => _isRunning;
    public void StartSimulation() => _isRunning = true;
    public void StopSimulation() => _isRunning = false;
    public void ClearStates() => _states.Clear();

    private class SimState
    {
        public double Speed { get; set; } = 100;
        public double Temperature { get; set; } = 35;
        public double Vibration { get; set; } = 1.5;
        public int FaultCountdown { get; set; }
        public int RecoveryCountdown { get; set; } = 0;
        public int OeeTick { get; set; } = 0;
        public Dictionary<AlertType, DateTime> LastAlertTime { get; set; } = new();
    }

    public PlcSimulatorService(IServiceScopeFactory sf, IHubContext<FactoryHub> hub, ILogger<PlcSimulatorService> log)
    {
        _scopeFactory = sf; _hub = hub; _logger = log;
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await SeedDataAsync();
        while (!ct.IsCancellationRequested)
        {
            if (_isRunning)
            {
                try { await TickAsync(); }
                catch (Exception ex) { _logger.LogError(ex, "PLC tick error"); }
            }
            await Task.Delay(3000, ct);
        }
    }

    private async Task TickAsync()
    {
        _globalTick++;
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var oeeService = scope.ServiceProvider.GetRequiredService<OeeService>();

        var machines = await db.Machines.Where(m => m.Status != MachineStatus.Offline).ToListAsync();

        foreach (var machine in machines)
        {
            if (!_states.ContainsKey(machine.Id))
                _states[machine.Id] = new SimState { FaultCountdown = _rng.Next(20, 80), Speed = 80 + _rng.NextDouble() * 60 };

            var s = _states[machine.Id];
            s.OeeTick++;

            if (machine.Status is MachineStatus.Fault or MachineStatus.Maintenance)
            {
                // Temperature drops while stopped
                s.Temperature = Math.Max(25, s.Temperature - 1.5);
                s.Speed = 0;

                s.RecoveryCountdown--;
                if (s.RecoveryCountdown <= 0)
                {
                    machine.Status = MachineStatus.Running;
                    s.FaultCountdown = _rng.Next(120, 350);
                    s.Temperature = 30 + _rng.NextDouble() * 20;
                    _logger.LogInformation("Machine {Name} recovered", machine.Name);
                }
            }
            else if (machine.Status == MachineStatus.Running)
            {
                // Smooth speed simulation
                s.Speed = Clamp(s.Speed + _rng.NextDouble() * 12 - 6, 50, 220);
                s.Temperature = Clamp(s.Temperature + _rng.NextDouble() * 3 - 1, 25, 95);
                s.Vibration = Clamp(s.Vibration + _rng.NextDouble() * 0.5 - 0.25, 0.5, 10.0);

                // Parts production
                int newParts = Math.Max(0, (int)(s.Speed / 60.0 * 3));
                double qualityRate = 0.94 + _rng.NextDouble() * 0.06;
                int goodParts = (int)(newParts * qualityRate);
                machine.TotalPartsToday += newParts;
                machine.GoodPartsToday += goodParts;

                // Update linked active order progress
                var activeOrder = await db.ProductionOrders
                    .FirstOrDefaultAsync(o => o.MachineId == machine.Id && o.Status == OrderStatus.InProgress);
                if (activeOrder != null && newParts > 0)
                {
                    activeOrder.ProducedQuantity += newParts;
                    activeOrder.GoodQuantity += goodParts;
                    activeOrder.DefectQuantity = activeOrder.ProducedQuantity - activeOrder.GoodQuantity;
                    if (activeOrder.ProducedQuantity >= activeOrder.TargetQuantity)
                    {
                        activeOrder.Status = OrderStatus.Completed;
                        activeOrder.CompletedAt = DateTime.UtcNow;
                    }
                }

                // Fault trigger
                s.FaultCountdown--;
                if (s.FaultCountdown <= 0)
                {
                    bool isMaint = _rng.NextDouble() < 0.3;
                    machine.Status = isMaint ? MachineStatus.Maintenance : MachineStatus.Fault;
                    s.RecoveryCountdown = _rng.Next(5, 20);
                    s.FaultCountdown = _rng.Next(120, 350);

                    db.DowntimeEvents.Add(new DowntimeEvent
                    {
                        MachineId = machine.Id,
                        Reason = isMaint ? DowntimeReason.PlannedMaintenance : DowntimeReason.Breakdown,
                        StartedAt = DateTime.UtcNow
                    });

                    await CreateAlertAsync(db, machine, AlertType.MachineFault, AlertSeverity.Critical,
                        $"Machine {machine.Name} entered {machine.Status} state");
                }

                // High temperature alert
                if (s.Temperature > 80)
                {
                    machine.Status = MachineStatus.Fault;
                    s.RecoveryCountdown = _rng.Next(8, 18);
                    await CreateAlertAsync(db, machine, AlertType.HighTemperature, AlertSeverity.Critical,
                        $"Machine {machine.Name} overheated: {s.Temperature:F1}°C");
                }

                // OEE alert (every 20 ticks check)
                if (s.OeeTick % 20 == 0 && machine.TotalPartsToday > 50)
                {
                    double oeeApprox = machine.TotalPartsToday > 0
                        ? (double)machine.GoodPartsToday / machine.TotalPartsToday : 1.0;
                    if (oeeApprox < 0.60)
                        await CreateAlertAsync(db, machine, AlertType.LowOEE, AlertSeverity.Warning,
                            $"Machine {machine.Name} OEE is critically low: {oeeApprox * 100:F1}%");
                }
            }
            else if (machine.Status == MachineStatus.Idle)
            {
                s.Temperature = Math.Max(25, s.Temperature - 0.5);
                if (_rng.NextDouble() < 0.03) machine.Status = MachineStatus.Running;
            }

            machine.CurrentSpeed = machine.Status == MachineStatus.Running ? Math.Round(s.Speed, 1) : 0;
            machine.Temperature = Math.Round(s.Temperature, 1);
            machine.Vibration = Math.Round(s.Vibration, 2);
            machine.LastUpdated = DateTime.UtcNow;

            // Real-time OEE calculation
            double perfRatio = machine.Status == MachineStatus.Running && machine.IdealCycleTime > 0
                ? Math.Min(1.0, (s.Speed / 3600.0 * machine.IdealCycleTime))
                : 0;
            double qualRatio = machine.TotalPartsToday > 0
                ? Math.Min(1.0, (double)machine.GoodPartsToday / machine.TotalPartsToday) : 1.0;
            double oeeNow = perfRatio * qualRatio;

            await _hub.Clients.Group("factory-floor").SendAsync("MachineUpdate", new MachineStatusUpdate
            {
                MachineId = machine.Id,
                MachineName = machine.Name,
                Status = machine.Status.ToString(),
                CurrentSpeed = machine.CurrentSpeed,
                Temperature = machine.Temperature,
                Vibration = machine.Vibration,
                TotalPartsToday = machine.TotalPartsToday,
                GoodPartsToday = machine.GoodPartsToday,
                OeeToday = Math.Round(oeeNow * 100, 1),
                Timestamp = DateTime.UtcNow
            });

            // Save OEE record every 20 ticks
            if (s.OeeTick % 20 == 0)
            {
                var shift = DateTime.UtcNow.Hour < 14 ? ShiftType.Morning
                    : DateTime.UtcNow.Hour < 22 ? ShiftType.Afternoon
                    : ShiftType.Night;
                await oeeService.CalculateAndSaveAsync(machine.Id, shift, DateTime.UtcNow);
            }
        }

        // Close resolved downtimes (machines that recovered)
        var openDowntimes = await db.DowntimeEvents
            .Where(d => d.EndedAt == null)
            .ToListAsync();
        foreach (var dt in openDowntimes)
        {
            var machine = machines.FirstOrDefault(m => m.Id == dt.MachineId);
            if (machine?.Status == MachineStatus.Running)
                dt.EndedAt = DateTime.UtcNow;
        }

        await db.SaveChangesAsync();
    }

    private async Task CreateAlertAsync(AppDbContext db, Machine machine, AlertType type, AlertSeverity severity, string message)
    {
        var s = _states[machine.Id];
        // Throttle: don't create same alert type more than once per 2 minutes
        if (s.LastAlertTime.TryGetValue(type, out var last) && (DateTime.UtcNow - last).TotalMinutes < 2)
            return;

        s.LastAlertTime[type] = DateTime.UtcNow;
        var alert = new Alert { MachineId = machine.Id, Type = type, Severity = severity, Message = message };
        db.Alerts.Add(alert);

        await _hub.Clients.Group("factory-floor").SendAsync("AlertBroadcast", new AlertDto
        {
            Id = 0,
            MachineId = machine.Id,
            MachineName = machine.Name,
            Type = type.ToString(),
            Severity = severity.ToString(),
            Message = message,
            CreatedAt = DateTime.UtcNow
        });
    }

    private async Task SeedDataAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (await db.ProductionLines.AnyAsync()) return;

        var lines = new[]
        {
            new ProductionLine { Name = "Line A — CNC Machining", Code = "LINE-A" },
            new ProductionLine { Name = "Line B — Assembly", Code = "LINE-B" },
            new ProductionLine { Name = "Line C — Packaging", Code = "LINE-C" },
        };
        db.ProductionLines.AddRange(lines);
        await db.SaveChangesAsync();

        var machines = new[]
        {
            new Machine { Name = "CNC-001", Code = "CNC-001", Type = MachineType.CNC, ProductionLineId = lines[0].Id, Status = MachineStatus.Running, IdealCycleTime = 45, Temperature = 35 },
            new Machine { Name = "CNC-002", Code = "CNC-002", Type = MachineType.CNC, ProductionLineId = lines[0].Id, Status = MachineStatus.Running, IdealCycleTime = 45, Temperature = 38 },
            new Machine { Name = "LATHE-001", Code = "LATHE-001", Type = MachineType.Lathe, ProductionLineId = lines[0].Id, Status = MachineStatus.Idle, IdealCycleTime = 60 },
            new Machine { Name = "PRESS-001", Code = "PRESS-001", Type = MachineType.Press, ProductionLineId = lines[1].Id, Status = MachineStatus.Running, IdealCycleTime = 15, Temperature = 42 },
            new Machine { Name = "ROBOT-001", Code = "ROBOT-001", Type = MachineType.Robot, ProductionLineId = lines[1].Id, Status = MachineStatus.Running, IdealCycleTime = 20, Temperature = 30 },
            new Machine { Name = "WELD-001", Code = "WELD-001", Type = MachineType.Welding, ProductionLineId = lines[1].Id, Status = MachineStatus.Fault, IdealCycleTime = 90 },
            new Machine { Name = "CONV-001", Code = "CONV-001", Type = MachineType.Conveyor, ProductionLineId = lines[2].Id, Status = MachineStatus.Running, IdealCycleTime = 5, Temperature = 25 },
            new Machine { Name = "PACK-001", Code = "PACK-001", Type = MachineType.Packaging, ProductionLineId = lines[2].Id, Status = MachineStatus.Running, IdealCycleTime = 10 },
        };
        db.Machines.AddRange(machines);

        var operators = new[]
        {
            new Operator { EmployeeId = "EMP-001", FullName = "Ali Rezaei", Role = OperatorRole.Supervisor, Department = "CNC" },
            new Operator { EmployeeId = "EMP-002", FullName = "Sara Ahmadi", Role = OperatorRole.Operator, Department = "CNC" },
            new Operator { EmployeeId = "EMP-003", FullName = "Reza Karimi", Role = OperatorRole.Operator, Department = "Assembly" },
            new Operator { EmployeeId = "EMP-004", FullName = "Maryam Hosseini", Role = OperatorRole.QualityInspector, Department = "QC" },
            new Operator { EmployeeId = "EMP-005", FullName = "Hassan Moradi", Role = OperatorRole.Technician, Department = "Maintenance" },
        };
        db.Operators.AddRange(operators);
        await db.SaveChangesAsync();

        db.ProductionOrders.AddRange(new[]
        {
            new ProductionOrder { OrderNumber = "WO-00001", ProductName = "Gear Shaft A", ProductCode = "GS-001", TargetQuantity = 500, ProducedQuantity = 213, GoodQuantity = 208, DefectQuantity = 5, Status = OrderStatus.InProgress, ProductionLineId = lines[0].Id, MachineId = machines[0].Id, OperatorId = operators[0].Id, StartedAt = DateTime.UtcNow.AddHours(-3) },
            new ProductionOrder { OrderNumber = "WO-00002", ProductName = "Bracket Assembly", ProductCode = "BA-201", TargetQuantity = 200, Status = OrderStatus.Pending, ProductionLineId = lines[1].Id },
            new ProductionOrder { OrderNumber = "WO-00003", ProductName = "Valve Body", ProductCode = "VB-105", TargetQuantity = 150, ProducedQuantity = 150, GoodQuantity = 147, DefectQuantity = 3, Status = OrderStatus.Completed, ProductionLineId = lines[0].Id, MachineId = machines[1].Id, StartedAt = DateTime.UtcNow.AddHours(-8), CompletedAt = DateTime.UtcNow.AddHours(-1) },
        });
        await db.SaveChangesAsync();
        _logger.LogInformation("Seed data created successfully");
    }

    private static double Clamp(double v, double min, double max) => Math.Max(min, Math.Min(max, v));
}
