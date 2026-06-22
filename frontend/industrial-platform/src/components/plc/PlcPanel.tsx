import { useEffect, useState } from 'react';
import { Cpu, Play, Square, RefreshCw, Radio, Server, Layers, CheckCircle, XCircle, Activity, AlertTriangle, Trash2, Factory } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../hooks/useAppDispatch';
import { fetchAll, pushToast } from '../../store/factorySlice';
import { simulatorApi, adminApi } from '../../services/api';
import type { MachineStatus } from '../../types';

const plcConnections = [
  { protocol: 'Modbus TCP', address: '192.168.1.100:502', status: 'Connected', latency: '2ms', registers: 'HR[0–127]' },
  { protocol: 'OPC UA', address: 'opc.tcp://192.168.1.101:4840', status: 'Connected', latency: '5ms', registers: 'ns=2;s=PLC1' },
  { protocol: 'MQTT Broker', address: 'mqtt://192.168.1.10:1883', status: 'Connected', latency: '8ms', registers: 'factory/#' },
];

const statusDot: Record<MachineStatus, string> = {
  Running: 'bg-green-400 animate-pulse',
  Idle: 'bg-yellow-400',
  Fault: 'bg-red-400 animate-ping',
  Maintenance: 'bg-orange-400',
  Offline: 'bg-slate-600',
};

function ResetConfirmModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-factory-panel border border-red-500/40 rounded-2xl w-[480px] p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
            <AlertTriangle size={20} className="text-red-400" />
          </div>
          <div>
            <div className="text-white font-bold">Reset to Production Mode</div>
            <div className="text-xs text-slate-500">This action cannot be undone</div>
          </div>
        </div>

        <div className="bg-factory-dark rounded-xl p-4 mb-5 space-y-2 text-sm">
          <div className="text-slate-400 font-medium mb-3">The following data will be permanently deleted:</div>
          {[
            'All production orders (simulated and real)',
            'All downtime events and records',
            'All alerts and notifications',
            'All OEE calculation records',
            'All machine runtime metrics (parts count, speed, temperature)',
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-red-400 text-xs">
              <div className="w-1 h-1 rounded-full bg-red-400 shrink-0" />
              {item}
            </div>
          ))}
          <div className="border-t border-factory-border pt-3 mt-3 space-y-1">
            {[
              'Production lines configuration — KEPT',
              'Machine definitions — KEPT',
              'Operator profiles — KEPT',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-green-400 text-xs">
                <div className="w-1 h-1 rounded-full bg-green-400 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer mb-5 group">
          <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-red-500" />
          <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
            I understand this will delete all simulation data and the PLC simulator will be stopped. The system will be ready for real production use.
          </span>
        </label>

        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-factory-border text-slate-400 text-sm hover:text-white hover:border-slate-500 transition-colors">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!confirmed}
            className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Trash2 size={14} /> Reset & Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PlcPanel() {
  const dispatch = useAppDispatch();
  const machines = useAppSelector(s => s.factory.machines);
  const connected = useAppSelector(s => s.factory.connected);
  const [simRunning, setSimRunning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    simulatorApi.getStatus().then(r => setSimRunning(r.data.isRunning)).catch(() => {});
  }, []);

  const toggleSimulator = async () => {
    setLoading(true);
    try {
      if (simRunning) { await simulatorApi.stop(); setSimRunning(false); }
      else { await simulatorApi.start(); setSimRunning(true); }
    } finally { setLoading(false); }
  };

  const handleReset = async () => {
    setShowReset(false);
    setResetting(true);
    try {
      const res = await adminApi.reset();
      setSimRunning(false);
      dispatch(fetchAll() as any);
      dispatch(pushToast({
        severity: 'Success',
        title: 'System Reset Complete',
        message: res.data.message,
      }));
    } catch {
      dispatch(pushToast({
        severity: 'Critical',
        title: 'Reset Failed',
        message: 'Could not reset the system. Please try again.',
      }));
    } finally { setResetting(false); }
  };

  const totalThroughput = machines
    .filter(m => m.status === 'Running')
    .reduce((sum, m) => sum + (m.currentSpeed ?? 0), 0);

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-5">
      {/* Top controls */}
      <div className="grid grid-cols-4 gap-4">
        {/* PLC Simulator */}
        <div className="bg-factory-card border border-factory-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Server size={14} className="text-blue-400" />
            <span className="text-xs font-semibold text-white">PLC Simulator</span>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-2.5 h-2.5 rounded-full ${simRunning ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} />
            <span className={`text-sm font-medium ${simRunning ? 'text-green-400' : 'text-slate-400'}`}>
              {simRunning ? 'Running' : 'Stopped'}
            </span>
          </div>
          <button onClick={toggleSimulator} disabled={loading || resetting}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 ${
              simRunning
                ? 'bg-red-600/15 text-red-400 border border-red-600/30 hover:bg-red-600/25'
                : 'bg-green-600/15 text-green-400 border border-green-600/30 hover:bg-green-600/25'
            }`}>
            {simRunning ? <><Square size={11} /> Stop</> : <><Play size={11} /> Start</>}
          </button>
        </div>

        {/* SignalR status */}
        <div className="bg-factory-card border border-factory-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Radio size={14} className="text-purple-400" />
            <span className="text-xs font-semibold text-white">SignalR Hub</span>
          </div>
          <div className="flex items-center gap-1.5 mb-1">
            {connected
              ? <CheckCircle size={13} className="text-green-400" />
              : <XCircle size={13} className="text-red-400" />}
            <span className={`text-sm font-medium ${connected ? 'text-green-400' : 'text-red-400'}`}>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <div className="text-xs text-slate-600 mt-2 font-mono truncate">:5051/hubs/factory</div>
        </div>

        {/* Throughput */}
        <div className="bg-factory-card border border-factory-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={14} className="text-teal-400" />
            <span className="text-xs font-semibold text-white">Throughput</span>
          </div>
          <div className="text-2xl font-bold text-white">{totalThroughput.toFixed(0)}</div>
          <div className="text-xs text-slate-500">combined units/hr</div>
          <div className="text-xs text-slate-600 mt-0.5">{machines.filter(m => m.status === 'Running').length} machines</div>
        </div>

        {/* Reset to Production */}
        <div className="bg-red-900/10 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Factory size={14} className="text-red-400" />
            <span className="text-xs font-semibold text-white">Production Mode</span>
          </div>
          <div className="text-xs text-slate-500 mb-3 leading-relaxed">
            Clear all simulation data and prepare for real production use.
          </div>
          <button
            onClick={() => setShowReset(true)}
            disabled={resetting}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold bg-red-600/15 text-red-400 border border-red-500/30 hover:bg-red-600/25 transition-colors disabled:opacity-40"
          >
            {resetting ? (
              <><RefreshCw size={11} className="animate-spin" /> Resetting...</>
            ) : (
              <><Trash2 size={11} /> Reset & Go Live</>
            )}
          </button>
        </div>
      </div>

      {/* Protocol connections */}
      <div className="bg-factory-card border border-factory-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers size={14} className="text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Industrial Protocol Connections</h3>
          </div>
          <span className="text-xs text-green-400">100% network health</span>
        </div>
        <div className="space-y-2.5">
          {plcConnections.map((conn, i) => (
            <div key={i} className="flex items-center gap-4 bg-factory-dark rounded-lg px-4 py-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
              <div className="w-24 text-xs font-semibold text-blue-400">{conn.protocol}</div>
              <div className="flex-1 text-xs text-slate-400 font-mono">{conn.address}</div>
              <div className="text-xs text-slate-500 hidden lg:block">{conn.registers}</div>
              <div className="text-xs text-green-400 w-10 text-right">{conn.latency}</div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">{conn.status}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-slate-600 text-center">
          Simulated connections — replace IP addresses with real PLC hardware to go live
        </div>
      </div>

      {/* Register map */}
      <div className="bg-factory-card border border-factory-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-orange-400" />
            <h3 className="text-sm font-semibold text-white">Machine Register Map — Real-time</h3>
          </div>
          <button onClick={() => dispatch(fetchAll() as any)}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-white transition-colors">
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-factory-border text-right">
                <th className="text-left pb-2 font-medium">Machine</th>
                <th className="text-left pb-2 font-medium pl-4">Status</th>
                <th className="pb-2 font-medium">HR[0] Speed</th>
                <th className="pb-2 font-medium">HR[1] Temp°C</th>
                <th className="pb-2 font-medium">HR[2] Vibr</th>
                <th className="pb-2 font-medium">HR[3] Parts</th>
                <th className="pb-2 font-medium">HR[4] OEE%</th>
                <th className="pb-2 font-medium">Last Tick</th>
              </tr>
            </thead>
            <tbody>
              {machines.map(m => (
                <tr key={m.id} className={`border-b border-factory-border/30 ${m.status === 'Fault' ? 'bg-red-500/5' : ''}`}>
                  <td className="py-2.5 text-white font-semibold">{m.name}</td>
                  <td className="py-2.5 pl-4">
                    <span className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[m.status]}`} />
                      <span className={
                        m.status === 'Running' ? 'text-green-400' :
                        m.status === 'Fault' ? 'text-red-400' :
                        m.status === 'Maintenance' ? 'text-orange-400' :
                        'text-slate-400'
                      }>{m.status}</span>
                    </span>
                  </td>
                  <td className="py-2.5 text-right text-slate-300 font-mono">{m.currentSpeed?.toFixed(1) ?? '0.0'}</td>
                  <td className={`py-2.5 text-right font-mono ${m.temperature && m.temperature > 75 ? 'text-red-400 font-bold' : 'text-slate-300'}`}>
                    {m.temperature?.toFixed(1) ?? '—'}
                  </td>
                  <td className={`py-2.5 text-right font-mono ${m.vibration && m.vibration > 6 ? 'text-yellow-400' : 'text-slate-300'}`}>
                    {m.vibration?.toFixed(2) ?? '—'}
                  </td>
                  <td className="py-2.5 text-right text-slate-300 font-mono">{m.totalPartsToday.toLocaleString()}</td>
                  <td className={`py-2.5 text-right font-mono font-semibold ${
                    (m.oeeToday ?? 0) >= 85 ? 'text-green-400' :
                    (m.oeeToday ?? 0) >= 65 ? 'text-yellow-400' :
                    (m.oeeToday ?? 0) > 0 ? 'text-red-400' : 'text-slate-600'
                  }`}>
                    {m.oeeToday?.toFixed(1) ?? '—'}
                  </td>
                  <td className="py-2.5 text-right text-slate-600 font-mono text-[10px]">
                    {m.lastUpdated ? new Date(m.lastUpdated).toLocaleTimeString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showReset && <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowReset(false)} />}
    </div>
  );
}
