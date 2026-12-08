"use client";

import { ResourceManager, type CrudColumn, type CrudField } from "@/components/car-erp/crud";
import { PdfPreviewButton } from "@/components/car-erp/pdf-preview";
import { Badge } from "@/components/ui/badge";
import {
  carLabel,
  daysFromDemoToday,
  demoToday,
  formatDate,
  type CarDocumentExpiry,
} from "@/data/car-erp";
import { carOptionLabel, useCarErp } from "@/lib/car-store";
import { deletePdf, parsePdf, serializePdf } from "@/lib/pdf-upload";

const emptyForm: Record<string, string> = {
  carId: "",
  docType: "Insurance",
  expiryDate: "",
  file: "",
};

export function DocumentsView() {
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
      name: "docType",
      label: "Document Type",
      type: "select",
      options: [
        { label: "Registration Card", value: "Registration Card" },
        { label: "Insurance", value: "Insurance" },
        { label: "Annual Road Tax", value: "Annual Road Tax" },
        { label: "Import Documents", value: "Import Documents" },
        { label: "Other", value: "Other" },
      ],
    },
    { name: "expiryDate", label: "Expiry Date", type: "date", required: true },
    {
      name: "file",
      label: "PDF file",
      type: "file",
      hint: "Upload the scanned document (PDF, max 10 MB). Files are stored locally in this project.",
      fullWidth: true,
    },
  ];

  const columns: CrudColumn<CarDocumentExpiry>[] = [
    {
      key: "car",
      label: "Car",
      render: (doc) => {
        const car = state.cars.find((item) => item.id === doc.carId);
        return (
          <div>
            <p className="font-medium">{car ? carLabel(car) : doc.carLabel}</p>
            <p className="text-2xs text-muted-foreground">{car?.plateNo ?? doc.plateNo}</p>
          </div>
        );
      },
    },
    { key: "type", label: "Document Type", render: (doc) => doc.docType },
    { key: "expiry", label: "Expires", render: (doc) => formatDate(doc.expiryDate) },
    {
      key: "pdf",
      label: "PDF",
      render: (doc) =>
        doc.fileUrl ? (
          <PdfPreviewButton
            url={doc.fileUrl}
            fileName={doc.fileName ?? `${doc.docType}.pdf`}
            iconOnly
          />
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        ),
    },
    {
      key: "days",
      label: "Time Left",
      align: "right",
      render: (doc) => {
        const days = daysFromDemoToday(doc.expiryDate);
        if (days < 0) return <Badge variant="danger">Expired {Math.abs(days)}d ago</Badge>;
        if (days <= 14) return <Badge variant="warning">{days} days left</Badge>;
        return <Badge variant="success">{days} days left</Badge>;
      },
    },
  ];

  return (
    <ResourceManager<CarDocumentExpiry>
      title="Documents"
      description="Registration card, insurance, road tax and other paperwork for each car."
      entity="document"
      rows={state.documents}
      columns={columns}
      fields={fields}
      emptyForm={emptyForm}
      toForm={(doc) => ({
        carId: String(doc.carId),
        docType: doc.docType,
        expiryDate: doc.expiryDate,
        file: serializePdf(
          doc.fileUrl
            ? {
                url: doc.fileUrl,
                name: doc.fileName ?? `${doc.docType}.pdf`,
                size: doc.fileSize ?? 0,
              }
            : null,
        ),
      })}
      fromForm={(values) => {
        const car = state.cars.find((item) => item.id === Number(values.carId));
        const file = parsePdf(values.file);
        return {
          carId: Number(values.carId),
          carLabel: car ? `${car.make} ${car.model} ${car.year}` : "",
          plateNo: car?.plateNo ?? "",
          docType: values.docType,
          expiryDate: values.expiryDate || demoToday,
          fileUrl: file?.url,
          fileName: file?.name,
          fileSize: file?.size,
        };
      }}
      onCreate={actions.createDocument}
      onUpdate={actions.updateDocument}
      onDelete={(id) => {
        const doc = state.documents.find((item) => item.id === id);
        if (doc?.fileUrl) void deletePdf(doc.fileUrl);
        actions.deleteDocument(id);
      }}
      searchText={(doc) =>
        `${doc.docType} ${doc.carLabel} ${doc.plateNo} ${doc.expiryDate} ${doc.fileName ?? ""}`
      }
      rowLabel={(doc) => `${doc.docType} · ${doc.carLabel}`}
    />
  );
}
