import { ROLES, SERVICES, makeSlotKey } from '../data/sampleData';
import { RosterAssignments, RoleType, ServiceType } from '../types';

export interface DutyItem {
  sunday: string;
  service: ServiceType;
  role: RoleType;
}

export function getVolunteerIdsServingOnDate(
  assignments: RosterAssignments,
  sunday: string,
  excludeSlot?: { service: ServiceType; role: RoleType }
): Set<string> {
  const serving = new Set<string>();
  for (const service of SERVICES) {
    for (const role of ROLES) {
      if (
        excludeSlot &&
        excludeSlot.service === service &&
        excludeSlot.role === role
      ) {
        continue;
      }
      const volId = assignments[makeSlotKey(sunday, service, role)];
      if (volId) {
        serving.add(volId);
      }
    }
  }
  return serving;
}

export function getMonthlyServeCount(
  assignments: RosterAssignments,
  volunteerId: string,
  yearMonth: string
): number {
  let count = 0;
  for (const [key, assignedId] of Object.entries(assignments)) {
    if (assignedId === volunteerId && key.startsWith(`${yearMonth}|`)) {
      count += 1;
    }
  }
  return count;
}

export function getUpcomingDutiesForVolunteer(
  assignments: RosterAssignments,
  sundays: string[],
  volunteerId: string
): DutyItem[] {
  const duties: DutyItem[] = [];
  for (const sunday of sundays) {
    for (const service of SERVICES) {
      for (const role of ROLES) {
        if (assignments[makeSlotKey(sunday, service, role)] === volunteerId) {
          duties.push({ sunday, service, role });
        }
      }
    }
  }
  return duties;
}
