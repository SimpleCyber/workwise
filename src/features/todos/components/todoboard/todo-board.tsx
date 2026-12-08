"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import {
  DragDropContext,
  Draggable,
  type DropResult,
  Droppable,
} from "@hello-pangea/dnd";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMobile } from "@/hooks/use-mobile";
import { useCreateCard } from "@/features/todos/api/use-create-card";
import { useReorderCard } from "@/features/todos/api/use-reorder-cards";
import { useReorderList } from "@/features/todos/api/use-reorder-lists";

import type { Id } from "../../../../../convex/_generated/dataModel";
import { TodoAddList } from "./todo-add-list";
import { TodoList } from "./todo-list";

interface TodoBoardProps {
  boardId: Id<"todoBoards">;
  lists: Array<{
    _id: Id<"todoLists">;
    name: string;
    position: number;
    boardId: Id<"todoBoards">;
    memberId: Id<"members">;
    workspaceId: Id<"workspaces">;
    isArchived?: boolean;
    sortBy?: "newest" | "oldest" | "alphabetical" | "manual";
    createdAt: number;
    updatedAt: number;
  }>;
}

export const TodoBoard = ({ boardId, lists }: TodoBoardProps) => {
  const isMobile = useMobile();
  const { mutate: reorderCard } = useReorderCard();
  const { mutate: reorderList } = useReorderList();
  const { mutate: createCard, isPending: isCreatingCard } = useCreateCard();

  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Handle list reordering
    if (type === "list") {
      const listId = draggableId as Id<"todoLists">;
      reorderList(
        {
          boardId,
          listId,
          newIndex: destination.index,
        },
        {
          onSuccess: () => toast.success("List reordered"),
          onError: (error) => {
            toast.error(error.message || "Failed to reorder list");
          },
        },
      );
      return;
    }

    // Handle card movement between lists
    const cardId = draggableId as Id<"todoCards">;
    const newListId = destination.droppableId as Id<"todoLists">;

    reorderCard(
      {
        cardId,
        newListId,
        newIndex: destination.index,
      },
      {
        onSuccess: () => {
          if (source.droppableId !== destination.droppableId) {
            toast.success("Card moved");
          } else {
            toast.success("Card reordered");
          }
        },
        onError: (error) => {
          toast.error(error.message || "Failed to reorder card");
        },
      },
    );
  };

  const sortedLists = [...lists]
    .filter((list) => !list.isArchived)
    .sort((a, b) => a.position - b.position);

  useEffect(() => {
    if (
      sortedLists.length > 0 &&
      (!activeListId || !sortedLists.some((l) => l._id === activeListId))
    ) {
      setActiveListId(sortedLists[0]._id);
    }
  }, [sortedLists, activeListId]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetListId = (activeListId || sortedLists[0]?._id) as
      | Id<"todoLists">
      | undefined;
    if (!targetListId || !quickTitle.trim()) return;
    createCard(
      { title: quickTitle.trim(), listId: targetListId },
      {
        onSuccess: () => {
          setQuickTitle("");
          setQuickAddOpen(false);
          toast.success("Task added");
        },
        onError: (err) => toast.error(err.message || "Failed to add task"),
      },
    );
  };

  if (isMobile) {
    const currentList =
      sortedLists.find((l) => l._id === activeListId) || sortedLists[0];

    return (
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col h-full bg-background">
          {/* Mobile List Pill Tabs */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b overflow-x-auto shrink-0 bg-muted/20">
            {sortedLists.map((list) => {
              const active = currentList?._id === list._id;
              return (
                <button
                  key={list._id}
                  onClick={() => setActiveListId(list._id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {list.name}
                </button>
              );
            })}
          </div>

          {/* Active List Full Width */}
          <div className="flex-1 overflow-y-auto p-3 pb-24">
            {currentList ? (
              <Droppable droppableId="board" type="list" direction="horizontal">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="w-full [&>div]:w-full [&_div.w-72]:w-full"
                  >
                    <TodoList list={currentList} dragHandleProps={null} />
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ) : (
              <div className="py-8 flex justify-center">
                <TodoAddList boardId={boardId} />
              </div>
            )}
            {currentList && (
              <div className="mt-4">
                <TodoAddList boardId={boardId} />
              </div>
            )}
          </div>

          {/* Mobile Quick-Add Task FAB */}
          {sortedLists.length > 0 && (
            <Button
              size="icon"
              onClick={() => setQuickAddOpen(true)}
              className="fixed bottom-20 right-4 z-30 h-14 w-14 rounded-2xl shadow-lg"
              aria-label="Quick add task"
            >
              <Plus className="size-6" />
            </Button>
          )}

          <Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>
                  Add Task to {currentList?.name || "List"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleQuickAddSubmit} className="space-y-4">
                <Input
                  autoFocus
                  placeholder="What needs to be done?"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="h-11 text-base"
                  disabled={isCreatingCard}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setQuickAddOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isCreatingCard || !quickTitle.trim()}
                  >
                    Add Task
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </DragDropContext>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="board" type="list" direction="horizontal">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex h-full gap-4 p-4 overflow-x-auto"
          >
            {sortedLists.map((list, index) => (
              <Draggable key={list._id} draggableId={list._id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`flex-shrink-0 ${snapshot.isDragging ? "rotate-2" : ""}`}
                  >
                    <TodoList
                      list={list}
                      dragHandleProps={provided.dragHandleProps}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            <TodoAddList boardId={boardId} />
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};
