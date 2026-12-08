"use client";

import { MessagesSquare, ListTodo, Kanban, Bell, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAtom } from "jotai";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetUnreadCount } from "@/hooks/use-notifications";
import { usePinnedBoard } from "@/hooks/use-pinned-board";
import {
  mobileNavDrawerOpenAtom,
  notificationOpenAtom,
  calendarOpenAtom,
  notesOpenAtom,
  selectedProjectTaskAtom,
  selectedTodoCardAtom,
} from "@/lib/panel-atoms";
import { cn } from "@/lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export const BottomNav = () => {
  const pathname = usePathname();
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const unreadCount = useGetUnreadCount();
  const pinnedBoard = usePinnedBoard(workspaceId as Id<"workspaces"> | null);

  const [drawerOpen, setDrawerOpen] = useAtom(mobileNavDrawerOpenAtom);
  const [notificationOpen, setNotificationOpen] = useAtom(notificationOpenAtom);
  const [, setCalendarOpen] = useAtom(calendarOpenAtom);
  const [, setNotesOpen] = useAtom(notesOpenAtom);
  const [, setProjectTask] = useAtom(selectedProjectTaskAtom);
  const [, setTodoCard] = useAtom(selectedTodoCardAtom);

  if (!workspaceId) return null;

  const todoPath =
    pinnedBoard && pinnedBoard.length > 0
      ? `/todo/${workspaceId}/board/${pinnedBoard[0]._id}`
      : `/todo/${workspaceId}`;

  const isChatActive =
    !notificationOpen &&
    !drawerOpen &&
    (pathname === `/workspace/${workspaceId}` ||
      pathname.startsWith(`/workspace/${workspaceId}/channel`) ||
      pathname.startsWith(`/workspace/${workspaceId}/member`));

  const isTodoActive =
    !notificationOpen &&
    !drawerOpen &&
    pathname.startsWith(`/todo/${workspaceId}`);

  const isProjectsActive =
    !notificationOpen &&
    !drawerOpen &&
    pathname.startsWith(`/projects/${workspaceId}`);

  const handleOpenNotifications = () => {
    setDrawerOpen(false);
    setNotificationOpen((prev) => {
      const next = !prev;
      if (next) {
        setCalendarOpen(false);
        setNotesOpen(false);
        setProjectTask(null);
        setTodoCard(null);
      }
      return next;
    });
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 pb-[env(safe-area-inset-bottom)] items-center justify-around border-t border-sidebar-border bg-sidebar md:hidden px-1">
      <button
        onClick={() => {
          setNotificationOpen(false);
          router.push(`/workspace/${workspaceId}`);
        }}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200",
          isChatActive
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
        )}
      >
        <MessagesSquare className={cn("size-5", isChatActive && "scale-110")} />
        <span className="text-[10px] font-medium">Chat</span>
      </button>

      <button
        onClick={() => {
          setNotificationOpen(false);
          router.push(todoPath);
        }}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200",
          isTodoActive
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
        )}
      >
        <Kanban className={cn("size-5", isTodoActive && "scale-110")} />
        <span className="text-[10px] font-medium">To-Do</span>
      </button>

      <button
        onClick={() => {
          setNotificationOpen(false);
          router.push(`/projects/${workspaceId}`);
        }}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200",
          isProjectsActive
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
        )}
      >
        <ListTodo className={cn("size-5", isProjectsActive && "scale-110")} />
        <span className="text-[10px] font-medium">Projects</span>
      </button>

      <button
        onClick={handleOpenNotifications}
        className={cn(
          "relative flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200",
          notificationOpen
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
        )}
      >
        <div className="relative">
          <Bell className={cn("size-5", notificationOpen && "scale-110")} />
          {!!unreadCount && unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white leading-none">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-medium">Alerts</span>
      </button>

      <button
        onClick={() => {
          setNotificationOpen(false);
          setDrawerOpen(true);
        }}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200",
          drawerOpen
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
        )}
      >
        <Menu className={cn("size-5", drawerOpen && "scale-110")} />
        <span className="text-[10px] font-medium">More</span>
      </button>
    </nav>
  );
};
