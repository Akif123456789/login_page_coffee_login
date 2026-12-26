import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CAFE_EVENTS,
  MENU_ITEMS,
  PICKUP_WINDOWS,
  type ScreenRoute,
} from '../data/catalog';

export interface BagItem {
  key: string;
  id: string;
  name: string;
  price: number;
  quantity: number;
  source: 'menu' | 'shop';
  variant?: string;
}

export interface PlacedOrder {
  orderNumber: string;
  pickupWindow: string;
  total: number;
  itemCount: number;
}

export interface ReservationRecord {
  id: string;
  name: string;
  guests: string;
  guestCount: number;
  time: string;
  zone: string;
  eventId?: string;
}

export interface LocalUser {
  name: string;
  email: string;
  memberId: string;
}

interface PersistedState {
  bag: BagItem[];
  pickupWindow: string;
  orderCounter: number;
  lastOrder: PlacedOrder | null;
  reservations: ReservationRecord[];
  user: LocalUser | null;
}

const STORAGE_KEY = 'kurokissa_android_store_v1';

const DEFAULT_STATE: PersistedState = {
  bag: [
    {
      key: 'menu:yuzu-espresso-tonic',
      id: MENU_ITEMS[0].id,
      name: MENU_ITEMS[0].name,
      price: MENU_ITEMS[0].price,
      quantity: 1,
      source: 'menu',
    },
    {
      key: 'menu:sky-aqua-dirty-matcha',
      id: MENU_ITEMS[1].id,
      name: MENU_ITEMS[1].name,
      price: MENU_ITEMS[1].price,
      quantity: 1,
      source: 'menu',
    },
  ],
  pickupWindow: PICKUP_WINDOWS[0],
  orderCounter: 409,
  lastOrder: null,
  reservations: [],
  user: null,
};

function parseGuestCount(label: string): number {
  const match = label.match(/\d+/);
  return match ? Number(match[0]) : 2;
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Guest';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function makeMemberId(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) % 9000;
  }
  return `KK-${1000 + Math.abs(hash)}`;
}

