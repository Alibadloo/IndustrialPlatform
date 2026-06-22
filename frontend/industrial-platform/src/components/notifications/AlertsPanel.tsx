import { useState } from 'react';
import { Bell, X, Check, CheckCheck, AlertTriangle, XCircle, Info } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { clearUnread, acknowledgeAlert } from '../../store/factorySlice';
import { alertsApi } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';

const severityIcon = {
  Critical: { icon: XCircle, color: 'text-red-400' },
  Warning: { icon: AlertTriangle, color: 'text-yellow-400' },
  Info: { icon: Info, color: 'text-blue-400' },
};

export default function AlertsPanel() {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector(s => s.factory.alerts);
  const unread = useAppSelector(s => s.factory.unreadAlerts);
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    dispatch(clearUnread());
  };

  const handleAck = async (id: number) => {
    await alertsApi.acknowledge(id);
    dispatch(acknowledgeAlert(id));
  };

  const handleAckAll = async () => {
    await alertsApi.acknowledgeAll();
    alerts.forEach(a => { if (!a.isAcknowledged) dispatch(acknowledgeAlert(a.id)); });
  };

  return (
    <div className="relative">
      <button onClick={handleOpen} className="relative flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-factory-card transition-colors">
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 w-96 bg-factory-panel border border-factory-border rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-factory-border">
              <span className="text-white text-sm font-semibold">Alerts & Notifications</span>
              <div className="flex items-center gap-2">
                <button onClick={handleAckAll} className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors">
                  <CheckCheck size={13} /> Ack All
                </button>
                <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {alerts.length === 0 && (
                <div className="py-10 text-center text-slate-600 text-sm">No alerts</div>
              )}
              {alerts.map(alert => {
                const cfg = severityIcon[alert.severity as keyof typeof severityIcon] ?? severityIcon.Info;
                const Icon = cfg.icon;
                return (
                  <div key={alert.id} className={`flex items-start gap-3 px-4 py-3 border-b border-factory-border/50 transition-colors ${alert.isAcknowledged ? 'opacity-50' : 'hover:bg-factory-card'}`}>
                    <Icon size={15} className={`shrink-0 mt-0.5 ${cfg.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-white font-medium">{alert.message}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {alert.machineName} · {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                    {!alert.isAcknowledged && (
                      <button onClick={() => handleAck(alert.id)} className="shrink-0 text-slate-600 hover:text-green-400 transition-colors" title="Acknowledge">
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
