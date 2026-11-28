import { useState } from 'react';
import {
  formatMonthYear,
  formatShortSunday,
} from '../data/sampleData';
import { RosterAssignments, Volunteer } from '../types';
import { getMonthlyServeCount } from '../utils/rosterHelpers';

interface VolunteerListProps {
  volunteers: Volunteer[];
  volunteersById: Record<string, Volunteer>;
  assignments: RosterAssignments;
  sundays: string[];
  selectedSunday: string;
}

export function VolunteerList({
  volunteers,
  volunteersById,
  assignments,
  sundays,
  selectedSunday,
}: VolunteerListProps) {
  const uniqueMonths = Array.from(
    new Set(sundays.map((s) => s.slice(0, 7)))
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(
    selectedSunday.slice(0, 7)
  );

  const activeMonth = uniqueMonths.includes(selectedMonth)
    ? selectedMonth
    : uniqueMonths[0];

  const activeMonthLabel = formatMonthYear(`${activeMonth}-01`);

  return (
    <section aria-labelledby="volunteer-list-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="volunteer-list-heading"
            className="text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl"
          >
            Volunteer List
          </h1>
          <p className="mt-1 text-base text-[#57534E]">
            All {volunteers.length} church volunteers, their willing roles, unavailable dates, and times served in {activeMonthLabel}.
          </p>
        </div>

        {uniqueMonths.length > 1 && (
          <div
            role="group"
            aria-label="Month for service count"
            className="flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-[#F3EFE6] p-1 self-start sm:self-auto"
          >
            {uniqueMonths.map((ym) => {
              const isSelected = ym === activeMonth;
              return (
                <button
                  key={ym}
                  type="button"
                  onClick={() => setSelectedMonth(ym)}
                  className={`min-h-[44px] rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] ${
                    isSelected
                      ? 'bg-[#8B1E24] text-white'
                      : 'text-[#44403C] hover:bg-white/70 hover:text-[#1C1917]'
                  }`}
                >
                  {formatMonthYear(`${ym}-01`)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E0D5] bg-[#FAF8F4] text-sm font-semibold text-[#57534E]">
              <th scope="col" className="px-5 py-3.5">
                Volunteer
              </th>
              <th scope="col" className="px-5 py-3.5">
                Willing Roles
              </th>
              <th scope="col" className="px-5 py-3.5">
                Unavailable Dates
              </th>
              <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                Times Served ({activeMonthLabel})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4] text-sm">
            {volunteers.map((volunteer) => {
              const spouse = volunteer.spouseId
                ? volunteersById[volunteer.spouseId]
                : null;
              const sortedUnavailable = [...volunteer.unavailableDates].sort();
              const serveCount = getMonthlyServeCount(
                assignments,
                volunteer.id,
                activeMonth
              );

              return (
                <tr
                  key={volunteer.id}
                  className="transition-colors hover:bg-[#FAF8F4]"
                >
                  <td className="px-5 py-4 align-top">
                    <div className="text-base font-semibold text-[#1C1917]">
                      {volunteer.name}
                    </div>
                    {spouse && (
                      <div className="mt-0.5 text-xs text-[#57534E]">
                        Spouse: {spouse.name}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4 align-top text-[#1C1917]">
                    {volunteer.willingRoles.join(' · ')}
                  </td>
                  <td className="px-5 py-4 align-top tabular-nums">
                    {sortedUnavailable.length > 0 ? (
                      <span className="font-medium text-[#B91C1C]">
                        {sortedUnavailable.map(formatShortSunday).join(', ')}
                      </span>
                    ) : (
                      <span className="text-[#78716C]">None marked</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right align-top text-base font-bold text-[#1C1917] tabular-nums">
                    {serveCount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="divide-y divide-[#E5E0D5] overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white md:hidden">
        {volunteers.map((volunteer) => {
          const spouse = volunteer.spouseId
            ? volunteersById[volunteer.spouseId]
            : null;
          const sortedUnavailable = [...volunteer.unavailableDates].sort();
          const serveCount = getMonthlyServeCount(
            assignments,
            volunteer.id,
            activeMonth
          );

          return (
            <div key={volunteer.id} className="space-y-2 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-base font-bold text-[#1C1917]">
                    {volunteer.name}
                  </div>
                  {spouse && (
                    <div className="text-xs text-[#57534E]">
                      Spouse: {spouse.name}
                    </div>
                  )}
                </div>
                <div className="text-right text-sm font-bold text-[#1C1917] tabular-nums whitespace-nowrap">
                  {serveCount} {serveCount === 1 ? 'time' : 'times'}
                </div>
              </div>

              <div className="text-sm text-[#44403C]">
                <span className="font-medium text-[#57534E]">Roles: </span>
                {volunteer.willingRoles.join(' · ')}
              </div>

              <div className="text-sm tabular-nums">
                <span className="font-medium text-[#57534E]">Unavailable: </span>
                {sortedUnavailable.length > 0 ? (
                  <span className="font-medium text-[#B91C1C]">
                    {sortedUnavailable.map(formatShortSunday).join(', ')}
                  </span>
                ) : (
                  <span className="text-[#78716C]">None marked</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
