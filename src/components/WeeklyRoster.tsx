import { AlertTriangle, ChevronRight, UserPlus } from 'lucide-react';
import {
  ROLES,
  SERVICES,
  SERVICE_TIMES,
  formatFullSunday,
  formatShortSunday,
  makeSlotKey,
} from '../data/sampleData';
import { ActiveSlot, RosterAssignments, Volunteer } from '../types';

interface WeeklyRosterProps {
  sundays: string[];
  selectedSunday: string;
  onSelectSunday: (sunday: string) => void;
  assignments: RosterAssignments;
  volunteersById: Record<string, Volunteer>;
  onSelectSlot: (slot: ActiveSlot) => void;
}

export function WeeklyRoster({
  sundays,
  selectedSunday,
  onSelectSunday,
  assignments,
  volunteersById,
  onSelectSlot,
}: WeeklyRosterProps) {
  const totalSlotsPerSunday = SERVICES.length * ROLES.length;

  const getFilledCount = (sunday: string) => {
    let filled = 0;
    for (const service of SERVICES) {
      for (const role of ROLES) {
        if (assignments[makeSlotKey(sunday, service, role)]) {
          filled += 1;
        }
      }
    }
    return filled;
  };

  const selectedFilledCount = getFilledCount(selectedSunday);
  const openCount = totalSlotsPerSunday - selectedFilledCount;

  return (
    <section aria-labelledby="weekly-roster-heading" className="space-y-6">
      {/* Header & Sunday Picker */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              id="weekly-roster-heading"
              className="text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl"
            >
              Weekly Worship Roster
            </h1>
            <p className="mt-1 text-base text-[#57534E]">
              Pick a Sunday below, then tap any role to assign or change a volunteer.
            </p>
          </div>
          <p className="text-sm font-medium text-[#57534E] tabular-nums">
            {openCount === 0 ? (
              <span className="text-[#15803D]">All 10 slots filled</span>
            ) : (
              <span>
                <span className="font-semibold text-[#B45309]">{openCount} empty</span>
                {' · '}
                {selectedFilledCount} of {totalSlotsPerSunday} filled
              </span>
            )}
          </p>
        </div>

        {/* 4 Upcoming Sundays Selector */}
        <div
          role="radiogroup"
          aria-label="Select upcoming Sunday"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
        >
          {sundays.map((sunday, index) => {
            const isSelected = sunday === selectedSunday;
            const filled = getFilledCount(sunday);
            const open = totalSlotsPerSunday - filled;
            return (
              <button
                key={sunday}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectSunday(sunday)}
                className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] ${
                  isSelected
                    ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#1C1917] hover:bg-[#F3EFE6]'
                }`}
              >
                <span
                  className={`text-xs font-medium ${
                    isSelected ? 'text-white/85' : 'text-[#57534E]'
                  }`}
                >
                  {index === 0 ? 'Next Sunday' : `Sunday ${index + 1}`}
                </span>
                <span className="mt-0.5 text-base font-bold tabular-nums">
                  {formatShortSunday(sunday)}
                </span>
                <span
                  className={`mt-0.5 text-xs tabular-nums ${
                    isSelected
                      ? 'text-white/90'
                      : open > 0
                        ? 'font-semibold text-[#B45309]'
                        : 'text-[#15803D]'
                  }`}
                >
                  {open > 0 ? `${open} open` : 'Complete'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Sunday Banner Title */}
      <div className="border-b border-[#E5E0D5] pb-3">
        <h2 className="text-lg font-semibold text-[#1C1917] sm:text-xl">
          {formatFullSunday(selectedSunday)}
        </h2>
      </div>

      {/* 2 Services x 5 Roles Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {SERVICES.map((service) => {
          const serviceFilled = ROLES.filter(
            (role) => assignments[makeSlotKey(selectedSunday, service, role)]
          ).length;

          return (
            <div
              key={service}
              className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white"
            >
              {/* Service Header */}
              <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-[#FAF8F4] px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-[#1C1917]">
                    {service} Service
                  </h3>
                  <p className="text-sm text-[#57534E] tabular-nums">
                    {SERVICE_TIMES[service]}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#57534E] tabular-nums">
                  {serviceFilled}/{ROLES.length} filled
                </span>
              </div>

              {/* 5 Role Rows */}
              <div className="divide-y divide-[#EFECE4]">
                {ROLES.map((role) => {
                  const key = makeSlotKey(selectedSunday, service, role);
                  const volunteerId = assignments[key];
                  const volunteer = volunteerId ? volunteersById[volunteerId] : null;
                  const isEmpty = !volunteer;
                  const hasUnavailableConflict = Boolean(
                    volunteer && volunteer.unavailableDates.includes(selectedSunday)
                  );

                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() =>
                        onSelectSlot({
                          sunday: selectedSunday,
                          service,
                          role,
                        })
                      }
                      className={`group flex min-h-[68px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8B1E24] ${
                        isEmpty
                          ? 'bg-[#FFFBEB] hover:bg-[#FEF3C7]'
                          : hasUnavailableConflict
                            ? 'bg-[#FEF2F2] hover:bg-[#FEE2E2]'
                            : 'bg-white hover:bg-[#F7F4ED]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-[#57534E]">
                          {role}
                        </div>

                        {isEmpty ? (
                          <div className="mt-1 flex items-center gap-2 text-base font-bold text-[#B45309]">
                            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Empty slot — Tap to assign</span>
                          </div>
                        ) : (
                          <div className="mt-1">
                            <div className="text-base font-semibold text-[#1C1917]">
                              {volunteer.name}
                            </div>
                            {hasUnavailableConflict && (
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                                <AlertTriangle
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Marked unavailable for this Sunday</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                            isEmpty
                              ? 'border border-[#F59E0B] bg-white text-[#92400E] group-hover:bg-[#FFFBEB]'
                              : 'text-[#57534E] group-hover:text-[#1C1917]'
                          }`}
                        >
                          {isEmpty ? 'Assign' : 'Change'}
                        </span>
                        <ChevronRight
                          className={`h-5 w-5 ${
                            isEmpty ? 'text-[#B45309]' : 'text-[#A8A29E]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
