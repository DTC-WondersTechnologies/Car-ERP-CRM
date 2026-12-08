"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  carLabel,
  demoToday,
  formatDate,
  formatTsh,
  formatTshCompact,
  getMonthlySales,
  saleProfit,
  type Car,
  type Sale,
} from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";
import { axisTick, chartColors, tooltipProps } from "@/lib/chart-theme";
import { downloadCsv } from "@/lib/csv";
import { BarChart3, ChevronDown, Download, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ReportPeriod = "monthly" | "daily" | "annual";

interface PeriodRow {
  key: string;
  label: string;
  carsSold: number;
  revenueTzs: number;
  profitTzs: number;
}

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "daily", label: "Daily" },
  { value: "annual", label: "Annual" },
];

function marginOf(revenueTzs: number, profitTzs: number): number {
  return revenueTzs > 0 ? (profitTzs / revenueTzs) * 100 : 0;
}

/** Group sales by an arbitrary key, keeping revenue and profit per bucket. */
function groupSales(
  sales: Sale[],
  cars: Car[],
  keyOf: (sale: Sale) => string,
  labelOf: (key: string) => string,
  sortDesc = true,
): PeriodRow[] {
  const buckets = new Map<string, PeriodRow>();

  for (const sale of sales) {
    const key = keyOf(sale);
    const current = buckets.get(key) ?? {
      key,
      label: labelOf(key),
      carsSold: 0,
      revenueTzs: 0,
      profitTzs: 0,
    };
    current.carsSold += 1;
    current.revenueTzs += sale.salePriceTzs;
    current.profitTzs += saleProfit(sale, cars);
    buckets.set(key, current);
  }

  const rows = [...buckets.values()];
  return sortDesc ? rows.sort((a, b) => b.key.localeCompare(a.key)) : rows;
}

