"use client";

import { Menu } from "lucide-react";
import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { mobileNavDrawerOpenAtom } from "@/lib/panel-atoms";

export const MobileSidebarTrigger = () => {
  const setDrawerOpen = useSetAtom(mobileNavDrawerOpenAtom);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="md:hidden h-8 w-8 shrink-0 mr-1.5"
      onClick={() => setDrawerOpen(true)}
      aria-label="Open workspace sidebar"
    >
      <Menu className="size-4" />
    </Button>
  );
};
