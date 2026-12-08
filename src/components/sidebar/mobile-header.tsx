"use client";

import React from "react";
import { useAtom } from "jotai";
import { usePathname } from "next/navigation";
import { Menu, Bell, CalendarClock, NotebookTabs } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { useGetUnreadCount } from "@/hooks/use-notifications";
import { useFeatureFlags } from "@/components/feature-flags";
import {
  mobileNavDrawerOpenAtom,
  notificationOpenAtom,
  calendarOpenAtom,
  notesOpenAtom,
  selectedProjectTaskAtom,
  selectedTodoCardAtom,
} from "@/lib/panel-atoms";

export const MobileHeader = () => {
  const pathname = usePathname();
  const workspaceId = useWorkspaceId();
  const { isEnabled } = useFeatureFlags();
  const { data: workspace } = useGetWorkspaceInfo({ id: workspaceId });
  const unreadCount = useGetUnreadCount();

  const [, setDrawerOpen] = useAtom(mobileNavDrawerOpenAtom);
  const [notificationOpen, setNotificationOpen] = useAtom(notificationOpenAtom);
  const [calendarOpen, setCalendarOpen] = useAtom(calendarOpenAtom);
  const [notesOpen, setNotesOpen] = useAtom(notesOpenAtom);
  const [, setProjectTask] = useAtom(selectedProjectTaskAtom);
  const [, setTodoCard] = useAtom(selectedTodoCardAtom);

  const showNotifications = isEnabled("header_notifications");
  const showCalendar = isEnabled("header_calendar");
  const showNotes = isEnabled("header_notes");

  const getModuleTitle = () => {
    if (pathname.includes("/test/")) return "Planning Tree";
    if (pathname.includes("/tree/")) return "Workspace Tree";
    if (pathname.includes("/projects/")) return "Projects";
    if (pathname.includes("/secrets/")) return "Project Keys";
    if (pathname.includes("/todo/")) return "To-Do";
    if (pathname.includes("/data-room/")) return "Documents";
    if (pathname.includes("/attendance/")) return "Attendance";
    if (pathname.includes("/profile")) return "Profile";
    return workspace?.name || "Workspace";
  };

  return (
    <header className="md:hidden flex h-12 shrink-0 items-center justify-between border-b border-border bg-background/95 backdrop-blur px-2.5 gap-2 z-30">
      <div className="flex items-center gap-2 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open workspace sidebar"
        >
          <Menu className="size-5" />
        </Button>

        <div className="flex items-center gap-2 min-w-0">
          {workspace?.name && (
            <div className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
              {workspace.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-sm font-semibold truncate">
            {getModuleTitle()}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {showNotifications && (
          <Button
            variant={notificationOpen ? "secondary" : "ghost"}
            size="icon"
            className="relative h-9 w-9"
            aria-label="Notifications"
            onClick={() => {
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
            }}
          >
            <Bell className="size-4" />
            {!!unreadCount && unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white leading-none">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Button>
        )}

        {showCalendar && (
          <Button
            variant={calendarOpen ? "secondary" : "ghost"}
            size="icon"
            className="h-9 w-9"
            aria-label="Calendar"
            onClick={() => {
              setCalendarOpen((prev) => {
                const next = !prev;
                if (next) {
                  setNotificationOpen(false);
                  setNotesOpen(false);
                  setProjectTask(null);
                  setTodoCard(null);
                }
                return next;
              });
            }}
          >
            <CalendarClock className="size-4" />
          </Button>
        )}

        {showNotes && (
          <Button
            variant={notesOpen ? "secondary" : "ghost"}
            size="icon"
            className="h-9 w-9"
            aria-label="Notes"
            onClick={() => {
              setNotesOpen((prev) => {
                const next = !prev;
                if (next) {
                  setNotificationOpen(false);
                  setCalendarOpen(false);
                  setProjectTask(null);
                  setTodoCard(null);
                }
                return next;
              });
            }}
          >
            <NotebookTabs className="size-4" />
          </Button>
        )}
      </div>
    </header>
  );
};