interface StoreContextValue {
  route: ScreenRoute;
  setRoute: (route: ScreenRoute) => void;
  user: LocalUser | null;
  signIn: (email: string) => void;
  signUp: (name: string, email: string) => void;
  signOut: () => void;
  bag: BagItem[];
  bagCount: number;
  bagTotal: number;
  cartPulse: number;
  pickupWindow: string;
  setPickupWindow: (value: string) => void;
  addToBag: (item: Omit<BagItem, 'key' | 'quantity'>) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromBag: (key: string) => void;
  clearBag: () => void;
  isBagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  lastOrder: PlacedOrder | null;
  placeOrder: () => PlacedOrder | null;
  reservations: ReservationRecord[];
  addReservation: (input: {
    name: string;
    guests: string;
    time: string;
    zone: string;
    eventId?: string;
  }) => void;
  cancelReservation: (id: string) => void;
  getSeatsLeft: (eventId: string) => number;
  toast: string | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<ScreenRoute>('home');
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.bag)) {
            setState({
              bag: parsed.bag,
              pickupWindow: parsed.pickupWindow ?? PICKUP_WINDOWS[0],
              orderCounter: parsed.orderCounter ?? 409,
              lastOrder: parsed.lastOrder ?? null,
              reservations: Array.isArray(parsed.reservations)
                ? parsed.reservations
                : [],
              user: parsed.user ?? null,
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const signIn = useCallback((email: string) => {
    const normalized = email.trim().toLowerCase();
    const user: LocalUser = {
      name: deriveNameFromEmail(normalized),
      email: normalized,
      memberId: makeMemberId(normalized),
    };
    setState((prev) => ({ ...prev, user }));
    setToast(`Welcome back, ${user.name}`);
  }, []);

  const signUp = useCallback((name: string, email: string) => {
    const normalized = email.trim().toLowerCase();
    const user: LocalUser = {
      name: name.trim() || deriveNameFromEmail(normalized),
      email: normalized,
      memberId: makeMemberId(normalized),
    };
    setState((prev) => ({ ...prev, user }));
    setToast(`Member pass created for ${user.name}`);
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, user: null }));
    setToast('Signed out of KuroKissa');
  }, []);

  const addToBag = useCallback((item: Omit<BagItem, 'key' | 'quantity'>) => {
    const key = `${item.source}:${item.id}${item.variant ? `:${item.variant}` : ''}`;
    setState((prev) => {
      const existing = prev.bag.find((b) => b.key === key);
      const nextBag = existing
        ? prev.bag.map((b) =>
            b.key === key ? { ...b, quantity: b.quantity + 1 } : b,
          )
        : [...prev.bag, { ...item, key, quantity: 1 }];
      return { ...prev, bag: nextBag };
    });
    setCartPulse((p) => p + 1);
    setToast(`Added ${item.name}${item.variant ? ` (${item.variant})` : ''}`);
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      bag: prev.bag
        .map((b) => (b.key === key ? { ...b, quantity: b.quantity + delta } : b))
        .filter((b) => b.quantity > 0),
    }));
    setCartPulse((p) => p + 1);
  }, []);

  const removeFromBag = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      bag: prev.bag.filter((b) => b.key !== key),
    }));
  }, []);

  const clearBag = useCallback(() => {
    setState((prev) => ({ ...prev, bag: [] }));
  }, []);

  const setPickupWindow = useCallback((pickupWindow: string) => {
    setState((prev) => ({ ...prev, pickupWindow }));
  }, []);

  const bagCount = useMemo(
    () => state.bag.reduce((sum, i) => sum + i.quantity, 0),
    [state.bag],
  );
  const bagTotal = useMemo(
    () => state.bag.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [state.bag],
  );

  const placeOrder = useCallback(() => {
    if (state.bag.length === 0) return null;
    const order: PlacedOrder = {
      orderNumber: `KK-${state.orderCounter}`,
      pickupWindow: state.pickupWindow,
      total: bagTotal,
      itemCount: bagCount,
    };
    setState((prev) => ({
      ...prev,
      orderCounter: prev.orderCounter + 1,
      lastOrder: order,
    }));
    setToast(`Order #${order.orderNumber} sent to Counter #2`);
    return order;
  }, [state.bag.length, state.orderCounter, state.pickupWindow, bagTotal, bagCount]);

  const addReservation = useCallback(
    (input: {
      name: string;
      guests: string;
      time: string;
      zone: string;
      eventId?: string;
    }) => {
      const record: ReservationRecord = {
        id: `res-${Date.now()}`,
        name: input.name.trim(),
        guests: input.guests,
        guestCount: parseGuestCount(input.guests),
        time: input.time,
        zone: input.zone,
        eventId: input.eventId,
      };
      setState((prev) => ({
        ...prev,
        reservations: [record, ...prev.reservations],
      }));
      setToast(`Table reserved for ${record.name}`);
    },
    [],
  );

  const cancelReservation = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.id !== id),
    }));
    setToast('Reservation cancelled');
  }, []);

  const getSeatsLeft = useCallback(
    (eventId: string) => {
      const event = CAFE_EVENTS.find((ev) => ev.id === eventId);
      if (!event) return 0;
      const booked = state.reservations
        .filter((r) => r.eventId === eventId || r.time === event.presetTime)
        .reduce((sum, r) => sum + r.guestCount, 0);
      return Math.max(0, event.initialSeatsLeft - booked);
    },
    [state.reservations],
  );

  const value = useMemo(
    () => ({
      route,
      setRoute,
      user: state.user,
      signIn,
      signUp,
      signOut,
      bag: state.bag,
      bagCount,
      bagTotal,
      cartPulse,
      pickupWindow: state.pickupWindow,
      setPickupWindow,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      isBagOpen,
      openBag: () => setIsBagOpen(true),
      closeBag: () => setIsBagOpen(false),
      lastOrder: state.lastOrder,
      placeOrder,
      reservations: state.reservations,
      addReservation,
      cancelReservation,
      getSeatsLeft,
      toast,
    }),
    [
      route,
      state,
      signIn,
      signUp,
      signOut,
      bagCount,
      bagTotal,
      cartPulse,
      setPickupWindow,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      isBagOpen,
      placeOrder,
      addReservation,
      cancelReservation,
      getSeatsLeft,
      toast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
