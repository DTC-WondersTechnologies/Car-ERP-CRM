"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { demoToday, formatDate, type Customer } from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";

const fields: CrudField[] = [
  {
    name: "fullName",
    label: "Full Name",
    type: "text",
    required: true,
    placeholder: "Amina Said",
  },
  { name: "phone", label: "Phone", type: "text", required: true, placeholder: "0685 442 901" },
  {
    name: "whatsapp",
    label: "WhatsApp",
    type: "text",
    placeholder: "255685442901",
    hint: "International format, digits only",
  },
  { name: "address", label: "Address", type: "text", placeholder: "Dar es Salaam" },
  {
    name: "notes",
    label: "Notes",
    type: "textarea",
    placeholder: "What is this customer interested in?",
    fullWidth: true,
  },
];

const emptyForm: Record<string, string> = {
  fullName: "",
  phone: "",
  whatsapp: "",
  address: "",
  notes: "",
};

const columns: CrudColumn<Customer>[] = [
  {
    key: "name",
    label: "Customer",
    render: (customer) => (
      <div>
        <p className="font-medium">{customer.fullName}</p>
        <p className="text-2xs text-muted-foreground">{customer.address || "—"}</p>
      </div>
    ),
  },
  { key: "phone", label: "Phone", render: (customer) => customer.phone },
  { key: "whatsapp", label: "WhatsApp", render: (customer) => customer.whatsapp || "—" },
  {
    key: "notes",
    label: "Notes",
    render: (customer) => (
      <span className="block max-w-[240px] truncate text-muted-foreground">
        {customer.notes || "—"}
      </span>
    ),
  },
  {
    key: "created",
    label: "Added",
    render: (customer) => formatDate(customer.createdAt),
  },
];

export function CustomersView() {
  const { state, actions } = useCarErp();

  return (
    <ResourceManager<Customer>
      title="Customers"
      description="Everyone who enquires or buys a car."
      entity="customer"
      rows={state.customers}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(customer) => ({
        fullName: customer.fullName,
        phone: customer.phone,
        whatsapp: customer.whatsapp,
        address: customer.address,
        notes: customer.notes,
      })}
      fromForm={(values, existing) => ({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        whatsapp: values.whatsapp.trim(),
        address: values.address.trim(),
        notes: values.notes.trim(),
        createdAt: existing?.createdAt ?? demoToday,
      })}
      onCreate={actions.createCustomer}
      onUpdate={actions.updateCustomer}
      onDelete={actions.deleteCustomer}
      searchText={(customer) => `${customer.fullName} ${customer.phone} ${customer.address}`}
      rowLabel={(customer) => customer.fullName}
    />
  );
}
