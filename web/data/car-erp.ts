// ============================================
// Car ERP & CRM — Demo Data (Car-CRM-ERP)
// Mirrors the tables in documents/Car ERP & CRM Project Plan.md and
// documents/Car ERP & CRM Demo System Design.md:
//   cars, car_costs (purchasePriceTzs), car_expenses (summed into
//   expensesTzs), customers, leads, sales, car_documents.
// Made-up data for the demo; swap for Supabase queries later.
// Money is whole-number TSH (no decimals), per the docs.
// ============================================

export type CarStatus = "available" | "reserved" | "sold";
export type CarSource = "local" | "imported";
export type PaymentType = "cash" | "exchange"; // instalment is a later phase
export type LeadStatus = "new" | "contacted" | "negotiating" | "won" | "lost";

export interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  color: string;
  plateNo: string;
  mileageKm: number;
  engineCc: number;
  askingPriceTzs: number;
  /** From the separate car_costs table — hidden from manager/sales roles by RLS. */
  purchasePriceTzs: number;
  /** Sum of this car's car_expenses rows. */
  expensesTzs: number;
  status: CarStatus;
  source: CarSource;
  listedDate: string; // ISO date
}

export interface Sale {
  id: number;
  receiptNo: number;
  carId: number;
  customerName: string;
  customerPhone: string;
  salePriceTzs: number;
  paymentType: PaymentType;
  exchangeCarLabel?: string;
  saleDate: string; // ISO date
  soldBy: string;
}

export interface Lead {
  id: number;
  customerName: string;
  phone: string;
  whatsapp: string; // international format, digits only (255...)
  carId?: number;
  carLabel: string;
  status: LeadStatus;
  nextFollowUp?: string; // ISO date
  assignedTo: string;
  notes?: string;
}

export interface Customer {
  id: number;
  fullName: string;
  phone: string;
  whatsapp: string;
  address: string;
  notes: string;
  createdAt: string;
}

export type StaffRole = "owner" | "manager" | "sales" | "accountant";

export interface Staff {
  id: number;
  fullName: string;
  phone: string;
  role: StaffRole;
  isActive: boolean;
}

export interface CarExpense {
  id: number;
  carId: number;
  expenseType: string;
  amountTsh: number;
  expenseDate: string;
  note: string;
}

export interface CarDocumentExpiry {
  id: number;
  carId: number;
  carLabel: string;
  plateNo: string;
  docType: string;
  expiryDate: string; // ISO date
  /** Public URL of the uploaded PDF (e.g. /documents/uploads/...). */
  fileUrl?: string;
  fileName?: string;
  fileSize?: number; // bytes
}

export interface MonthlySales {
  key: string;
  month: string;
  revenueTzs: number;
  profitTzs: number;
  carsSold: number;
}

/** Fixed "today" for the demo so follow-up/expiry buckets stay deterministic. */
export const demoToday = "2026-12-08";

// ---------------- Cars ----------------

