"use client";

import { HashIcon, Users } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useCreateChannelModal } from "@/features/channels/store/use-create-channel-modal";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useChannelId } from "@/hooks/use-channel-id";
import { useMemberId } from "@/hooks/use-member-id";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetWorkspaceProjectChats } from "@/features/projects/api/use-get-workspace-project-chats";
import { useCreateProjectChat } from "@/features/projects/api/use-create-project-chat";
import { useGetProjectBoards } from "@/features/projects/api/use-get-project-boards";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { ResponsiveModal } from "@/components/responsive-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { SidebarItem } from "@/app/workspace/[workspaceId]/sidebar-item";
import { UserItem } from "@/app/workspace/[workspaceId]/user-item";
import { WorkspaceSection } from "@/app/workspace/[workspaceId]/workspace-section";

import { useFeatureFlags } from "@/components/feature-flags";

export const WorkspaceSidebarContent = () => {
  const { isEnabled } = useFeatureFlags();
  const showDMs = isEnabled("chat_dms");
  const workspaceId = useWorkspaceId();
  const channelId = useChannelId();
  const memberId = useMemberId();

  const router = useRouter();
  const [_open, setOpen] = useCreateChannelModal();
  const [groupOpen, setGroupOpen] = useState(false);
  const [groupTitle, setGroupTitle] = useState("");
  const [selectedBoardId, setSelectedBoardId] = useState<string>("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { data: projectBoards } = useGetProjectBoards({ workspaceId });
  const { createChat } = useCreateProjectChat();

  const { data: member } = useCurrentMember({ workspaceId });
  const { data: channels, isLoading: channelsLoading } = useGetChannels({
    workspaceId,
  });
  const { data: members, isLoading: membersLoading } = useGetMembers({
    workspaceId,
  });
  const { chats: projectChats, isLoading: chatsLoading } =
    useGetWorkspaceProjectChats(workspaceId);

  if (channelsLoading || membersLoading || chatsLoading) {
    return (
      <div className="space-y-2 p-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-7 w-full rounded-md bg-sidebar-accent/60"
          />
        ))}
      </div>
    );
  }

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetBoardId = selectedBoardId || projectBoards?.[0]?._id;
    if (!groupTitle.trim() || !targetBoardId || !currentUser?._id) return;

    try {
      setIsCreatingGroup(true);
      await createChat({
        workspaceId,
        boardId: targetBoardId as any,
        title: groupTitle.trim(),
        createdBy: currentUser._id,
      });
      toast.success("Group created");
      setGroupTitle("");
      setGroupOpen(false);
    } catch {
      toast.error("Failed to create group");
    } finally {
      setIsCreatingGroup(false);
    }
  };

  return (
    <>
      <ResponsiveModal
        open={groupOpen}
        onOpenChange={setGroupOpen}
        title="Create a Group"
        description="Start a new group chat linked to a project board."
      >
        <form onSubmit={handleCreateGroup} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="group-title">Group Name</Label>
            <Input
              id="group-title"
              value={groupTitle}
              onChange={(e) => setGroupTitle(e.target.value)}
              placeholder="e.g. Design Sync"
              className="h-11 text-base sm:text-sm"
              disabled={isCreatingGroup}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Project Board</Label>
            {projectBoards && projectBoards.length > 0 ? (
              <Select
                value={selectedBoardId || projectBoards[0]._id}
                onValueChange={setSelectedBoardId}
              >
                <SelectTrigger className="h-11 text-base sm:text-sm">
                  <SelectValue placeholder="Select a project board" />
                </SelectTrigger>
                <SelectContent>
                  {projectBoards.map((board) => (
                    <SelectItem key={board._id} value={board._id}>
                      {board.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-xs text-muted-foreground">
                No project boards found.{" "}
                <button
                  type="button"
                  className="underline text-primary"
                  onClick={() => {
                    setGroupOpen(false);
                    router.push(`/projects/${workspaceId}`);
                  }}
                >
                  Create a project board first
                </button>
                .
              </p>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              disabled={
                isCreatingGroup ||
                !groupTitle.trim() ||
                !projectBoards ||
                projectBoards.length === 0
              }
              className="w-full sm:w-auto h-10 sm:h-9"
            >
              Create Group
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      <div className="mt-2" />

      {channels && channels.length !== 0 && (
        <WorkspaceSection
          label="Channels"
          hint="New Channel"
          onNew={member?.role === "admin" ? () => setOpen(true) : undefined}
        >
          {channels?.map((item) => (
            <SidebarItem
              variant={channelId === item._id ? "active" : "default"}
              key={item._id}
              id={item._id}
              icon={HashIcon}
              label={item.name}
            />
          ))}
        </WorkspaceSection>
      )}

      <WorkspaceSection
        label="Groups"
        hint="New Group"
        onNew={() => setGroupOpen(true)}
      >
        {projectChats && projectChats.length > 0 ? (
          projectChats.map((item) => (
            <SidebarItem
              key={item._id}
              id={item._id}
              icon={Users}
              label={item.title || "Untitled Group"}
              href={`/projects/${workspaceId}/board/${item.boardId}`}
            />
          ))
        ) : (
          <p className="px-[18px] py-1 text-xs text-muted-foreground [[data-sidebar=true]_&]:text-sidebar-foreground/60">
            No groups yet
          </p>
        )}
      </WorkspaceSection>

      {showDMs && members && members.length !== 0 && (
        <WorkspaceSection
          label="Direct Messages"
          hint="New Direct Message"
          onNew={member?.role === "admin" ? () => {} : undefined}
        >
          {members?.map((item) => (
            <UserItem
              key={item._id}
              id={item._id}
              label={item.user.name}
              image={item.user.image}
              variant={item._id === memberId ? "active" : "default"}
            />
          ))}
        </WorkspaceSection>
      )}
    </>
  );
};
