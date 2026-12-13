export type DayOption = 'Today' | 'Tomorrow';
export type PeriodFilter = 'All' | 'Lunch' | 'Evening';
export type SlotStatus = 'Available' | 'Fast' | 'Full';
export type AppView = 'slots' | 'menu' | 'token';
export type PaymentMethod = 'UPI' | 'Counter';

export interface UpiPaymentDetails {
  methodLabel: string;
  upiId?: string;
  utrNumber: string;
}

export interface Dish {
  id: string;
  name: string;
  price: number;
  counter: 'South Express' | 'Grill House' | 'Chai Tapri' | 'Main Canteen';
  windowNumber: number;
  prepMinutes: number;
  description: string;
  image: string;
  veg: boolean;
}

export interface PickupSlot {
  id: string;
  range: string;
  period: 'Lunch' | 'Evening';
  spots: number;
  status: SlotStatus;
  note: string;
}

export interface ReservationRecord {
  tokenCode: string;
  day: DayOption;
  slotId: string;
  slotRange: string;
  total: number;
  items: Array<{ id: string; name: string; qty: number; price: number; counter: string; windowNumber: number }>;
  confirmedAt: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pay at Counter';
  paymentLabel?: string;
  upiId?: string;
  utrNumber?: string;
}

export const MERCHANT_UPI = {
  vpa: 'campusbite.blockb@okaxis',
  merchantName: 'CampusBite North Campus',
};

export const STUDENT_PROFILE = {
  name: 'Aarav S.',
  fullName: 'Aarav Sharma',
  rollNo: 'NC-24B-0418',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrA3mb2MyDXQCmJGhlT3iL7hPLuhIuuI_ZykL30npXVAKJr5DJO2Umbh_rKrn06SQw7w8OzYe_v6Zw9NvE3ntVincn-rTaWNC_In1RhGl0iJaTAVlpbfDwxtFDfOTr2IxRTNiNcvrMjLaj49UN_G1NTpeiF_LYd0v2iMTSl2XOIrYsyzz2PoUOJgETezStPGzvjNpazr5g07sqbRlsoBGVwfuBYaU4TPDS51gHKGP3PRiXvnljIinu12jg',
};

export const DISHES: Dish[] = [
  {
    id: 'masala-dosa',
    name: 'Crispy Masala Dosa',
    price: 75,
    counter: 'South Express',
    windowNumber: 2,
    prepMinutes: 6,
    description: 'Golden fermented crepe stuffed with spiced potato masala, coconut chutney, and hot sambar.',
    image: '/src/assets/images/dish_masala_dosa_1797144865457.jpg',
    veg: true,
  },
  {
    id: 'paneer-roll',
    name: 'Paneer Tikka Roll',
    price: 105,
    counter: 'Grill House',
    windowNumber: 4,
    prepMinutes: 8,
    description: 'Char-grilled cottage cheese cubes, pickled red onions, and mint chutney wrapped in flaky paratha.',
    image: '/src/assets/images/dish_paneer_roll_1797144863435.jpg',
    veg: true,
  },
  {
    id: 'cold-coffee',
    name: 'Iced Cold Coffee',
    price: 60,
    counter: 'Chai Tapri',
    windowNumber: 1,
    prepMinutes: 3,
    description: 'Double-shot roasted espresso blended cold with milk and finished with frothy cocoa dust.',
    image: '/src/assets/images/dish_cold_coffee_1797144865559.jpg',
    veg: true,
  },
  {
    id: 'rajma-chawal',
    name: 'Rajma Chawal Bowl',
    price: 90,
    counter: 'Main Canteen',
    windowNumber: 3,
    prepMinutes: 5,
    description: 'Slow-simmered red kidney beans in homestyle tomato-ginger gravy over steamed basmati rice.',
    image: '/src/assets/images/dish_rajma_chawal_1797144865885.jpg',
    veg: true,
  },
  {
    id: 'peri-maggi',
    name: 'Peri-Peri Cheese Maggi',
    price: 65,
    counter: 'Chai Tapri',
    windowNumber: 1,
    prepMinutes: 5,
    description: 'Classic canteen masala noodles tossed with smoky peri-peri spice and melted cheddar.',
    image: '/src/assets/images/dish_peri_maggi_1797144866687.jpg',
    veg: true,
  },
  {
    id: 'samosa-chai',
    name: 'Samosa & Cutting Chai',
    price: 45,
    counter: 'Chai Tapri',
    windowNumber: 1,
    prepMinutes: 4,
    description: 'Two crisp spiced potato samosas paired with tamarind chutney and steaming ginger masala chai.',
    image: '/src/assets/images/dish_samosa_chai_1797144864162.jpg',
    veg: true,
  },
];

export const DISH_MAP: Record<string, Dish> = Object.fromEntries(
  DISHES.map((dish) => [dish.id, dish])
);

export const SLOTS_BY_DAY: Record<DayOption, PickupSlot[]> = {
  Today: [
    {
      id: '12:45 PM',
      range: '12:45 PM – 1:00 PM',
      period: 'Lunch',
      spots: 0,
      status: 'Full',
      note: 'Slot full • Next break at 1:00 PM',
    },
    {
      id: '1:00 PM',
      range: '1:00 PM – 1:15 PM',
      period: 'Lunch',
      spots: 3,
      status: 'Fast',
      note: '3 spots left • Peak lecture break',
    },
    {
      id: '1:15 PM',
      range: '1:15 PM – 1:30 PM',
      period: 'Lunch',
      spots: 14,
      status: 'Available',
      note: '14 spots left • Recommended',
    },
    {
      id: '1:30 PM',
      range: '1:30 PM – 1:45 PM',
      period: 'Lunch',
      spots: 19,
      status: 'Available',
      note: '19 spots left • Low wait',
    },
    {
      id: '4:00 PM',
      range: '4:00 PM – 4:15 PM',
      period: 'Evening',
      spots: 22,
      status: 'Available',
      note: '22 spots left • Evening chai',
    },
    {
      id: '4:15 PM',
      range: '4:15 PM – 4:30 PM',
      period: 'Evening',
      spots: 6,
      status: 'Fast',
      note: '6 spots left • Snack rush',
    },
  ],
  Tomorrow: [
    {
      id: '12:45 PM',
      range: '12:45 PM – 1:00 PM',
      period: 'Lunch',
      spots: 21,
      status: 'Available',
      note: '21 spots left • Early lunch',
    },
    {
      id: '1:00 PM',
      range: '1:00 PM – 1:15 PM',
      period: 'Lunch',
      spots: 16,
      status: 'Available',
      note: '16 spots left • Lecture break',
    },
    {
      id: '1:15 PM',
      range: '1:15 PM – 1:30 PM',
      period: 'Lunch',
      spots: 23,
      status: 'Available',
      note: '23 spots left • Recommended',
    },
    {
      id: '1:30 PM',
      range: '1:30 PM – 1:45 PM',
      period: 'Lunch',
      spots: 25,
      status: 'Available',
      note: '25 spots left • Zero wait',
    },
    {
      id: '4:00 PM',
      range: '4:00 PM – 4:15 PM',
      period: 'Evening',
      spots: 24,
      status: 'Available',
      note: '24 spots left • Evening chai',
    },
    {
      id: '4:15 PM',
      range: '4:15 PM – 4:30 PM',
      period: 'Evening',
      spots: 18,
      status: 'Available',
      note: '18 spots left • Afternoon break',
    },
  ],
};

export const INITIAL_CART: Record<string, number> = {
  'masala-dosa': 1,
  'paneer-roll': 1,
};