export const cars: Car[] = [
  { id: 1, make: "Toyota", model: "IST", year: 2014, color: "Pearl White", plateNo: "T452 DKT", mileageKm: 68200, engineCc: 1290, askingPriceTzs: 18500000, purchasePriceTzs: 14200000, expensesTzs: 850000, status: "available", source: "imported", listedDate: "2026-11-18" },
  { id: 2, make: "Toyota", model: "Vitz", year: 2013, color: "Silver", plateNo: "T518 BKQ", mileageKm: 74100, engineCc: 1290, askingPriceTzs: 16800000, purchasePriceTzs: 12900000, expensesTzs: 650000, status: "available", source: "imported", listedDate: "2026-11-21" },
  { id: 3, make: "Honda", model: "Fit", year: 2015, color: "Black", plateNo: "T204 CJM", mileageKm: 59800, engineCc: 1330, askingPriceTzs: 19200000, purchasePriceTzs: 15100000, expensesTzs: 400000, status: "available", source: "imported", listedDate: "2026-11-25" },
  { id: 4, make: "Nissan", model: "Tiida", year: 2012, color: "Grey", plateNo: "T637 AEM", mileageKm: 88900, engineCc: 1490, askingPriceTzs: 14500000, purchasePriceTzs: 10800000, expensesTzs: 1200000, status: "available", source: "local", listedDate: "2026-11-10" },
  { id: 5, make: "Toyota", model: "Rush", year: 2016, color: "Pearl White", plateNo: "T891 DRS", mileageKm: 71400, engineCc: 1490, askingPriceTzs: 31000000, purchasePriceTzs: 25400000, expensesTzs: 900000, status: "reserved", source: "imported", listedDate: "2026-11-28" },
  { id: 6, make: "Mazda", model: "Demio", year: 2014, color: "Red", plateNo: "T329 FGH", mileageKm: 80500, engineCc: 1290, askingPriceTzs: 17400000, purchasePriceTzs: 13600000, expensesTzs: 550000, status: "available", source: "imported", listedDate: "2026-12-02" },
  { id: 7, make: "Nissan", model: "X-Trail", year: 2016, color: "Silver", plateNo: "T115 GLN", mileageKm: 66200, engineCc: 1990, askingPriceTzs: 38500000, purchasePriceTzs: 32000000, expensesTzs: 1050000, status: "available", source: "imported", listedDate: "2026-12-05" },
  { id: 8, make: "Toyota", model: "Harrier", year: 2015, color: "Black", plateNo: "T764 HJK", mileageKm: 78900, engineCc: 1990, askingPriceTzs: 58500000, purchasePriceTzs: 49500000, expensesTzs: 2300000, status: "sold", source: "imported", listedDate: "2026-10-19" },
  { id: 9, make: "Subaru", model: "Forester", year: 2014, color: "Silver", plateNo: "T902 KLM", mileageKm: 92300, engineCc: 1990, askingPriceTzs: 43500000, purchasePriceTzs: 36800000, expensesTzs: 1750000, status: "sold", source: "imported", listedDate: "2026-10-27" },
  { id: 10, make: "Toyota", model: "IST", year: 2012, color: "Blue", plateNo: "T451 NPQ", mileageKm: 95600, engineCc: 1290, askingPriceTzs: 17800000, purchasePriceTzs: 13400000, expensesTzs: 700000, status: "sold", source: "local", listedDate: "2026-10-30" },
  { id: 11, make: "Toyota", model: "RAV4", year: 2013, color: "White", plateNo: "T688 SRT", mileageKm: 101200, engineCc: 1990, askingPriceTzs: 36500000, purchasePriceTzs: 30200000, expensesTzs: 1400000, status: "sold", source: "imported", listedDate: "2026-09-14" },
  { id: 12, make: "Honda", model: "Fit", year: 2013, color: "Silver", plateNo: "T517 VWX", mileageKm: 84400, engineCc: 1330, askingPriceTzs: 19500000, purchasePriceTzs: 15300000, expensesTzs: 600000, status: "sold", source: "imported", listedDate: "2026-09-20" },
  { id: 13, make: "Toyota", model: "Premio", year: 2014, color: "Grey", plateNo: "T226 YZA", mileageKm: 87600, engineCc: 1790, askingPriceTzs: 29500000, purchasePriceTzs: 23800000, expensesTzs: 1100000, status: "sold", source: "imported", listedDate: "2026-08-26" },
  { id: 14, make: "Nissan", model: "Note", year: 2015, color: "White", plateNo: "T339 BCD", mileageKm: 61700, engineCc: 1190, askingPriceTzs: 20500000, purchasePriceTzs: 16200000, expensesTzs: 700000, status: "sold", source: "imported", listedDate: "2026-08-18" },
  { id: 15, make: "Toyota", model: "Succeed", year: 2013, color: "White", plateNo: "T774 EFG", mileageKm: 110800, engineCc: 1490, askingPriceTzs: 22400000, purchasePriceTzs: 17900000, expensesTzs: 900000, status: "sold", source: "local", listedDate: "2026-07-25" },
  { id: 16, make: "Honda", model: "Fit Shuttle", year: 2012, color: "Black", plateNo: "T905 HJK", mileageKm: 99300, engineCc: 1330, askingPriceTzs: 24500000, purchasePriceTzs: 19400000, expensesTzs: 800000, status: "sold", source: "imported", listedDate: "2026-06-28" },
];

