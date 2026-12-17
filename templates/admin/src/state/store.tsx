"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createMemoryOrdersAdapter,
  type OrdersAdapter,
  type OrdersSummary,
} from "../api/orders.js";
import { createDataset } from "../data/dataset.js";
import type { ActivityEvent, Customer, Dataset, Product, TeamMember } from "../data/types.js";

/**
 * The admin's data and actions. Pages read and change records only through this store, so
 * replacing the in-memory adapter and lists with your API is a change in one place.
 */
export interface AdminStore {
  /** "Now" for the sample data; relative times and date ranges count from it. */
  now: Date;
  dataset: Dataset;
  /** The signed-in user. */
  me: TeamMember;

  orders: OrdersAdapter & { failNextRequest: () => void };
  /** Counts for badges and filters; refreshed after every change to orders. */
  orderSummary: OrdersSummary | null;
  /** Increases after every change to orders, so lists know to reload. */
  ordersVersion: number;
  /** Call after changing orders through the adapter. */
  ordersChanged: () => void;

  products: Product[];
  saveProduct: (product: Product) => void;
  removeProducts: (ids: readonly string[]) => void;

  customers: Customer[];
  saveCustomer: (customer: Customer) => void;
  removeCustomers: (ids: readonly string[]) => void;
  importCustomers: (customers: readonly Customer[]) => number;

  team: TeamMember[];
  saveMember: (member: TeamMember) => void;
  removeMember: (id: string) => void;

  activity: ActivityEvent[];
  /** Adds an entry to the activity feed, as the signed-in user. */
  log: (event: Omit<ActivityEvent, "id" | "at" | "actor"> & { actor?: string }) => void;
}

const StoreContext = createContext<AdminStore | null>(null);
StoreContext.displayName = "AdminStoreContext";

export function useAdminStore(): AdminStore {
  const store = use(StoreContext);
  if (!store) throw new Error("useAdminStore must be used inside <AdminStoreProvider>.");
  return store;
}

export interface AdminStoreProviderProps {
  /** "Now" for the sample data. Fix it in tests and screenshots. */
  now?: Date;
  /** Simulated network delay for orders, as [min, max] milliseconds. */
  latency?: readonly [number, number];
  children: ReactNode;
}

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((entry) => entry.id === item.id)
    ? list.map((entry) => (entry.id === item.id ? item : entry))
    : [item, ...list];

export function AdminStoreProvider({
  now: nowProp,
  latency = [260, 620],
  children,
}: AdminStoreProviderProps) {
  const [now] = useState(() => nowProp ?? new Date());
  const [dataset] = useState(() => createDataset(now));
  const [orders] = useState(() => createMemoryOrdersAdapter(dataset.orders, { latency }));
  const [ordersVersion, setOrdersVersion] = useState(0);
  const [orderSummary, setOrderSummary] = useState<OrdersSummary | null>(null);
  const [products, setProducts] = useState(dataset.products);
  const [customers, setCustomers] = useState(dataset.customers);
  const [team, setTeam] = useState(dataset.team);
  const [activity, setActivity] = useState(dataset.activity);
  const me = team.find((member) => member.role === "Owner") ?? team[0]!;

  useEffect(() => {
    let current = true;
    orders.summary().then(
      (summary) => {
        if (current) setOrderSummary(summary);
      },
      () => {
        // Badges keep their last counts when the request fails.
      },
    );
    return () => {
      current = false;
    };
  }, [orders, ordersVersion]);

  const ordersChanged = useCallback(() => setOrdersVersion((version) => version + 1), []);

  const log = useCallback<AdminStore["log"]>(
    ({ actor, ...event }) =>
      setActivity((list) => [
        {
          ...event,
          id: `act-${String(Date.now())}-${String(list.length)}`,
          actor: actor ?? me.name,
          at: new Date().toISOString(),
        },
        ...list,
      ]),
    [me.name],
  );

  const value = useMemo<AdminStore>(
    () => ({
      now,
      dataset,
      me,
      orders,
      orderSummary,
      ordersVersion,
      ordersChanged,
      products,
      saveProduct: (product) => setProducts((list) => upsert(list, product)),
      removeProducts: (ids) =>
        setProducts((list) => list.filter((product) => !ids.includes(product.id))),
      customers,
      saveCustomer: (customer) => setCustomers((list) => upsert(list, customer)),
      removeCustomers: (ids) =>
        setCustomers((list) => list.filter((customer) => !ids.includes(customer.id))),
      importCustomers: (incoming) => {
        const known = new Set(customers.map((customer) => customer.email.toLowerCase()));
        const fresh = incoming.filter((customer) => !known.has(customer.email.toLowerCase()));
        setCustomers((list) => [...fresh, ...list]);
        return fresh.length;
      },
      team,
      saveMember: (member) => setTeam((list) => upsert(list, member)),
      removeMember: (id) => setTeam((list) => list.filter((member) => member.id !== id)),
      activity,
      log,
    }),
    [
      now,
      dataset,
      me,
      orders,
      orderSummary,
      ordersVersion,
      ordersChanged,
      products,
      customers,
      team,
      activity,
      log,
    ],
  );

  return <StoreContext value={value}>{children}</StoreContext>;
}
