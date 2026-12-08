"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { company } from "@/config/site";
import {
  carLabel,
  formatDate,
  formatTsh,
  type Car,
  type Sale,
} from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";
import { withBasePath } from "@/lib/utils";
import { ArrowLeft, Printer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function ReceiptPaper({
  sale,
  car,
}: {
  sale: Sale;
  car: Car | undefined;
}) {
  const paymentLabel = sale.paymentType === "cash" ? "Cash" : "Exchange";

  return (
    <article className="receipt-paper overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-modal">
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />

      <header className="flex flex-col gap-6 border-b border-slate-200 px-6 py-6 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="flex items-start gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5">
            <Image
              src={withBasePath("/images/logo1.png")}
              alt={`${company.name} logo`}
              width={48}
              height={48}
              className="h-full w-full object-contain"
            />
          </span>
          <div>
            <p className="text-base font-bold leading-tight sm:text-lg">
              {company.name}
            </p>
            <p className="mt-1 text-sm text-slate-600">{company.address}</p>
            <p className="text-sm text-slate-600">{company.phone}</p>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-amber-600">
            Sales Receipt
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            #{sale.receiptNo}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {formatDate(sale.saleDate)}
          </p>
          <span className="mt-2 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-2xs font-semibold uppercase tracking-wide text-emerald-700 ring-1 ring-inset ring-emerald-200">
            Paid
          </span>
        </div>
      </header>

      <div className="grid gap-6 px-6 py-6 sm:grid-cols-2 sm:px-8">
        <section>
          <p className="mb-3 text-2xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Billed To
          </p>
          <p className="text-sm font-semibold">{sale.customerName}</p>
          <p className="mt-1 text-sm text-slate-600">{sale.customerPhone}</p>
        </section>

        <section className="sm:text-right">
          <p className="mb-3 text-2xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Vehicle
          </p>
          <p className="text-sm font-semibold">
            {car ? carLabel(car) : `Car #${sale.carId}`}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {car
              ? `${car.plateNo} · ${car.color} · ${car.mileageKm.toLocaleString("en-US")} km`
              : "Vehicle details unavailable"}
          </p>
        </section>
      </div>

      <div className="px-6 sm:px-8">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-2xs uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2.5 text-left font-semibold">Description</th>
              <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="px-3 py-4">
                <p className="font-semibold">
                  Vehicle sale{car ? ` — ${carLabel(car)}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {car ? `Plate ${car.plateNo}` : `Car #${sale.carId}`}
                  {" · "}
                  Payment: {paymentLabel}
                </p>
              </td>
              <td className="px-3 py-4 text-right font-semibold">
                {formatTsh(sale.salePriceTzs)}
              </td>
            </tr>
            {sale.paymentType === "exchange" && sale.exchangeCarLabel ? (
              <tr className="border-b border-slate-100">
                <td className="px-3 py-4">
                  <p className="font-semibold">Exchange vehicle</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {sale.exchangeCarLabel}
                  </p>
                </td>
                <td className="px-3 py-4 text-right text-slate-600">
                  Trade-in
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <div className="ml-auto mt-4 w-full max-w-xs space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Total paid</span>
            <span className="font-semibold">{formatTsh(sale.salePriceTzs)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Balance due</span>
            <span className="font-semibold">{formatTsh(0)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base">
            <span className="font-semibold">Amount received</span>
            <span className="font-bold">{formatTsh(sale.salePriceTzs)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 px-6 py-6 sm:grid-cols-2 sm:px-8">
        <div className="space-y-3">
          <Detail label="Payment method" value={paymentLabel} />
          <Detail label="Sold by" value={sale.soldBy || "—"} />
        </div>
        <div className="flex flex-col justify-end">
          <div className="border-t border-slate-400 pt-2">
            <p className="text-2xs uppercase tracking-wide text-slate-500">
              Authorized signature
            </p>
            <p className="mt-1 text-sm">{sale.soldBy || company.name}</p>
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-center sm:px-8">
        <p className="text-sm font-medium">Thank you for your business.</p>
        <p className="mt-1 text-xs text-slate-500">
          This is a computer-generated receipt from {company.name}.
        </p>
      </footer>
    </article>
  );
}

export function ReceiptView() {
  const searchParams = useSearchParams();
  const saleId = Number(searchParams.get("id"));
  const { state } = useCarErp();
  const sale = state.sales.find((item) => item.id === saleId);
  const car = sale ? state.cars.find((item) => item.id === sale.carId) : undefined;

  return (
    <div className="min-h-screen bg-muted/30 print:bg-white">
      <div className="print-hide sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/sales"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ArrowLeft className="h-4 w-4" />
            Sales
          </Link>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 py-8 print:max-w-none print:p-0">
        {sale ? (
          <>
            <ReceiptPaper sale={sale} car={car} />
            <p className="print-hide mt-4 text-center text-xs text-muted-foreground">
              In the print dialog choose “Save as PDF” to download a copy.
            </p>
          </>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center shadow-card">
            <p className="text-base font-semibold">Receipt not found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              This sale may no longer exist in the current data.
            </p>
            <Link
              href="/sales"
              className={`${buttonVariants({ size: "sm" })} mt-4`}
            >
              Back to Sales
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
