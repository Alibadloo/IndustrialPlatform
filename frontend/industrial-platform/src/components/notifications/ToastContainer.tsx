import { useEffect } from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { dismissToast } from '../../store/factorySlice';

const config = {
  Critical: { icon: XCircle, bg: 'bg-red-900/90 border-red-500/50', icon_color: 'text-red-400', bar: 'bg-red-500' },
  Warning: { icon: AlertTriangle, bg: 'bg-yellow-900/90 border-yellow-500/50', icon_color: 'text-yellow-400', bar: 'bg-yellow-500' },
  Info: { icon: Info, bg: 'bg-blue-900/90 border-blue-500/50', icon_color: 'text-blue-400', bar: 'bg-blue-500' },
  Success: { icon: CheckCircle, bg: 'bg-green-900/90 border-green-500/50', icon_color: 'text-green-400', bar: 'bg-green-500' },
};

const DURATION = 6000;

function Toast({ id, severity, title, message, createdAt }: { id: string; severity: keyof typeof config; title: string; message: string; createdAt: number }) {
  const dispatch = useAppDispatch();
  const cfg = config[severity] ?? config.Info;
  const Icon = cfg.icon;

  useEffect(() => {
    const t = setTimeout(() => dispatch(dismissToast(id)), DURATION);
    return () => clearTimeout(t);
  }, [id, dispatch]);

  return (
    <div className={`relative overflow-hidden w-80 rounded-xl border backdrop-blur-sm ${cfg.bg} p-4 shadow-2xl`}>
      <div className="flex items-start gap-3">
        <Icon size={18} className={`shrink-0 mt-0.5 ${cfg.icon_color}`} />
        <div className="flex-1 min-w-0">
          <div className="text-white text-sm font-semibold">{title}</div>
          <div className="text-slate-300 text-xs mt-0.5 leading-relaxed">{message}</div>
        </div>
        <button onClick={() => dispatch(dismissToast(id))} className="shrink-0 text-slate-500 hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>
      <div className={`absolute bottom-0 left-0 h-0.5 ${cfg.bar}`} style={{ animation: `shrink ${DURATION}ms linear forwards` }} />
      <style>{`@keyframes shrink { from { width: 100%; } to { width: 0%; } }`}</style>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useAppSelector(s => s.factory.toasts);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 items-end">
      {toasts.map(t => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  );
}
