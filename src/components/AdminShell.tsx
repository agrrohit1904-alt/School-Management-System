"use client";

import React from "react";
import { DashboardShell, NavItem } from "./DashboardShell";
import {
  Bell,
  CreditCard,
  GraduationCap,
  Images,
  LayoutDashboard,
  MessageSquare,
  UserPlus,
} from "lucide-react";

const adminNav: NavItem[] = [
  { href: "/admin", label: "Dashboard & Users", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/admin/students", label: "Students", icon: <GraduationCap className="h-4 w-4" /> },
  { href: "/admin/admissions", label: "Admissions", icon: <UserPlus className="h-4 w-4" /> },
  { href: "/admin/fees", label: "Fee Management", icon: <CreditCard className="h-4 w-4" /> },
  { href: "/admin/notices", label: "Broadcast Notices", icon: <Bell className="h-4 w-4" /> },
  { href: "/admin/gallery", label: "Media & Gallery", icon: <Images className="h-4 w-4" /> },
  {
    href: "/admin/notifications",
    label: "WhatsApp Logs",
    icon: <MessageSquare className="h-4 w-4" />,
  },
];

export function AdminShell({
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
      roleLabel="SCHOOL ADMIN"
      userName={userName}
      navItems={adminNav}
    >
      {children}
    </DashboardShell>
  );
}
