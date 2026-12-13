import {
  DISH_MAP,
  DayOption,
  PaymentMethod,
  PeriodFilter,
  PickupSlot,
  ReservationRecord,
} from '../data/campusBiteData';

interface SlotReservationViewProps {
  day: DayOption;
  period: PeriodFilter;
  selectedSlotId: string;
  slots: PickupSlot[];
  cart: Record<string, number>;
  paymentMethod: PaymentMethod;
  toastMessage: string | null;
  confirmedReservation: ReservationRecord | null;
  onSelectDay: (day: DayOption) => void;
  onSelectPeriod: (period: PeriodFilter) => void;
  onSelectSlot: (slotId: string) => void;
  onSelectPaymentMethod: (method: PaymentMethod) => void;
  onUpdateCartQty: (dishId: string, delta: number) => void;
  onConfirmSlot: () => void;
  onGoToMenu: () => void;
  onViewToken: () => void;
}

export function SlotReservationView({
  day,
  period,
  selectedSlotId,
  slots,
  cart,
  paymentMethod,
  toastMessage,
  confirmedReservation,
  onSelectDay,
  onSelectPeriod,
  onSelectSlot,
  onSelectPaymentMethod,
  onUpdateCartQty,
  onConfirmSlot,
  onGoToMenu,
  onViewToken,
}: SlotReservationViewProps) {
  const filteredSlots = slots.filter(
    (s) => period === 'All' || s.period === period
  );

  const activeSlot =
    slots.find((s) => s.id === selectedSlotId && s.status !== 'Full') ||
    slots.find((s) => s.status !== 'Full') ||
    slots[0];

  const cartEntries = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && Boolean(DISH_MAP[id]))
    .map(([id, qty]) => ({ dish: DISH_MAP[id], qty }));

  const orderTotal = cartEntries.reduce(
    (sum, item) => sum + item.dish.price * item.qty,
    0
  );

  // Build concise counter pickup description matching the Stitch copy
  const uniqueCounters = Array.from(
    new Map(
      cartEntries.map((entry) => [
        entry.dish.counter,
        `${entry.dish.counter} (Window ${entry.dish.windowNumber})`,
      ])
    ).values()
  );

  const counterDescription =
    uniqueCounters.length === 0
      ? 'Add items from the menu to see your assigned Express Pickup window.'
      : uniqueCounters.length === 1
        ? `${uniqueCounters[0]} — show your Order Token at the pickup shelf.`
        : `${uniqueCounters.slice(0, -1).join(', ')} and ${uniqueCounters[uniqueCounters.length - 1]} — show your Order Token at the pickup shelf.`;

  const summaryNoteColor =
    activeSlot.status === 'Fast'
      ? 'text-warning'
      : activeSlot.status === 'Full'
        ? 'text-light-on-surface-variant'
        : 'text-success';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-12 gap-8 items-start">
      {/* Left 8 Columns: Slot Selection */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg text-light-on-surface [text-wrap:balance]">
              Reserve a Pickup Slot
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pick a 15-minute window between classes so your tray is hot and ready at the express counter.
            </p>
          </div>

          <div
            id="desktop-day-tabs"
            role="group"
            aria-label="Select pickup day"
            className="inline-grid grid-cols-2 gap-1.5 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant shrink-0"
          >
            {(['Today', 'Tomorrow'] as DayOption[]).map((option) => {
              const active = day === option;
              const label =
                option === 'Today' ? 'Today, Dec 12' : 'Tomorrow, Dec 13';
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectDay(option)}
                  className={`py-2 px-4 rounded-sm font-body text-label-lg whitespace-nowrap transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Period Filter Chips */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div
            id="desktop-period-chips"
            role="group"
            aria-label="Filter pickup windows by time of day"
            className="flex flex-wrap items-center gap-2"
          >
            {(
              [
                { value: 'All', label: 'All Windows' },
                { value: 'Lunch', label: 'Lunch Rush' },
                { value: 'Evening', label: 'Evening Chai' },
              ] as Array<{ value: PeriodFilter; label: string }>
            ).map((chip) => {
              const active = period === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPeriod(chip.value)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-body text-label-md whitespace-nowrap transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-body text-body-sm text-light-on-surface-variant">
            Max 25 orders per 15-min window
          </span>
        </section>

        {/* Slot Grid */}
        <section aria-label="Pickup time slots">
          <div
            id="desktop-slot-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch"
          >
            {filteredSlots.map((slot) => {
              const isFull = slot.status === 'Full';
              const isSelected = slot.id === activeSlot.id && !isFull;

              const badgeClass =
                slot.status === 'Fast'
                  ? 'bg-warning-container text-on-warning-container'
                  : isFull
                    ? 'bg-light-surface-container-highest text-light-on-surface-variant'
                    : 'bg-success-container text-on-success-container';

              const badgeLabel =
                slot.status === 'Fast'
                  ? 'Filling Fast'
                  : isFull
                    ? 'Full'
                    : 'Available';

              const cardClasses = isSelected
                ? 'h-full rounded-lg bg-light-surface-container-lowest border-2 border-light-primary p-4 shadow-sm flex flex-col justify-between gap-3 cursor-pointer'
                : isFull
                  ? 'h-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 opacity-60 flex flex-col justify-between gap-3 cursor-not-allowed'
                  : 'h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 hover:bg-light-surface-container-low transition-colors duration-100 flex flex-col justify-between gap-3 cursor-pointer';

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  aria-disabled={isFull}
                  aria-pressed={isSelected}
                  onClick={() => !isFull && onSelectSlot(slot.id)}
                  className={`text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${cardClasses}`}
                >
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="flex items-center gap-2.5">
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            check
                          </span>
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-light-outline-variant shrink-0" />
                      )}
                      <span className="font-body text-title-md text-light-on-surface tabular-nums">
                        {slot.range}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full font-body text-label-sm whitespace-nowrap ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant pl-7 tabular-nums">
                    {slot.note}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Counter Pickup Guide */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                storefront
              </span>
            </div>
            <div>
              <h2 className="font-body text-title-md text-light-on-surface">
                Express Counter Pickup
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {counterDescription}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center shrink-0 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-label-md text-light-on-surface whitespace-nowrap">
            Block B Ground Floor
          </span>
        </section>
      </div>

      {/* Right 4 Columns: Reservation Summary */}
      <aside className="col-span-12 lg:col-span-4 sticky top-20 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 shadow-sm flex flex-col gap-4">
        <header className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[20px] text-light-primary"
              aria-hidden="true"
            >
              event_available
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Slot Summary
            </h2>
          </div>
          <span
            id="desktop-summary-day"
            className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-body text-label-md whitespace-nowrap"
          >
            {day}
          </span>
        </header>

        <div className="rounded-md bg-light-surface-container-low p-3.5 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Selected Window
          </span>
          <span
            id="desktop-summary-range"
            className="font-headline text-headline-sm text-light-on-surface tabular-nums"
          >
            {activeSlot.range}
          </span>
          <span
            id="desktop-summary-note"
            className={`font-body text-body-sm tabular-nums ${summaryNoteColor}`}
          >
            {activeSlot.note}
          </span>
        </div>

        {/* Tray Preview */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Tray Items
            </span>
            <button
              type="button"
              onClick={onGoToMenu}
              className="font-body text-label-md text-light-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              + Edit Menu Items
            </button>
          </div>

          {cartEntries.length === 0 ? (
            <div className="rounded-md border border-dashed border-light-outline-variant p-4 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Your pickup tray is empty.
              </p>
              <button
                type="button"
                onClick={onGoToMenu}
                className="px-3 py-1.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-label-md text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                Browse Campus Menu
              </button>
            </div>
          ) : (
            <div id="desktop-tray-preview" className="flex flex-col gap-2">
              {cartEntries.map(({ dish, qty }) => (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-2 text-body-sm font-body"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="inline-flex items-center rounded-sm border border-light-outline-variant bg-light-surface-container-low shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${dish.name}`}
                        onClick={() => onUpdateCartQty(dish.id, -1)}
                        className="w-6 h-6 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-1.5 font-body text-label-md text-light-on-surface tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${dish.name}`}
                        onClick={() => onUpdateCartQty(dish.id, 1)}
                        className="w-6 h-6 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-light-on-surface truncate">
                      {dish.name}
                    </span>
                  </div>
                  <span className="text-light-on-surface-variant tabular-nums shrink-0">
                    ₹{qty * dish.price}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reservation Confirmation Banner */}
        {toastMessage && (
          <div
            id="desktop-slot-toast"
            role="status"
            className="rounded-md bg-success-container text-on-success-container border border-success p-3 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[18px] shrink-0"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span id="desktop-toast-text" className="font-body text-label-md">
                {toastMessage}
              </span>
            </div>
            {confirmedReservation && (
              <button
                type="button"
                onClick={onViewToken}
                className="self-start inline-flex items-center gap-1.5 text-label-md font-semibold underline hover:opacity-80 cursor-pointer"
              >
                <span>View Order Token</span>
                <span className="font-mono tabular-nums">
                  {confirmedReservation.tokenCode}
                </span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
            )}
          </div>
        )}

        {/* Payment Method Selection */}
        <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Payment Method
          </span>
          <div
            role="radiogroup"
            aria-label="Choose payment method"
            className="grid grid-cols-2 gap-2"
          >
            <button
              type="button"
              role="radio"
              aria-checked={paymentMethod === 'UPI'}
              onClick={() => onSelectPaymentMethod('UPI')}
              className={`p-2.5 rounded-md text-left flex flex-col gap-0.5 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                paymentMethod === 'UPI'
                  ? 'bg-light-surface-container-low border-2 border-light-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  UPI Pay
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-light-primary"
                  aria-hidden="true"
                >
                  qr_code_2
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                GPay, PhonePe, QR
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={paymentMethod === 'Counter'}
              onClick={() => onSelectPaymentMethod('Counter')}
              className={`p-2.5 rounded-md text-left flex flex-col gap-0.5 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                paymentMethod === 'Counter'
                  ? 'bg-light-surface-container-low border-2 border-light-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  At Counter
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  storefront
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Pay on pickup
              </span>
            </button>
          </div>
        </div>

        <footer className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Order Total
            </span>
            <span
              id="desktop-summary-total"
              className="font-body text-title-md text-light-on-surface tabular-nums"
            >
              ₹{orderTotal}
            </span>
          </div>
          <button
            id="desktop-confirm-slot-btn"
            type="button"
            disabled={cartEntries.length === 0}
            onClick={onConfirmSlot}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {paymentMethod === 'UPI' ? 'qr_code_2' : 'check_circle'}
            </span>
            <span className="font-body text-label-lg whitespace-nowrap tabular-nums">
              {paymentMethod === 'UPI'
                ? `Pay ₹${orderTotal} via UPI`
                : 'Confirm Pickup Slot'}
            </span>
          </button>
        </footer>
      </aside>
    </main>
  );
}
