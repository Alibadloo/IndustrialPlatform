import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Machine, ProductionOrder, Operator, ProductionLine, DashboardData, MachineStatusUpdate, DowntimeEvent, OeeRecord, Alert, Toast, MachineHistoryPoint } from '../types';
import { machinesApi, ordersApi, operatorsApi, productionLinesApi, dashboardApi, alertsApi } from '../services/api';

const MAX_HISTORY = 25;

interface FactoryState {
  machines: Machine[];
  orders: ProductionOrder[];
  operators: Operator[];
  lines: ProductionLine[];
  dashboard: DashboardData | null;
  downtime: DowntimeEvent[];
  oeeRecords: OeeRecord[];
  alerts: Alert[];
  toasts: Toast[];
  machineHistory: Record<number, MachineHistoryPoint[]>;
  loading: boolean;
  error: string | null;
  connected: boolean;
  unreadAlerts: number;
}

const initialState: FactoryState = {
  machines: [], orders: [], operators: [], lines: [],
  dashboard: null, downtime: [], oeeRecords: [],
  alerts: [], toasts: [], machineHistory: {},
  loading: false, error: null, connected: false, unreadAlerts: 0,
};

export const fetchAll = createAsyncThunk('factory/fetchAll', async () => {
  const [machines, orders, operators, lines, dashboard, alerts] = await Promise.all([
    machinesApi.getAll(),
    ordersApi.getAll(),
    operatorsApi.getAll(),
    productionLinesApi.getAll(),
    dashboardApi.get(),
    alertsApi.getAll(),
  ]);
  return {
    machines: machines.data,
    orders: orders.data,
    operators: operators.data,
    lines: lines.data,
    dashboard: dashboard.data,
    alerts: alerts.data,
  };
});

export const fetchDashboard = createAsyncThunk('factory/fetchDashboard', async () =>
  (await dashboardApi.get()).data);

export const fetchDowntime = createAsyncThunk('factory/fetchDowntime', async (days: number = 7) =>
  (await dashboardApi.getDowntime(days)).data);

export const fetchOee = createAsyncThunk('factory/fetchOee', async (params: { machineId?: number; days?: number }) =>
  (await dashboardApi.getOee(params.machineId, params.days ?? 7)).data);

export const fetchAlerts = createAsyncThunk('factory/fetchAlerts', async () =>
  (await alertsApi.getAll()).data);

const factorySlice = createSlice({
  name: 'factory',
  initialState,
  reducers: {
    setConnected(state, action: PayloadAction<boolean>) {
      state.connected = action.payload;
    },
    applyMachineUpdate(state, action: PayloadAction<MachineStatusUpdate>) {
      const u = action.payload;
      const idx = state.machines.findIndex(m => m.id === u.machineId);
      if (idx !== -1) {
        state.machines[idx] = {
          ...state.machines[idx],
          status: u.status,
          currentSpeed: u.currentSpeed,
          temperature: u.temperature,
          vibration: u.vibration,
          totalPartsToday: u.totalPartsToday,
          goodPartsToday: u.goodPartsToday,
          oeeToday: u.oeeToday,
          lastUpdated: u.timestamp,
        };
        // Append to machine history
        const hist = state.machineHistory[u.machineId] ?? [];
        hist.push({
          speed: u.currentSpeed ?? 0,
          temperature: u.temperature ?? 0,
          oee: u.oeeToday,
          parts: u.totalPartsToday,
          timestamp: u.timestamp,
        });
        if (hist.length > MAX_HISTORY) hist.shift();
        state.machineHistory[u.machineId] = hist;
      }
    },
    receiveAlert(state, action: PayloadAction<Alert>) {
      state.alerts.unshift(action.payload);
      state.unreadAlerts += 1;
      // Add toast
      state.toasts.push({
        id: `alert-${action.payload.id ?? Date.now()}`,
        severity: action.payload.severity,
        title: action.payload.type.replace(/([A-Z])/g, ' $1').trim(),
        message: action.payload.message,
        createdAt: Date.now(),
      });
    },
    pushToast(state, action: PayloadAction<Omit<Toast, 'id' | 'createdAt'>>) {
      state.toasts.push({ ...action.payload, id: `t-${Date.now()}`, createdAt: Date.now() });
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
    clearUnread(state) {
      state.unreadAlerts = 0;
    },
    addOrder(state, action: PayloadAction<ProductionOrder>) {
      state.orders.unshift(action.payload);
    },
    updateOrder(state, action: PayloadAction<ProductionOrder>) {
      const idx = state.orders.findIndex(o => o.id === action.payload.id);
      if (idx !== -1) state.orders[idx] = action.payload;
      else state.orders.unshift(action.payload);
    },
    acknowledgeAlert(state, action: PayloadAction<number>) {
      const a = state.alerts.find(a => a.id === action.payload);
      if (a) { a.isAcknowledged = true; a.acknowledgedAt = new Date().toISOString(); }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAll.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAll.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.machines = payload.machines;
        state.orders = payload.orders;
        state.operators = payload.operators;
        state.lines = payload.lines;
        state.dashboard = payload.dashboard;
        state.alerts = payload.alerts;
        state.unreadAlerts = payload.alerts.filter((a: Alert) => !a.isAcknowledged).length;
      })
      .addCase(fetchAll.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to connect to server';
      })
      .addCase(fetchDashboard.fulfilled, (state, { payload }) => { state.dashboard = payload; })
      .addCase(fetchDowntime.fulfilled, (state, { payload }) => { state.downtime = payload; })
      .addCase(fetchOee.fulfilled, (state, { payload }) => { state.oeeRecords = payload; })
      .addCase(fetchAlerts.fulfilled, (state, { payload }) => {
        state.alerts = payload;
        state.unreadAlerts = payload.filter((a: Alert) => !a.isAcknowledged).length;
      });
  },
});

export const {
  setConnected, applyMachineUpdate, receiveAlert, pushToast, dismissToast,
  clearUnread, addOrder, updateOrder, acknowledgeAlert,
} = factorySlice.actions;

export default factorySlice.reducer;
