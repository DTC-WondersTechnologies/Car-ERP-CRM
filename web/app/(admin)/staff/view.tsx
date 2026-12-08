"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { Badge } from "@/components/ui/badge";
import type { Staff, StaffRole } from "@/data/car-erp";
import { useCarErp } from "@/lib/car-store";

const roleVariant: Record<StaffRole, "default" | "info" | "success" | "warning"> = {
  owner: "default",
  manager: "info",
  sales: "success",
  accountant: "warning",
};

const emptyForm: Record<string, string> = {
  fullName: "",
  phone: "",
  role: "sales",
  isActive: "true",
};

const fields: CrudField[] = [
  {
    name: "fullName",
    label: "Full Name",
    type: "text",
    required: true,
    placeholder: "Zawadi Kimaro",
  },
  { name: "phone", label: "Phone", type: "text", placeholder: "0714 000 003" },
  {
    name: "role",
    label: "Role",
    type: "select",
    options: [
      { label: "Owner", value: "owner" },
      { label: "Manager", value: "manager" },
      { label: "Sales", value: "sales" },
      { label: "Accountant", value: "accountant" },
    ],
  },
  { name: "isActive", label: "Active account", type: "checkbox" },
];

const columns: CrudColumn<Staff>[] = [
  {
    key: "name",
    label: "Staff Member",
    render: (member) => <span className="font-medium">{member.fullName}</span>,
  },
  { key: "phone", label: "Phone", render: (member) => member.phone || "—" },
  {
    key: "role",
    label: "Role",
    render: (member) => (
      <Badge variant={roleVariant[member.role]}>{member.role}</Badge>
    ),
  },
  {
    key: "active",
    label: "Status",
    render: (member) => (
      <Badge variant={member.isActive ? "success" : "outline"}>
        {member.isActive ? "Active" : "Inactive"}
      </Badge>
    ),
  },
];

export function StaffView() {
  const { state, actions } = useCarErp();

  return (
    <ResourceManager<Staff>
      title="Staff"
      description="People who sign in and their roles (owner, manager, sales, accountant)."
      entity="staff member"
      rows={state.staff}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(member) => ({
        fullName: member.fullName,
        phone: member.phone,
        role: member.role,
        isActive: String(member.isActive),
      })}
      fromForm={(values) => ({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        role: (values.role as StaffRole) || "sales",
        isActive: values.isActive === "true",
      })}
      onCreate={actions.createStaff}
      onUpdate={actions.updateStaff}
      onDelete={actions.deleteStaff}
      searchText={(member) => `${member.fullName} ${member.phone} ${member.role}`}
      rowLabel={(member) => member.fullName}
    />
  );
}
