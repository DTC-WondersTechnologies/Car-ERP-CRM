import type { Metadata } from "next";
import { SalesView } from "./view";

export const metadata: Metadata = {
  title: "Sales",
};

export default function SalesPage() {
  return <SalesView />;
}
