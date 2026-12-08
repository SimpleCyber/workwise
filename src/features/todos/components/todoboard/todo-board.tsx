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
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { useMobile } from "@/hooks/use-mobile";
import { useCreateCard } from "@/features/todos/api/use-create-card";
import { useCreateList } from "@/features/todos/api/use-create-list";
import { useUpdateCard } from "@/features/todos/api/use-update-card";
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
  const { mutate: createList, isPending: isCreatingList } = useCreateList();
  const { mutate: updateCard } = useUpdateCard();

  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickDueDate, setQuickDueDate] = useState<number | undefined>(
    undefined,
  );
  const [addListOpen, setAddListOpen] = useState(false);
  const [newListName, setNewListName] = useState("");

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
    const dueDateToSave = quickDueDate;
    createCard(
      {
        title: quickTitle.trim(),
        listId: targetListId,
      },
      {
        onSuccess: (cardId) => {
          if (cardId && dueDateToSave) {
            updateCard({ cardId, dueDate: dueDateToSave });
          }
          setQuickTitle("");
          setQuickDueDate(undefined);
          setQuickAddOpen(false);
          toast.success("Task added");
        },
        onError: (err) => toast.error(err.message || "Failed to add task"),
      },
    );
  };

  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createList(
      { name: newListName.trim(), boardId },
      {
        onSuccess: (newListId) => {
          setNewListName("");
          setAddListOpen(false);
          if (newListId) setActiveListId(newListId);
          toast.success("List created");
        },
        onError: (err) => toast.error(err.message || "Failed to create list"),
      },
    );
  };

  if (isMobile) {
    const currentList =
      sortedLists.find((l) => l._id === activeListId) || sortedLists[0];

    return (
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col h-full w-full bg-background">
          {/* Mobile List Tabs + Top Add List (+) Button */}
          <div className="flex items-center gap-1.5 px-3 py-2.5 border-b overflow-x-auto shrink-0 bg-background w-full">
            {sortedLists.map((list) => {
              const active = currentList?._id === list._id;
              return (
                <button
                  key={list._id}
                  onClick={() => setActiveListId(list._id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {list.name}
                </button>
              );
            })}
            <button
              onClick={() => setAddListOpen(true)}
              className="inline-flex items-center justify-center h-7 w-7 rounded-md border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 shrink-0 transition-colors"
              aria-label="Add new list"
              title="Add new list"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          {/* Active List Full Width */}
          <div className="flex-1 overflow-y-auto p-3 pb-24 w-full">
            {currentList ? (
              <div className="space-y-3 w-full">
                <TodoList list={currentList} dragHandleProps={null} />
                <Button
                  variant="outline"
                  onClick={() => setQuickAddOpen(true)}
                  className="w-full h-10 rounded-xl border-dashed text-sm font-medium"
                >
                  Add Task
                </Button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  No lists yet
                </p>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                  Create your first list to start adding tasks.
                </p>
                <Button size="sm" onClick={() => setAddListOpen(true)}>
                  Create List
                </Button>
              </div>
            )}
          </div>

          {/* Add List Drawer */}
          <Drawer open={addListOpen} onOpenChange={setAddListOpen}>
            <DrawerContent className="px-4 pb-6">
              <DrawerHeader className="px-0">
                <DrawerTitle className="text-left">Create New List</DrawerTitle>
              </DrawerHeader>
              <form onSubmit={handleCreateListSubmit} className="space-y-4">
                <Input
                  placeholder="List name (e.g. Sprint Backlog)"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="h-11 text-base"
                  disabled={isCreatingList}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddListOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isCreatingList || !newListName.trim()}
                  >
                    Create List
                  </Button>
                </div>
              </form>
            </DrawerContent>
          </Drawer>

          <Drawer open={quickAddOpen} onOpenChange={setQuickAddOpen}>
            <DrawerContent className="px-4 pb-6">
              <DrawerHeader className="px-0">
                <DrawerTitle className="text-left">
                  New Task in {currentList?.name || "List"}
                </DrawerTitle>
              </DrawerHeader>
              <form onSubmit={handleQuickAddSubmit} className="space-y-3.5">
                <Input
                  autoFocus
                  placeholder="Task title (e.g. Review PR #42)"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="h-11 text-base"
                  disabled={isCreatingCard}
                />
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {[
                    {
                      label: "Today",
                      val: new Date().setHours(23, 59, 0, 0),
                    },
                    {
                      label: "Tomorrow",
                      val: new Date(Date.now() + 86400000).setHours(
                        23,
                        59,
                        0,
                        0,
                      ),
                    },
                    {
                      label: "Next Week",
                      val: new Date(Date.now() + 7 * 86400000).setHours(
                        23,
                        59,
                        0,
                        0,
                      ),
                    },
                  ].map((chip) => {
                    const isPicked =
                      quickDueDate &&
                      Math.abs(quickDueDate - chip.val) < 3600000;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() =>
                          setQuickDueDate(isPicked ? undefined : chip.val)
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors ${
                          isPicked
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-muted/50 text-muted-foreground border-border"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2 pt-1">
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
            </DrawerContent>
          </Drawer>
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
