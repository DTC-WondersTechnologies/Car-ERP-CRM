import type { Metadata } from "next";
import { ReceiptView } from "./view";

export const metadata: Metadata = {
  title: "Sales Receipt",
  robots: { index: false, follow: false },
};

export default async function SalesReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptView saleId={Number(id)} />;
}
