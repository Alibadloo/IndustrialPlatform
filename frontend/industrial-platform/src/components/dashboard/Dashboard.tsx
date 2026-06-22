import { useEffect } from 'react';
import { Cpu, ClipboardList, TrendingUp, Clock, CheckCircle, Users, AlertTriangle, Activity } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchAll } from '../../store/factorySlice';
import MachineStatusGrid from './MachineStatusGrid';

function KpiCard({ label, value, sub, icon: Icon, color }: { label: string; value: string | number; sub?: string; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-factory-card border border-factory-border rounded-xl p-4">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { dashboard, loading } = useAppSelector(s => s.factory);

  useEffect(() => { dispatch(fetchAll()); }, [dispatch]);

  if (loading || !dashboard) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-slate-500 flex items-center gap-3">
          <Activity size={20} className="animate-pulse" />
          Loading factory data...
        </div>
      </div>
    );
  }

  const machineUtil = dashboard.totalMachines > 0
    ? Math.round((dashboard.runningMachines / dashboard.totalMachines) * 100)
    : 0;

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Running Machines" value={`${dashboard.runningMachines}/${dashboard.totalMachines}`} sub={`${machineUtil}% utilization`} icon={Cpu} color="bg-blue-600" />
        <KpiCard label="Average OEE" value={`${dashboard.averageOee}%`} sub="Overall Equipment Effectiveness" icon={TrendingUp} color="bg-purple-600" />
        <KpiCard label="Active Orders" value={dashboard.activeOrders} sub={`${dashboard.pendingOrders} pending`} icon={ClipboardList} color="bg-orange-600" />
        <KpiCard label="Parts Today" value={dashboard.totalPartsToday.toLocaleString()} sub="Total production count" icon={Activity} color="bg-green-600" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Fault / Maintenance" value={`${dashboard.faultMachines} / ${dashboard.maintenanceMachines}`} sub="Machines down" icon={AlertTriangle} color="bg-red-600" />
        <KpiCard label="Completed Today" value={dashboard.completedToday} sub="Production orders" icon={CheckCircle} color="bg-teal-600" />
        <KpiCard label="Downtime Today" value={`${dashboard.totalDowntimeMinutes} min`} sub={`${Math.round(dashboard.totalDowntimeMinutes / 60 * 10) / 10} hours`} icon={Clock} color="bg-yellow-600" />
        <KpiCard label="Active Operators" value={dashboard.activeOperators} sub="On current shift" icon={Users} color="bg-indigo-600" />
      </div>

      <MachineStatusGrid />
    </div>
  );
}
