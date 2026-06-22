import { useState } from 'react';
import { Plus, Thermometer, Activity, Zap, AlertTriangle, Wrench, ChevronRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchAll } from '../../store/factorySlice';
import { machinesApi } from '../../services/api';
import type { Machine, MachineStatus, MachineType } from '../../types';
import MachineDetailModal from './MachineDetailModal';

const statusStyle: Record<MachineStatus, { badge: string; border: string; dot: string }> = {
  Running: { badge: 'bg-green-500/15 text-green-400 border-green-500/30', border: 'border-factory-border', dot: 'bg-green-400 animate-pulse' },
  Idle: { badge: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30', border: 'border-factory-border', dot: 'bg-yellow-400' },
  Fault: { badge: 'bg-red-500/15 text-red-400 border-red-500/30', border: 'border-red-500/40', dot: 'bg-red-400 animate-ping' },
  Maintenance: { badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', border: 'border-orange-500/30', dot: 'bg-orange-400' },
  Offline: { badge: 'bg-slate-500/15 text-slate-400 border-slate-500/30', border: 'border-factory-border', dot: 'bg-slate-600' },
};

const machineTypes: MachineType[] = ['CNC', 'Press', 'Lathe', 'Conveyor', 'Robot', 'Welding', 'Assembly', 'Packaging', 'Other'];

function AddMachineModal({ lines, onClose, onAdded }: {
  lines: { id: number; name: string }[];
  onClose: () => void;
  onAdded: () => void;
}) {
  const [form, setForm] = useState({ name: '', code: '', type: 'CNC' as MachineType, productionLineId: lines[0]?.id ?? 0, idealCycleTime: 30 });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name || !form.code) return;
    setSaving(true);
    try { await machinesApi.create(form); onAdded(); onClose(); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-factory-panel border border-factory-border rounded-xl w-96 p-6 shadow-2xl">
        <h3 className="text-white font-semibold mb-5">Register New Machine</h3>
        <div className="space-y-3">
          {[
            { label: 'Machine Name', key: 'name', type: 'text', placeholder: 'e.g. CNC-003' },
            { label: 'Asset Code', key: 'code', type: 'text', placeholder: 'e.g. CNC-003' },
            { label: 'Ideal Cycle Time (seconds/part)', key: 'idealCycleTime', type: 'number', placeholder: '30' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
              <input
                type={f.type}
                placeholder={f.placeholder}
                value={(form as any)[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? +e.target.value : e.target.value }))}
                className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:border-blue-500"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs text-slate-400 mb-1">Machine Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as MachineType }))}
              className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500">
              {machineTypes.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Production Line</label>
            <select value={form.productionLineId} onChange={e => setForm(p => ({ ...p, productionLineId: +e.target.value }))}
              className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500">
              {lines.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-factory-border text-slate-400 text-sm hover:border-slate-500 hover:text-white transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving || !form.name || !form.code}
            className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-40">
            {saving ? 'Registering...' : 'Register Machine'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MachineCard({ machine, onDetail }: { machine: Machine; onDetail: (m: Machine) => void }) {
  const cfg = statusStyle[machine.status];
  const oee = machine.oeeToday ?? (machine.totalPartsToday > 0 ? Math.round((machine.goodPartsToday / machine.totalPartsToday) * 100) : 0);
  const oeeColor = oee >= 85 ? 'text-green-400' : oee >= 65 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className={`bg-factory-card border ${cfg.border} rounded-xl p-4 cursor-pointer hover:bg-factory-card/80 transition-all group`}
      onClick={() => onDetail(machine)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            {machine.name}
            <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{machine.type} · {machine.productionLineName}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.badge}`}>{machine.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-factory-dark rounded-lg py-2 text-center">
          <div className={`text-lg font-bold ${oeeColor}`}>{oee}%</div>
          <div className="text-xs text-slate-600">OEE</div>
        </div>
        <div className="bg-factory-dark rounded-lg py-2 text-center">
          <div className="text-lg font-bold text-white">{machine.totalPartsToday.toLocaleString()}</div>
          <div className="text-xs text-slate-600">Parts</div>
        </div>
        <div className="bg-factory-dark rounded-lg py-2 text-center">
          <div className="text-lg font-bold text-white flex items-center justify-center gap-1">
            {machine.currentSpeed?.toFixed(0) ?? '—'}
          </div>
          <div className="text-xs text-slate-600">u/hr</div>
        </div>
      </div>

      {machine.status === 'Running' && (
        <div className="flex items-center gap-4 text-xs text-slate-500">
          {machine.temperature !== null && (
            <span className={`flex items-center gap-1 ${machine.temperature > 75 ? 'text-red-400' : ''}`}>
              <Thermometer size={11} /> {machine.temperature?.toFixed(1)}°C
            </span>
          )}
          {machine.vibration !== null && (
            <span className="flex items-center gap-1"><Activity size={11} /> {machine.vibration?.toFixed(1)} mm/s</span>
          )}
          <span className="flex items-center gap-1 ml-auto">
            <Zap size={11} /> {((3600 / machine.idealCycleTime)).toFixed(0)} ideal u/hr
          </span>
        </div>
      )}
      {machine.status === 'Fault' && (
        <div className="flex items-center gap-1.5 text-xs text-red-400">
          <AlertTriangle size={11} /> Fault detected — requires immediate attention
        </div>
      )}
      {machine.status === 'Maintenance' && (
        <div className="flex items-center gap-1.5 text-xs text-orange-400">
          <Wrench size={11} /> Planned maintenance in progress
        </div>
      )}
    </div>
  );
}

export default function MachinesPage() {
  const dispatch = useAppDispatch();
  const machines = useAppSelector(s => s.factory.machines);
  const lines = useAppSelector(s => s.factory.lines);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<MachineStatus | 'All'>('All');
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);

  const filtered = filter === 'All' ? machines : machines.filter(m => m.status === filter);
  const statusCounts = {
    Running: machines.filter(m => m.status === 'Running').length,
    Fault: machines.filter(m => m.status === 'Fault').length,
    Idle: machines.filter(m => m.status === 'Idle').length,
    Maintenance: machines.filter(m => m.status === 'Maintenance').length,
    Offline: machines.filter(m => m.status === 'Offline').length,
  };

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* Summary bar */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        {(Object.entries(statusCounts) as [MachineStatus, number][]).map(([status, count]) => {
          const cfg = statusStyle[status];
          return (
            <button key={status} onClick={() => setFilter(filter === status ? 'All' : status)}
              className={`rounded-xl p-3 border transition-all text-center ${filter === status ? cfg.badge + ' ' + cfg.border : 'bg-factory-card border-factory-border hover:border-slate-600'}`}>
              <div className={`text-xl font-bold ${filter === status ? '' : 'text-white'}`}>{count}</div>
              <div className="text-xs mt-0.5 opacity-70">{status}</div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="text-xs text-slate-500">
          {filtered.length} machine{filtered.length !== 1 ? 's' : ''} · click card to view details
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors font-medium">
          <Plus size={14} /> Add Machine
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(m => <MachineCard key={m.id} machine={m} onDetail={setSelectedMachine} />)}
        {filtered.length === 0 && (
          <div className="col-span-4 py-16 text-center text-slate-600">No machines with this status</div>
        )}
      </div>

      {showAdd && <AddMachineModal lines={lines} onClose={() => setShowAdd(false)} onAdded={() => dispatch(fetchAll())} />}
      {selectedMachine && <MachineDetailModal machine={selectedMachine} onClose={() => setSelectedMachine(null)} />}
    </div>
  );
}
