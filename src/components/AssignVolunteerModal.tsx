import { useEffect } from 'react';
import {
  AlertTriangle,
  CalendarX2,
  Check,
  CheckCircle2,
  Users,
  X,
} from 'lucide-react';
import { formatFullSunday, makeSlotKey } from '../data/sampleData';
import { ActiveSlot, RosterAssignments, Volunteer } from '../types';
import {
  getMonthlyServeCount,
  getVolunteerIdsServingOnDate,
} from '../utils/rosterHelpers';

interface AssignVolunteerModalProps {
  activeSlot: ActiveSlot | null;
  volunteers: Volunteer[];
  volunteersById: Record<string, Volunteer>;
  assignments: RosterAssignments;
  onAssign: (volunteerId: string) => void;
  onClearSlot: () => void;
  onClose: () => void;
}

export function AssignVolunteerModal({
  activeSlot,
  volunteers,
  volunteersById,
  assignments,
  onAssign,
  onClearSlot,
  onClose,
}: AssignVolunteerModalProps) {
  useEffect(() => {
    if (!activeSlot) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlot, onClose]);

  if (!activeSlot) return null;

  const { sunday, service, role } = activeSlot;
  const currentKey = makeSlotKey(sunday, service, role);
  const currentVolunteerId = assignments[currentKey];
  const currentVolunteer = currentVolunteerId
    ? volunteersById[currentVolunteerId]
    : null;

  const yearMonth = sunday.slice(0, 7); // YYYY-MM
  const servingOtherSlotsToday = getVolunteerIdsServingOnDate(
    assignments,
    sunday,
    { service, role }
  );
  const servingAnywhereToday = getVolunteerIdsServingOnDate(assignments, sunday);

  const willingVolunteers = volunteers.filter((v) =>
    v.willingRoles.includes(role)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C1917]/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[#E5E0D5] bg-[#FAF8F4] shadow-xl sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] bg-white px-5 py-4">
          <div>
            <h2
              id="assign-modal-title"
              className="text-xl font-bold text-[#1C1917]"
            >
              Assign {role}
            </h2>
            <p className="mt-0.5 text-sm text-[#57534E]">
              {service} Service · {formatFullSunday(sunday)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close volunteer picker"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-white text-[#44403C] transition-colors hover:bg-[#F3EFE6] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Currently Assigned Bar (if slot is filled) */}
        {currentVolunteer && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] bg-[#F3EFE6] px-5 py-3">
            <div className="text-sm text-[#1C1917]">
              Currently assigned:{' '}
              <span className="font-bold">{currentVolunteer.name}</span>
            </div>
            <button
              type="button"
              onClick={onClearSlot}
              className="min-h-[44px] rounded-lg border border-[#D6CFC2] bg-white px-4 py-2 text-sm font-semibold text-[#8B1E24] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24]"
            >
              Remove from slot
            </button>
          </div>
        )}

        {/* Scrollable Volunteer List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <p className="mb-3 text-sm font-medium text-[#57534E]">
            Volunteers willing to serve as {role} ({willingVolunteers.length})
          </p>

          <div className="divide-y divide-[#E5E0D5] overflow-hidden rounded-xl border border-[#E5E0D5] bg-white">
            {willingVolunteers.map((volunteer) => {
              const isSelected = volunteer.id === currentVolunteerId;
              const isUnavailable = volunteer.unavailableDates.includes(sunday);
              const isAlreadyServingToday = servingOtherSlotsToday.has(
                volunteer.id
              );
              const monthlyCount = getMonthlyServeCount(
                assignments,
                volunteer.id,
                yearMonth
              );
              const spouse = volunteer.spouseId
                ? volunteersById[volunteer.spouseId]
                : null;
              const isSpouseServingToday = spouse
                ? servingAnywhereToday.has(spouse.id)
                : false;

              return (
                <button
                  key={volunteer.id}
                  type="button"
                  onClick={() => onAssign(volunteer.id)}
                  className={`flex min-h-[72px] w-full items-start justify-between gap-4 px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8B1E24] ${
                    isSelected
                      ? 'bg-[#F3EFE6]'
                      : isUnavailable || isAlreadyServingToday
                        ? 'bg-[#FFFDF7] hover:bg-[#FEF3C7]/45'
                        : 'bg-white hover:bg-[#F7F4ED]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#1C1917]">
                        {volunteer.name}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E24]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Currently assigned
                        </span>
                      )}
                    </div>

                    {/* Warnings & Context Lines */}
                    <div className="space-y-1 text-sm">
                      {isUnavailable && (
                        <div className="flex items-center gap-1.5 font-semibold text-[#B91C1C]">
                          <CalendarX2
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Unavailable this date</span>
                        </div>
                      )}

                      {isAlreadyServingToday && (
                        <div className="flex items-center gap-1.5 font-semibold text-[#B45309]">
                          <AlertTriangle
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Already serving this day</span>
                        </div>
                      )}

                      <div className="text-[#57534E] tabular-nums">
                        Served {monthlyCount}{' '}
                        {monthlyCount === 1 ? 'time' : 'times'} this month
                      </div>

                      {spouse && (
                        <div
                          className={`flex items-center gap-1.5 font-medium ${
                            isSpouseServingToday
                              ? 'text-[#15803D]'
                              : 'text-[#57534E]'
                          }`}
                        >
                          {isSpouseServingToday ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Users
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            Spouse ({spouse.name}){' '}
                            {isSpouseServingToday
                              ? 'is serving today'
                              : 'is not serving today'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`mt-0.5 min-h-[40px] shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#8B1E24] text-white'
                        : 'border border-[#D6CFC2] bg-[#FAF8F4] text-[#1C1917]'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
