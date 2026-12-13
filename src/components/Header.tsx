import { useState } from 'react';
import { AppView, ReservationRecord, STUDENT_PROFILE } from '../data/campusBiteData';

interface HeaderProps {
  activeView: AppView;
  selectedSlotId: string;
  totalItems: number;
  confirmedReservation: ReservationRecord | null;
  onNavigate: (view: AppView) => void;
}

export function Header({
  activeView,
  selectedSlotId,
  totalItems,
  confirmedReservation,
  onNavigate,
}: HeaderProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleBackAction = () => {
    if (activeView === 'slots') {
      onNavigate('menu');
    } else {
      onNavigate('slots');
    }
  };

  const backLabel =
    activeView === 'slots'
      ? 'Back to Menu'
      : activeView === 'menu'
        ? 'Reserve Slot'
        : 'Back to Slots';

  const backIcon = activeView === 'menu' ? 'schedule' : 'arrow_back';

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <button
            type="button"
            onClick={handleBackAction}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors duration-100 font-body text-label-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {backIcon}
            </span>
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('slots')}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
          >
            <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                restaurant
              </span>
            </div>
            <div className="min-w-0">
              <span className="block font-headline text-headline-sm text-light-on-surface leading-tight whitespace-nowrap">
                CampusBite
              </span>
              <span className="hidden sm:block font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                North Campus • Block B
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {confirmedReservation && activeView !== 'token' && (
            <button
              type="button"
              onClick={() => onNavigate('token')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-container text-on-success-container hover:opacity-90 transition-opacity font-body text-label-md whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                confirmation_number
              </span>
              <span className="font-mono tabular-nums">{confirmedReservation.tokenCode}</span>
            </button>
          )}

          {activeView === 'menu' ? (
            <button
              type="button"
              onClick={() => onNavigate('slots')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                shopping_bag
              </span>
              <span className="tabular-nums">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('slots')}
              title="Selected pickup window"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                schedule
              </span>
              <span id="desktop-header-slot" className="tabular-nums">
                {selectedSlotId}
              </span>
            </button>
          )}

          <div className="flex items-center gap-2">
            {!avatarFailed ? (
              <img
                src={STUDENT_PROFILE.avatarUrl}
                alt={`${STUDENT_PROFILE.fullName} profile`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-full object-cover border border-light-outline-variant shrink-0"
              />
            ) : (
              <div
                aria-label={`${STUDENT_PROFILE.fullName} profile`}
                className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary border border-light-outline-variant flex items-center justify-center font-headline text-label-md shrink-0"
              >
                AS
              </div>
            )}
            <span className="hidden sm:inline font-body text-label-lg text-light-on-surface whitespace-nowrap">
              {STUDENT_PROFILE.name}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
