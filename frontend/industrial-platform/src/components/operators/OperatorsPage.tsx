import { useState } from 'react';
import { Plus, User, Briefcase, Shield, Wrench, FlaskConical } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchAll } from '../../store/factorySlice';
import { operatorsApi } from '../../services/api';
import type { OperatorRole } from '../../types';

const roleIcon: Record<OperatorRole, React.ElementType> = {
  Operator: User,
  Supervisor: Shield,
  Technician: Wrench,
  QualityInspector: FlaskConical,
  Maintenance: Briefcase,
};

const roleColor: Record<OperatorRole, string> = {
  Operator: 'text-blue-400 bg-blue-500/10',
  Supervisor: 'text-purple-400 bg-purple-500/10',
  Technician: 'text-orange-400 bg-orange-500/10',
  QualityInspector: 'text-teal-400 bg-teal-500/10',
  Maintenance: 'text-yellow-400 bg-yellow-500/10',
};

const roles: OperatorRole[] = ['Operator', 'Supervisor', 'Technician', 'QualityInspector', 'Maintenance'];

function AddOperatorModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [form, setForm] = useState({ employeeId: '', fullName: '', role: 'Operator' as OperatorRole, department: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.fullName || !form.employeeId) return;
    setSaving(true);
    try {
      await operatorsApi.create(form);
      onAdded();
      onClose();
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-factory-panel border border-factory-border rounded-xl w-96 p-6">
        <h3 className="text-white font-semibold mb-4">Add Operator</h3>
        <div className="space-y-3">
          {[
            { label: 'Employee ID', key: 'employeeId' },
            { label: 'Full Name', key: 'fullName' },
            { label: 'Department', key: 'department' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
              <input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
          ))}
          <div>
            <label className="block text-xs text-slate-400 mb-1">Role</label>
            <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value as OperatorRole }))}
              className="w-full bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500">
              {roles.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-factory-border text-slate-400 text-sm hover:text-white transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50">
            {saving ? 'Adding...' : 'Add Operator'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OperatorsPage() {
  const dispatch = useAppDispatch();
  const operators = useAppSelector(s => s.factory.operators);
  const [showAdd, setShowAdd] = useState(false);
  const [roleFilter, setRoleFilter] = useState<OperatorRole | 'All'>('All');

  const filtered = roleFilter === 'All' ? operators : operators.filter(o => o.role === roleFilter);

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          {(['All', ...roles] as (OperatorRole | 'All')[]).map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${roleFilter === r ? 'bg-blue-600 text-white' : 'bg-factory-card border border-factory-border text-slate-400 hover:text-white'}`}>
              {r}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
          <Plus size={15} /> Add Operator
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(op => {
          const Icon = roleIcon[op.role];
          return (
            <div key={op.id} className="bg-factory-card border border-factory-border rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${roleColor[op.role]}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium text-sm">{op.fullName}</div>
                  <div className="text-xs text-slate-500">{op.employeeId}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${roleColor[op.role]}`}>{op.role}</span>
                    <span className="text-xs text-slate-600">{op.department}</span>
                  </div>
                  <div className={`mt-2 text-xs ${op.isActive ? 'text-green-400' : 'text-slate-500'}`}>
                    {op.isActive ? '● Active' : '○ Inactive'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-slate-600">No operators found</div>
        )}
      </div>

      {showAdd && <AddOperatorModal onClose={() => setShowAdd(false)} onAdded={() => dispatch(fetchAll())} />}
    </div>
  );
}
