"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { Badge } from "@/components/ui/badge";
import {
  daysFromDemoToday,
  formatDate,
  type Lead,
  type LeadStatus,
} from "@/data/car-erp";
import { carOptionLabel, useCarErp } from "@/lib/car-store";

const statusVariant: Record<
  LeadStatus,
  "info" | "default" | "warning" | "success" | "danger"
> = {
  new: "info",
  contacted: "default",
  negotiating: "warning",
  won: "success",
  lost: "danger",
};

function followUpBadge(date?: string) {
  if (!date) return <span className="text-muted-foreground">—</span>;
  const days = daysFromDemoToday(date);
  if (days < 0) {
    return <Badge variant="danger">Overdue {Math.abs(days)}d</Badge>;
  }
  if (days === 0) return <Badge variant="warning">Today</Badge>;
  return <span className="whitespace-nowrap text-muted-foreground">{formatDate(date)}</span>;
}

const columns: CrudColumn<Lead>[] = [
  {
    key: "customer",
    label: "Customer",
    render: (lead) => (
      <div>
        <p className="font-medium">{lead.customerName}</p>
        <p className="text-2xs text-muted-foreground">{lead.phone}</p>
      </div>
    ),
  },
  { key: "car", label: "Car", render: (lead) => lead.carLabel || "—" },
  {
    key: "status",
    label: "Status",
    render: (lead) => <Badge variant={statusVariant[lead.status]}>{lead.status}</Badge>,
  },
  { key: "followUp", label: "Next Follow-up", render: (lead) => followUpBadge(lead.nextFollowUp) },
  {
    key: "assigned",
    label: "Assigned To",
    render: (lead) => lead.assignedTo || "—",
  },
];

const emptyForm: Record<string, string> = {
  customerName: "",
  phone: "",
  whatsapp: "",
  carId: "",
  status: "new",
  nextFollowUp: "",
  assignedTo: "",
  notes: "",
};

export function LeadsView() {
  const { state, actions } = useCarErp();

  const fields: CrudField[] = [
    {
      name: "customerName",
      label: "Customer Name",
      type: "text",
      required: true,
      placeholder: "Amina Said",
    },
    {
      name: "phone",
      label: "Phone",
      type: "text",
      required: true,
      placeholder: "0685 442 901",
    },
    { name: "whatsapp", label: "WhatsApp", type: "text", placeholder: "255685442901" },
    {
      name: "carId",
      label: "Car of Interest",
      type: "select",
      options: state.cars.map((car) => ({
        label: carOptionLabel(car),
        value: String(car.id),
      })),
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Negotiating", value: "negotiating" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
      ],
    },
    { name: "nextFollowUp", label: "Next Follow-up", type: "date" },
    {
      name: "assignedTo",
      label: "Assigned To",
      type: "select",
      options: state.staff.map((member) => ({
        label: member.fullName,
        value: member.fullName,
      })),
    },
    {
      name: "notes",
      label: "Notes",
      type: "textarea",
      fullWidth: true,
      placeholder: "What did the customer ask for?",
    },
  ];

  return (
    <ResourceManager<Lead>
      title="Leads"
      description="Customer enquiries, follow-up dates and conversion status."
      entity="lead"
      rows={state.leads}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(lead) => ({
        customerName: lead.customerName,
        phone: lead.phone,
        whatsapp: lead.whatsapp,
        carId: lead.carId ? String(lead.carId) : "",
        status: lead.status,
        nextFollowUp: lead.nextFollowUp ?? "",
        assignedTo: lead.assignedTo,
        notes: lead.notes ?? "",
      })}
      fromForm={(values) => {
        const carId = values.carId ? Number(values.carId) : undefined;
        const car = state.cars.find((item) => item.id === carId);
        return {
          customerName: values.customerName.trim(),
          phone: values.phone.trim(),
          whatsapp: values.whatsapp.trim(),
          carId,
          carLabel: car ? `${car.make} ${car.model} ${car.year}` : "",
          status: (values.status as LeadStatus) || "new",
          nextFollowUp: values.nextFollowUp || undefined,
          assignedTo: values.assignedTo,
          notes: values.notes.trim(),
        };
      }}
      onCreate={actions.createLead}
      onUpdate={actions.updateLead}
      onDelete={actions.deleteLead}
      searchText={(lead) =>
        `${lead.customerName} ${lead.phone} ${lead.carLabel} ${lead.status} ${lead.assignedTo}`
      }
      rowLabel={(lead) => lead.customerName}
    />
  );
}
