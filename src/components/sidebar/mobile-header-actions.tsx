"use client";

import { CalendarClock, NotebookTabs } from "lucide-react";
import { useAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { useFeatureFlags } from "@/components/feature-flags";
import {
  calendarOpenAtom,
  notesOpenAtom,
  notificationOpenAtom,
  selectedProjectTaskAtom,
  selectedTodoCardAtom,
} from "@/lib/panel-atoms";

export const MobileHeaderActions = () => {
  const { isEnabled } = useFeatureFlags();
  const [calendarOpen, setCalendarOpen] = useAtom(calendarOpenAtom);
  const [notesOpen, setNotesOpen] = useAtom(notesOpenAtom);
  const [, setNotificationOpen] = useAtom(notificationOpenAtom);
  const [, setProjectTask] = useAtom(selectedProjectTaskAtom);
  const [, setTodoCard] = useAtom(selectedTodoCardAtom);

  const showCalendar = isEnabled("header_calendar");
  const showNotes = isEnabled("header_notes");

  if (!showCalendar && !showNotes) return null;

  return (
    <div className="flex md:hidden items-center gap-0.5 shrink-0">
      {showNotes && (
        <Button
          variant={notesOpen ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          aria-label="Notes"
          onClick={() => {
            setNotesOpen((prev) => {
              const next = !prev;
              if (next) {
                setCalendarOpen(false);
                setNotificationOpen(false);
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
      {showCalendar && (
        <Button
          variant={calendarOpen ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          aria-label="Calendar"
          onClick={() => {
            setCalendarOpen((prev) => {
              const next = !prev;
              if (next) {
                setNotesOpen(false);
                setNotificationOpen(false);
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
    </div>
  );
};
