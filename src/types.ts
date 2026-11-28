export type ServiceType = 'Morning' | 'Evening';

export type RoleType =
  | 'Liturgist'
  | 'Praise Team'
  | 'Scripture Reader'
  | 'Usher'
  | 'AV Booth';

export interface Volunteer {
  id: string;
  name: string;
  willingRoles: RoleType[];
  unavailableDates: string[]; // ISO date YYYY-MM-DD
  spouseId?: string;
}

export type RosterAssignments = Record<string, string | null>;

export interface ActiveSlot {
  sunday: string;
  service: ServiceType;
  role: RoleType;
}

export type AppMode = 'coordinator' | 'volunteer';
export type CoordinatorTab = 'roster' | 'volunteers';
