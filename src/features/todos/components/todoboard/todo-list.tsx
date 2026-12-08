"use client";

import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Loader } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMobile } from "@/hooks/use-mobile";
import { useGetCards } from "@/features/todos/api/use-get-cards";

import type { Id } from "../../../../../convex/_generated/dataModel";
import { TodoTask } from "./todo-task";
import { TodoAddCard } from "./todo-add-card";
import { TodoListHeader, type SortOption } from "./todo-list-header";
import { useUpdateList } from "../../api/use-update-list";

interface TodoListProps {
  list: {
    _id: Id<"todoLists">;
    name: string;
    position: number;
    boardId: Id<"todoBoards">;
    memberId: Id<"members">;
    workspaceId: Id<"workspaces">;
    isArchived?: boolean;
    isCollapsed?: boolean;
    sortBy?: SortOption;
    createdAt: number;
    updatedAt: number;
  };
  dragHandleProps: any;
}

export const TodoList = ({ list, dragHandleProps }: TodoListProps) => {
  const isMobile = useMobile();
  const [isAddingCard, setIsAddingCard] = useState(false);
  const { data: cards, isLoading } = useGetCards({ listId: list._id });
  const { mutate: updateList } = useUpdateList();
  const sortBy = list.sortBy ?? "manual";

  const isCollapsed = list.isCollapsed ?? false;

  const filteredCards = useMemo(() => {
    return cards ? cards.filter((card) => !card.isArchived) : [];
  }, [cards]);

  const sortedCards = useMemo(() => {
    if (!filteredCards.length) return [];

    const sorted = [...filteredCards];

    switch (sortBy) {
      case "newest":
        return sorted.sort((a, b) => b.createdAt - a.createdAt);
      case "oldest":
        return sorted.sort((a, b) => a.createdAt - b.createdAt);
      case "alphabetical":
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case "manual":
      default:
        return sorted.sort((a, b) => a.position - b.position);
    }
  }, [filteredCards, sortBy]);

  const taskCounts = useMemo(() => {
    if (!filteredCards.length) return { completed: 0, total: 0 };

    const completed = filteredCards.filter((card) => card.isCompleted).length;
    const total = filteredCards.length;

    return { completed, total };
  }, [filteredCards]);

  const getCollapsedWidth = () => {
    const baseWidth = 55;
    return baseWidth;
  };

  const handleToggleCollapse = () => {
    const newCollapsedState = !isCollapsed;
    updateList({
      listId: list._id,
      isCollapsed: newCollapsedState,
    });
    if (!newCollapsedState && isAddingCard) {
      setIsAddingCard(false);
    }
  };

  const handleSortChange = (newSortBy: SortOption) => {
    updateList(
      {
        listId: list._id,
        sortBy: newSortBy,
      },
      {
        onSuccess: () => {
          toast.success(`Sorted by ${newSortBy}`);
        },
        onError: (error) => {
          toast.error(`Failed to sort: ${error.message}`);
        },
      },
    );
  };

  const collapsedWidth = getCollapsedWidth();

  if (isMobile) {
    const activeCards = sortedCards.filter((c) => !c.isCompleted);
    const completedCards = sortedCards.filter((c) => c.isCompleted);
    const progressPct =
      taskCounts.total > 0
        ? Math.round((taskCounts.completed / taskCounts.total) * 100)
        : 0;

    return (
      <div className="w-full space-y-3">
        {/* Clean Mobile List Header + Progress */}
        <div className="rounded-xl border border-border/60 bg-card/60 px-3.5 py-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {list.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {taskCounts.completed} of {taskCounts.total} completed
              </p>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {progressPct}%
              </span>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-border/60 bg-card p-3.5 flex items-center gap-3"
              >
                <Skeleton className="h-5 w-5 rounded-full shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedCards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium text-foreground">No tasks yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Tap + below to add your first task to {list.name}.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {activeCards.map((card) => (
              <TodoTask key={card._id} card={card} />
            ))}

            {completedCards.length > 0 && (
              <div className="pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1 mb-2">
                  Completed ({completedCards.length})
                </p>
                {completedCards.map((card) => (
                  <TodoTask key={card._id} card={card} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="transition-all duration-300 ease-in-out"
      style={{
        width: isCollapsed ? `${collapsedWidth}px` : "288px",
      }}
    >
      <Card
        className={`bg-muted/50 transition-all duration-300 ease-in-out ${isCollapsed ? "" : ""}`}
      >
        <TodoListHeader
          list={list}
          dragHandleProps={dragHandleProps}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
          taskCounts={taskCounts}
          sortBy={sortBy}
          onSortChange={handleSortChange}
        />

        {!isCollapsed && (
          <Droppable droppableId={list._id} type="card">
            {(provided, snapshot) => (
              <CardContent
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-2 min-h-[100px] ${snapshot.isDraggingOver ? "bg-muted/50" : ""}`}
              >
                {isLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader className="size-4 animate-spin" />
                  </div>
                ) : (
                  sortedCards.map((card, index) => (
                    <Draggable
                      key={card._id}
                      draggableId={card._id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={snapshot.isDragging ? "rotate-2" : ""}
                        >
                          <TodoTask card={card} />
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}

                <TodoAddCard
                  listId={list._id}
                  isAddingCard={isAddingCard}
                  setIsAddingCard={setIsAddingCard}
                />
              </CardContent>
            )}
          </Droppable>
        )}
      </Card>
    </div>
  );
};
