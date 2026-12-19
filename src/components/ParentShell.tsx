"use client";

import React from "react";
import { DashboardShell, NavItem } from "./DashboardShell";
import { Award, Bell, CalendarCheck, CreditCard, LayoutDashboard, UserCircle } from "lucide-react";

const parentNav: NavItem[] = [
  { href: "/portal", label: "Parent Home", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/portal/profile", label: "Student Profile", icon: <UserCircle className="h-4 w-4" /> },
  { href: "/portal/fees", label: "Fees & Receipts", icon: <CreditCard className="h-4 w-4" /> },
  {
    href: "/portal/attendance",
    label: "Attendance",
    icon: <CalendarCheck className="h-4 w-4" />,
  },
  { href: "/portal/notices", label: "School Notices", icon: <Bell className="h-4 w-4" /> },
  { href: "/results", label: "Report Cards", icon: <Award className="h-4 w-4" /> },
];

export function ParentShell({
  title,
  userName,
  children,
}: {
  title: string;
  userName?: string;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      title={title}
      roleLabel="PARENT PORTAL"
      userName={userName}
      navItems={parentNav}
    >
      {children}
    </DashboardShell>
  );
}
