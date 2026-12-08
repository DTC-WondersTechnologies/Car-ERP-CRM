"use client";

import { PageHeader } from "@/components/layout/page-header";
import { AnimatedProgress } from "@/components/ui/animated-progress";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  carLabel,
  carTotalCost,
  daysFromDemoToday,
  demoToday,
  formatDate,
  formatTsh,
  formatTshCompact,
  getMonthlySales,
  saleProfit,
  type CarStatus,
  type LeadStatus,
  type PaymentType,
} from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";
import { axisTick, chartColors, tooltipProps } from "@/lib/chart-theme";
import {
  Banknote,
  CalendarClock,
  CarFront,
  MessageCircle,
  PhoneCall,
  ReceiptText,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Static label maps
const leadStages: {
  status: LeadStatus;
  label: string;
  variant: "info" | "primary" | "warning" | "success" | "danger";
}[] = [
  { status: "new", label: "New", variant: "info" },
  { status: "contacted", label: "Contacted", variant: "primary" },
  { status: "negotiating", label: "Negotiating", variant: "warning" },
  { status: "won", label: "Won", variant: "success" },
  { status: "lost", label: "Lost", variant: "danger" },
];

const carStatusLabel: Record<CarStatus, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};
const carStatusVariant: Record<CarStatus, "success" | "warning" | "info"> = {
  available: "success",
  reserved: "warning",
  sold: "info",
};
const paymentTypeLabel: Record<PaymentType, string> = {
  cash: "Cash",
  exchange: "Exchange",
};

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-1.5 truncate text-xl font-bold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
        </div>
        {icon}
      </div>
    </Card>
  );
}

