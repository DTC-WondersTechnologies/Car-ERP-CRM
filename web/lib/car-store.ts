"use client";

// ============================================
// Client-side data store for the Car-CRM-ERP demo
// --------------------------------------------
// Holds cars, customers, leads, sales, expenses, documents and staff in one
// place, persists every change to localStorage, and exposes CRUD actions plus
// a useCarErp() hook. Swap this module for Supabase queries in production.
// ============================================

import {
  cars as seedCars,
  demoToday,
  expiringDocuments as seedDocuments,
  leads as seedLeads,
  sales as seedSales,
  type Car,
  type CarDocumentExpiry,
  type CarExpense,
  type Customer,
  type Lead,
  type Sale,
  type Staff,
} from "@/data/car-erp";
import { useSyncExternalStore } from "react";

export interface CarErpState {
  cars: Car[];
  customers: Customer[];
  leads: Lead[];
  sales: Sale[];
  expenses: CarExpense[];
  documents: CarDocumentExpiry[];
  staff: Staff[];
}

// ---------------- Seed data ----------------

function digits(phone: string): string {
  const clean = phone.replace(/\D/g, "");
  return clean.startsWith("0") ? `255${clean.slice(1)}` : clean;
}

function seedExpenses(): CarExpense[] {
  const rows: CarExpense[] = [];
  let id = 1;
  for (const car of seedCars) {
    if (car.expensesTzs <= 0) continue;
    const repair = Math.round(car.expensesTzs * 0.6);
    const transport = car.expensesTzs - repair;
    rows.push({
      id: id++,
      carId: car.id,
      expenseType: car.source === "imported" ? "Clearing & transport" : "Repair",
      amountTsh: repair,
      expenseDate: car.listedDate,
      note: car.source === "imported" ? "Port clearing and delivery" : "Workshop repair",
    });
    if (transport > 0) {
      rows.push({
        id: id++,
        carId: car.id,
        expenseType: "Transport",
        amountTsh: transport,
        expenseDate: car.listedDate,
        note: "Delivery to the yard",
      });
    }
  }
  return rows;
}

function seedCustomers(): Customer[] {
  const byName = new Map<string, Customer>();
  const add = (name: string, phone: string) => {
    if (byName.has(name)) return;
    byName.set(name, {
      id: byName.size + 1,
      fullName: name,
      phone,
      whatsapp: digits(phone),
      address: "Dar es Salaam",
      notes: "",
      createdAt: "2026-07-01",
    });
  };
  seedSales.forEach((sale) => add(sale.customerName, sale.customerPhone));
  seedLeads.forEach((lead) => add(lead.customerName, lead.phone));
  return [...byName.values()];
}

const seedStaff: Staff[] = [
  { id: 1, fullName: "Dina", phone: "0712 000 001", role: "owner", isActive: true },
  { id: 2, fullName: "Joseph Mwita", phone: "0713 000 002", role: "manager", isActive: true },
  { id: 3, fullName: "Zawadi Kimaro", phone: "0714 000 003", role: "sales", isActive: true },
  { id: 4, fullName: "Peter Msuya", phone: "0715 000 004", role: "sales", isActive: true },
  { id: 5, fullName: "Neema Mwakyusa", phone: "0716 000 005", role: "accountant", isActive: true },
];

const seedState: CarErpState = {
  cars: seedCars,
  customers: seedCustomers(),
  leads: seedLeads,
  sales: seedSales,
  expenses: seedExpenses(),
  documents: seedDocuments,
  staff: seedStaff,
};

// ---------------- Store plumbing ----------------

const STORAGE_KEY = "car-crm-erp:v2";

