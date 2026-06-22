import { useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './components/dashboard/Dashboard';
import MachinesPage from './components/machines/MachinesPage';
import OrdersPage from './components/orders/OrdersPage';
import OperatorsPage from './components/operators/OperatorsPage';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import PlcPanel from './components/plc/PlcPanel';
import SettingsPage from './components/settings/SettingsPage';
import ToastContainer from './components/notifications/ToastContainer';
import { useSignalR } from './hooks/useSignalR';
import { useTheme } from './hooks/useTheme';
import { useAutoRefresh } from './hooks/useAutoRefresh';

const tabs: Record<string, { title: string; Component: React.ComponentType }> = {
  dashboard: { title: 'Factory Dashboard',     Component: Dashboard },
  machines:  { title: 'Machine Monitoring',    Component: MachinesPage },
  orders:    { title: 'Production Orders',     Component: OrdersPage },
  operators: { title: 'Operators & Shifts',    Component: OperatorsPage },
  analytics: { title: 'Analytics & OEE',      Component: AnalyticsPage },
  plc:       { title: 'PLC Monitor',           Component: PlcPanel },
  settings:  { title: 'Settings',             Component: SettingsPage },
};

function AppInner() {
  const [activeTab, setActiveTab] = useState('dashboard');
  useSignalR();
  useTheme();
  useAutoRefresh();

  const { title, Component } = tabs[activeTab] ?? tabs.dashboard;

  return (
    <div className="flex h-screen overflow-hidden bg-factory-dark">
      <Sidebar active={activeTab} onChange={setActiveTab} />
      <div className="flex flex-col flex-1 min-w-0">
        <Header title={title} />
        <Component />
      </div>
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppInner />
    </Provider>
  );
}
