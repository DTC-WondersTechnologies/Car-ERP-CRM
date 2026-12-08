"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  deletePdf,
  formatFileSize,
  parsePdf,
  PDF_UPLOADS_ENABLED,
  serializePdf,
  uploadPdf,
  type PdfAttachment,
} from "@/lib/pdf-upload";
import { Eye, FileText, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PdfPreviewOverlay } from "./pdf-preview";

// ============================================
// Generic CRUD screen used by every Car-CRM-ERP module.
// Rows come from the client store; add/edit opens a dialog built
// from the `fields` config, delete asks for confirmation.
// ============================================

export interface CrudField {
  name: string;
  label: string;
  type:
    | "text"
    | "number"
    | "date"
    | "select"
    | "textarea"
    | "checkbox"
    | "file";
  options?: { label: string; value: string }[];
  required?: boolean;
  placeholder?: string;
  min?: number;
  step?: number;
  hint?: string;
  fullWidth?: boolean;
}

export interface CrudColumn<T> {
  key: string;
  label: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

interface ResourceManagerProps<T extends { id: number }, TPayload = Omit<T, "id">> {
  title: string;
  description: string;
  entity: string;
  addLabel?: string;
  rows: T[];
  columns: CrudColumn<T>[];
  fields: CrudField[];
  emptyForm: Record<string, string>;
  toForm: (row: T) => Record<string, string>;
  fromForm: (values: Record<string, string>, existing?: T) => TPayload;
  onCreate: (input: TPayload) => void;
  onUpdate: (id: number, input: TPayload) => void;
  onDelete: (id: number) => void;
  searchText?: (row: T) => string;
  rowLabel: (row: T) => string;
}

// Upload control used by `type: "file"` fields. The attachment is serialized
// into the form value so the rest of the CRUD flow stays synchronous.
function FileField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: PdfAttachment | null;
  onChange: (next: PdfAttachment | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const next = await uploadPdf(file);
      // Drop the previous file once the replacement is safely stored.
      if (value?.url) void deletePdf(value.url);
      onChange(next);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeFile() {
    if (value?.url) void deletePdf(value.url);
    onChange(null);
    setError("");
  }

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium leading-none">{label}</p>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        {value ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{value.name}</p>
                <p className="text-2xs text-muted-foreground">
                  {formatFileSize(value.size) || "PDF"}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPreviewOpen(true)}
                disabled={uploading}
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              {PDF_UPLOADS_ENABLED ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => inputRef.current?.click()}
                    disabled={uploading}
                  >
                    Replace
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    disabled={uploading}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    Remove
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {PDF_UPLOADS_ENABLED ? "No PDF attached." : "No PDF attached. Uploads are disabled in this static demo."}
            </p>
            {PDF_UPLOADS_ENABLED ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => inputRef.current?.click()}
                isLoading={uploading}
              >
                <Upload className="h-4 w-4" />
                Upload PDF
              </Button>
            ) : null}
          </div>
        )}

        {uploading && value && (
          <p className="mt-2 text-xs text-muted-foreground">Uploading new PDF…</p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />

        {error ? (
          <p className="mt-2 text-xs text-destructive">{error}</p>
        ) : hint ? (
          <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
        ) : null}
      </div>

      {previewOpen && value && (
        <PdfPreviewOverlay
          url={value.url}
          fileName={value.name}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}

export function ResourceManager<T extends { id: number }, TPayload = Omit<T, "id">>({
  title,
  description,
  entity,
  addLabel,
  rows,
  columns,
  fields,
  emptyForm,
  toForm,
  fromForm,
  onCreate,
  onUpdate,
  onDelete,
  searchText,
  rowLabel,
}: ResourceManagerProps<T, TPayload>) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [values, setValues] = useState<Record<string, string>>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartY = useRef<number | null>(null);

  function onHandleTouchStart(event: React.TouchEvent) {
    dragStartY.current = event.touches[0].clientY;
  }

  function onHandleTouchMove(event: React.TouchEvent) {
    if (dragStartY.current === null) return;
    const delta = event.touches[0].clientY - dragStartY.current;
    setDragOffset(Math.max(0, delta));
  }

  function onHandleTouchEnd() {
    if (dragOffset > 120) setOpen(false);
    setDragOffset(0);
    dragStartY.current = null;
  }

  // Bottom sheet behaviour: lock background scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      (searchText ? searchText(row) : JSON.stringify(row)).toLowerCase().includes(needle),
    );
  }, [query, rows, searchText]);

  function openCreate() {
    setEditing(null);
    setValues(emptyForm);
    setErrors({});
    setDragOffset(0);
    setOpen(true);
  }

  function openEdit(row: T) {
    setEditing(row);
    setValues(toForm(row));
    setErrors({});
    setDragOffset(0);
    setOpen(true);
  }

  function setValue(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && !values[field.name]?.trim()) {
        nextErrors[field.name] = "This field is required";
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    const payload = fromForm(values, editing ?? undefined);
    if (editing) onUpdate(editing.id, payload);
    else onCreate(payload);
    setOpen(false);
  }

  function confirmDelete(row: T) {
    if (window.confirm(`Delete ${entity} "${rowLabel(row)}"? This cannot be undone.`)) {
      onDelete(row.id);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" />
            {addLabel ?? `Add ${entity}`}
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${entity}s...`}
                aria-label={`Search ${entity}s`}
                className="h-9 w-full rounded-lg border border-input bg-transparent pl-9 pr-3 text-sm shadow-card outline-none transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />
            </div>
            <Badge variant="outline">
              {filtered.length} of {rows.length}
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-4 py-3 font-medium text-muted-foreground ${
                        column.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {column.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-4 py-3 ${
                          column.align === "right" ? "text-right" : "text-left"
                        }`}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(row)}
                          aria-label={`Edit ${rowLabel(row)}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => confirmDelete(row)}
                          aria-label={`Delete ${rowLabel(row)}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-4 py-10 text-center text-sm text-muted-foreground"
                    >
                      No {entity}s found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {open && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${editing ? "Edit" : "Add"} ${entity}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            className="animate-slide-up flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-border bg-card shadow-modal transition-transform duration-200 sm:max-h-[85dvh] sm:max-w-2xl sm:rounded-xl"
            style={
              dragOffset > 0
                ? { transform: `translateY(${dragOffset}px)`, transition: "none" }
                : undefined
            }
          >
            {/* Swipe-down handle (mobile) */}
            <div
              className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 active:cursor-grabbing sm:hidden"
              onTouchStart={onHandleTouchStart}
              onTouchMove={onHandleTouchMove}
              onTouchEnd={onHandleTouchEnd}
              aria-hidden="true"
            >
              <span className="h-1.5 w-10 rounded-full bg-border" />
            </div>

            <div
              className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3 sm:py-4"
              onTouchStart={onHandleTouchStart}
              onTouchMove={onHandleTouchMove}
              onTouchEnd={onHandleTouchEnd}
            >
              <h2 className="text-sm font-semibold">
                {editing ? `Edit ${entity}` : `Add ${entity}`}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dialog"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto overscroll-contain p-5 sm:grid-cols-2">
                {fields.map((field) => {
                  const value = values[field.name] ?? "";
                  const error = errors[field.name];
                  const wrapper = field.fullWidth ? "sm:col-span-2" : "";

                  if (field.type === "file") {
                    return (
                      <div key={field.name} className={wrapper}>
                        <FileField
                          label={field.label}
                          hint={field.hint}
                          value={parsePdf(value)}
                          onChange={(next) => setValue(field.name, serializePdf(next))}
                        />
                      </div>
                    );
                  }

                  if (field.type === "select") {
                    return (
                      <div key={field.name} className={wrapper}>
                        <Select
                          label={field.label}
                          value={value}
                          onChange={(event) => setValue(field.name, event.target.value)}
                          error={error}
                          hint={field.hint}
                        >
                          <option value="">Select...</option>
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                    );
                  }

                  if (field.type === "textarea") {
                    return (
                      <div key={field.name} className={wrapper}>
                        <Textarea
                          label={field.label}
                          value={value}
                          placeholder={field.placeholder}
                          onChange={(event) => setValue(field.name, event.target.value)}
                          error={error}
                          hint={field.hint}
                        />
                      </div>
                    );
                  }

                  if (field.type === "checkbox") {
                    return (
                      <div key={field.name} className={`flex items-center pt-6 ${wrapper}`}>
                        <Checkbox
                          label={field.label}
                          checked={value === "true"}
                          onChange={(event) =>
                            setValue(field.name, String(event.target.checked))
                          }
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={field.name} className={wrapper}>
                      <Input
                        label={field.label}
                        type={field.type}
                        value={value}
                        min={field.min}
                        step={field.step}
                        placeholder={field.placeholder}
                        onChange={(event) => setValue(field.name, event.target.value)}
                        error={error}
                        hint={field.hint}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">{editing ? "Save changes" : `Add ${entity}`}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
