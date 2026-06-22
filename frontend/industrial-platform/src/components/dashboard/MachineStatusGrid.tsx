import { Thermometer, Zap, Activity, AlertTriangle, Wrench } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppDispatch';
import type { Machine, MachineStatus } from '../../types';

const statusConfig: Record<MachineStatus, { label: string; color: string; dot: string }> = {
  Running: { label: 'Running', color: 'text-green-400', dot: 'bg-green-400' },
  Idle: { label: 'Idle', color: 'text-yellow-400', dot: 'bg-yellow-400' },
  Fault: { label: 'Fault', color: 'text-red-400', dot: 'bg-red-400 animate-pulse' },
  Maintenance: { label: 'Maintenance', color: 'text-orange-400', dot: 'bg-orange-400' },
  Offline: { label: 'Offline', color: 'text-slate-500', dot: 'bg-slate-500' },
};

function MachineCard({ machine }: { machine: Machine }) {
  const cfg = statusConfig[machine.status];
  const oee = machine.oeeToday ?? (machine.totalPartsToday > 0 ? Math.round((machine.goodPartsToday / machine.totalPartsToday) * 100) : 0);
  const oeeColor = oee >= 85 ? 'text-green-400' : oee >= 65 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className={`bg-factory-card border rounded-xl p-4 transition-all ${
      machine.status === 'Fault' ? 'border-red-500/50' : 'border-factory-border'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-sm font-semibold text-white">{machine.name}</div>
          <div className="text-xs text-slate-500">{machine.type} · {machine.productionLineName}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="text-center">
          <div className={`text-lg font-bold ${oeeColor}`}>{oee}%</div>
          <div className="text-xs text-slate-600">OEE</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-white">{machine.totalPartsToday.toLocaleString()}</div>
          <div className="text-xs text-slate-600">Parts</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-white">{machine.currentSpeed?.toFixed(0) ?? '—'}</div>
          <div className="text-xs text-slate-600">u/hr</div>
        </div>
      </div>

      {machine.status === 'Running' && (
        <div className="flex items-center gap-3 text-xs text-slate-500">
          {machine.temperature !== null && (
            <span className={`flex items-center gap-1 ${machine.temperature > 75 ? 'text-red-400' : ''}`}>
              <Thermometer size={11} /> {machine.temperature}°C
            </span>
          )}
          {machine.vibration !== null && (
            <span className="flex items-center gap-1">
              <Activity size={11} /> {machine.vibration} mm/s
            </span>
          )}
        </div>
      )}

      {machine.status === 'Fault' && (
        <div className="flex items-center gap-1 text-xs text-red-400 mt-1">
          <AlertTriangle size={11} /> Machine fault — requires attention
        </div>
      )}
      {machine.status === 'Maintenance' && (
        <div className="flex items-center gap-1 text-xs text-orange-400 mt-1">
          <Wrench size={11} /> Scheduled maintenance in progress
        </div>
      )}
    </div>
  );
}

export default function MachineStatusGrid() {
  const machines = useAppSelector(s => s.factory.machines);

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Zap size={15} className="text-blue-400" />
        <h2 className="text-sm font-semibold text-white">Live Machine Status</h2>
        <span className="text-xs text-slate-600">({machines.length} machines)</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {machines.map(m => <MachineCard key={m.id} machine={m} />)}
      </div>
    </div>
  );
}
