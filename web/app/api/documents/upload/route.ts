import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

// Local PDF storage for the demo. Files are written inside the project at
// web/public/documents/uploads and served through /api/documents/files/[name].
export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const UPLOAD_DIR = path.join(process.cwd(), "public", "documents", "uploads");
const FILE_URL_PREFIX = "/api/documents/files/";
const SAFE_NAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.pdf$/;

function sanitizeBaseName(name: string): string {
  const base = name
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "document";
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 415 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The file is empty." }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "The PDF is too large. Maximum size is 10 MB." },
      { status: 413 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return NextResponse.json(
      { error: "That file is not a valid PDF." },
      { status: 415 },
    );
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const storedName = `${Date.now()}-${randomUUID().slice(0, 8)}-${sanitizeBaseName(
    file.name,
  )}.pdf`;

  await writeFile(path.join(UPLOAD_DIR, storedName), bytes);

  return NextResponse.json({
    url: `${FILE_URL_PREFIX}${storedName}`,
    fileName: file.name,
    fileSize: file.size,
  });
}

export async function DELETE(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url || !url.startsWith(FILE_URL_PREFIX)) {
    return NextResponse.json({ error: "Invalid file URL." }, { status: 400 });
  }

  const name = url.slice(FILE_URL_PREFIX.length);
  if (!SAFE_NAME.test(name)) {
    return NextResponse.json({ error: "Invalid file URL." }, { status: 400 });
  }

  await unlink(path.join(UPLOAD_DIR, name)).catch(() => {
    // Already gone is fine — deleting the record should still succeed.
  });

  return NextResponse.json({ removed: true });
}
