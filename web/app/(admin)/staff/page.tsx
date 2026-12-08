import type { Metadata } from "next";
import { StaffView } from "./view";

export const metadata: Metadata = {
  title: "Staff",
};

export default function StaffPage() {
  return <StaffView />;
}