// ---------------- Sales ----------------

export const sales: Sale[] = [
  { id: 1, receiptNo: 1042, carId: 8, customerName: "Grace Mushi", customerPhone: "0759 730 415", salePriceTzs: 58000000, paymentType: "cash", saleDate: "2026-12-03", soldBy: "Zawadi Kimaro" },
  { id: 2, receiptNo: 1041, carId: 9, customerName: "Herman Moshi", customerPhone: "0744 118 206", salePriceTzs: 42500000, paymentType: "cash", saleDate: "2026-11-28", soldBy: "Peter Msuya" },
  { id: 3, receiptNo: 1040, carId: 10, customerName: "Mariam Juma", customerPhone: "0685 902 431", salePriceTzs: 17200000, paymentType: "cash", saleDate: "2026-11-19", soldBy: "Zawadi Kimaro" },
  { id: 4, receiptNo: 1039, carId: 11, customerName: "Emmanuel Shirima", customerPhone: "0713 556 882", salePriceTzs: 36000000, paymentType: "exchange", exchangeCarLabel: "Toyota IST · T268 DWK", saleDate: "2026-10-30", soldBy: "Peter Msuya" },
  { id: 5, receiptNo: 1038, carId: 12, customerName: "Fatuma Ally", customerPhone: "0762 334 907", salePriceTzs: 18900000, paymentType: "cash", saleDate: "2026-10-17", soldBy: "Zawadi Kimaro" },
  { id: 6, receiptNo: 1037, carId: 13, customerName: "David Kessy", customerPhone: "0788 641 725", salePriceTzs: 28500000, paymentType: "cash", saleDate: "2026-09-24", soldBy: "Peter Msuya" },
  { id: 7, receiptNo: 1036, carId: 14, customerName: "Neema Lyimo", customerPhone: "0784 129 650", salePriceTzs: 19800000, paymentType: "cash", saleDate: "2026-09-09", soldBy: "Zawadi Kimaro" },
  { id: 8, receiptNo: 1035, carId: 15, customerName: "Baraka Mollel", customerPhone: "0762 880 174", salePriceTzs: 21400000, paymentType: "cash", saleDate: "2026-08-21", soldBy: "Peter Msuya" },
  { id: 9, receiptNo: 1034, carId: 16, customerName: "Juma Mwenda", customerPhone: "0754 211 308", salePriceTzs: 23600000, paymentType: "cash", saleDate: "2026-07-16", soldBy: "Zawadi Kimaro" },
];

// ---------------- Leads (CRM) ----------------

export const leads: Lead[] = [
  { id: 1, customerName: "Juma Mwenda", phone: "0754 211 308", whatsapp: "255754211308", carId: 5, carLabel: "Toyota Rush 2016", status: "negotiating", nextFollowUp: "2026-12-05", assignedTo: "Zawadi Kimaro" },
  { id: 2, customerName: "Neema Lyimo", phone: "0784 129 650", whatsapp: "255784129650", carId: 4, carLabel: "Nissan Tiida 2012", status: "negotiating", nextFollowUp: "2026-12-06", assignedTo: "Peter Msuya" },
  { id: 3, customerName: "Amina Said", phone: "0685 442 901", whatsapp: "255685442901", carId: 1, carLabel: "Toyota IST 2014", status: "new", nextFollowUp: "2026-12-08", assignedTo: "Zawadi Kimaro" },
  { id: 4, customerName: "Baraka Mollel", phone: "0762 880 174", whatsapp: "255762880174", carId: 3, carLabel: "Honda Fit 2015", status: "contacted", nextFollowUp: "2026-12-10", assignedTo: "Peter Msuya" },
  { id: 5, customerName: "Emmanuel Shirima", phone: "0713 556 882", whatsapp: "255713556882", carId: 6, carLabel: "Mazda Demio 2014", status: "new", nextFollowUp: "2026-12-11", assignedTo: "Zawadi Kimaro" },
  { id: 6, customerName: "Salma Rashid", phone: "0674 208 559", whatsapp: "255674208559", carId: 7, carLabel: "Nissan X-Trail 2016", status: "contacted", nextFollowUp: "2026-12-12", assignedTo: "Peter Msuya" },
  { id: 7, customerName: "Grace Mushi", phone: "0759 730 415", whatsapp: "255759730415", carId: 8, carLabel: "Toyota Harrier 2015", status: "won", assignedTo: "Zawadi Kimaro" },
  { id: 8, customerName: "Musa Abdallah", phone: "0742 967 318", whatsapp: "255742967318", carId: 2, carLabel: "Toyota Vitz 2013", status: "lost", assignedTo: "Peter Msuya" },
];

