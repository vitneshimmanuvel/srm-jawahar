
export enum UserRole {
  SUPERADMIN = 'Superadmin',
  BRANCH_MANAGER = 'Branch Manager',
  EMPLOYEE = 'Employee',
  HR = 'HR'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  branchId?: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document';
  url: string; // In a real app, this would be a server URL. Here we use Blob URLs.
  size?: string;
}

export interface Task {
  id: string;
  title: string;
  department: 'Production' | 'Sales' | 'HR' | 'Accounts';
  priority: 'High' | 'Medium' | 'Low';
  status: string;
  assignee: string;
  dueDate: string;
  branch?: string; // Link task to a specific branch/zone
  subtasks?: Subtask[];
  attachments?: Attachment[];
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  activeEmployees: number;
  totalEmployees: number;
  lat: number;
  lng: number;
  status: 'Open' | 'Closed';
}

export interface Zone {
    id: string;
    name: string;
    lat: number;
    lng: number;
    radius: number;
    color: string;
}

export interface TrackingData {
    status: 'INSIDE_ZONE' | 'IN_TRANSIT' | 'OUTSIDE_ZONE' | 'UNKNOWN';
    lastUpdate: string;
    currentZone?: string;
    batteryLevel?: number;
    speed?: number; // km/h
    alert?: 'LATE_ENTRY' | 'EARLY_EXIT' | 'NO_SHOW' | 'ROUTE_DEVIATION';
}

export interface Employee {
  id: string;
  name: string;
  designation: string;
  status: 'Present' | 'Absent' | 'On Leave';
  checkInTime?: string;
  checkOutTime?: string;
  location: string;
  branch: string;
  salary?: number;
  tracking?: TrackingData;
  avatarColor?: string;
}

export type ViewState = 'DASHBOARD' | 'MAP' | 'TASKS' | 'HR' | 'AI_ASSISTANT' | 'CHAT' | 'EMPLOYEE_PORTAL' | 'MANAGER_DASHBOARD' | 'MAP_CONFIG';
