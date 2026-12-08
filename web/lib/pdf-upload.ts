// Client helpers for uploading and deleting PDFs through the local API route.
// Files are written to web/public/documents/uploads by the route handler.

export interface PdfAttachment {
  url: string;
  name: string;
  size: number; // bytes
}

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

// GitHub Pages is a static export: there is no API route to write files to.
export const PDF_UPLOADS_ENABLED =
  process.env.NEXT_PUBLIC_STATIC_DEMO !== "true";

export const PDF_UPLOADS_DISABLED_MESSAGE =
  "PDF uploads are disabled in this static demo. Seeded sample documents can still be previewed.";

export function serializePdf(attachment: PdfAttachment | null): string {
  return attachment ? JSON.stringify(attachment) : "";
}

export function parsePdf(raw: string | undefined): PdfAttachment | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PdfAttachment>;
    if (typeof value.url === "string" && value.url.startsWith("/")) {
      return {
        url: value.url,
        name: typeof value.name === "string" ? value.name : "document.pdf",
        size: typeof value.size === "number" ? value.size : 0,
      };
    }
  } catch {
    // Not a serialized attachment; treat it as empty.
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function uploadPdf(file: File): Promise<PdfAttachment> {
  if (!PDF_UPLOADS_ENABLED) {
    throw new Error(PDF_UPLOADS_DISABLED_MESSAGE);
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new Error("The PDF is too large. Maximum size is 10 MB.");
  }

  const body = new FormData();
  body.append("file", file);

  const response = await fetch("/api/documents/upload", {
    method: "POST",
    body,
  });

  const data = (await response.json().catch(() => null)) as
    | { error?: string; url?: string; fileName?: string; fileSize?: number }
    | null;

  if (!response.ok || !data?.url) {
    throw new Error(data?.error ?? "Upload failed. Please try again.");
  }

  return {
    url: data.url,
    name: data.fileName ?? file.name,
    size: data.fileSize ?? file.size,
  };
}

export async function deletePdf(url: string): Promise<void> {
  if (!PDF_UPLOADS_ENABLED) return;

  try {
    await fetch(`/api/documents/upload?url=${encodeURIComponent(url)}`, {
      method: "DELETE",
    });
  } catch {
    // A missing file should never block deleting the document record.
  }
}
