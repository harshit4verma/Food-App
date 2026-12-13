import { ReservationRecord, STUDENT_PROFILE } from '../data/campusBiteData';

interface OrderTokenViewProps {
  reservation: ReservationRecord;
  onChangeSlot: () => void;
  onOrderMore: () => void;
}

export function OrderTokenView({
  reservation,
  onChangeSlot,
  onOrderMore,
}: OrderTokenViewProps) {
  const countersMap = new Map<string, { counter: string; windowNumber: number; items: string[] }>();
  reservation.items.forEach((item) => {
    const existing = countersMap.get(item.counter);
    if (existing) {
      existing.items.push(`${item.qty}× ${item.name}`);
    } else {
      countersMap.set(item.counter, {
        counter: item.counter,
        windowNumber: item.windowNumber,
        items: [`${item.qty}× ${item.name}`],
      });
    }
  });

  const counterGroups = Array.from(countersMap.values());

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-lg text-light-on-surface">
            Express Pickup Token
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Show this token at Block B Ground Floor during your reserved 15-minute window.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-success-container text-on-success-container font-body text-label-md">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            check_circle
          </span>
          <span>
            {reservation.paymentStatus === 'Paid'
              ? 'Paid via UPI · Slot Confirmed'
              : 'Slot Confirmed'}
          </span>
        </span>
      </section>

      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Token Pass Block */}
        <div className="md:col-span-5 rounded-md bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col items-center text-center gap-4">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Order Token
          </span>
          <div className="px-5 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="font-mono text-mono-lg text-light-primary tabular-nums">
              {reservation.tokenCode}
            </span>
          </div>

          {/* Crisp geometric pickup verification pattern */}
          <svg
            width="132"
            height="44"
            viewBox="0 0 132 44"
            fill="none"
            aria-hidden="true"
            className="text-light-on-surface"
          >
            <rect x="2" y="4" width="4" height="36" fill="currentColor" />
            <rect x="10" y="4" width="2" height="36" fill="currentColor" />
            <rect x="16" y="4" width="6" height="36" fill="currentColor" />
            <rect x="26" y="4" width="2" height="36" fill="currentColor" />
            <rect x="32" y="4" width="4" height="36" fill="currentColor" />
            <rect x="42" y="4" width="6" height="36" fill="currentColor" />
            <rect x="52" y="4" width="2" height="36" fill="currentColor" />
            <rect x="58" y="4" width="4" height="36" fill="currentColor" />
            <rect x="68" y="4" width="6" height="36" fill="currentColor" />
            <rect x="78" y="4" width="2" height="36" fill="currentColor" />
            <rect x="84" y="4" width="4" height="36" fill="currentColor" />
            <rect x="94" y="4" width="2" height="36" fill="currentColor" />
            <rect x="100" y="4" width="6" height="36" fill="currentColor" />
            <rect x="110" y="4" width="4" height="36" fill="currentColor" />
            <rect x="118" y="4" width="2" height="36" fill="currentColor" />
            <rect x="124" y="4" width="6" height="36" fill="currentColor" />
          </svg>

          <div className="w-full border-t border-light-outline-variant pt-3 flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              {STUDENT_PROFILE.fullName}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Roll {STUDENT_PROFILE.rollNo} · Block B Express
            </span>
          </div>
        </div>

        {/* Window & Counter Details */}
        <div className="md:col-span-7 flex flex-col gap-5">
          <div className="rounded-md bg-light-surface-container-low p-4 flex items-center justify-between gap-4">
            <div>
              <span className="block font-body text-body-sm text-light-on-surface-variant">
                Reserved Window ({reservation.day === 'Today' ? 'Today, Dec 12' : 'Tomorrow, Dec 13'})
              </span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {reservation.slotRange}
              </span>
            </div>
            <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">
              event_available
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-body text-label-lg text-light-on-surface">
              Pickup Windows
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {counterGroups.map((group) => (
                <div
                  key={group.counter}
                  className="rounded-md border border-light-outline-variant p-3 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-md text-light-on-surface">
                      {group.counter}
                    </span>
                    <span className="font-mono text-label-sm text-light-primary">
                      Window {group.windowNumber}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {group.items.join(', ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {reservation.paymentStatus === 'Paid' && (
            <div className="rounded-md bg-success-container/60 border border-success/30 p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[18px] text-on-success-container"
                  aria-hidden="true"
                >
                  verified
                </span>
                <div className="flex flex-col">
                  <span className="font-body text-label-md text-on-success-container">
                    {reservation.paymentLabel || 'Paid via UPI'}
                  </span>
                  {reservation.upiId && (
                    <span className="font-mono text-body-sm text-on-success-container/80">
                      {reservation.upiId}
                    </span>
                  )}
                </div>
              </div>
              {reservation.utrNumber && (
                <span className="font-mono text-label-sm text-on-success-container tabular-nums">
                  UTR {reservation.utrNumber}
                </span>
              )}
            </div>
          )}

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
            {reservation.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between font-body text-body-sm"
              >
                <span className="text-light-on-surface">
                  {item.qty}× {item.name}
                </span>
                <span className="text-light-on-surface-variant tabular-nums">
                  ₹{item.qty * item.price}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-body text-title-md text-light-on-surface">
                  {reservation.paymentStatus === 'Paid'
                    ? 'Paid via UPI'
                    : 'Total Due at Counter'}
                </span>
                {reservation.paymentStatus === 'Paid' && (
                  <span className="font-body text-body-sm text-success">
                    ₹0 due at pickup counter
                  </span>
                )}
              </div>
              <span className="font-body text-title-md text-light-on-surface tabular-nums">
                ₹{reservation.total}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onChangeSlot}
              className="px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-lg transition-colors cursor-pointer"
            >
              Change Pickup Slot
            </button>
            <button
              type="button"
              onClick={onOrderMore}
              className="px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
