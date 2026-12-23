import React from "react";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-session";

export const dynamic = "force-dynamic";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getActiveUser(Role.TEACHER);
  if (!user) {
    redirect("/login?revoked=1");
  }
  return <>{children}</>;
}
