import { useState } from 'react';
import { Plus, Play, Pause, CheckCircle, Clock, Package } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchAll, updateOrder } from '../../store/factorySlice';
import { ordersApi } from '../../services/api';
import type { OrderStatus } from '../../types';

const statusStyle: Record<OrderStatus, string> = {
  Pending: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  InProgress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  Cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

function AddOrderModal({ lines, machines, operators, onClose, onAdded }: any) {
  const [form, setForm] = useState({ productName: '', productCode: '', targetQuantity: 100, productionLineId: lines[0]?.id ?? 0, machineId: '' as any, operatorId: '' as any });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.productName) return;
    setSaving(true);
    try {
      await ordersApi.create({
        ...form,
        machineId: form.machineId || undefined,
        operatorId: form.operatorId || undefined,
      });
      onAdded();
      onClose();
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-factory-panel border border-factory-border rounded-xl w-[420px] p-6">
        <h3 className="text-white font-semibold mb-4">New Production Order</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Product Name</label>
              <input value={form.productName} onChange={e => setForm(p => ({ ...p, productName: e.target.value }))}
                className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Product Code</label>
              <input value={form.productCode} onChange={e => setForm(p => ({ ...p, productCode: e.target.value }))}
                className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Quantity</label>
            <input type="number" value={form.targetQuantity} onChange={e => setForm(p => ({ ...p, targetQuantity: +e.target.value }))}
              className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
          </div>
          {[
            { label: 'Production Line', key: 'productionLineId', items: lines, valFn: (l: any) => l.id, labelFn: (l: any) => l.name },
            { label: 'Machine (optional)', key: 'machineId', items: machines, valFn: (m: any) => m.id, labelFn: (m: any) => m.name },
            { label: 'Operator (optional)', key: 'operatorId', items: operators, valFn: (o: any) => o.id, labelFn: (o: any) => o.fullName },
          ].map(({ label, key, items, valFn, labelFn }) => (
            <div key={key}>
              <label className="block text-xs text-slate-400 mb-1">{label}</label>
              <select value={(form as any)[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500">
                {key !== 'productionLineId' && <option value="">— None —</option>}
                {items.map((item: any) => <option key={valFn(item)} value={valFn(item)}>{labelFn(item)}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-factory-border text-slate-400 text-sm hover:text-white transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50">
            {saving ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector(s => s.factory.orders);
  const lines = useAppSelector(s => s.factory.lines);
  const machines = useAppSelector(s => s.factory.machines);
  const operators = useAppSelector(s => s.factory.operators);
  const [showAdd, setShowAdd] = useState(false);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'All'>('All');

  const filtered = filterStatus === 'All' ? orders : orders.filter(o => o.status === filterStatus);
  const statuses: (OrderStatus | 'All')[] = ['All', 'InProgress', 'Pending', 'Paused', 'Completed', 'Cancelled'];

  const handleStart = async (id: number) => {
    const res = await ordersApi.start(id, {});
    if (res.data) dispatch(updateOrder(res.data));
  };
  const handlePause = async (id: number) => {
    const res = await ordersApi.pause(id);
    if (res.data) dispatch(updateOrder(res.data));
  };
  const handleComplete = async (id: number) => {
    const res = await ordersApi.complete(id);
    if (res.data) dispatch(updateOrder(res.data));
  };

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-factory-card border border-factory-border text-slate-400 hover:text-white'}`}>
              {s} {s !== 'All' && `(${orders.filter(o => o.status === s).length})`}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
          <Plus size={15} /> New Order
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map(order => (
          <div key={order.id} className="bg-factory-card border border-factory-border rounded-xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Package size={14} className="text-blue-400" />
                  <span className="text-white font-medium">{order.productName}</span>
                  <span className="text-xs text-slate-500">{order.productCode}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {order.orderNumber} · {order.productionLineName}
                  {order.machineName && ` · ${order.machineName}`}
                  {order.operatorName && ` · ${order.operatorName}`}
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusStyle[order.status]}`}>{order.status}</span>
            </div>

            <div className="mb-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>{order.producedQuantity.toLocaleString()} / {order.targetQuantity.toLocaleString()} units</span>
                <span>{order.progressPercent}%</span>
              </div>
              <div className="h-1.5 bg-factory-dark rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${order.progressPercent}%` }} />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                {order.startedAt && (
                  <span className="flex items-center gap-1"><Clock size={11} /> {new Date(order.startedAt).toLocaleTimeString()}</span>
                )}
                {order.defectQuantity > 0 && (
                  <span className="text-red-400">{order.defectQuantity} defects</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {order.status === 'Pending' && (
                  <button onClick={() => handleStart(order.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/20 text-green-400 border border-green-600/30 rounded-lg text-xs hover:bg-green-600/30 transition-colors">
                    <Play size={11} /> Start
                  </button>
                )}
                {order.status === 'InProgress' && (
                  <>
                    <button onClick={() => handlePause(order.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-600/20 text-yellow-400 border border-yellow-600/30 rounded-lg text-xs hover:bg-yellow-600/30 transition-colors">
                      <Pause size={11} /> Pause
                    </button>
                    <button onClick={() => handleComplete(order.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 text-blue-400 border border-blue-600/30 rounded-lg text-xs hover:bg-blue-600/30 transition-colors">
                      <CheckCircle size={11} /> Complete
                    </button>
                  </>
                )}
                {order.status === 'Paused' && (
                  <button onClick={() => handleStart(order.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/20 text-green-400 border border-green-600/30 rounded-lg text-xs hover:bg-green-600/30 transition-colors">
                    <Play size={11} /> Resume
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-600">No orders found</div>
        )}
      </div>

      {showAdd && <AddOrderModal lines={lines} machines={machines} operators={operators} onClose={() => setShowAdd(false)} onAdded={() => dispatch(fetchAll())} />}
    </div>
  );
}
