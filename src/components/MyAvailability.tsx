import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  SERVICE_TIMES,
  formatFullSunday,
  formatIsoDate,
  formatMonthYear,
  formatShortSunday,
  parseIsoDate,
} from '../data/sampleData';
import { RosterAssignments, Volunteer } from '../types';
import { getUpcomingDutiesForVolunteer } from '../utils/rosterHelpers';

interface MyAvailabilityProps {
  volunteers: Volunteer[];
  selectedVolunteerId: string;
  onSelectVolunteerId: (id: string) => void;
  onToggleUnavailableDate: (volunteerId: string, isoDate: string) => void;
  assignments: RosterAssignments;
  sundays: string[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MyAvailability({
  volunteers,
  selectedVolunteerId,
  onSelectVolunteerId,
  onToggleUnavailableDate,
  assignments,
  sundays,
}: MyAvailabilityProps) {
  const volunteer =
    volunteers.find((v) => v.id === selectedVolunteerId) ?? volunteers[0];

  const initialDate = parseIsoDate(sundays[0]);
  const [calendarMonth, setCalendarMonth] = useState<{
    year: number;
    month: number;
  }>({
    year: initialDate.getFullYear(),
    month: initialDate.getMonth(),
  });

  const upcomingDuties = getUpcomingDutiesForVolunteer(
    assignments,
    sundays,
    volunteer.id
  );

  const year = calendarMonth.year;
  const month = calendarMonth.month;
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = formatMonthYear(formatIsoDate(firstDayOfMonth));

  const calendarCells: Array<{ day: number; iso: string; isSunday: boolean } | null> =
    [];
  for (let i = 0; i < startDayOfWeek; i++) {
    calendarCells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    calendarCells.push({
      day,
      iso: formatIsoDate(d),
      isSunday: d.getDay() === 0,
    });
  }

  const goToPreviousMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const goToNextMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const sortedUnavailableDates = [...volunteer.unavailableDates].sort();

  return (
    <section aria-labelledby="my-availability-heading" className="space-y-6">
      {/* Header + Volunteer Name Dropdown */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E0D5] bg-white p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="my-availability-heading"
            className="text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl"
          >
            My Availability
          </h1>
          <p className="mt-1 text-base text-[#57534E]">
            Mark dates you cannot serve and check your upcoming Sunday duties.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label
            htmlFor="volunteer-select"
            className="mb-1.5 block text-sm font-semibold text-[#1C1917]"
          >
            Select your name
          </label>
          <select
            id="volunteer-select"
            value={volunteer.id}
            onChange={(e) => onSelectVolunteerId(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-[#D6CFC2] bg-[#FAF8F4] px-3.5 py-2.5 text-base font-semibold text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24]"
          >
            {volunteers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main 2-Column Layout: Calendar + Upcoming Duties */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Availability Calendar */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#1C1917]">
                Dates I Cannot Serve
              </h2>
              <p className="mt-0.5 text-sm text-[#57534E]">
                Tap any date on the calendar to mark or unmark it as unavailable.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToPreviousMonth}
                aria-label="Previous month"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] text-[#1C1917] transition-colors hover:bg-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="min-w-[140px] text-center text-base font-bold text-[#1C1917] tabular-nums">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={goToNextMonth}
                aria-label="Next month"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] text-[#1C1917] transition-colors hover:bg-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs font-bold sm:gap-2 sm:text-sm">
            {WEEKDAYS.map((day, index) => (
              <div
                key={day}
                className={`py-2 ${
                  index === 0 ? 'text-[#8B1E24]' : 'text-[#57534E]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Day Buttons */}
          <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="min-h-[46px]" />;
              }

              const isUnavailable = volunteer.unavailableDates.includes(
                cell.iso
              );
              const isRosterSunday = sundays.includes(cell.iso);

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() =>
                    onToggleUnavailableDate(volunteer.id, cell.iso)
                  }
                  aria-pressed={isUnavailable}
                  aria-label={`${formatFullSunday(cell.iso)} — ${
                    isUnavailable
                      ? 'Marked cannot serve. Tap to mark available.'
                      : 'Available. Tap to mark cannot serve.'
                  }`}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border text-base transition-colors duration-150 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] ${
                    isUnavailable
                      ? 'border-[#DC2626] bg-[#FEE2E2] font-bold text-[#991B1B] hover:bg-[#FECACA]'
                      : isRosterSunday
                        ? 'border-[#D6CFC2] bg-[#FAF8F4] font-bold text-[#8B1E24] hover:bg-[#F3EFE6]'
                        : 'border-[#EFECE4] bg-white font-medium text-[#1C1917] hover:bg-[#F3EFE6]'
                  }`}
                >
                  <span>{cell.day}</span>
                  <span className="mt-0.5 text-[10px] leading-none font-semibold">
                    {isUnavailable
                      ? 'Off'
                      : isRosterSunday
                        ? 'Sun'
                        : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend & Marked Unavailable Dates */}
          <div className="mt-5 space-y-3 border-t border-[#EFECE4] pt-4 text-sm">
            <div className="flex flex-wrap items-center gap-4 text-[#57534E]">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-4 w-4 rounded border border-[#DC2626] bg-[#FEE2E2]" />
                Cannot serve (Off)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-4 w-4 rounded border border-[#D6CFC2] bg-[#FAF8F4]" />
                Upcoming roster Sunday
              </span>
            </div>

            <div>
              <span className="font-semibold text-[#1C1917]">
                Marked unavailable:{' '}
              </span>
              {sortedUnavailableDates.length > 0 ? (
                <span className="font-medium text-[#B91C1C] tabular-nums">
                  {sortedUnavailableDates.map(formatShortSunday).join(', ')}
                </span>
              ) : (
                <span className="text-[#78716C]">
                  No unavailable dates marked
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Upcoming Duties */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#1C1917]">
              My Upcoming Duties
            </h2>
            <span className="text-sm font-medium text-[#57534E] tabular-nums">
              {upcomingDuties.length}{' '}
              {upcomingDuties.length === 1 ? 'duty' : 'duties'}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#57534E]">
            Assigned services for {volunteer.name} over the next 4 Sundays.
          </p>

          {upcomingDuties.length === 0 ? (
            <div className="mt-5 rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-5 text-center">
              <Calendar
                className="mx-auto h-7 w-7 text-[#78716C]"
                aria-hidden="true"
              />
              <p className="mt-2 text-base font-medium text-[#1C1917]">
                No upcoming duties yet
              </p>
              <p className="mt-1 text-sm text-[#57534E]">
                You are not scheduled on the worship roster for the next 4 Sundays.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#EFECE4] overflow-hidden rounded-xl border border-[#E5E0D5]">
              {upcomingDuties.map((duty) => {
                const isConflict = volunteer.unavailableDates.includes(
                  duty.sunday
                );

                return (
                  <div
                    key={`${duty.sunday}-${duty.service}-${duty.role}`}
                    className={`p-4 ${
                      isConflict ? 'bg-[#FEF2F2]' : 'bg-white'
                    }`}
                  >
                    <div className="text-base font-bold text-[#1C1917]">
                      {duty.role}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[#44403C] tabular-nums">
                      {formatFullSunday(duty.sunday)}
                    </div>
                    <div className="mt-0.5 text-sm text-[#57534E] tabular-nums">
                      {duty.service} Service · {SERVICE_TIMES[duty.service]}
                    </div>
                    {isConflict && (
                      <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[#B91C1C]">
                        <AlertTriangle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          You marked this date unavailable — please inform the coordinator.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
