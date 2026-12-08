"use client";

import {
  MessagesSquare,
  ListTodo,
  Kanban,
  Bell,
  MoreHorizontal,
  Settings,
  CalendarClock,
  Files,
  Calendar,
  Network,
  KeyRound,
  Shield,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAtom } from "jotai";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetUnreadCount } from "@/hooks/use-notifications";
import { usePinnedBoard } from "@/hooks/use-pinned-board";
import { useFeatureFlags } from "@/components/feature-flags";
import {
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
  const { isEnabled } = useFeatureFlags();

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
    (pathname === `/workspace/${workspaceId}` ||
      pathname.startsWith(`/workspace/${workspaceId}/channel`) ||
      pathname.startsWith(`/workspace/${workspaceId}/member`));

  const isTodoActive =
    !notificationOpen && pathname.startsWith(`/todo/${workspaceId}`);

  const isProjectsActive =
    !notificationOpen && pathname.startsWith(`/projects/${workspaceId}`);

  const isMoreActive =
    !notificationOpen &&
    (pathname.startsWith(`/workspace/${workspaceId}/profile`) ||
      pathname.startsWith(`/data-room/${workspaceId}`) ||
      pathname.startsWith(`/attendance/${workspaceId}`) ||
      pathname.startsWith(`/test/${workspaceId}`) ||
      pathname.startsWith(`/secrets/${workspaceId}`));

  const handleOpenNotifications = () => {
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

  const handleOpenCalendar = () => {
    setCalendarOpen(true);
    setNotificationOpen(false);
    setNotesOpen(false);
    setProjectTask(null);
    setTodoCard(null);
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

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-y-1 py-1 transition-colors duration-200 outline-none",
              isMoreActive
                ? "text-sidebar-accent-foreground"
                : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
            )}
          >
            <MoreHorizontal
              className={cn("size-5", isMoreActive && "scale-110")}
            />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="end"
          sideOffset={10}
          className="w-48 mb-1"
        >
          <DropdownMenuItem
            onClick={() => {
              setNotificationOpen(false);
              router.push(`/workspace/${workspaceId}/profile`);
            }}
            className="cursor-pointer py-2.5"
          >
            <Settings className="size-4 mr-2.5" />
            Settings
          </DropdownMenuItem>
          {isEnabled("header_calendar") && (
            <DropdownMenuItem
              onClick={handleOpenCalendar}
              className="cursor-pointer py-2.5"
            >
              <CalendarClock className="size-4 mr-2.5" />
              Calendar
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          {isEnabled("data_room") && (
            <DropdownMenuItem
              onClick={() => router.push(`/data-room/${workspaceId}`)}
              className="cursor-pointer py-2"
            >
              <Files className="size-4 mr-2.5" />
              Documents
            </DropdownMenuItem>
          )}
          {isEnabled("attendance") && (
            <DropdownMenuItem
              onClick={() => router.push(`/attendance/${workspaceId}`)}
              className="cursor-pointer py-2"
            >
              <Calendar className="size-4 mr-2.5" />
              Attendance
            </DropdownMenuItem>
          )}
          {isEnabled("tree_planning") && (
            <DropdownMenuItem
              onClick={() => router.push(`/test/${workspaceId}`)}
              className="cursor-pointer py-2"
            >
              <Network className="size-4 mr-2.5" />
              Planning
            </DropdownMenuItem>
          )}
          {isEnabled("project_keys") && (
            <DropdownMenuItem
              onClick={() => router.push(`/secrets/${workspaceId}`)}
              className="cursor-pointer py-2"
            >
              <KeyRound className="size-4 mr-2.5" />
              Project Keys
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => router.push("/admin")}
            className="cursor-pointer py-2"
          >
            <Shield className="size-4 mr-2.5" />
            Admin Console
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
};
