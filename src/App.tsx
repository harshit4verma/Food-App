import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { MenuBrowseView } from './components/MenuBrowseView';
import { OrderTokenView } from './components/OrderTokenView';
import { SlotReservationView } from './components/SlotReservationView';
import { UpiPaymentModal } from './components/UpiPaymentModal';
import {
  AppView,
  DISH_MAP,
  DayOption,
  INITIAL_CART,
  PaymentMethod,
  PeriodFilter,
  ReservationRecord,
  SLOTS_BY_DAY,
  UpiPaymentDetails,
} from './data/campusBiteData';

const STORAGE_KEY = 'campusbite_state_v1';

interface PersistedState {
  day: DayOption;
  slot: string;
  cart: Record<string, number>;
  paymentMethod?: PaymentMethod;
  reservation?: ReservationRecord | null;
}

function sanitizeReservation(raw: unknown): ReservationRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<ReservationRecord>;
  if (
    typeof r.tokenCode !== 'string' ||
    typeof r.slotId !== 'string' ||
    typeof r.slotRange !== 'string' ||
    typeof r.total !== 'number' ||
    !Array.isArray(r.items)
  ) {
    return null;
  }
  return {
    tokenCode: r.tokenCode,
    day: r.day === 'Tomorrow' ? 'Tomorrow' : 'Today',
    slotId: r.slotId,
    slotRange: r.slotRange,
    total: r.total,
    items: r.items,
    confirmedAt:
      typeof r.confirmedAt === 'string'
        ? r.confirmedAt
        : new Date().toISOString(),
    paymentMethod: r.paymentMethod === 'UPI' ? 'UPI' : 'Counter',
    paymentStatus: r.paymentStatus === 'Paid' ? 'Paid' : 'Pay at Counter',
    paymentLabel: typeof r.paymentLabel === 'string' ? r.paymentLabel : undefined,
    upiId: typeof r.upiId === 'string' ? r.upiId : undefined,
    utrNumber: typeof r.utrNumber === 'string' ? r.utrNumber : undefined,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        day: parsed.day === 'Tomorrow' ? 'Tomorrow' : 'Today',
        slot: typeof parsed.slot === 'string' && parsed.slot ? parsed.slot : '1:15 PM',
        cart:
          parsed.cart && typeof parsed.cart === 'object'
            ? parsed.cart
            : INITIAL_CART,
        paymentMethod: parsed.paymentMethod === 'Counter' ? 'Counter' : 'UPI',
        reservation: sanitizeReservation(parsed.reservation),
      };
    }
  } catch {
    // Ignore malformed local storage
  }
  return {
    day: 'Today',
    slot: '1:15 PM',
    cart: INITIAL_CART,
    paymentMethod: 'UPI',
    reservation: null,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>('slots');
  const [day, setDay] = useState<DayOption>(initial.day);
  const [period, setPeriod] = useState<PeriodFilter>('All');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(initial.slot);
  const [cart, setCart] = useState<Record<string, number>>(initial.cart);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initial.paymentMethod ?? 'UPI'
  );
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationRecord | null>(initial.reservation ?? null);

  const daySlots = SLOTS_BY_DAY[day];
  const resolvedSlot =
    daySlots.find((s) => s.id === selectedSlotId && s.status !== 'Full') ||
    daySlots.find((s) => s.status !== 'Full') ||
    daySlots[0];

  useEffect(() => {
    try {
      const payload: PersistedState = {
        day,
        slot: resolvedSlot.id,
        cart,
        paymentMethod,
        reservation: confirmedReservation,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [day, resolvedSlot.id, cart, paymentMethod, confirmedReservation]);

  const cartItems = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && Boolean(DISH_MAP[id]))
    .map(([id, qty]) => {
      const dish = DISH_MAP[id];
      return {
        id,
        name: dish.name,
        qty,
        price: dish.price,
        counter: dish.counter,
        windowNumber: dish.windowNumber,
      };
    });

  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const orderTotal = cartItems.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );

  const handleSelectDay = (nextDay: DayOption) => {
    setDay(nextDay);
    setToastMessage(null);
    const nextSlots = SLOTS_BY_DAY[nextDay];
    const stillValid = nextSlots.find(
      (s) => s.id === selectedSlotId && s.status !== 'Full'
    );
    if (!stillValid) {
      const fallback = nextSlots.find((s) => s.status !== 'Full');
      if (fallback) setSelectedSlotId(fallback.id);
    }
  };

  const handleSelectSlot = (slotId: string) => {
    setSelectedSlotId(slotId);
    setToastMessage(null);
  };

  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setToastMessage(null);
  };

  const handleUpdateCartQty = (dishId: string, delta: number) => {
    setToastMessage(null);
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[dishId] || 0) + delta);
      const updated = { ...prev };
      if (nextQty === 0) {
        delete updated[dishId];
      } else {
        updated[dishId] = nextQty;
      }
      return updated;
    });
  };

  const finalizeReservation = (upiDetails?: UpiPaymentDetails) => {
    if (cartItems.length === 0) return;

    const tokenNum = 400 + ((cartItems.length * 17 + orderTotal) % 599);
    const isUpiPaid = Boolean(upiDetails);

    const reservation: ReservationRecord = {
      tokenCode: `#CB-${tokenNum}`,
      day,
      slotId: resolvedSlot.id,
      slotRange: resolvedSlot.range,
      total: orderTotal,
      items: cartItems,
      confirmedAt: new Date().toISOString(),
      paymentMethod: isUpiPaid ? 'UPI' : 'Counter',
      paymentStatus: isUpiPaid ? 'Paid' : 'Pay at Counter',
      paymentLabel: upiDetails?.methodLabel,
      upiId: upiDetails?.upiId,
      utrNumber: upiDetails?.utrNumber,
    };

    setConfirmedReservation(reservation);
    setToastMessage(
      isUpiPaid
        ? `Paid ₹${orderTotal} via UPI · Reserved ${day}, ${resolvedSlot.range}.`
        : `Reserved ${day}, ${resolvedSlot.range}.`
    );
  };

  const handleConfirmSlot = () => {
    if (cartItems.length === 0) return;
    if (paymentMethod === 'UPI') {
      setIsUpiModalOpen(true);
    } else {
      finalizeReservation();
    }
  };

  const handleUpiPaymentSuccess = (details: UpiPaymentDetails) => {
    setIsUpiModalOpen(false);
    finalizeReservation(details);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        activeView={activeView}
        selectedSlotId={resolvedSlot.id}
        totalItems={totalItems}
        confirmedReservation={confirmedReservation}
        onNavigate={setActiveView}
      />

      {activeView === 'slots' && (
        <SlotReservationView
          day={day}
          period={period}
          selectedSlotId={resolvedSlot.id}
          slots={daySlots}
          cart={cart}
          paymentMethod={paymentMethod}
          toastMessage={toastMessage}
          confirmedReservation={confirmedReservation}
          onSelectDay={handleSelectDay}
          onSelectPeriod={setPeriod}
          onSelectSlot={handleSelectSlot}
          onSelectPaymentMethod={handleSelectPaymentMethod}
          onUpdateCartQty={handleUpdateCartQty}
          onConfirmSlot={handleConfirmSlot}
          onGoToMenu={() => setActiveView('menu')}
          onViewToken={() => setActiveView('token')}
        />
      )}

      {activeView === 'menu' && (
        <MenuBrowseView
          cart={cart}
          day={day}
          selectedSlot={resolvedSlot}
          onUpdateCartQty={handleUpdateCartQty}
          onProceedToSlots={() => setActiveView('slots')}
        />
      )}

      {activeView === 'token' && confirmedReservation && (
        <OrderTokenView
          reservation={confirmedReservation}
          onChangeSlot={() => setActiveView('slots')}
          onOrderMore={() => setActiveView('menu')}
        />
      )}

      {activeView === 'token' && !confirmedReservation && (
        <SlotReservationView
          day={day}
          period={period}
          selectedSlotId={resolvedSlot.id}
          slots={daySlots}
          cart={cart}
          paymentMethod={paymentMethod}
          toastMessage={toastMessage}
          confirmedReservation={confirmedReservation}
          onSelectDay={handleSelectDay}
          onSelectPeriod={setPeriod}
          onSelectSlot={handleSelectSlot}
          onSelectPaymentMethod={handleSelectPaymentMethod}
          onUpdateCartQty={handleUpdateCartQty}
          onConfirmSlot={handleConfirmSlot}
          onGoToMenu={() => setActiveView('menu')}
          onViewToken={() => setActiveView('token')}
        />
      )}

      <UpiPaymentModal
        isOpen={isUpiModalOpen}
        amount={orderTotal}
        day={day}
        slotRange={resolvedSlot.range}
        onClose={() => setIsUpiModalOpen(false)}
        onSuccess={handleUpiPaymentSuccess}
      />
    </div>
  );
}
