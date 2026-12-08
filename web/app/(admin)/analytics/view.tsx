"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  carLabel,
  daysFromDemoToday,
  formatTsh,
  formatTshCompact,
  getMonthlySales,
  saleProfit,
  type LeadStatus,
} from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";
import { axisTick, chartColors, tooltipProps } from "@/lib/chart-theme";
import {
  Banknote,
  CarFront,
  FileText,
  PhoneCall,
  ReceiptText,
  TrendingUp,
  Users,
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

interface Slice {
  name: string;
  value: number;
  fill: string;
}

const moneyTick = (value: number | string) =>
  `${Math.round(Number(value) / 1_000_000)}M`;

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

function ChartCard({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function EmptyChart({ message = "No data yet." }: { message?: string }) {
  return (
    <div className="flex h-[240px] items-center justify-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

function Donut({ data, unit = "" }: { data: Slice[]; unit?: string }) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <>
      <div className="h-[210px]">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                {...tooltipProps}
                formatter={(value) => [`${Number(value)}${unit}`, "Count"]}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {data.map((slice) => (
                  <Cell key={slice.name} fill={slice.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="Nothing to show yet." />
        )}
      </div>
      <div className="mt-3 space-y-2">
        {data.map((slice) => (
          <div key={slice.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: slice.fill }}
              />
              {slice.name}
            </span>
            <span className="font-semibold">
              {slice.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

const leadOrder: { status: LeadStatus; label: string; fill: string }[] = [
  { status: "new", label: "New", fill: chartColors.info },
  { status: "contacted", label: "Contacted", fill: chartColors.primary },
  { status: "negotiating", label: "Negotiating", fill: chartColors.warning },
  { status: "won", label: "Won", fill: chartColors.success },
  { status: "lost", label: "Lost", fill: chartColors.danger },
];

export function AnalyticsView() {
  const { state } = useCarErp();
  const { cars, sales, expenses, leads, documents } = state;

  const stockCars = cars.filter((car) => car.status !== "sold");
  const stockValue = stockCars.reduce((sum, car) => sum + car.askingPriceTzs, 0);
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.salePriceTzs, 0);
  const totalProfit = sales.reduce((sum, sale) => sum + saleProfit(sale, cars), 0);
  const totalMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const wonLeads = leads.filter((lead) => lead.status === "won").length;
  const conversion = leads.length > 0 ? (wonLeads / leads.length) * 100 : 0;

  const monthly = getMonthlySales(sales, cars);

  const statusData: Slice[] = [
    {
      name: "Available",
      value: cars.filter((car) => car.status === "available").length,
      fill: chartColors.success,
    },
    {
      name: "Reserved",
      value: cars.filter((car) => car.status === "reserved").length,
      fill: chartColors.warning,
    },
    {
      name: "Sold",
      value: cars.filter((car) => car.status === "sold").length,
      fill: chartColors.primary,
    },
  ];

  const paymentData: Slice[] = [
    {
      name: "Cash",
      value: sales.filter((sale) => sale.paymentType === "cash").length,
      fill: chartColors.success,
    },
    {
      name: "Exchange",
      value: sales.filter((sale) => sale.paymentType === "exchange").length,
      fill: chartColors.info,
    },
  ];

  const expenseBounds = new Map<string, number>();
  for (const expense of expenses) {
    expenseBounds.set(
      expense.expenseType,
      (expenseBounds.get(expense.expenseType) ?? 0) + expense.amountTsh,
    );
  }
  const expenseData = [...expenseBounds.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const leadData = leadOrder.map((stage) => ({
    name: stage.label,
    value: leads.filter((lead) => lead.status === stage.status).length,
    fill: stage.fill,
  }));
  const hasLeads = leadData.some((stage) => stage.value > 0);

  const makeBounds = new Map<string, number>();
  for (const car of stockCars) {
    makeBounds.set(car.make, (makeBounds.get(car.make) ?? 0) + 1);
  }
  const makeData = [...makeBounds.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const profitByCar = sales
    .map((sale) => {
      const car = cars.find((item) => item.id === sale.carId);
      if (!car) return null;
      return {
        name: carLabel(car),
        value: saleProfit(sale, cars),
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const expiredDocs = documents.filter(
    (doc) => daysFromDemoToday(doc.expiryDate) < 0,
  ).length;
  const expiringDocs = documents.filter((doc) => {
    const days = daysFromDemoToday(doc.expiryDate);
    return days >= 0 && days <= 14;
  }).length;
  const validDocs = documents.length - expiredDocs - expiringDocs;
  const documentData: Slice[] = [
    { name: "Valid", value: validDocs, fill: chartColors.success },
    { name: "Expiring ≤ 14 days", value: expiringDocs, fill: chartColors.warning },
    { name: "Expired", value: expiredDocs, fill: chartColors.danger },
  ];

  const customerBounds = new Map<string, number>();
  for (const sale of sales) {
    customerBounds.set(
      sale.customerName,
      (customerBounds.get(sale.customerName) ?? 0) + sale.salePriceTzs,
    );
  }
  const topCustomers = [...customerBounds.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Charts for stock, sales, expenses, leads, documents and customers — all from the current data."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Banknote className="h-5 w-5" />
            </div>
          }
          label="Total Revenue"
          value={formatTshCompact(totalRevenue)}
          sub={`${sales.length} sale${sales.length === 1 ? "" : "s"} recorded`}
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
              <TrendingUp className="h-5 w-5" />
            </div>
          }
          label="Total Profit"
          value={formatTshCompact(totalProfit)}
          sub={`${totalMargin.toFixed(1)}% average margin`}
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
              <CarFront className="h-5 w-5" />
            </div>
          }
          label="Stock Value"
          value={formatTshCompact(stockValue)}
          sub={`${stockCars.length} car${stockCars.length === 1 ? "" : "s"} in stock`}
        />
        <KpiCard
          icon={
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
              <PhoneCall className="h-5 w-5" />
            </div>
          }
          label="Lead Conversion"
          value={`${conversion.toFixed(0)}%`}
          sub={`${wonLeads} won of ${leads.length} lead${leads.length === 1 ? "" : "s"}`}
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-4 w-4 text-primary" />
              Revenue &amp; Profit by Month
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
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={axisTick}
                  tickFormatter={moneyTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  {...tooltipProps}
                  formatter={(value) => formatTsh(Number(value))}
                />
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
            Values in millions of TSH (M). Months come from recorded sale dates.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Stock by Status"
          icon={<CarFront className="h-4 w-4 text-primary" />}
        >
          <Donut data={statusData} unit=" cars" />
        </ChartCard>

        <ChartCard
          title="Sales by Payment Type"
          icon={<Banknote className="h-4 w-4 text-success" />}
        >
          <Donut data={paymentData} unit=" sales" />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Expenses by Category"
          icon={<ReceiptText className="h-4 w-4 text-warning" />}
        >
          <div className="h-[260px]">
            {expenseData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={expenseData}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={axisTick}
                    tickFormatter={moneyTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    {...tooltipProps}
                    formatter={(value) => formatTsh(Number(value))}
                  />
                  <Bar
                    dataKey="value"
                    name="Expenses (TSH)"
                    fill={chartColors.warning}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No expenses recorded." />
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Leads by Status"
          icon={<PhoneCall className="h-4 w-4 text-warning" />}
        >
          <div className="h-[260px]">
            {hasLeads ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...tooltipProps} />
                  <Bar dataKey="value" name="Leads" radius={[4, 4, 0, 0]}>
                    {leadData.map((stage) => (
                      <Cell key={stage.name} fill={stage.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No leads recorded." />
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Current Stock by Make"
          icon={<CarFront className="h-4 w-4 text-info" />}
        >
          <div className="h-[240px]">
            {makeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={makeData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...tooltipProps} />
                  <Bar
                    dataKey="value"
                    name="Cars"
                    fill={chartColors.info}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No cars in stock." />
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Top Profitable Cars"
          icon={<TrendingUp className="h-4 w-4 text-success" />}
        >
          <div className="h-[240px]">
            {profitByCar.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={profitByCar}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={axisTick}
                    tickFormatter={moneyTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={140}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    {...tooltipProps}
                    formatter={(value) => formatTsh(Number(value))}
                  />
                  <Bar
                    dataKey="value"
                    name="Profit (TSH)"
                    fill={chartColors.success}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No sales recorded." />
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Documents by Validity"
          icon={<FileText className="h-4 w-4 text-destructive" />}
        >
          <Donut data={documentData} unit=" docs" />
        </ChartCard>

        <ChartCard
          title="Top Customers by Spend"
          icon={<Users className="h-4 w-4 text-primary" />}
        >
          <div className="h-[240px]">
            {topCustomers.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topCustomers}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={axisTick}
                    tickFormatter={moneyTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    {...tooltipProps}
                    formatter={(value) => formatTsh(Number(value))}
                  />
                  <Bar
                    dataKey="value"
                    name="Spend (TSH)"
                    fill={chartColors.violet}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No customer sales yet." />
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
