import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchOee, fetchDowntime } from '../../store/factorySlice';
import { format } from 'date-fns';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const downtimeReasonColors: Record<string, string> = {
  Breakdown: '#ef4444',
  PlannedMaintenance: '#f59e0b',
  SetupChangeover: '#3b82f6',
  NoParts: '#8b5cf6',
  NoOperator: '#6b7280',
  QualityIssue: '#f97316',
  PowerFailure: '#dc2626',
  Other: '#64748b',
};

export default function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const oeeRecords = useAppSelector(s => s.factory.oeeRecords);
  const downtime = useAppSelector(s => s.factory.downtime);
  const machines = useAppSelector(s => s.factory.machines);
  const [selectedMachine, setSelectedMachine] = useState<number | undefined>();
  const [days, setDays] = useState(7);

  useEffect(() => {
    dispatch(fetchOee({ machineId: selectedMachine, days }));
    dispatch(fetchDowntime(days));
  }, [dispatch, selectedMachine, days]);

  // OEE trend chart data
  const oeeChartData = oeeRecords.map(r => ({
    label: `${format(new Date(r.date), 'MM/dd')} ${r.shift}`,
    availability: Math.round(r.availability * 100),
    performance: Math.round(r.performance * 100),
    quality: Math.round(r.quality * 100),
    oee: Math.round(r.oee * 100),
  }));

  // Downtime by reason pie chart
  const downtimeByReason = downtime.reduce((acc, d) => {
    acc[d.reason] = (acc[d.reason] ?? 0) + (d.durationMinutes ?? 0);
    return acc;
  }, {} as Record<string, number>);
  const downtimePieData = Object.entries(downtimeByReason)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);

  // Machine OEE bar chart
  const machineOeeData = machines.map(m => ({
    name: m.name,
    oee: m.oeeToday ?? (m.totalPartsToday > 0 ? Math.round((m.goodPartsToday / m.totalPartsToday) * 100) : 0),
    parts: m.totalPartsToday,
  })).sort((a, b) => b.oee - a.oee).slice(0, 8);

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-6">
      {/* Filters */}
      <div className="flex items-center gap-4">
        <div>
          <label className="text-xs text-slate-500 mr-2">Machine:</label>
          <select value={selectedMachine ?? ''} onChange={e => setSelectedMachine(e.target.value ? +e.target.value : undefined)}
            className="bg-factory-card border border-factory-border rounded-lg px-3 py-1.5 text-sm text-white outline-none focus:border-blue-500">
            <option value="">All Machines</option>
            {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-500 mr-2">Period:</label>
          {[7, 14, 30].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs mr-1 transition-colors ${days === d ? 'bg-blue-600 text-white' : 'bg-factory-card border border-factory-border text-slate-400 hover:text-white'}`}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* OEE Trend */}
      <div className="bg-factory-card border border-factory-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">OEE Trend (Availability · Performance · Quality)</h3>
        {oeeChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={oeeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a3347" />
              <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
              <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3347', borderRadius: 8 }} labelStyle={{ color: '#e2e8f0' }} />
              <Legend />
              <Line type="monotone" dataKey="oee" stroke="#3b82f6" strokeWidth={2} dot={false} name="OEE" />
              <Line type="monotone" dataKey="availability" stroke="#10b981" strokeWidth={1.5} dot={false} name="Availability" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="performance" stroke="#8b5cf6" strokeWidth={1.5} dot={false} name="Performance" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="quality" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Quality" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-600 text-sm">No OEE data yet — simulator generates data over time</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Machine OEE Bar */}
        <div className="bg-factory-card border border-factory-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Machine OEE Today</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={machineOeeData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2a3347" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
              <YAxis type="category" dataKey="name" width={70} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3347', borderRadius: 8 }} />
              <Bar dataKey="oee" name="OEE %" radius={[0, 4, 4, 0]}>
                {machineOeeData.map((entry, i) => (
                  <Cell key={i} fill={entry.oee >= 85 ? '#10b981' : entry.oee >= 65 ? '#f59e0b' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Downtime by Reason */}
        <div className="bg-factory-card border border-factory-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Downtime by Reason (minutes)</h3>
          {downtimePieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={downtimePieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                    {downtimePieData.map((entry, i) => (
                      <Cell key={i} fill={downtimeReasonColors[entry.name] ?? COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3347', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {downtimePieData.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: downtimeReasonColors[entry.name] ?? COLORS[i % COLORS.length] }} />
                      <span className="text-slate-400">{entry.name}</span>
                    </div>
                    <span className="text-white font-medium">{entry.value} min</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-600 text-sm">No downtime events recorded</div>
          )}
        </div>
      </div>

      {/* Downtime Table */}
      <div className="bg-factory-card border border-factory-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Downtime Events</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-500 border-b border-factory-border">
                <th className="text-left pb-2 font-medium">Machine</th>
                <th className="text-left pb-2 font-medium">Reason</th>
                <th className="text-left pb-2 font-medium">Started</th>
                <th className="text-left pb-2 font-medium">Duration</th>
                <th className="text-left pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {downtime.slice(0, 20).map(d => (
                <tr key={d.eventId} className="border-b border-factory-border/50 hover:bg-factory-dark/30">
                  <td className="py-2 text-white">{d.machineName}</td>
                  <td className="py-2">
                    <span className="px-2 py-0.5 rounded text-xs" style={{ background: `${downtimeReasonColors[d.reason]}20`, color: downtimeReasonColors[d.reason] }}>
                      {d.reason}
                    </span>
                  </td>
                  <td className="py-2 text-slate-400 text-xs">{new Date(d.startedAt).toLocaleString()}</td>
                  <td className="py-2 text-slate-300 text-xs">
                    {d.durationMinutes ? `${Math.round(d.durationMinutes)} min` : 'Ongoing'}
                  </td>
                  <td className="py-2">
                    {d.isActive
                      ? <span className="text-xs text-red-400">● Active</span>
                      : <span className="text-xs text-slate-500">Resolved</span>}
                  </td>
                </tr>
              ))}
              {downtime.length === 0 && (
                <tr><td colSpan={5} className="py-8 text-center text-slate-600">No downtime events</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
