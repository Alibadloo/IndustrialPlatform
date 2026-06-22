import axios from 'axios';
import type { DashboardData, Machine, ProductionLine, ProductionOrder, Operator, OeeRecord, DowntimeEvent } from '../types';

const api = axios.create({ baseURL: 'http://localhost:5051/api' });

export const dashboardApi = {
  get: () => api.get<DashboardData>('/dashboard'),
  getOee: (machineId?: number, days = 7) =>
    api.get<OeeRecord[]>('/dashboard/oee', { params: { machineId, days } }),
  getDowntime: (days = 7) =>
    api.get<DowntimeEvent[]>('/dashboard/downtime', { params: { days } }),
};

export const machinesApi = {
  getAll: () => api.get<Machine[]>('/machines'),
  getById: (id: number) => api.get<Machine>(`/machines/${id}`),
  create: (dto: { name: string; code: string; type: string; productionLineId: number; idealCycleTime: number }) =>
    api.post<Machine>('/machines', dto),
  updateStatus: (id: number, status: string) =>
    api.patch<Machine>(`/machines/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } }),
  getDowntime: (id: number, days = 7) =>
    api.get<DowntimeEvent[]>(`/machines/${id}/downtime`, { params: { days } }),
  logDowntime: (id: number, dto: { machineId: number; reason: string; notes: string }) =>
    api.post(`/machines/${id}/downtime`, dto),
  resolveDowntime: (id: number) => api.post(`/machines/${id}/downtime/resolve`),
};

export const productionLinesApi = {
  getAll: () => api.get<ProductionLine[]>('/productionlines'),
  create: (dto: { name: string; code: string; description: string }) =>
    api.post<ProductionLine>('/productionlines', dto),
};

export const ordersApi = {
  getAll: () => api.get<ProductionOrder[]>('/productionorders'),
  getById: (id: number) => api.get<ProductionOrder>(`/productionorders/${id}`),
  create: (dto: { productName: string; productCode: string; targetQuantity: number; productionLineId: number; machineId?: number; operatorId?: number }) =>
    api.post<ProductionOrder>('/productionorders', dto),
  start: (id: number, dto: { machineId?: number; operatorId?: number }) =>
    api.post<ProductionOrder>(`/productionorders/${id}/start`, dto),
  pause: (id: number) => api.post<ProductionOrder>(`/productionorders/${id}/pause`),
  complete: (id: number) => api.post<ProductionOrder>(`/productionorders/${id}/complete`),
};

export const operatorsApi = {
  getAll: () => api.get<Operator[]>('/operators'),
  create: (dto: { employeeId: string; fullName: string; role: string; department: string }) =>
    api.post<Operator>('/operators', dto),
};

export const simulatorApi = {
  getStatus: () => api.get<{ isRunning: boolean }>('/simulator/status'),
  start: () => api.post('/simulator/start'),
  stop: () => api.post('/simulator/stop'),
};

export const adminApi = {
  reset: () => api.post<{ message: string; machinesReset: number }>('/admin/reset'),
  getStatus: () => api.get<{ simulatorRunning: boolean }>('/admin/status'),
};

export const alertsApi = {
  getAll: (unacknowledgedOnly = false, limit = 100) =>
    api.get<import('../types').Alert[]>('/alerts', { params: { unacknowledgedOnly, limit } }),
  acknowledge: (id: number) => api.post(`/alerts/${id}/acknowledge`),
  acknowledgeAll: () => api.post('/alerts/acknowledge-all'),
  getUnreadCount: () => api.get<{ count: number }>('/alerts/unread-count'),
};
