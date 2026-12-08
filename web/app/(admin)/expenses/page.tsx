import type { Metadata } from "next";
import { ExpensesView } from "./view";

export const metadata: Metadata = {
  title: "Expenses",
};

export default function ExpensesPage() {
  return <ExpensesView />;
}
