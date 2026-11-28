import {
  RosterAssignments,
  RoleType,
  ServiceType,
  Volunteer,
} from '../types';

export const SERVICES: ServiceType[] = ['Morning', 'Evening'];

export const SERVICE_TIMES: Record<ServiceType, string> = {
  Morning: '8:30 AM',
  Evening: '7:30 PM',
};

export const ROLES: RoleType[] = [
  'Liturgist',
  'Praise Team',
  'Scripture Reader',
  'Usher',
  'AV Booth',
];

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getUpcomingSundays(count = 4, referenceDate = new Date()): string[] {
  const base = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dayOfWeek = base.getDay(); // 0 = Sunday
  const daysUntilNextSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  const firstSunday = new Date(base);
  firstSunday.setDate(base.getDate() + daysUntilNextSunday);

  const sundays: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(firstSunday);
    d.setDate(firstSunday.getDate() + i * 7);
    sundays.push(formatIsoDate(d));
  }
  return sundays;
}

export function makeSlotKey(
  sunday: string,
  service: ServiceType,
  role: RoleType
): string {
  return `${sunday}|${service}|${role}`;
}

export function formatShortSunday(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  return d.toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatFullSunday(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  return d.toLocaleDateString('en-MY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatMonthYear(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  return d.toLocaleDateString('en-MY', {
    month: 'long',
    year: 'numeric',
  });
}

export function createInitialVolunteers(sundays: string[]): Volunteer[] {
  const [s0, s1, s2, s3] = sundays;
  return [
    {
      id: 'v1',
      name: 'Grace Wong',
      willingRoles: ['Liturgist', 'Scripture Reader'],
      unavailableDates: [s2],
      spouseId: 'v2',
    },
    {
      id: 'v2',
      name: 'David Tiong',
      willingRoles: ['Liturgist', 'Usher', 'AV Booth'],
      unavailableDates: [s3],
      spouseId: 'v1',
    },
    {
      id: 'v3',
      name: 'Esther Ling',
      willingRoles: ['Praise Team', 'Scripture Reader'],
      unavailableDates: [s1],
      spouseId: 'v4',
    },
    {
      id: 'v4',
      name: 'Joshua Lau',
      willingRoles: ['Praise Team', 'Usher', 'AV Booth'],
      unavailableDates: [s1],
      spouseId: 'v3',
    },
    {
      id: 'v5',
      name: 'Rachel Ngu',
      willingRoles: ['Liturgist', 'Praise Team', 'Scripture Reader'],
      unavailableDates: [s0],
    },
    {
      id: 'v6',
      name: 'Samuel Sia',
      willingRoles: ['Usher', 'AV Booth'],
      unavailableDates: [],
      spouseId: 'v7',
    },
    {
      id: 'v7',
      name: 'Priscilla Hii',
      willingRoles: ['Praise Team', 'Scripture Reader', 'Usher'],
      unavailableDates: [s2],
      spouseId: 'v6',
    },
    {
      id: 'v8',
      name: 'Daniel Chieng',
      willingRoles: ['Liturgist', 'Usher', 'AV Booth'],
      unavailableDates: [s0],
    },
    {
      id: 'v9',
      name: 'Rebekah Tang',
      willingRoles: ['Liturgist', 'Praise Team'],
      unavailableDates: [s3],
    },
    {
      id: 'v10',
      name: 'Caleb Yong',
      willingRoles: ['Scripture Reader', 'AV Booth'],
      unavailableDates: [s2],
    },
    {
      id: 'v11',
      name: 'Hannah Yii',
      willingRoles: ['Praise Team', 'Scripture Reader', 'Usher'],
      unavailableDates: [],
      spouseId: 'v12',
    },
    {
      id: 'v12',
      name: 'Timothy Ting',
      willingRoles: ['Liturgist', 'Usher', 'AV Booth'],
      unavailableDates: [s1],
      spouseId: 'v11',
    },
  ];
}

