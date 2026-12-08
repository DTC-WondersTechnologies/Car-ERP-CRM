"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  carLabel,
  demoToday,
  formatDate,
  formatTsh,
  saleProfit,
  type PaymentType,
  type Sale,
} from "@/data/car-erp";
import { carOptionLabel, useCarErp } from "@/lib/car-store";
import { Printer } from "lucide-react";
import Link from "next/link";

const emptyForm: Record<string, string> = {
  carId: "",
  customerName: "",
  customerPhone: "",
  salePriceTzs: "",
  paymentType: "cash",
  exchangeCarLabel: "",
  saleDate: demoToday,
  soldBy: "",
};

export function SalesView() {
  const { state, actions } = useCarErp();

  const fields: CrudField[] = [
    {
      name: "carId",
      label: "Car",
      type: "select",
      required: true,
      options: state.cars.map((car) => ({
        label: carOptionLabel(car),
        value: String(car.id),
      })),
    },
    {
      name: "customerName",
      label: "Customer Name",
      type: "text",
      required: true,
      placeholder: "Grace Mushi",
    },
    {
      name: "customerPhone",
      label: "Customer Phone",
      type: "text",
      placeholder: "0759 730 415",
    },
    {
      name: "salePriceTzs",
      label: "Sale Price (TSH)",
      type: "number",
      required: true,
      min: 0,
    },
    {
      name: "paymentType",
      label: "Payment Type",
      type: "select",
      options: [
        { label: "Cash", value: "cash" },
        { label: "Exchange", value: "exchange" },
      ],
    },
    {
      name: "exchangeCarLabel",
      label: "Exchange Car",
      type: "text",
      placeholder: "Toyota IST · T268 DWK",
      hint: "Only for exchange deals",
    },
    { name: "saleDate", label: "Sale Date", type: "date", required: true },
    {
      name: "soldBy",
      label: "Sold By",
      type: "select",
      options: state.staff
        .filter((member) => member.isActive)
        .map((member) => ({ label: member.fullName, value: member.fullName })),
    },
  ];

  const columns: CrudColumn<Sale>[] = [
    {
      key: "receipt",
      label: "Receipt",
      render: (sale) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/sales/receipt?id=${sale.id}`}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary hover:underline"
          >
            #{sale.receiptNo}
          </Link>
          <Link
            href={`/sales/receipt?id=${sale.id}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Print receipt #${sale.receiptNo}`}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Printer className="h-4 w-4" />
          </Link>
        </div>
      ),
    },
    {
      key: "car",
      label: "Car",
      render: (sale) => {
        const car = state.cars.find((item) => item.id === sale.carId);
        return (
          <div>
            <p className="font-medium">{car ? carLabel(car) : `Car #${sale.carId}`}</p>
            <p className="text-2xs text-muted-foreground">{car?.plateNo ?? "—"}</p>
          </div>
        );
      },
    },
    {
      key: "customer",
      label: "Customer",
      render: (sale) => (
        <div>
          <p className="font-medium">{sale.customerName}</p>
          <p className="text-2xs text-muted-foreground">{sale.customerPhone}</p>
        </div>
      ),
    },
    { key: "date", label: "Date", render: (sale) => formatDate(sale.saleDate) },
    {
      key: "payment",
      label: "Payment",
      render: (sale) => (
        <Badge variant={sale.paymentType === "cash" ? "success" : "info"}>
          {sale.paymentType}
        </Badge>
      ),
    },
    {
      key: "price",
      label: "Sale Price",
      align: "right",
      render: (sale) => <span className="font-semibold">{formatTsh(sale.salePriceTzs)}</span>,
    },
    {
      key: "profit",
      label: "Profit",
      align: "right",
      render: (sale) => {
        const profit = saleProfit(sale, state.cars);
        return (
          <span className={profit >= 0 ? "font-semibold text-success" : "font-semibold text-destructive"}>
            {formatTsh(profit)}
          </span>
        );
      },
    },
  ];

  return (
    <ResourceManager<Sale, Omit<Sale, "id" | "receiptNo">>
      title="Sales"
      description="Completed deals, payments and receipts."
      entity="sale"
      rows={state.sales}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(sale) => ({
        carId: String(sale.carId),
        customerName: sale.customerName,
        customerPhone: sale.customerPhone,
        salePriceTzs: String(sale.salePriceTzs),
        paymentType: sale.paymentType,
        exchangeCarLabel: sale.exchangeCarLabel ?? "",
        saleDate: sale.saleDate,
        soldBy: sale.soldBy,
      })}
      fromForm={(values) => ({
        carId: Number(values.carId),
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        salePriceTzs: Number(values.salePriceTzs) || 0,
        paymentType: (values.paymentType as PaymentType) || "cash",
        exchangeCarLabel: values.exchangeCarLabel.trim() || undefined,
        saleDate: values.saleDate || demoToday,
        soldBy: values.soldBy,
      })}
      onCreate={actions.createSale}
      onUpdate={actions.updateSale}
      onDelete={actions.deleteSale}
      searchText={(sale) =>
        `#${sale.receiptNo} ${sale.customerName} ${sale.customerPhone} ${sale.paymentType}`
      }
      rowLabel={(sale) => `#${sale.receiptNo} · ${sale.customerName}`}
    />
  );
}
