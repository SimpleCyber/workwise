"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Copy, Check, KeyRound } from "lucide-react";
import { KanbanBoardSkeleton } from "@/components/skeletons/page-skeletons";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProjectKanbanBoard } from "@/features/projects/components/project-kanban-board";
import { SalesPipelineBoard } from "@/features/projects/components/sales-pipeline-board";
import { useGetWorkspaceMembers } from "@/features/projects/api/use-get-workspace-members";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { useUpdateProjectTask } from "@/features/projects/api/use-update-project-task";
import { toast } from "sonner";

import { useGetWorkspaceProjects } from "@/features/test/api/all-data-hook";
import { useFeatureFlags } from "@/components/feature-flags";

import { useCurrentUser } from "../../../../../features/auth/api/use-current-user";
import { MobileSidebarTrigger } from "@/components/sidebar/mobile-sidebar-trigger";
import { MobileHeaderActions } from "@/components/sidebar/mobile-header-actions";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ProjectBoardPage({
  params,
}: {
  params: { workspaceId: Id<"workspaces">; boardId: Id<"projectBoards"> };
}) {
  const { workspaceId, boardId } = params;
  const { isEnabled } = useFeatureFlags();
  const showProjectKeys = isEnabled("project_keys");

  // ✅ get the signed-in user directly from auth
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  // get all project details 😵‍💫
  const { data: projectDetails, isLoading } =
    useGetWorkspaceProjects(workspaceId);

  const board = useQuery(api.projects.getProjectBoard, { boardId });
  const lists = useQuery(api.projects.getProjectLists, { boardId });
  const { data: workspaceMembers, isLoading: membersLoading } =
    useGetWorkspaceMembers({ workspaceId });

  const [selectedMemberIds, setSelectedMemberIds] = useState<Id<"members">[]>(
    [],
  );
  const { mutate: updateTask } = useUpdateProjectTask();

  const salesLeads = useQuery(
    api.sales.getLeads,
    board?.projectType === "sales" ? { boardId } : "skip",
  );
  const mutateAddLead = useMutation(api.sales.addLead);
  const mutateBulkAddLeads = useMutation(api.sales.addBulkLeads);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isCopied, setIsCopied] = useState(false);
  const csvFormat = `name,phone,email,description
"John Doe",+1234567890,john@example.com,Notes`;

  const handleCopyFormat = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(csvFormat);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAddLead = async () => {
    try {
      await mutateAddLead({
        boardId,
        workspaceId,
        name: "New Lead",
        phone: "+91 ",
        email: "",
        description: "",
      });
      toast.success("New lead added!");
    } catch (e) {
      toast.error("Failed to create lead");
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split("\n");
        if (lines.length < 2)
          return toast.error("CSV file is empty or missing data rows");

        const headers = lines[0]
          .toLowerCase()
          .split(",")
          .map((s) => s.trim());
        const leadsToInsert = [];

        // Regex to split by comma ignoring commas inside double quotes
        const regex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/;

        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const columns = lines[i]
            .split(regex)
            .map((s) => s.replace(/^"|"$/g, "").trim());

          const getVal = (possibleKeys: string[]) => {
            const idx = headers.findIndex((h) =>
              possibleKeys.some((key) => h.includes(key)),
            );
            return idx >= 0 ? columns[idx] : undefined;
          };

          const name = getVal(["name", "lead"]) || "Unknown Contact";
          const phone = getVal(["phone", "mobile", "number"]) || "";
          const email = getVal(["email", "mail"]) || "";
          const description = getVal(["desc", "note"]) || "";

          if (name || phone) {
            leadsToInsert.push({ name, phone, email, description });
          }
        }

        if (leadsToInsert.length === 0) {
          return toast.error(
            "No valid rows found in CSV. Headers must contain name, phone, email, etc.",
          );
        }

        const toastId = toast.loading(
          `Importing ${leadsToInsert.length} leads...`,
        );
        await mutateBulkAddLeads({
          boardId,
          workspaceId,
          leads: leadsToInsert,
        });
        toast.dismiss(toastId);
        toast.success(`Imported ${leadsToInsert.length} leads successfully!`);
      } catch (err) {
        toast.error("Failed to parse CSV");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  function handleDragEnd(result: DropResult) {
    const { destination, source, draggableId, type } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    if (type === "task") {
      const taskId = draggableId as Id<"projectTasks">;
      if (source.droppableId !== destination.droppableId) {
        const newListId = destination.droppableId as Id<"projectLists">;
        // Optimistically hide the dragged task from its source list to avoid flicker
        window.dispatchEvent(
          new CustomEvent("kanban:optimistic-hide", { detail: { taskId } }),
        );
        updateTask(
          { taskId, listId: newListId, position: destination.index },
          {
            onError: (err) => toast.error(err.message || "Failed to move task"),
          },
        );
      } else {
        updateTask(
          { taskId, position: destination.index },
          {
            onError: (err) =>
              toast.error(err.message || "Failed to reorder task"),
          },
        );
      }
    }
  }

  if (board === undefined || lists === undefined) {
    return <KanbanBoardSkeleton />;
  }

  if (!board) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        Board not found.
      </div>
    );
  }

  const handleMemberToggle = (memberId: Id<"members">) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  };

  const handleClearFilter = () => setSelectedMemberIds([]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-[49px] flex-wrap sm:flex-nowrap items-center border-b bg-background px-3 sm:px-4 py-2 sm:py-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MobileSidebarTrigger />
          <span className="text-xs sm:text-sm text-muted-foreground font-mono bg-muted px-2 py-0.5 sm:py-1 rounded shrink-0">
            {board.boardCode}
          </span>
          <h1 className="text-base sm:text-lg font-semibold truncate">
            {board.name}
          </h1>
        </div>

        {/* Right Header Actions */}
        <div className="ml-auto flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full pb-1 sm:pb-0">
          <MobileHeaderActions />
          {showProjectKeys && (
            <Link
              href={`/secrets/${workspaceId}?boardId=${boardId}`}
              className="shrink-0"
            >
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5 font-medium text-muted-foreground hover:text-foreground"
                title="Manage Secret Keys for this project"
              >
                <KeyRound className="size-3.5 text-emerald-500" />
                Secret Keys
              </Button>
            </Link>
          )}
          {board.projectType === "sales" && (
            <>
              <div className="flex items-center gap-4 mr-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  All Leads
                  <span className="text-xs rounded-full bg-muted text-muted-foreground px-2 py-0.5 ml-1 font-medium">
                    {salesLeads?.length || 0}
                  </span>
                </h2>
                <div className="h-4 w-px bg-border" />
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        size="icon"
                        variant="outline"
                        className="size-7 rounded-full shadow-sm hover:border-primary transition-colors cursor-pointer group"
                      >
                        <Upload className="size-3 group-hover:text-primary transition-colors" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      align="end"
                      className="w-[280px] p-0 z-50"
                    >
                      <div className="flex flex-col bg-popover rounded-md">
                        <div className="px-3 py-2 border-b flex items-center justify-between">
                          <span className="font-semibold text-xs text-foreground mt-0">
                            CSV Format Required
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-5 hover:bg-muted"
                            onClick={handleCopyFormat}
                            title="Copy format"
                          >
                            {isCopied ? (
                              <Check className="size-3 text-emerald-500" />
                            ) : (
                              <Copy className="size-3 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                        <div className="p-3 bg-muted/30 text-left">
                          <pre className="text-[10px] font-mono text-muted-foreground whitespace-pre-wrap select-all">
                            {csvFormat}
                          </pre>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleCsvUpload}
                />
                <Button
                  onClick={handleAddLead}
                  size="icon"
                  variant="outline"
                  className="size-7 rounded-full shadow-sm hover:border-primary transition-colors cursor-pointer group"
                  title="Add New Lead"
                >
                  <Plus className="size-3 group-hover:text-primary transition-colors" />
                </Button>
              </div>
              <div className="h-4 w-px bg-border mr-1" />
            </>
          )}
          <Button
            variant={selectedMemberIds.length === 0 ? "secondary" : "ghost"}
            size="sm"
            onClick={handleClearFilter}
            className="rounded-full px-3 py-1 text-xs"
          >
            All Users
            {selectedMemberIds.length > 0 && (
              <span className="ml-1 text-xs bg-primary text-primary-foreground rounded-full px-1">
                {selectedMemberIds.length}
              </span>
            )}
          </Button>
          {workspaceMembers?.map((member) => {
            const isSelected = selectedMemberIds.includes(member._id);
            return (
              <Button
                key={member._id}
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 transition-all hover:bg-muted"
                onClick={() => handleMemberToggle(member._id)}
                title={`${isSelected ? "Remove filter for" : "Filter tasks assigned to"} ${member.user?.name || "Unknown User"}`}
              >
                <Avatar
                  className={`h-9 w-9 border-2 ${isSelected ? "border-blue-500" : "border-transparent"}`}
                >
                  <AvatarImage src={member.user?.image || "/placeholder.svg"} />
                  <AvatarFallback className="text-xs">
                    {member.user?.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="sr-only">
                  {member.user?.name || "Unknown User"}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex overflow-hidden w-full h-full">
          <div className="w-full flex-shrink-0 flex-grow h-full bg-background">
            {board.projectType === "sales" ? (
              <SalesPipelineBoard boardId={boardId} workspaceId={workspaceId} />
            ) : (
              <ProjectKanbanBoard
                boardId={boardId}
                lists={lists || []}
                selectedMemberIds={selectedMemberIds}
              />
            )}
          </div>
        </div>
      </DragDropContext>
    </div>
  );
}
