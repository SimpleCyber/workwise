"use client";

import React, { useEffect } from "react";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/../convex/_generated/api";
import { AttendanceDashboardSkeleton } from "@/components/skeletons/page-skeletons";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAdmin = useQuery(api.admin.isAdmin);

  useEffect(() => {
    if (isAdmin === false) {
      router.replace("/");
    }
  }, [isAdmin, router]);

  if (isAdmin === undefined) {
    return (
      <div className="h-[100dvh] w-full bg-background">
        <AttendanceDashboardSkeleton />
      </div>
    );
  }

  if (isAdmin === false) {
    return null;
  }

  return <>{children}</>;
}
