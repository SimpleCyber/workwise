"use client";

import { useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  HashIcon,
  Search,
  Bell,
  Settings,
  MessageSquareText,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { ChatWorkspaceSkeleton } from "@/components/skeletons/page-skeletons";
import { MobileSidebarTrigger } from "@/components/sidebar/mobile-sidebar-trigger";
import { MobileHeaderActions } from "@/components/sidebar/mobile-header-actions";

import { useGetWorkspace } from "@/features/workspaces/api/use-get-workspace";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { useGetWorkspaces } from "@/features/workspaces/api/use-get-workspaces";
import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useCreateChannelModal } from "@/features/channels/store/use-create-channel-modal";

import { useMobile } from "@/hooks/use-mobile";
import { useWorkspaceId } from "@/hooks/use-workspace-id";

import { Button } from "@/components/ui/button";

import { WorkspaceSidebarContent } from "./workspace-sidebar-content";
import { SidebarItem } from "./sidebar-item";
import { UserItem } from "./user-item";
import { WorkspaceSection } from "./workspace-section";

const WorkspaceIdPage = () => {
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const isMobile = useMobile();
  const [open, setOpen] = useCreateChannelModal();

  const { data: workspaceInfo, isLoading: workspaceLoading } =
    useGetWorkspaceInfo({
      id: workspaceId,
    });
  const { data: workspace } = useGetWorkspace({ id: workspaceId });
  const { data: channels, isLoading: channelsLoading } = useGetChannels({
    workspaceId,
  });

  const channelId = useMemo(() => channels?.[0]?._id, [channels]);

  useEffect(() => {
    if (isMobile === undefined) return;
    if (isMobile) return;
    if (workspaceLoading || channelsLoading || !workspaceInfo) return;

    if (channelId)
      router.replace(`/workspace/${workspaceId}/channel/${channelId}`);
    else if (!open && workspaceInfo.role === "admin") setOpen(true);
  }, [
    channelId,
    workspaceLoading,
    channelsLoading,
    workspaceInfo,
    open,
    setOpen,
    router,
    workspaceId,
    isMobile,
  ]);

  if (workspaceLoading || channelsLoading) {
    return <ChatWorkspaceSkeleton />;
  }

  if (!workspaceId || !workspaceInfo) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-2 bg-background">
        <TriangleAlert className="size-5 text-muted-foreground" />
        <span className="text-sm">Workspace not found.</span>
      </div>
    );
  }

  if (isMobile) {
    const badgeBg = workspace?.color || "#616061";
    const isLightBg = (() => {
      const hex = badgeBg.replace("#", "");
      if (hex.length !== 6 && hex.length !== 3) return false;
      const full =
        hex.length === 3
          ? hex
              .split("")
              .map((c) => c + c)
              .join("")
          : hex;
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
    })();

    return (
      <div className="flex flex-col h-full bg-background pb-20">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-3 py-3 flex items-center justify-between border-b">
          <div className="flex items-center gap-x-2 min-w-0">
            <MobileSidebarTrigger />
            <div
              className={`size-8 rounded-lg flex items-center justify-center font-bold border border-border/40 shrink-0 ${
                isLightBg ? "text-neutral-900" : "text-white"
              }`}
              style={{ backgroundColor: badgeBg }}
            >
              {workspace?.name?.charAt(0).toUpperCase()}
            </div>
            <h1 className="text-lg font-bold truncate max-w-[180px]">
              {workspace?.name}
            </h1>
          </div>
          <div className="flex items-center gap-x-1">
            <MobileHeaderActions />
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => {
                window.dispatchEvent(
                  new KeyboardEvent("keydown", { key: "k", metaKey: true }),
                );
              }}
              aria-label="Search workspace"
            >
              <Search className="size-4 text-muted-foreground" />
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-2 pt-4">
          <div className="px-3 mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              Conversations
            </h2>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground"
              onClick={() => setOpen(true)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
          <WorkspaceSidebarContent />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-2 bg-gray-900/95 text-white">
      <TriangleAlert className="size-5" />
      <span className="text-sm">No Channel(s) found.</span>
    </div>
  );
};

export default WorkspaceIdPage;
