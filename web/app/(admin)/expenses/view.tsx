"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import {
  carLabel,
  demoToday,
  formatDate,
  formatTsh,
  type CarExpense,
} from "@/data/car-erp";
import { carOptionLabel, useCarErp } from "@/lib/car-store";

const emptyForm: Record<string, string> = {
  carId: "",
  expenseType: "Repair",
  amountTsh: "",
  expenseDate: demoToday,
  note: "",
};

export function ExpensesView() {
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
      name: "expenseType",
      label: "Expense Type",
      type: "select",
      options: [
        { label: "Repair", value: "Repair" },
        { label: "Transport", value: "Transport" },
        { label: "Clearing & transport", value: "Clearing & transport" },
        { label: "Insurance", value: "Insurance" },
        { label: "Road tax", value: "Road tax" },
        { label: "Other", value: "Other" },
      ],
    },
    {
      name: "amountTsh",
      label: "Amount (TSH)",
      type: "number",
      required: true,
      min: 1,
    },
    { name: "expenseDate", label: "Date", type: "date", required: true },
    {
      name: "note",
      label: "Note",
      type: "textarea",
      fullWidth: true,
      placeholder: "What was the expense for?",
    },
  ];

  const columns: CrudColumn<CarExpense>[] = [
    {
      key: "car",
      label: "Car",
      render: (expense) => {
        const car = state.cars.find((item) => item.id === expense.carId);
        return (
          <div>
            <p className="font-medium">{car ? carLabel(car) : `Car #${expense.carId}`}</p>
            <p className="text-2xs text-muted-foreground">{car?.plateNo ?? "—"}</p>
          </div>
        );
      },
    },
    { key: "type", label: "Type", render: (expense) => expense.expenseType },
    { key: "date", label: "Date", render: (expense) => formatDate(expense.expenseDate) },
    {
      key: "note",
      label: "Note",
      render: (expense) => (
        <span className="block max-w-[260px] truncate text-muted-foreground">
          {expense.note || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      align: "right",
      render: (expense) => (
        <span className="font-semibold">{formatTsh(expense.amountTsh)}</span>
      ),
    },
  ];

  return (
    <ResourceManager<CarExpense>
      title="Expenses"
      description="Repairs, transport and other costs recorded against each car."
      entity="expense"
      rows={state.expenses}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(expense) => ({
        carId: String(expense.carId),
        expenseType: expense.expenseType,
        amountTsh: String(expense.amountTsh),
        expenseDate: expense.expenseDate,
        note: expense.note,
      })}
      fromForm={(values) => ({
        carId: Number(values.carId),
        expenseType: values.expenseType,
        amountTsh: Number(values.amountTsh) || 0,
        expenseDate: values.expenseDate || demoToday,
        note: values.note.trim(),
      })}
      onCreate={actions.createExpense}
      onUpdate={actions.updateExpense}
      onDelete={actions.deleteExpense}
      searchText={(expense) => `${expense.expenseType} ${expense.note} ${expense.expenseDate}`}
      rowLabel={(expense) => `${expense.expenseType} · ${formatTsh(expense.amountTsh)}`}
    />
  );
}
