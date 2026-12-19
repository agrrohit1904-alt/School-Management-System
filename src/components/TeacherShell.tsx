"use client";

import React from "react";
import { DashboardShell, NavItem } from "./DashboardShell";
import { Award, CalendarCheck, LayoutDashboard } from "lucide-react";

const teacherNav: NavItem[] = [
  { href: "/teacher", label: "Teacher Home", icon: <LayoutDashboard className="h-4 w-4" /> },
  {
    href: "/teacher/attendance",
    label: "Daily Attendance",
    icon: <CalendarCheck className="h-4 w-4" />,
  },
  { href: "/teacher/marks", label: "Exam Marks Entry", icon: <Award className="h-4 w-4" /> },
];

export function TeacherShell({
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
      roleLabel="TEACHER"
      userName={userName}
      navItems={teacherNav}
    >
      {children}
    </DashboardShell>
  );
}