export function ReportsView() {
  const { state } = useCarErp();
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const monthly = getMonthlySales(state.sales, state.cars);

  const monthlyRows: PeriodRow[] = monthly.map((row) => ({
    key: row.key,
    label: `${row.month} ${row.key.slice(0, 4)}`,
    carsSold: row.carsSold,
    revenueTzs: row.revenueTzs,
    profitTzs: row.profitTzs,
  }));

  const dailyRows = groupSales(
    state.sales,
    state.cars,
    (sale) => sale.saleDate,
    (key) => formatDate(key),
  );

  const annualRows = groupSales(
    state.sales,
    state.cars,
    (sale) => sale.saleDate.slice(0, 4),
    (key) => key,
  );

  const rowsByPeriod: Record<ReportPeriod, PeriodRow[]> = {
    monthly: monthlyRows,
    daily: dailyRows,
    annual: annualRows,
  };
  const currentRows = rowsByPeriod[period];

  const totals = currentRows.reduce(
    (sum, row) => ({
      carsSold: sum.carsSold + row.carsSold,
      revenueTzs: sum.revenueTzs + row.revenueTzs,
      profitTzs: sum.profitTzs + row.profitTzs,
    }),
    { carsSold: 0, revenueTzs: 0, profitTzs: 0 },
  );

  const soldCars = state.sales
    .map((sale) => {
      const car = state.cars.find((item) => item.id === sale.carId);
      if (!car) return null;
      const profit = saleProfit(sale, state.cars);
      return {
        sale,
        car,
        profit,
        margin: marginOf(sale.salePriceTzs, profit),
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => b.sale.saleDate.localeCompare(a.sale.saleDate));

  const revenue = state.sales.reduce((sum, sale) => sum + sale.salePriceTzs, 0);
  const profit = state.sales.reduce((sum, sale) => sum + saleProfit(sale, state.cars), 0);
  const stockCars = state.cars.filter((car) => car.status !== "sold");
  const stockValue = stockCars.reduce((sum, car) => sum + car.askingPriceTzs, 0);
  const averageProfit = state.sales.length > 0 ? Math.round(profit / state.sales.length) : 0;

  // Close the export menu on outside click or Escape.
  useEffect(() => {
    if (!exportOpen) return;

    function onPointerDown(event: PointerEvent) {
      if (!exportRef.current?.contains(event.target as Node)) {
        setExportOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setExportOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [exportOpen]);

  const PERIOD_CSV_HEADERS = [
    "Period",
    "Cars Sold",
    "Revenue (TSH)",
    "Profit (TSH)",
    "Margin (%)",
  ];

  function periodCsvRows(rows: PeriodRow[]): (string | number)[][] {
    return rows.map((row) => [
      row.key,
      row.carsSold,
      row.revenueTzs,
      row.profitTzs,
      marginOf(row.revenueTzs, row.profitTzs).toFixed(1),
    ]);
  }

  function exportMonthly() {
    downloadCsv(
      `car-crm-erp-monthly-sales-${demoToday}.csv`,
      PERIOD_CSV_HEADERS,
      periodCsvRows(monthlyRows),
    );
    setExportOpen(false);
  }

  function exportDaily() {
    downloadCsv(
      `car-crm-erp-daily-sales-${demoToday}.csv`,
      PERIOD_CSV_HEADERS,
      periodCsvRows(dailyRows),
    );
    setExportOpen(false);
  }

  function exportAnnual() {
    downloadCsv(
      `car-crm-erp-annual-sales-${demoToday}.csv`,
      PERIOD_CSV_HEADERS,
      periodCsvRows(annualRows),
    );
    setExportOpen(false);
  }

  function exportProfitPerCar() {
    downloadCsv(
      `car-crm-erp-profit-per-car-${demoToday}.csv`,
      [
        "Car",
        "Plate No.",
        "Receipt No.",
        "Sale Date",
        "Purchase (TSH)",
        "Expenses (TSH)",
        "Sale Price (TSH)",
        "Profit (TSH)",
        "Margin (%)",
        "Customer",
        "Sold By",
      ],
      soldCars.map(({ sale, car, profit: carProfit, margin }) => [
        carLabel(car),
        car.plateNo,
        sale.receiptNo,
        sale.saleDate,
        car.purchasePriceTzs,
        car.expensesTzs,
        sale.salePriceTzs,
        carProfit,
        margin.toFixed(1),
        sale.customerName,
        sale.soldBy,
      ]),
    );
    setExportOpen(false);
  }

  function exportCurrent() {
    if (period === "monthly") exportMonthly();
    else if (period === "daily") exportDaily();
    else exportAnnual();
  }

  const exportOptions = [
    {
      label: "Monthly sales",
      description: "Revenue and profit per month",
      action: exportMonthly,
    },
    {
      label: "Daily sales",
      description: "Every day with a recorded sale",
      action: exportDaily,
    },
    {
      label: "Annual summary",
      description: "Revenue and profit per year",
      action: exportAnnual,
    },
    {
      label: "Profit per car",
      description: "Full sale-by-sale breakdown",
      action: exportProfitPerCar,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Profit per car, monthly, daily and annual sales — export any report to CSV."
        actions={
          <div className="relative" ref={exportRef}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExportOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={exportOpen}
            >
              <Download className="h-4 w-4" />
              Export
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
            {exportOpen && (
              <div
                role="menu"
                aria-label="Export reports"
                className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-border bg-card p-1 shadow-dropdown"
              >
                <p className="px-3 py-1.5 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Export CSV
                </p>
                {exportOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    role="menuitem"
                    onClick={option.action}
                    className="block w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted"
                  >
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="block text-2xs text-muted-foreground">
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Revenue", value: formatTshCompact(revenue) },
          { label: "Total Profit", value: formatTshCompact(profit) },
          { label: "Average Profit / Sale", value: formatTshCompact(averageProfit) },
          { label: "Stock Value", value: formatTshCompact(stockValue) },
        ].map((item) => (
          <Card key={item.label} className="p-5">
            <p className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-1.5 text-xl font-bold">{item.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Sales Reports
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex rounded-lg border border-border bg-muted/60 p-0.5"
                role="tablist"
                aria-label="Report period"
              >
                {PERIODS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={period === item.value}
                    onClick={() => setPeriod(item.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      period === item.value
                        ? "bg-card text-foreground shadow-card"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={exportCurrent}>
                <Download className="h-4 w-4" />
                Export {PERIODS.find((item) => item.value === period)?.label}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    {period === "monthly" ? "Month" : period === "daily" ? "Day" : "Year"}
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Cars Sold
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Revenue
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Profit
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Margin
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentRows.map((row) => {
                  const margin = marginOf(row.revenueTzs, row.profitTzs);
                  return (
                    <tr
                      key={row.key}
                      className="border-b border-border last:border-0 hover:bg-muted/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium">{row.label}</td>
                      <td className="px-4 py-3 text-right">{row.carsSold}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {formatTsh(row.revenueTzs)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                          row.profitTzs >= 0 ? "text-success" : "text-destructive"
                        }`}
                      >
                        {formatTsh(row.profitTzs)}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {margin.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                {currentRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                      No sales recorded for this report yet.
                    </td>
                  </tr>
                )}
              </tbody>
              {currentRows.length > 0 && (
                <tfoot>
                  <tr className="bg-muted/50 font-semibold">
                    <td className="px-4 py-3">Total</td>
                    <td className="px-4 py-3 text-right">{totals.carsSold}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {formatTsh(totals.revenueTzs)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {formatTsh(totals.profitTzs)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {marginOf(totals.revenueTzs, totals.profitTzs).toFixed(1)}%
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
            {period === "monthly" &&
              "One row per month. July–December 2026 for the demo data."}
            {period === "daily" && "Only days with a recorded sale are listed."}
            {period === "annual" && "One row per calendar year."}{" "}
            Exports open in Excel or Google Sheets with amounts in TSH.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Monthly Sales &amp; Profit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis
                  tick={axisTick}
                  tickFormatter={(value) => `${Math.round(Number(value) / 1_000_000)}M`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...tooltipProps} formatter={(value) => formatTsh(Number(value))} />
                <Bar
                  dataKey="revenueTzs"
                  name="Revenue (TSH)"
                  fill={chartColors.primary}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="profitTzs"
                  name="Profit (TSH)"
                  fill={chartColors.success}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-success" />
              Profit per Car
            </CardTitle>
            <Button variant="outline" size="sm" onClick={exportProfitPerCar}>
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Car</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Receipt
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Purchase
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Expenses
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Sale Price
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Profit
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Margin
                  </th>
                </tr>
              </thead>
              <tbody>
                {soldCars.map(({ sale, car, profit: carProfit, margin }) => (
                  <tr
                    key={sale.id}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{carLabel(car)}</p>
                      <p className="text-2xs text-muted-foreground">{car.plateNo}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">#{sale.receiptNo}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {formatTsh(car.purchasePriceTzs)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {formatTsh(car.expensesTzs)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {formatTsh(sale.salePriceTzs)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                        carProfit >= 0 ? "text-success" : "text-destructive"
                      }`}
                    >
                      {formatTsh(carProfit)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {margin.toFixed(1)}%
                    </td>
                  </tr>
                ))}
                {soldCars.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                      No sales recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
