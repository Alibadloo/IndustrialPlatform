import { RefreshCw } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../hooks/useAppDispatch';
import { fetchAll } from '../../store/factorySlice';
import AlertsPanel from '../notifications/AlertsPanel';

export default function Header({ title }: { title: string }) {
  const connected = useAppSelector(s => s.factory.connected);
  const dispatch = useAppDispatch();

  return (
    <header className="h-14 bg-factory-panel border-b border-factory-border flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-white">{title}</h1>

      <div className="flex items-center gap-3">
        <button
          onClick={() => dispatch(fetchAll())}
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-factory-card"
        >
          <RefreshCw size={13} /> Refresh
        </button>

        <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${
          connected ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
          {connected ? 'PLC Live' : 'Offline'}
        </div>

        <AlertsPanel />
      </div>
    </header>
  );
}