let state: CarErpState = seedState;
let loaded = false;
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; the in-memory state still works.
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<CarErpState>;
    state = {
      cars: parsed.cars ?? seedState.cars,
      customers: parsed.customers ?? seedState.customers,
      leads: parsed.leads ?? seedState.leads,
      sales: parsed.sales ?? seedState.sales,
      expenses: parsed.expenses ?? seedState.expenses,
      documents: parsed.documents ?? seedState.documents,
      staff: (parsed.staff ?? seedState.staff).map((member) =>
        // Keep existing demo saves in sync after the owner's name changed.
        member.fullName === "Dino" ? { ...member, fullName: "Dina" } : member,
      ),
    };
  } catch {
    // Corrupt payload: fall back to the demo seed.
    state = seedState;
  }
}

load();

function emit() {
  persist();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return seedState;
}

export function useCarErp() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { state: snapshot, actions };
}

function nextId(rows: { id: number }[]): number {
  return rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
}

function replace<K extends keyof CarErpState>(key: K, value: CarErpState[K]) {
  state = { ...state, [key]: value };
  emit();
}

function updateCarExpenseTotal(carId: number, expenses: CarExpense[]): Car[] {
  return state.cars.map((car) =>
    car.id === carId
      ? {
          ...car,
          expensesTzs: expenses
            .filter((expense) => expense.carId === carId)
            .reduce((sum, expense) => sum + expense.amountTsh, 0),
        }
      : car,
  );
}

function syncCarStatus(carId: number, sales: Sale[]): Car[] {
  const car = state.cars.find((item) => item.id === carId);
  if (!car) return state.cars;
  const sold = sales.some((sale) => sale.carId === carId);
  if (car.status === "sold" && !sold) {
    return state.cars.map((item) =>
      item.id === carId ? { ...item, status: "available" as const } : item,
    );
  }
  return state.cars;
}

