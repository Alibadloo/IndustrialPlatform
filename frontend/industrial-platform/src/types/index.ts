export type MachineStatus = 'Running' | 'Idle' | 'Fault' | 'Maintenance' | 'Offline';

export interface Alert {
  id: number;
  machineId: number;
  machineName: string;
  type: 'MachineFault' | 'HighTemperature' | 'LowOEE' | 'LongDowntime' | 'ProductionBehindTarget' | 'QualityAlert';
  severity: 'Info' | 'Warning' | 'Critical';
  message: string;
  createdAt: string;
  isAcknowledged: boolean;
  acknowledgedAt: string | null;
}

export interface Toast {
  id: string;
  severity: 'Info' | 'Warning' | 'Critical' | 'Success';
  message: string;
  title: string;
  createdAt: number;
}

export interface MachineHistoryPoint {
  speed: number;
  temperature: number;
  oee: number;
  parts: number;
  timestamp: string;
}
export type MachineType = 'CNC' | 'Press' | 'Lathe' | 'Conveyor' | 'Robot' | 'Welding' | 'Assembly' | 'Packaging' | 'Other';
export type OrderStatus = 'Pending' | 'InProgress' | 'Paused' | 'Completed' | 'Cancelled';
export type OperatorRole = 'Operator' | 'Supervisor' | 'Technician' | 'QualityInspector' | 'Maintenance';
export type ShiftType = 'Morning' | 'Afternoon' | 'Night';
export type DowntimeReason = 'Breakdown' | 'PlannedMaintenance' | 'SetupChangeover' | 'NoParts' | 'NoOperator' | 'QualityIssue' | 'PowerFailure' | 'Other';

export interface Machine {
  id: number;
  name: string;
  code: string;
  type: MachineType;
  status: MachineStatus;
  productionLineId: number;
  productionLineName: string;
  currentSpeed: number | null;
  temperature: number | null;
  vibration: number | null;
  totalPartsToday: number;
  goodPartsToday: number;
  idealCycleTime: number;
  lastUpdated: string | null;
  oeeToday: number | null;
}

export interface MachineStatusUpdate {
  machineId: number;
  machineName: string;
  status: MachineStatus;
  currentSpeed: number | null;
  temperature: number | null;
  vibration: number | null;
  totalPartsToday: number;
  goodPartsToday: number;
  oeeToday: number;
  timestamp: string;
}

export interface ProductionLine {
  id: number;
  name: string;
  code: string;
  description: string;
  isActive: boolean;
  machineCount: number;
  runningCount: number;
}

export interface ProductionOrder {
  id: number;
  orderNumber: string;
  productName: string;
  productCode: string;
  targetQuantity: number;
  producedQuantity: number;
  goodQuantity: number;
  defectQuantity: number;
  status: OrderStatus;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  productionLineId: number;
  productionLineName: string;
  machineId: number | null;
  machineName: string | null;
  operatorId: number | null;
  operatorName: string | null;
  progressPercent: number;
}

export interface Operator {
  id: number;
  employeeId: string;
  fullName: string;
  role: OperatorRole;
  department: string;
  isActive: boolean;
}

export interface OeeRecord {
  machineId: number;
  machineName: string;
  date: string;
  shift: ShiftType;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  downtimeMinutes: number;
  totalParts: number;
  goodParts: number;
}

export interface DowntimeEvent {
  machineId: number;
  machineName: string;
  eventId: number;
  reason: DowntimeReason;
  notes: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number | null;
  isActive: boolean;
}

export interface DashboardData {
  totalMachines: number;
  runningMachines: number;
  faultMachines: number;
  idleMachines: number;
  maintenanceMachines: number;
  activeOrders: number;
  pendingOrders: number;
  completedToday: number;
  averageOee: number;
  totalPartsToday: number;
  totalDowntimeMinutes: number;
  activeOperators: number;
  topMachines: Machine[];
  oeeTrend: OeeRecord[];
}
