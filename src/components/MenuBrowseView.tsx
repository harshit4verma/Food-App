import { useState } from 'react';
import {
  DISHES,
  DISH_MAP,
  DayOption,
  Dish,
  PickupSlot,
} from '../data/campusBiteData';

interface MenuBrowseViewProps {
  cart: Record<string, number>;
  day: DayOption;
  selectedSlot: PickupSlot;
  onUpdateCartQty: (dishId: string, delta: number) => void;
  onProceedToSlots: () => void;
}

type CounterFilter =
  | 'All Counters'
  | 'South Express'
  | 'Grill House'
  | 'Chai Tapri'
  | 'Main Canteen';

const COUNTER_TABS: CounterFilter[] = [
  'All Counters',
  'South Express',
  'Grill House',
  'Chai Tapri',
  'Main Canteen',
];

function DishImage({ dish }: { dish: Dish }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full aspect-[4/3] bg-light-surface-container flex flex-col items-center justify-center gap-2 text-light-on-surface-variant p-4">
        <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
          restaurant_menu
        </span>
        <span className="font-body text-label-md text-center">{dish.name}</span>
      </div>
    );
  }

  return (
    <img
      src={dish.image}
      alt={dish.name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full aspect-[4/3] object-cover"
    />
  );
}

export function MenuBrowseView({
  cart,
  day,
  selectedSlot,
  onUpdateCartQty,
  onProceedToSlots,
}: MenuBrowseViewProps) {
  const [counterFilter, setCounterFilter] = useState<CounterFilter>('All Counters');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDishes = DISHES.filter((dish) => {
    const matchesCounter =
      counterFilter === 'All Counters' || dish.counter === counterFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      dish.name.toLowerCase().includes(query) ||
      dish.counter.toLowerCase().includes(query) ||
      dish.description.toLowerCase().includes(query);
    return matchesCounter && matchesSearch;
  });

  const cartEntries = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && Boolean(DISH_MAP[id]))
    .map(([id, qty]) => ({ dish: DISH_MAP[id], qty }));

  const totalItems = cartEntries.reduce((sum, item) => sum + item.qty, 0);
  const orderTotal = cartEntries.reduce(
    (sum, item) => sum + item.dish.price * item.qty,
    0
  );

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-12 gap-8 items-start">
      {/* Left 8 Columns: Campus Express Menu */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg text-light-on-surface [text-wrap:balance]">
              Campus Express Menu
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pre-order freshly made meals from Block B counters and skip the break-time queue.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes or counters..."
              aria-label="Search dishes or counters"
              className="w-full pl-9 pr-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
        </section>

        {/* Counter Filter Tabs */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter menu by canteen counter"
            className="flex flex-wrap items-center gap-2"
          >
            {COUNTER_TABS.map((tab) => {
              const active = counterFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCounterFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-full font-body text-label-md whitespace-nowrap transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </section>

        {/* Dish Grid */}
        {filteredDishes.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center flex flex-col items-center gap-2">
            <span
              className="material-symbols-outlined text-[32px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-body text-title-md text-light-on-surface">
              No dishes match "{searchQuery}"
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCounterFilter('All Counters');
              }}
              className="mt-1 px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section
            aria-label="Campus canteen dishes"
            className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
          >
            {filteredDishes.map((dish) => {
              const qty = cart[dish.id] || 0;
              return (
                <article
                  key={dish.id}
                  className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <DishImage dish={dish} />
                    <div className="p-4 flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-body-sm font-body text-light-on-surface-variant">
                        <span>{dish.counter}</span>
                        <span aria-hidden="true">·</span>
                        <span>Window {dish.windowNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dish.prepMinutes} min prep</span>
                      </div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        {dish.name}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-3">
                    <span className="font-body text-title-md text-light-on-surface tabular-nums">
                      ₹{dish.price}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onUpdateCartQty(dish.id, 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors duration-100 font-body text-label-md whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          add
                        </span>
                        <span>Add to Tray</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center rounded-md bg-light-primary text-light-on-primary">
                        <button
                          type="button"
                          aria-label={`Remove one ${dish.name}`}
                          onClick={() => onUpdateCartQty(dish.id, -1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-light-primary-container rounded-l-md transition-colors cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 font-body text-label-lg tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one more ${dish.name}`}
                          onClick={() => onUpdateCartQty(dish.id, 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-light-primary-container rounded-r-md transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Right 4 Columns: Tray Summary */}
      <aside className="col-span-12 lg:col-span-4 sticky top-20 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 shadow-sm flex flex-col gap-4">
        <header className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[20px] text-light-primary"
              aria-hidden="true"
            >
              shopping_bag
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Your Tray
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-body text-label-md tabular-nums whitespace-nowrap">
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </span>
        </header>

        <div className="rounded-md bg-light-surface-container-low p-3.5 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Pickup Window ({day})
          </span>
          <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
            {selectedSlot.range}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {selectedSlot.note}
          </span>
        </div>

        {cartEntries.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant py-3">
            Select dishes from the menu to build your express pickup tray.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {cartEntries.map(({ dish, qty }) => (
              <div
                key={dish.id}
                className="flex items-center justify-between gap-2 text-body-sm font-body"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-light-on-surface truncate">
                    {qty}× {dish.name}
                  </span>
                </div>
                <span className="text-light-on-surface-variant tabular-nums shrink-0">
                  ₹{qty * dish.price}
                </span>
              </div>
            ))}
          </div>
        )}

        <footer className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Order Total
            </span>
            <span className="font-body text-title-md text-light-on-surface tabular-nums">
              ₹{orderTotal}
            </span>
          </div>
          <button
            type="button"
            disabled={cartEntries.length === 0}
            onClick={onProceedToSlots}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              schedule
            </span>
            <span className="font-body text-label-lg whitespace-nowrap">
              Choose Pickup Slot
            </span>
          </button>
        </footer>
      </aside>
    </main>
  );
}
