using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Services;

public class OeeService
{
    private readonly AppDbContext _db;

    public OeeService(AppDbContext db) => _db = db;

    public async Task<OeeDto?> CalculateAndSaveAsync(int machineId, ShiftType shift, DateTime date)
    {
        var machine = await _db.Machines.FindAsync(machineId);
        if (machine == null) return null;

        double plannedMinutes = shift == ShiftType.Night ? 480 : 480; // 8h shifts

        var shiftStart = shift switch
        {
            ShiftType.Morning => date.Date.AddHours(6),
            ShiftType.Afternoon => date.Date.AddHours(14),
            ShiftType.Night => date.Date.AddHours(22),
            _ => date.Date
        };
        var shiftEnd = shiftStart.AddHours(8);

        var events = await _db.DowntimeEvents
            .Where(d => d.MachineId == machineId
                     && d.StartedAt >= shiftStart
                     && d.StartedAt < shiftEnd
                     && d.EndedAt != null)
            .ToListAsync();
        double downtimeMinutes = events.Sum(d => (d.EndedAt!.Value - d.StartedAt).TotalMinutes);

        // Calculate from active orders in shift window
        int totalParts = machine.TotalPartsToday;
        int goodParts = machine.GoodPartsToday;

        double operatingMinutes = plannedMinutes - downtimeMinutes;
        double availability = plannedMinutes > 0 ? Math.Min(1.0, operatingMinutes / plannedMinutes) : 0;

        double idealPartsPerMinute = machine.IdealCycleTime > 0 ? 60.0 / machine.IdealCycleTime : 0;
        double idealParts = idealPartsPerMinute * operatingMinutes;
        double performance = idealParts > 0 ? Math.Min(1.0, totalParts / idealParts) : 0;

        double quality = totalParts > 0 ? Math.Min(1.0, (double)goodParts / totalParts) : 1.0;

        double oee = availability * performance * quality;

        var record = await _db.OeeRecords
            .FirstOrDefaultAsync(r => r.MachineId == machineId && r.Date == date.Date && r.Shift == shift);

        if (record == null)
        {
            record = new OeeRecord { MachineId = machineId, Date = date.Date, Shift = shift };
            _db.OeeRecords.Add(record);
        }

        record.Availability = Math.Round(availability, 4);
        record.Performance = Math.Round(performance, 4);
        record.Quality = Math.Round(quality, 4);
        record.Oee = Math.Round(oee, 4);
        record.PlannedMinutes = plannedMinutes;
        record.DowntimeMinutes = downtimeMinutes;
        record.TotalParts = totalParts;
        record.GoodParts = goodParts;
        record.IdealCycleTime = machine.IdealCycleTime;

        await _db.SaveChangesAsync();

        return new OeeDto
        {
            MachineId = machineId,
            MachineName = machine.Name,
            Date = date.Date,
            Shift = shift.ToString(),
            Availability = record.Availability,
            Performance = record.Performance,
            Quality = record.Quality,
            Oee = record.Oee,
            DowntimeMinutes = record.DowntimeMinutes,
            TotalParts = record.TotalParts,
            GoodParts = record.GoodParts
        };
    }

    public async Task<List<OeeDto>> GetTrendAsync(int machineId, int days = 7)
    {
        var from = DateTime.UtcNow.Date.AddDays(-days);
        return await _db.OeeRecords
            .Include(r => r.Machine)
            .Where(r => r.MachineId == machineId && r.Date >= from)
            .OrderBy(r => r.Date).ThenBy(r => r.Shift)
            .Select(r => new OeeDto
            {
                MachineId = r.MachineId,
                MachineName = r.Machine.Name,
                Date = r.Date,
                Shift = r.Shift.ToString(),
                Availability = r.Availability,
                Performance = r.Performance,
                Quality = r.Quality,
                Oee = r.Oee,
                DowntimeMinutes = r.DowntimeMinutes,
                TotalParts = r.TotalParts,
                GoodParts = r.GoodParts
            })
            .ToListAsync();
    }
}