// ---------------- Documents expiring soon ----------------

export const expiringDocuments: CarDocumentExpiry[] = [
  { id: 1, carId: 1, carLabel: "Toyota IST 2014", plateNo: "T452 DKT", docType: "Annual Road Tax", expiryDate: "2026-12-15", fileUrl: "/documents/samples/sample-road-tax.pdf", fileName: "sample-road-tax.pdf", fileSize: 922 },
  { id: 2, carId: 5, carLabel: "Toyota Rush 2016", plateNo: "T891 DRS", docType: "Insurance", expiryDate: "2026-12-20", fileUrl: "/documents/samples/sample-insurance-rush.pdf", fileName: "sample-insurance-rush.pdf", fileSize: 964 },
  { id: 3, carId: 3, carLabel: "Honda Fit 2015", plateNo: "T204 CJM", docType: "Registration Card", expiryDate: "2026-12-29", fileUrl: "/documents/samples/sample-registration-card.pdf", fileName: "sample-registration-card.pdf", fileSize: 993 },
  { id: 4, carId: 4, carLabel: "Nissan Tiida 2012", plateNo: "T637 AEM", docType: "Insurance", expiryDate: "2027-01-09", fileUrl: "/documents/samples/sample-insurance-tiida.pdf", fileName: "sample-insurance-tiida.pdf", fileSize: 961 },
];

// ---------------- Helpers ----------------

export function carLabel(car: Car): string {
  return `${car.make} ${car.model} ${car.year}`;
}

export function getCar(carId: number): Car | undefined {
  return cars.find((car) => car.id === carId);
}

/** Total cost of a car in stock: purchase price + all recorded expenses. */
export function carTotalCost(car: Car): number {
  return car.purchasePriceTzs + car.expensesTzs;
}

/**
 * Profit for a sold car, per the docs (calculated, not stored):
 * sale price − purchase price − sum of expenses.
 */
export function saleProfit(sale: Sale, carList: Car[] = cars): number {
  const car = carList.find((item) => item.id === sale.carId);
  if (!car) return 0;
  return sale.salePriceTzs - car.purchasePriceTzs - car.expensesTzs;
}

const MONTHS: { key: string; label: string }[] = [
  { key: "2026-07", label: "Jul" },
  { key: "2026-08", label: "Aug" },
  { key: "2026-09", label: "Sep" },
  { key: "2026-10", label: "Oct" },
  { key: "2026-11", label: "Nov" },
  { key: "2026-12", label: "Dec" },
];

/** Revenue/profit per month, derived from the sales rows (like a GROUP BY). */
export function getMonthlySales(
  saleList: Sale[] = sales,
  carList: Car[] = cars,
): MonthlySales[] {
  return MONTHS.map(({ key, label }) => {
    const monthSales = saleList.filter((sale) => sale.saleDate.startsWith(key));
    return {
      key,
      month: label,
      revenueTzs: monthSales.reduce((sum, sale) => sum + sale.salePriceTzs, 0),
      profitTzs: monthSales.reduce((sum, sale) => sum + saleProfit(sale, carList), 0),
      carsSold: monthSales.length,
    };
  });
}

export function formatTsh(amount: number): string {
  return `TSH ${amount.toLocaleString("en-US")}`;
}

export function formatTshCompact(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    const v = amount / 1_000_000_000;
    return `TSH ${v >= 10 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")}B`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    const v = amount / 1_000_000;
    return `TSH ${v >= 10 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")}M`;
  }
  return formatTsh(amount);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Days from the demo "today" (negative = in the past). */
export function daysFromDemoToday(isoDate: string): number {
  const ms = Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${demoToday}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}