function whatsappLink(customerName: string, carName: string, whatsapp: string): string {
  const firstName = customerName.split(" ")[0];
  const message = `Hello ${firstName}, regarding the ${carName} you enquired about — is this a good time to talk?`;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export function DashboardContent() {
  const { state, actions } = useCarErp();
  const { cars, sales, leads, documents } = state;

  const stockCars = cars.filter((car) => car.status !== "sold");
  const availableCount = cars.filter((car) => car.status === "available").length;
  const reservedCount = cars.filter((car) => car.status === "reserved").length;
  const soldCount = cars.filter((car) => car.status === "sold").length;

  const decemberSales = sales.filter((sale) => sale.saleDate.startsWith("2026-12"));
  const decemberRevenue = decemberSales.reduce((sum, sale) => sum + sale.salePriceTzs, 0);
  const decemberProfit = decemberSales.reduce(
    (sum, sale) => sum + saleProfit(sale, cars),
    0,
  );

  const ACTIVE_LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "negotiating"];
  const followUpLeads = leads
    .filter(
      (lead) =>
        lead.nextFollowUp &&
        lead.nextFollowUp <= demoToday &&
        ACTIVE_LEAD_STATUSES.includes(lead.status),
    )
    .sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""));
  const overdueCount = followUpLeads.filter(
    (lead) => (lead.nextFollowUp ?? "") < demoToday,
  ).length;
  const dueTodayCount = followUpLeads.filter(
    (lead) => lead.nextFollowUp === demoToday,
  ).length;

  const monthlySales = getMonthlySales(sales, cars);
  const recentSales = [...sales].sort((a, b) => b.saleDate.localeCompare(a.saleDate)).slice(0, 5);
  const recentStock = [...stockCars]
    .sort((a, b) => b.listedDate.localeCompare(a.listedDate))
    .slice(0, 5);

  const stockValueTzs = stockCars.reduce((sum, car) => sum + car.askingPriceTzs, 0);
  const totalExpensesTzs = cars.reduce((sum, car) => sum + car.expensesTzs, 0);
  const totalProfitTzs = sales.reduce((sum, sale) => sum + saleProfit(sale, cars), 0);
  const averageSalePriceTzs =
    sales.length > 0
      ? Math.round(sales.reduce((sum, sale) => sum + sale.salePriceTzs, 0) / sales.length)
      : 0;

  const stockStatusData = [
    { label: "Available", value: availableCount, fill: chartColors.success },
    { label: "Reserved", value: reservedCount, fill: chartColors.warning },
    { label: "Sold", value: soldCount, fill: chartColors.primary },
  ];

  const wonLeadCount = leads.filter((lead) => lead.status === "won").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Car-CRM-ERP · Bingwa Wa Magari Used Company Ltd — car stock, sales, profit and customers at a glance."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (window.confirm("Reset all demo data? Your changes will be lost.")) {
                actions.resetDemoData();
              }
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        }
      />

      {/* KPI cards */}
      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CarFront className="h-5 w-5" />
            </div>
          }
          label="Cars in Stock"
          value={String(stockCars.length)}
          sub={`${availableCount} available · ${reservedCount} reserved`}
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
              <Banknote className="h-5 w-5" />
            </div>
          }
          label="December Sales"
          value={formatTshCompact(decemberRevenue)}
          sub={`${decemberSales.length} car${decemberSales.length === 1 ? "" : "s"} sold this month`}
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
              <TrendingUp className="h-5 w-5" />
            </div>
          }
          label="December Profit"
          value={formatTshCompact(decemberProfit)}
          sub="Sale price − purchase − expenses"
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
              <PhoneCall className="h-5 w-5" />
            </div>
          }
          label="Follow-ups Due"
          value={String(followUpLeads.length)}
          sub={`${overdueCount} overdue · ${dueTodayCount} due today`}
        />
      </div>

      {/* Sales chart + stock status */}
      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <Banknote className="h-4 w-4 text-primary" />
                Monthly Sales &amp; Profit
              </CardTitle>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Revenue
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-success" /> Profit
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySales}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    vertical={false}
                  />
                  <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={axisTick}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}M`}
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
            <p className="mt-3 text-xs text-muted-foreground">
              Values in millions of TSH (M). December is still in progress.
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CarFront className="h-4 w-4 text-primary" />
              Stock Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    {...tooltipProps}
                    formatter={(value) => [`${Number(value)} cars`, "Count"]}
                  />
                  <Pie
                    data={stockStatusData}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {stockStatusData.map((entry) => (
                      <Cell key={entry.label} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-2">
              {stockStatusData.map((entry) => (
                <div key={entry.label} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.fill }}
                    />
                    {entry.label}
                  </span>
                  <span className="font-semibold">{entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lead pipeline + expiring documents */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-warning" />
                Lead Pipeline
              </CardTitle>
              <Badge variant="outline">
                {wonLeadCount} won of {leads.length} leads
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {leadStages.map((stage) => {
              const count = leads.filter((lead) => lead.status === stage.status).length;
              return (
                <AnimatedProgress
                  key={stage.status}
                  label={`${stage.label} (${count})`}
                  value={count}
                  max={Math.max(leads.length, 1)}
                  variant={stage.variant}
                  size="md"
                />
              );
            })}
            <p className="text-xs text-muted-foreground">
              A won lead automatically marks the car as sold.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-destructive" />
              Documents Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {documents.map((doc) => {
              const daysLeft = daysFromDemoToday(doc.expiryDate);
              return (
                <div key={doc.id} className="flex items-center gap-3 py-1">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                    <ReceiptText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {doc.docType} — {doc.carLabel}
                    </p>
                    <p className="text-2xs text-muted-foreground">
                      {doc.plateNo} · Expires {formatDate(doc.expiryDate)}
                    </p>
                  </div>
                  <Badge variant={daysLeft <= 14 ? "warning" : "info"}>
                    {daysLeft} days left
                  </Badge>
                </div>
              );
            })}
            {documents.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No documents recorded.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent sales + follow-ups due */}
      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-4 w-4 text-success" />
              Recent Sales
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="data-table w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Car</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Payment
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Sale Price
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Profit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => {
                    const car = cars.find((item) => item.id === sale.carId);
                    const profit = saleProfit(sale, cars);
                    return (
                      <tr
                        key={sale.id}
                        className="border-b border-border last:border-0 hover:bg-muted/50"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">{car ? carLabel(car) : sale.carId}</p>
                          <p className="text-2xs text-muted-foreground">
                            {car?.plateNo} · Receipt #{sale.receiptNo}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{sale.customerName}</p>
                          <p className="text-2xs text-muted-foreground">{sale.customerPhone}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {formatDate(sale.saleDate)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={sale.paymentType === "cash" ? "success" : "info"}>
                            {paymentTypeLabel[sale.paymentType]}
                          </Badge>
                          {sale.exchangeCarLabel && (
                            <p className="mt-1 whitespace-nowrap text-2xs text-muted-foreground">
                              + {sale.exchangeCarLabel}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                          {formatTsh(sale.salePriceTzs)}
                        </td>
                        <td
                          className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                            profit >= 0 ? "text-success" : "text-destructive"
                          }`}
                        >
                          {formatTsh(profit)}
                        </td>
                      </tr>
                    );
                  })}
                  {recentSales.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                        No sales recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-warning" />
                Customer Follow-ups
              </CardTitle>
              <Badge variant="warning">{followUpLeads.length} need action</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {followUpLeads.map((lead) => {
              const days = daysFromDemoToday(lead.nextFollowUp ?? demoToday);
              return (
                <div key={lead.id} className="flex items-center gap-3 py-1">
                  <Avatar name={lead.customerName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{lead.customerName}</p>
                    <p className="truncate text-2xs text-muted-foreground">
                      {lead.carLabel} · {lead.assignedTo}
                    </p>
                  </div>
                  <Badge variant={days < 0 ? "danger" : "warning"}>
                    {days < 0
                      ? `Overdue by ${Math.abs(days)}d`
                      : days === 0
                        ? "Today"
                        : formatDate(lead.nextFollowUp ?? demoToday)}
                  </Badge>
                  <a
                    href={whatsappLink(lead.customerName, lead.carLabel, lead.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Message ${lead.customerName} on WhatsApp`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-success shadow-card transition-colors hover:border-success/40"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              );
            })}
            {followUpLeads.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Nothing due today.
              </p>
            )}
            <p className="pt-1 text-xs text-muted-foreground">
              Overdue and due-today customers, each with a WhatsApp link.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent stock */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CarFront className="h-4 w-4 text-primary" />
            Recent Stock
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Car</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Plate No.
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Mileage (km)
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Asking Price
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Total Cost
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStock.map((car) => (
                  <tr
                    key={car.id}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{carLabel(car)}</p>
                      <p className="text-2xs text-muted-foreground">
                        {car.color} · {car.year} ·{" "}
                        {car.source === "imported" ? "Imported" : "Local"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{car.plateNo}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {car.mileageKm.toLocaleString("en-US")}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                      {formatTsh(car.askingPriceTzs)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-muted-foreground">
                      {formatTsh(carTotalCost(car))}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={carStatusVariant[car.status]}>
                        {carStatusLabel[car.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {recentStock.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                      No cars in stock.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Bottom summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CarFront className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xs text-muted-foreground">Stock Value</p>
              <p className="text-lg font-bold">{formatTshCompact(stockValueTzs)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 text-warning">
              <ReceiptText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xs text-muted-foreground">Recorded Expenses</p>
              <p className="text-lg font-bold">{formatTshCompact(totalExpensesTzs)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xs text-muted-foreground">Total Sales Profit</p>
              <p className="text-lg font-bold">{formatTshCompact(totalProfitTzs)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xs text-muted-foreground">Average Sale Price</p>
              <p className="text-lg font-bold">{formatTshCompact(averageSalePriceTzs)}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
