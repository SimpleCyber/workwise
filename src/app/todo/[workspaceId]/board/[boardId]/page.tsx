"use client";

import { useRouter } from "next/navigation";
import { TriangleAlert, ChevronLeft, Users, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { KanbanBoardSkeleton } from "@/components/skeletons/page-skeletons";
import { MobileSidebarTrigger } from "@/components/sidebar/mobile-sidebar-trigger";
import { MobileHeaderActions } from "@/components/sidebar/mobile-header-actions";

import { useMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";

import { useGetBoard } from "@/features/todos/api/use-get-board";
import { useGetLists } from "@/features/todos/api/use-get-lists";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { KanbanBoard } from "@/features/todos/components/todoboard";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { Id } from "../../../../../../convex/_generated/dataModel";

interface BoardPageProps {
  params: {
    workspaceId: string;
    boardId: string;
  };
}

const BoardPage = ({ params }: BoardPageProps) => {
  const router = useRouter();
  const isMobile = useMobile();
  const boardId = params.boardId as Id<"todoBoards">;

  const { data: board, isLoading: boardLoading } = useGetBoard({ boardId });
  const { data: lists, isLoading: listsLoading } = useGetLists({ boardId });
  const { data: members, isLoading: membersLoading } = useGetMembers({
    workspaceId: params.workspaceId as Id<"workspaces">,
  });

  if (boardLoading || listsLoading) {
    return <KanbanBoardSkeleton />;
  }

  if (!board) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-2">
        <TriangleAlert className="size-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Board not found.</span>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[49px] items-center border-b bg-background px-2 sm:px-4 gap-1 sm:gap-2">
        <MobileSidebarTrigger />
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-8 w-8"
            onClick={() => router.push(`/todo/${params.workspaceId}`)}
          >
            <ChevronLeft className="size-5" />
          </Button>
        )}
        <h1 className="text-base sm:text-lg font-semibold truncate min-w-0">
          {board.name}
        </h1>
        {board.description && (
          <span className="hidden md:inline ml-2 text-sm text-muted-foreground truncate">
            {board.description}
          </span>
        )}
        <div className="ml-auto flex items-center gap-x-1.5 sm:gap-x-2 shrink-0">
          <MobileHeaderActions />
          {(() => {
            const boardMembers =
              members?.filter((member) => {
                if (!board) return false;
                if (board.memberId === member._id) return true;
                if (
                  board.visibility === "public" &&
                  board.allowedMembers &&
                  board.allowedMembers.includes(member._id)
                ) {
                  return true;
                }
                return false;
              }) || [];

            if (boardMembers.length === 0) return null;

            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 rounded-md px-2 shrink-0"
                    title="Board members"
                  >
                    <Users className="size-4" />
                    <ChevronDown className="size-3 opacity-70" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 max-h-72 overflow-y-auto"
                >
                  {boardMembers.map((member) => (
                    <DropdownMenuItem
                      key={member._id}
                      onClick={() =>
                        router.push(
                          `/workspace/${params.workspaceId}/member/${member._id}`,
                        )
                      }
                      className="cursor-pointer gap-2"
                    >
                      <Avatar className="h-6 w-6 shrink-0">
                        <AvatarImage src={member.user.image} />
                        <AvatarFallback className="text-[10px]">
                          {member.user.name?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="truncate text-sm font-medium">
                          {member.user.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Click to chat
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          })()}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <KanbanBoard boardId={boardId} lists={lists || []} />
      </div>
    </div>
  );
};

export default BoardPage;
