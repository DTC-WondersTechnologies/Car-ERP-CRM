import { readFile } from "node:fs/promises";
import path from "node:path";

// Serves locally uploaded PDFs. Next.js only exposes files that existed in
// public/ at build time, so runtime uploads need this handler.
export const runtime = "nodejs";

const UPLOAD_DIR = path.join(process.cwd(), "public", "documents", "uploads");
const SAFE_NAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.pdf$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  if (!SAFE_NAME.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(data.byteLength),
        "Content-Disposition": `inline; filename="${name}"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
