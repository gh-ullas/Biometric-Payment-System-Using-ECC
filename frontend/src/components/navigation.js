import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BadgeIndianRupee,
  CreditCard,
  LayoutDashboard,
  ReceiptText,
  Store,
  Users,
  Wallet,
} from "lucide-react";

export const userNav = [
  { to: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/user/add-money", label: "Add Money", icon: BadgeIndianRupee },
  { to: "/user/withdraw", label: "Withdraw", icon: ArrowUpFromLine },
  { to: "/user/transactions", label: "Transactions", icon: ReceiptText },
  { to: "/user/profile", label: "Profile", icon: Users },
];

export const merchantNav = [
  { to: "/merchant/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/merchant/create-payment", label: "Generate Payment", icon: CreditCard },
  { to: "/merchant/withdraw", label: "Withdraw", icon: ArrowUpFromLine },
  { to: "/merchant/transactions", label: "Transactions", icon: ReceiptText },
  { to: "/merchant/profile", label: "Profile", icon: Store },
];

export const adminNav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/merchants", label: "Merchants", icon: Store },
  { to: "/admin/withdraw-requests", label: "Withdraw Requests", icon: ArrowDownToLine },
  { to: "/admin/transactions", label: "Transactions", icon: Wallet },
];
