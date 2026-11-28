import { useMemo, useState } from 'react';
import { AssignVolunteerModal } from './components/AssignVolunteerModal';
import { MyAvailability } from './components/MyAvailability';
import { TopNav } from './components/TopNav';
import { VolunteerList } from './components/VolunteerList';
import { WeeklyRoster } from './components/WeeklyRoster';
import {
  createInitialAssignments,
  createInitialVolunteers,
  getUpcomingSundays,
  makeSlotKey,
} from './data/sampleData';
import {
  ActiveSlot,
  AppMode,
  CoordinatorTab,
  RosterAssignments,
  Volunteer,
} from './types';

export default function App() {
  const sundays = useMemo(() => getUpcomingSundays(4), []);

  const [mode, setMode] = useState<AppMode>('coordinator');
  const [coordinatorTab, setCoordinatorTab] = useState<CoordinatorTab>('roster');
  const [selectedSunday, setSelectedSunday] = useState<string>(sundays[0]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(() =>
    createInitialVolunteers(sundays)
  );
  const [assignments, setAssignments] = useState<RosterAssignments>(() =>
    createInitialAssignments(sundays)
  );
  const [activeSlot, setActiveSlot] = useState<ActiveSlot | null>(null);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<string>('v1');

  const volunteersById = useMemo(() => {
    const map: Record<string, Volunteer> = {};
    for (const v of volunteers) {
      map[v.id] = v;
    }
    return map;
  }, [volunteers]);

  const handleAssignVolunteer = (volunteerId: string) => {
    if (!activeSlot) return;
    const key = makeSlotKey(
      activeSlot.sunday,
      activeSlot.service,
      activeSlot.role
    );
    setAssignments((prev) => ({
      ...prev,
      [key]: volunteerId,
    }));
    setActiveSlot(null);
  };

  const handleClearSlot = () => {
    if (!activeSlot) return;
    const key = makeSlotKey(
      activeSlot.sunday,
      activeSlot.service,
      activeSlot.role
    );
    setAssignments((prev) => ({
      ...prev,
      [key]: null,
    }));
    setActiveSlot(null);
  };

  const handleToggleUnavailableDate = (volunteerId: string, isoDate: string) => {
    setVolunteers((prev) =>
      prev.map((v) => {
        if (v.id !== volunteerId) return v;
        const exists = v.unavailableDates.includes(isoDate);
        return {
          ...v,
          unavailableDates: exists
            ? v.unavailableDates.filter((d) => d !== isoDate)
            : [...v.unavailableDates, isoDate],
        };
      })
    );
  };

  const handleModeChange = (nextMode: AppMode) => {
    setMode(nextMode);
    setActiveSlot(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C1917]">
      <TopNav mode={mode} onModeChange={handleModeChange} />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {mode === 'coordinator' ? (
          <div className="space-y-6">
            {/* Coordinator Screen Switcher */}
            <div
              role="tablist"
              aria-label="Coordinator screens"
              className="flex items-center gap-2 border-b border-[#E5E0D5] pb-4"
            >
              <button
                type="button"
                role="tab"
                aria-selected={coordinatorTab === 'roster'}
                onClick={() => setCoordinatorTab('roster')}
                className={`min-h-[46px] rounded-xl px-5 py-2.5 text-base font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] ${
                  coordinatorTab === 'roster'
                    ? 'bg-[#1C1917] text-white'
                    : 'border border-[#E5E0D5] bg-white text-[#44403C] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
                }`}
              >
                Weekly Roster
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={coordinatorTab === 'volunteers'}
                onClick={() => setCoordinatorTab('volunteers')}
                className={`min-h-[46px] rounded-xl px-5 py-2.5 text-base font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] ${
                  coordinatorTab === 'volunteers'
                    ? 'bg-[#1C1917] text-white'
                    : 'border border-[#E5E0D5] bg-white text-[#44403C] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
                }`}
              >
                Volunteer List
              </button>
            </div>

            {coordinatorTab === 'roster' ? (
              <WeeklyRoster
                sundays={sundays}
                selectedSunday={selectedSunday}
                onSelectSunday={setSelectedSunday}
                assignments={assignments}
                volunteersById={volunteersById}
                onSelectSlot={setActiveSlot}
              />
            ) : (
              <VolunteerList
                volunteers={volunteers}
                volunteersById={volunteersById}
                assignments={assignments}
                sundays={sundays}
                selectedSunday={selectedSunday}
              />
            )}
          </div>
        ) : (
          <MyAvailability
            volunteers={volunteers}
            selectedVolunteerId={selectedVolunteerId}
            onSelectVolunteerId={setSelectedVolunteerId}
            onToggleUnavailableDate={handleToggleUnavailableDate}
            assignments={assignments}
            sundays={sundays}
          />
        )}
      </main>

      <AssignVolunteerModal
        activeSlot={activeSlot}
        volunteers={volunteers}
        volunteersById={volunteersById}
        assignments={assignments}
        onAssign={handleAssignVolunteer}
        onClearSlot={handleClearSlot}
        onClose={() => setActiveSlot(null)}
      />
    </div>
  );
}
