"use client";

import { TriangleAlert } from "lucide-react";
import { AttendanceDashboardSkeleton } from "@/components/skeletons/page-skeletons";

import { CleanAdminDashboard } from "@/features/attendance/components/admin-dashboard";
import { CheckInOut } from "@/features/attendance/components/check-in-out";
import { MobileSidebarTrigger } from "@/components/sidebar/mobile-sidebar-trigger";
import { MobileHeaderActions } from "@/components/sidebar/mobile-header-actions";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { useWorkspaceId } from "@/hooks/use-workspace-id";

const AttendanceWorkspacePage = () => {
  const workspaceId = useWorkspaceId();
  const { data: workspace, isLoading: workspaceLoading } = useGetWorkspaceInfo({
    id: workspaceId,
  });
  const { data: member, isLoading: memberLoading } = useCurrentMember({
    workspaceId,
  });

  if (workspaceLoading || memberLoading) {
    return <AttendanceDashboardSkeleton />;
  }

  if (!workspace || !member) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-2">
        <TriangleAlert className="size-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          Workspace not found.
        </span>
      </div>
    );
  }

  // Show admin dashboard by default for admins
  if (member.role === "admin") {
    return (
      <div className="flex h-full flex-col">
        <div className="flex h-[49px] items-center justify-between border-b bg-background px-3 md:px-4 gap-2">
          <div className="flex items-center min-w-0">
            <MobileSidebarTrigger />
            <h1 className="text-base md:text-lg font-semibold truncate">
              Admin Dashboard - {workspace.name}
            </h1>
          </div>
          <MobileHeaderActions />
        </div>
        <div className="flex-1 p-4 sm:p-5 overflow-auto">
          <CleanAdminDashboard workspaceId={workspaceId} />
        </div>
      </div>
    );
  }

  // Show check-in/out for regular users
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[49px] items-center justify-between border-b bg-background px-3 md:px-4 gap-2">
        <div className="flex items-center min-w-0">
          <MobileSidebarTrigger />
          <h1 className="text-base md:text-lg font-semibold truncate">
            Attendance - {workspace.name}
          </h1>
        </div>
        <MobileHeaderActions />
      </div>
      <div className="flex-1 p-4 sm:p-5 overflow-auto">
        <CheckInOut workspaceId={workspaceId} />
      </div>
    </div>
  );
};

export default AttendanceWorkspacePage;
