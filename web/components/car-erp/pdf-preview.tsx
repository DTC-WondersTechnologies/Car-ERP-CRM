"use client";

import { buttonVariants } from "@/components/ui/button";
import { withBasePath } from "@/lib/utils";
import { Eye, ExternalLink, FileText, Download, X } from "lucide-react";
import { useEffect, useState } from "react";

interface PdfPreviewOverlayProps {
  url: string;
  fileName?: string;
  onClose: () => void;
}

/** Full-screen in-app PDF viewer that stacks above the CRUD sheet. */
export function PdfPreviewOverlay({
  url,
  fileName = "document.pdf",
  onClose,
}: PdfPreviewOverlayProps) {
  const resolvedUrl = withBasePath(url);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-stretch justify-center bg-black/70 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${fileName}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-in-up flex h-full w-full flex-col overflow-hidden bg-card sm:h-[90dvh] sm:max-w-4xl sm:rounded-xl sm:border sm:border-border sm:shadow-modal">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <p className="truncate text-sm font-medium">{fileName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <iframe
          src={resolvedUrl}
          title={`Preview of ${fileName}`}
          className="min-h-0 flex-1 bg-muted"
        />

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <a
            href={resolvedUrl}
            download={fileName}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Download className="h-4 w-4" />
            Download
          </a>
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ size: "sm" })}
          >
            <ExternalLink className="h-4 w-4" />
            Open in new tab
          </a>
        </div>
      </div>
    </div>
  );
}

interface PdfPreviewButtonProps {
  url: string;
  fileName?: string;
  label?: string;
  iconOnly?: boolean;
}

/** Button that opens the PDF viewer; keeps its own open state. */
export function PdfPreviewButton({
  url,
  fileName,
  label = "Preview",
  iconOnly = false,
}: PdfPreviewButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Preview ${fileName ?? "PDF"}`}
        className={buttonVariants({
          variant: "ghost",
          size: iconOnly ? "icon-sm" : "sm",
        })}
      >
        <Eye className="h-4 w-4" />
        {!iconOnly && label}
      </button>
      {open && (
        <PdfPreviewOverlay
          url={url}
          fileName={fileName}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
