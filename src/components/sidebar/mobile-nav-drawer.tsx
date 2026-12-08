"use client";

import React, { useEffect } from "react";
import { useAtom } from "jotai";
import { usePathname, useRouter } from "next/navigation";
import {
  Kanban,
  ListTodo,
  MessagesSquare,
  Calendar,
  Files,
  Network,
  Shield,
  UserCircle,
  KeyRound,
} from "lucide-react";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { WorkspaceSidebar } from "@/components/workspace-sidebar/workspace-sidebar";
import { WorkspaceSwitcher } from "@/components/workspace-sidebar/workspace-sidebar-switcher";
import { UserButton } from "@/features/auth/components/user-button";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { usePinnedBoard } from "@/hooks/use-pinned-board";
import { useFeatureFlags } from "@/components/feature-flags";
import { mobileNavDrawerOpenAtom } from "@/lib/panel-atoms";
import { cn } from "@/lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

interface MobileNavDrawerProps {
  sidebarContent?: React.ReactNode;
}

export const MobileNavDrawer = ({ sidebarContent }: MobileNavDrawerProps) => {
  const [open, setOpen] = useAtom(mobileNavDrawerOpenAtom);
  const pathname = usePathname();
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const { isEnabled } = useFeatureFlags();

  const typedWorkspaceId = workspaceId as Id<"workspaces"> | null;
  const pinnedBoard = usePinnedBoard(typedWorkspaceId);

  // Automatically close drawer when route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  if (!workspaceId) return null;

  const navigationItems = [
    {
      icon: Network,
      label: "Plan",
      path: `/test/${workspaceId}`,
      matchPrefix: `/test/${workspaceId}`,
      flag: "tree_planning",
    },
    {
      icon: ListTodo,
      label: "Projects",
      path: `/projects/${workspaceId}`,
      matchPrefix: `/projects/${workspaceId}`,
      flag: "projects",
    },
    {
      icon: KeyRound,
      label: "Keys",
      path: `/secrets/${workspaceId}`,
      matchPrefix: `/secrets/${workspaceId}`,
      flag: "project_keys",
    },
    {
      icon: MessagesSquare,
      label: "Chat",
      path: `/workspace/${workspaceId}`,
      matchPrefix: `/workspace/${workspaceId}`,
      flag: "messaging",
    },
    {
      icon: Kanban,
      label: "ToDo",
      path:
        pinnedBoard && pinnedBoard.length > 0
          ? `/todo/${workspaceId}/board/${pinnedBoard[0]._id}`
          : `/todo/${workspaceId}`,
      matchPrefix: `/todo/${workspaceId}`,
      flag: "todos",
    },
    {
      icon: Files,
      label: "Docs",
      path: `/data-room/${workspaceId}`,
      matchPrefix: `/data-room/${workspaceId}`,
      flag: "data_room",
    },
    {
      icon: Calendar,
      label: "Attend",
      path: `/attendance/${workspaceId}`,
      matchPrefix: `/attendance/${workspaceId}`,
      flag: "attendance",
    },
  ];

  const visibleNavigationItems = navigationItems.filter(
    (item) => !item.flag || isEnabled(item.flag),
  );

  const handleNavigate = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="w-[80vw] max-w-[300px] p-0 bg-sidebar text-sidebar-foreground border-r border-sidebar-border md:hidden flex flex-row gap-0 [&>button]:text-sidebar-foreground [&>button]:right-2.5 [&>button]:top-3"
      >
        <VisuallyHidden>
          <SheetTitle>Workspace Navigation</SheetTitle>
        </VisuallyHidden>

        {/* Left App Rail (Compact Slack-style) */}
        <div className="flex h-full w-[50px] shrink-0 flex-col items-center gap-y-2 bg-sidebar-background border-r border-sidebar-border py-2.5">
          <WorkspaceSwitcher />

          <div className="flex flex-1 flex-col items-center gap-y-1.5 overflow-y-auto py-1.5 w-full px-1">
            {visibleNavigationItems.map((item) => {
              const isActive =
                pathname.startsWith(item.matchPrefix) &&
                !pathname.startsWith(`/workspace/${workspaceId}/profile`);

              return (
                <button
                  key={item.matchPrefix}
                  onClick={() => handleNavigate(item.path)}
                  className={cn(
                    "flex flex-col items-center justify-center w-full py-1.5 rounded-md transition-colors gap-y-0.5",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/65 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <item.icon className="size-4" />
                  <span className="text-[9px] font-medium leading-none truncate max-w-full px-0.5">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto flex flex-col items-center gap-y-1.5 pt-2 border-t border-sidebar-border/60 w-full px-1">
            <button
              onClick={() =>
                handleNavigate(`/workspace/${workspaceId}/profile`)
              }
              className={cn(
                "flex flex-col items-center justify-center w-full py-1.5 rounded-md transition-colors gap-y-0.5",
                pathname.startsWith(`/workspace/${workspaceId}/profile`)
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/65 hover:bg-sidebar-accent/50",
              )}
            >
              <UserCircle className="size-4" />
              <span className="text-[9px] font-medium leading-none">
                Profile
              </span>
            </button>

            <button
              onClick={() => handleNavigate("/admin")}
              className="flex flex-col items-center justify-center w-full py-1.5 rounded-md text-sidebar-foreground/65 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors gap-y-0.5"
            >
              <Shield className="size-4" />
              <span className="text-[9px] font-medium leading-none">Admin</span>
            </button>

            <div className="pt-1">
              <UserButton />
            </div>
          </div>
        </div>

        {/* Right Module Sidebar Content */}
        <div className="flex-1 min-w-0 h-full overflow-y-auto">
          <WorkspaceSidebar>{sidebarContent}</WorkspaceSidebar>
        </div>
      </SheetContent>
    </Sheet>
  );
};