export function createInitialAssignments(sundays: string[]): RosterAssignments {
  const assignments: RosterAssignments = {};
  for (const sunday of sundays) {
    for (const service of SERVICES) {
      for (const role of ROLES) {
        assignments[makeSlotKey(sunday, service, role)] = null;
      }
    }
  }

  const [s0, s1, s2, s3] = sundays;

  // Next Sunday (s0) - Morning filled except AV Booth; Evening has 2 open slots
  assignments[makeSlotKey(s0, 'Morning', 'Liturgist')] = 'v1'; // Grace Wong
  assignments[makeSlotKey(s0, 'Morning', 'Praise Team')] = 'v3'; // Esther Ling
  assignments[makeSlotKey(s0, 'Morning', 'Scripture Reader')] = 'v7'; // Priscilla Hii
  assignments[makeSlotKey(s0, 'Morning', 'Usher')] = 'v6'; // Samuel Sia
  assignments[makeSlotKey(s0, 'Morning', 'AV Booth')] = null; // Empty

  assignments[makeSlotKey(s0, 'Evening', 'Liturgist')] = null; // Empty
  assignments[makeSlotKey(s0, 'Evening', 'Praise Team')] = 'v9'; // Rebekah Tang
  assignments[makeSlotKey(s0, 'Evening', 'Scripture Reader')] = null; // Empty
  assignments[makeSlotKey(s0, 'Evening', 'Usher')] = 'v12'; // Timothy Ting
  assignments[makeSlotKey(s0, 'Evening', 'AV Booth')] = 'v10'; // Caleb Yong

  // Sunday 2 (s1)
  assignments[makeSlotKey(s1, 'Morning', 'Liturgist')] = 'v8'; // Daniel Chieng
  assignments[makeSlotKey(s1, 'Morning', 'Praise Team')] = null;
  assignments[makeSlotKey(s1, 'Morning', 'Scripture Reader')] = 'v11'; // Hannah Yii
  assignments[makeSlotKey(s1, 'Morning', 'Usher')] = 'v6'; // Samuel Sia
  assignments[makeSlotKey(s1, 'Morning', 'AV Booth')] = 'v10'; // Caleb Yong

  assignments[makeSlotKey(s1, 'Evening', 'Liturgist')] = 'v5'; // Rachel Ngu
  assignments[makeSlotKey(s1, 'Evening', 'Praise Team')] = 'v9'; // Rebekah Tang
  assignments[makeSlotKey(s1, 'Evening', 'Scripture Reader')] = 'v1'; // Grace Wong
  assignments[makeSlotKey(s1, 'Evening', 'Usher')] = null;
  assignments[makeSlotKey(s1, 'Evening', 'AV Booth')] = 'v2'; // David Tiong

  // Sunday 3 (s2)
  assignments[makeSlotKey(s2, 'Morning', 'Liturgist')] = null;
  assignments[makeSlotKey(s2, 'Morning', 'Praise Team')] = 'v3'; // Esther Ling
  assignments[makeSlotKey(s2, 'Morning', 'Scripture Reader')] = null;
  assignments[makeSlotKey(s2, 'Morning', 'Usher')] = 'v4'; // Joshua Lau
  assignments[makeSlotKey(s2, 'Morning', 'AV Booth')] = 'v6'; // Samuel Sia

  assignments[makeSlotKey(s2, 'Evening', 'Liturgist')] = 'v9'; // Rebekah Tang
  assignments[makeSlotKey(s2, 'Evening', 'Praise Team')] = null;
  assignments[makeSlotKey(s2, 'Evening', 'Scripture Reader')] = 'v11'; // Hannah Yii
  assignments[makeSlotKey(s2, 'Evening', 'Usher')] = 'v12'; // Timothy Ting
  assignments[makeSlotKey(s2, 'Evening', 'AV Booth')] = null;

  // Sunday 4 (s3)
  assignments[makeSlotKey(s3, 'Morning', 'Liturgist')] = 'v1'; // Grace Wong
  assignments[makeSlotKey(s3, 'Morning', 'Praise Team')] = 'v3'; // Esther Ling

  return assignments;
}
