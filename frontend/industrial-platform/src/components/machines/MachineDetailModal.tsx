import { useEffect, useState } from 'react';
import { X, Thermometer, Activity, Zap, Package, Clock, TrendingUp, AlertTriangle, Wrench } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppSelector } from '../../hooks/useAppDispatch';
import { machinesApi } from '../../services/api';
import type { Machine, DowntimeEvent } from '../../types';
import { format } from 'date-fns';

const statusColor: Record<string, string> = {
  Running: 'text-green-400 bg-green-500/15 border-green-500/30',
  Idle: 'text-yellow-400 bg-yellow-500/15 border-yellow-500/30',
  Fault: 'text-red-400 bg-red-500/15 border-red-500/30',
  Maintenance: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
  Offline: 'text-slate-400 bg-slate-500/15 border-slate-500/30',
};

interface Props { machine: Machine; onClose: () => void; }

export default function MachineDetailModal({ machine, onClose }: Props) {
  const history = useAppSelector(s => s.factory.machineHistory[machine.id] ?? []);
  const orders = useAppSelector(s => s.factory.orders.filter(o => o.machineId === machine.id).slice(0, 5));
  const [downtime, setDowntime] = useState<DowntimeEvent[]>([]);

  useEffect(() => {
    machinesApi.getDowntime(machine.id, 7).then(r => setDowntime(r.data)).catch(() => {});
  }, [machine.id]);

  const oee = machine.oeeToday ?? (machine.totalPartsToday > 0 ? Math.round((machine.goodPartsToday / machine.totalPartsToday) * 100) : 0);
  const qualityRate = machine.totalPartsToday > 0 ? Math.round((machine.goodPartsToday / machine.totalPartsToday) * 100) : 100;
  const defects = machine.totalPartsToday - machine.goodPartsToday;

  const chartData = history.map((h, i) => ({
    tick: i + 1,
    speed: h.speed,
    temp: h.temperature,
    oee: h.oee,
  }));

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-factory-panel border border-factory-border rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-factory-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/30 rounded-xl flex items-center justify-center">
              <Zap size={18} className="text-blue-400" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">{machine.name}</div>
              <div className="text-slate-500 text-xs">{machine.type} · {machine.productionLineName} · {machine.code}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-3 py-1 rounded-full border font-medium ${statusColor[machine.status]}`}>{machine.status}</span>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'OEE', value: `${oee}%`, color: oee >= 85 ? 'text-green-400' : oee >= 65 ? 'text-yellow-400' : 'text-red-400', icon: TrendingUp },
              { label: 'Parts Today', value: machine.totalPartsToday.toLocaleString(), color: 'text-white', icon: Package },
              { label: 'Quality Rate', value: `${qualityRate}%`, color: qualityRate >= 95 ? 'text-green-400' : 'text-yellow-400', icon: Activity },
              { label: 'Defects', value: defects.toLocaleString(), color: defects > 0 ? 'text-red-400' : 'text-green-400', icon: AlertTriangle },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="bg-factory-card border border-factory-border rounded-xl p-3 text-center">
                <Icon size={14} className={`mx-auto mb-1 ${color}`} />
                <div className={`text-xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-slate-600 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <Zap size={12} /> Speed
              </div>
              <div className="text-2xl font-bold text-white">{machine.currentSpeed?.toFixed(0) ?? '—'}</div>
              <div className="text-xs text-slate-600">units / hour</div>
              <div className="text-xs text-slate-500 mt-1">Ideal: {(3600 / machine.idealCycleTime).toFixed(0)} u/hr</div>
            </div>
            <div className={`bg-factory-card border rounded-xl p-4 ${machine.temperature && machine.temperature > 75 ? 'border-red-500/40' : 'border-factory-border'}`}>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <Thermometer size={12} /> Temperature
              </div>
              <div className={`text-2xl font-bold ${machine.temperature && machine.temperature > 75 ? 'text-red-400' : 'text-white'}`}>
                {machine.temperature?.toFixed(1) ?? '—'}°C
              </div>
              <div className="text-xs text-slate-600">Operating range: 20-80°C</div>
              {machine.temperature && machine.temperature > 75 && (
                <div className="text-xs text-red-400 mt-1">⚠ High temperature warning</div>
              )}
            </div>
            <div className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <Activity size={12} /> Vibration
              </div>
              <div className={`text-2xl font-bold ${machine.vibration && machine.vibration > 6 ? 'text-yellow-400' : 'text-white'}`}>
                {machine.vibration?.toFixed(2) ?? '—'}
              </div>
              <div className="text-xs text-slate-600">mm/s (RMS)</div>
            </div>
          </div>

          {/* Live History Chart */}
          {chartData.length > 2 && (
            <div className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="text-xs font-semibold text-white mb-3">Live Metrics History (last {chartData.length} updates)</div>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a3347" />
                  <XAxis dataKey="tick" hide />
                  <YAxis yAxisId="speed" domain={[0, 250]} tick={{ fill: '#64748b', fontSize: 10 }} width={30} />
                  <YAxis yAxisId="oee" orientation="right" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} width={30} unit="%" />
                  <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3347', borderRadius: 8, fontSize: 11 }} />
                  <Line yAxisId="speed" type="monotone" dataKey="speed" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="Speed" />
                  <Line yAxisId="oee" type="monotone" dataKey="oee" stroke="#10b981" strokeWidth={1.5} dot={false} name="OEE%" />
                  <Line yAxisId="speed" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Temp°C" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Linked Orders & Downtime */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white mb-3">
                <Package size={13} /> Recent Orders
              </div>
              {orders.length === 0 && <div className="text-xs text-slate-600">No orders assigned</div>}
              {orders.map(o => (
                <div key={o.id} className="flex items-center justify-between py-1.5 border-b border-factory-border/40 last:border-0">
                  <div>
                    <div className="text-xs text-white">{o.productName}</div>
                    <div className="text-xs text-slate-500">{o.orderNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-white">{o.progressPercent}%</div>
                    <div className={`text-xs ${o.status === 'Completed' ? 'text-green-400' : o.status === 'InProgress' ? 'text-blue-400' : 'text-slate-500'}`}>{o.status}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white mb-3">
                <Wrench size={13} /> Downtime Events (7d)
              </div>
              {downtime.length === 0 && <div className="text-xs text-slate-600">No downtime events</div>}
              {downtime.slice(0, 5).map(d => (
                <div key={d.eventId} className="flex items-start justify-between py-1.5 border-b border-factory-border/40 last:border-0">
                  <div>
                    <div className="text-xs text-white">{d.reason}</div>
                    <div className="text-xs text-slate-500">{format(new Date(d.startedAt), 'MM/dd HH:mm')}</div>
                  </div>
                  <div className="text-right">
                    {d.durationMinutes != null
                      ? <div className="text-xs text-slate-300">{Math.round(d.durationMinutes)} min</div>
                      : <div className="text-xs text-red-400">● Active</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-slate-600 text-center">
            Last updated: {machine.lastUpdated ? format(new Date(machine.lastUpdated), 'HH:mm:ss') : '—'} · Ideal cycle time: {machine.idealCycleTime}s
          </div>
        </div>
      </div>
    </div>
  );
}
