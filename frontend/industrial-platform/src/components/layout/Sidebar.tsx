import { LayoutDashboard, Cpu, ClipboardList, Users, BarChart3, Activity, Terminal, Settings2 } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppDispatch';

interface SidebarProps {
  active: string;
  onChange: (tab: string) => void;
}

const nav = [
  { id: 'dashboard', label: 'Dashboard',        icon: LayoutDashboard },
  { id: 'machines',  label: 'Machines',          icon: Cpu },
  { id: 'orders',    label: 'Production Orders', icon: ClipboardList },
  { id: 'operators', label: 'Operators',         icon: Users },
  { id: 'analytics', label: 'Analytics & OEE',  icon: BarChart3 },
  { id: 'plc',       label: 'PLC Monitor',       icon: Terminal },
];

function NavItem({ id, label, icon: Icon, active, onChange }: {
  id: string; label: string; icon: React.ElementType; active: string; onChange: (t: string) => void;
}) {
  const isActive = active === id;
  return (
    <button
      onClick={() => onChange(id)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
        isActive ? 'text-white shadow-lg' : 'text-slate-400 hover:bg-factory-card hover:text-slate-200'
      }`}
      style={isActive ? {
        background: 'rgb(var(--c-accent))',
        boxShadow: '0 4px 15px rgb(var(--c-accent) / 0.25)',
      } : {}}
    >
      <Icon size={16} className={isActive ? 'text-white' : 'text-slate-500'} />
      <span className="font-medium">{label}</span>
    </button>
  );
}

export default function Sidebar({ active, onChange }: SidebarProps) {
  const factoryName = useAppSelector(s => s.settings.factoryName);

  return (
    <aside className="w-60 bg-factory-panel border-r border-factory-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-factory-border">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, rgb(var(--c-accent)), rgb(var(--c-accent) / 0.6))' }}
          >
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight truncate max-w-[130px]">
              {factoryName || 'Industrial MES'}
            </div>
            <div className="text-xs text-slate-600">Execution Platform</div>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {nav.map(item => (
          <NavItem key={item.id} {...item} active={active} onChange={onChange} />
        ))}
      </nav>

      {/* Bottom: Settings + version */}
      <div className="pb-3 px-2 border-t border-factory-border pt-3 space-y-0.5">
        <NavItem id="settings" label="Settings" icon={Settings2} active={active} onChange={onChange} />
        <div className="px-3 pt-2 text-xs text-slate-700 text-center">MES Platform v2.0</div>
      </div>
    </aside>
  );
}
