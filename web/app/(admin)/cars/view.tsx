"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { Badge } from "@/components/ui/badge";
import {
  carLabel,
  carTotalCost,
  demoToday,
  formatTsh,
  type Car,
  type CarSource,
  type CarStatus,
} from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";

const statusVariant: Record<CarStatus, "success" | "warning" | "info"> = {
  available: "success",
  reserved: "warning",
  sold: "info",
};

const fields: CrudField[] = [
  { name: "make", label: "Make", type: "text", required: true, placeholder: "Toyota" },
  { name: "model", label: "Model", type: "text", required: true, placeholder: "IST" },
  { name: "year", label: "Year", type: "number", required: true, min: 1980 },
  { name: "color", label: "Color", type: "text", placeholder: "Pearl White" },
  {
    name: "plateNo",
    label: "Plate No.",
    type: "text",
    required: true,
    placeholder: "T452 DKT",
  },
  { name: "mileageKm", label: "Mileage (km)", type: "number", min: 0 },
  { name: "engineCc", label: "Engine (cc)", type: "number", min: 0 },
  {
    name: "askingPriceTzs",
    label: "Asking Price (TSH)",
    type: "number",
    required: true,
    min: 0,
    hint: "Price shown to customers",
  },
  {
    name: "purchasePriceTzs",
    label: "Purchase Price (TSH)",
    type: "number",
    required: true,
    min: 0,
    hint: "Visible to owner and accountant only",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Available", value: "available" },
      { label: "Reserved", value: "reserved" },
      { label: "Sold", value: "sold" },
    ],
  },
  {
    name: "source",
    label: "Source",
    type: "select",
    options: [
      { label: "Local", value: "local" },
      { label: "Imported", value: "imported" },
    ],
  },
];

const emptyForm: Record<string, string> = {
  make: "",
  model: "",
  year: "",
  color: "",
  plateNo: "",
  mileageKm: "",
  engineCc: "",
  askingPriceTzs: "",
  purchasePriceTzs: "",
  status: "available",
  source: "local",
};

const columns: CrudColumn<Car>[] = [
  {
    key: "car",
    label: "Car",
    render: (car) => (
      <div>
        <p className="font-medium">{carLabel(car)}</p>
        <p className="text-2xs text-muted-foreground">
          {car.color} · {car.source === "imported" ? "Imported" : "Local"}
        </p>
      </div>
    ),
  },
  { key: "plateNo", label: "Plate No.", render: (car) => car.plateNo },
  {
    key: "mileage",
    label: "Mileage (km)",
    align: "right",
    render: (car) => car.mileageKm.toLocaleString("en-US"),
  },
  {
    key: "asking",
    label: "Asking Price",
    align: "right",
    render: (car) => <span className="font-semibold">{formatTsh(car.askingPriceTzs)}</span>,
  },
  {
    key: "cost",
    label: "Total Cost",
    align: "right",
    render: (car) => (
      <span className="text-muted-foreground">{formatTsh(carTotalCost(car))}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (car) => (
      <Badge variant={statusVariant[car.status]}>{car.status}</Badge>
    ),
  },
];

export function CarsView() {
  const { state, actions } = useCarErp();

  return (
    <ResourceManager<Car>
      title="Cars"
      description="Cars currently in stock, reserved and sold."
      entity="car"
      rows={state.cars}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(car) => ({
        make: car.make,
        model: car.model,
        year: String(car.year),
        color: car.color,
        plateNo: car.plateNo,
        mileageKm: String(car.mileageKm),
        engineCc: String(car.engineCc),
        askingPriceTzs: String(car.askingPriceTzs),
        purchasePriceTzs: String(car.purchasePriceTzs),
        status: car.status,
        source: car.source,
      })}
      fromForm={(values, existing) => ({
        make: values.make.trim(),
        model: values.model.trim(),
        year: Number(values.year) || 0,
        color: values.color.trim(),
        plateNo: values.plateNo.trim().toUpperCase(),
        mileageKm: Number(values.mileageKm) || 0,
        engineCc: Number(values.engineCc) || 0,
        askingPriceTzs: Number(values.askingPriceTzs) || 0,
        purchasePriceTzs: Number(values.purchasePriceTzs) || 0,
        expensesTzs: existing?.expensesTzs ?? 0,
        status: (values.status as CarStatus) || "available",
        source: (values.source as CarSource) || "local",
        listedDate: existing?.listedDate ?? demoToday,
      })}
      onCreate={actions.createCar}
      onUpdate={actions.updateCar}
      onDelete={actions.deleteCar}
      searchText={(car) => `${car.make} ${car.model} ${car.year} ${car.plateNo} ${car.color}`}
      rowLabel={carLabel}
    />
  );
}