export const actions = {
  // ----- Cars -----
  createCar(input: Omit<Car, "id">) {
    replace("cars", [...state.cars, { ...input, id: nextId(state.cars) }]);
  },
  updateCar(id: number, input: Omit<Car, "id">) {
    replace(
      "cars",
      state.cars.map((car) => (car.id === id ? { ...input, id } : car)),
    );
  },
  deleteCar(id: number) {
    const remainingSales = state.sales.filter((sale) => sale.carId !== id);
    state = {
      ...state,
      cars: state.cars.filter((car) => car.id !== id),
      sales: remainingSales,
      leads: state.leads.filter((lead) => lead.carId !== id),
      expenses: state.expenses.filter((expense) => expense.carId !== id),
      documents: state.documents.filter((doc) => doc.carId !== id),
    };
    emit();
  },

  // ----- Customers -----
  createCustomer(input: Omit<Customer, "id">) {
    replace("customers", [
      ...state.customers,
      { ...input, id: nextId(state.customers) },
    ]);
  },
  updateCustomer(id: number, input: Omit<Customer, "id">) {
    replace(
      "customers",
      state.customers.map((customer) =>
        customer.id === id ? { ...input, id } : customer,
      ),
    );
  },
  deleteCustomer(id: number) {
    replace("customers", state.customers.filter((customer) => customer.id !== id));
  },

  // ----- Leads -----
  createLead(input: Omit<Lead, "id">) {
    replace("leads", [...state.leads, { ...input, id: nextId(state.leads) }]);
  },
  updateLead(id: number, input: Omit<Lead, "id">) {
    replace(
      "leads",
      state.leads.map((lead) => (lead.id === id ? { ...input, id } : lead)),
    );
  },
  deleteLead(id: number) {
    replace("leads", state.leads.filter((lead) => lead.id !== id));
  },

  // ----- Sales -----
  createSale(input: Omit<Sale, "id" | "receiptNo">) {
    const receiptNo =
      state.sales.reduce((max, sale) => Math.max(max, sale.receiptNo), 1000) + 1;
    const sale: Sale = { ...input, id: nextId(state.sales), receiptNo };
    const sales = [...state.sales, sale];
    state = {
      ...state,
      sales,
      cars: state.cars.map((car) =>
        car.id === sale.carId ? { ...car, status: "sold" as const } : car,
      ),
      leads: state.leads.map((lead) =>
        lead.carId === sale.carId &&
        lead.customerName === sale.customerName &&
        (lead.status === "new" ||
          lead.status === "contacted" ||
          lead.status === "negotiating")
          ? { ...lead, status: "won" as const }
          : lead,
      ),
    };
    emit();
  },
  updateSale(id: number, input: Omit<Sale, "id" | "receiptNo">) {
    const previous = state.sales.find((sale) => sale.id === id);
    const sales = state.sales.map((sale) =>
      sale.id === id ? { ...input, id, receiptNo: sale.receiptNo } : sale,
    );
    let cars = state.cars;
    if (previous && previous.carId !== input.carId) {
      cars = syncCarStatus(previous.carId, sales);
    }
    cars = cars.map((car) =>
      car.id === input.carId ? { ...car, status: "sold" as const } : car,
    );
    state = { ...state, sales, cars };
    emit();
  },
  deleteSale(id: number) {
    const sale = state.sales.find((row) => row.id === id);
    const sales = state.sales.filter((row) => row.id !== id);
    state = {
      ...state,
      sales,
      cars: sale ? syncCarStatus(sale.carId, sales) : state.cars,
    };
    emit();
  },

  // ----- Expenses -----
  createExpense(input: Omit<CarExpense, "id">) {
    const expenses = [...state.expenses, { ...input, id: nextId(state.expenses) }];
    state = {
      ...state,
      expenses,
      cars: updateCarExpenseTotal(input.carId, expenses),
    };
    emit();
  },
  updateExpense(id: number, input: Omit<CarExpense, "id">) {
    const previous = state.expenses.find((expense) => expense.id === id);
    const expenses = state.expenses.map((expense) =>
      expense.id === id ? { ...input, id } : expense,
    );
    const affected = new Set([previous?.carId, input.carId].filter(Boolean) as number[]);
    let cars = state.cars;
    for (const carId of affected) {
      cars = cars.map((car) =>
        car.id === carId
          ? {
              ...car,
              expensesTzs: expenses
                .filter((expense) => expense.carId === carId)
                .reduce((sum, expense) => sum + expense.amountTsh, 0),
            }
          : car,
      );
    }
    state = { ...state, expenses, cars };
    emit();
  },
  deleteExpense(id: number) {
    const previous = state.expenses.find((expense) => expense.id === id);
    const expenses = state.expenses.filter((expense) => expense.id !== id);
    state = {
      ...state,
      expenses,
      cars: previous ? updateCarExpenseTotal(previous.carId, expenses) : state.cars,
    };
    emit();
  },

  // ----- Documents -----
  createDocument(input: Omit<CarDocumentExpiry, "id">) {
    replace("documents", [
      ...state.documents,
      { ...input, id: nextId(state.documents) },
    ]);
  },
  updateDocument(id: number, input: Omit<CarDocumentExpiry, "id">) {
    replace(
      "documents",
      state.documents.map((doc) => (doc.id === id ? { ...input, id } : doc)),
    );
  },
  deleteDocument(id: number) {
    replace("documents", state.documents.filter((doc) => doc.id !== id));
  },

  // ----- Staff -----
  createStaff(input: Omit<Staff, "id">) {
    replace("staff", [...state.staff, { ...input, id: nextId(state.staff) }]);
  },
  updateStaff(id: number, input: Omit<Staff, "id">) {
    replace(
      "staff",
      state.staff.map((member) => (member.id === id ? { ...input, id } : member)),
    );
  },
  deleteStaff(id: number) {
    replace("staff", state.staff.filter((member) => member.id !== id));
  },

  // ----- Demo helpers -----
  resetDemoData() {
    state = seedState;
    emit();
  },
} as const;

/** Car lookups against a live state snapshot. */
export function findCar(state: CarErpState, carId: number): Car | undefined {
  return state.cars.find((car) => car.id === carId);
}

export function carOptionLabel(car: Car): string {
  return `${car.make} ${car.model} ${car.year} · ${car.plateNo}`;
}

export const DEMO_TODAY = demoToday;
