"use client";

import React, { useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { AttendanceDashboardSkeleton } from "@/components/skeletons/page-skeletons";
import { NotFoundView } from "@/components/not-found-view";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = useQuery(api.admin.isAdmin);

  useEffect(() => {
    // Keep hook order consistent
  }, [isAdmin]);

  if (isAdmin === undefined) {
    return (
      <div className="h-[100dvh] w-full bg-background">
        <AttendanceDashboardSkeleton />
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <NotFoundView
        title="Page not available"
        description="This page doesn't exist or you don't have permission to access it."
      />
    );
  }

  return <>{children}</>;
}
