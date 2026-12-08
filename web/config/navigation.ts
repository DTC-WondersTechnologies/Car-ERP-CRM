import type { NavGroup } from "@/types";
import {
  BarChart3,
  CarFront,
  ChartPie,
  FileText,
  HandCoins,
  LayoutDashboard,
  PhoneCall,
  ReceiptText,
  Settings,
  UserCog,
  Users,
} from "lucide-react";

// Sidebar menu for Car-CRM-ERP. The breadcrumb and sitemap.xml are generated
// from this list, so only product routes belong here.
export const navigation: NavGroup[] = [
  {
    label: "Car-CRM-ERP",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Cars", href: "/cars", icon: CarFront },
      { title: "Documents", href: "/documents", icon: FileText },
      { title: "Expenses", href: "/expenses", icon: ReceiptText },
      { title: "Customers", href: "/customers", icon: Users },
      { title: "Leads", href: "/leads", icon: PhoneCall },
      { title: "Sales", href: "/sales", icon: HandCoins },
      { title: "Reports", href: "/reports", icon: BarChart3 },
      { title: "Analytics", href: "/analytics", icon: ChartPie },
    ],
  },
  {
    label: "Settings",
    items: [
      { title: "Staff", href: "/staff", icon: UserCog },
      { title: "Profile", href: "/pages/user/profile", icon: Users },
      { title: "Account Settings", href: "/pages/user/settings", icon: Settings },
    ],
  },
];
