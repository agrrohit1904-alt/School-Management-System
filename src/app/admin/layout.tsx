import React from "react";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getActiveUser(Role.ADMIN);
  if (!user) {
    redirect("/login?revoked=1");
  }
  return <>{children}</>;
}
