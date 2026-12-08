import type { Metadata } from "next";
import { Suspense } from "react";
import { ReceiptView } from "./view";

export const metadata: Metadata = {
  title: "Sales Receipt",
  robots: { index: false, follow: false },
};

export default function SalesReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          Loading receipt…
        </div>
      }
    >
      <ReceiptView />
    </Suspense>
  );
}
