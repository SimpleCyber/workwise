import { Skeleton } from "@/components/ui/skeleton";

export const WorkspaceHomeSkeleton = () => (
  <div className="min-h-[100dvh] w-full bg-background p-4 sm:p-8 space-y-8 max-w-6xl mx-auto">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-9 w-28 rounded-full" />
    </div>
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-9 w-36 rounded-full" />
    </div>
    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-border p-6 space-y-4 min-h-[160px]"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
        </div>
      ))}
    </div>
  </div>
);

export const ChatWorkspaceSkeleton = () => (
  <div className="flex h-full flex-col bg-background">
    <div className="flex h-[49px] items-center justify-between border-b px-4 shrink-0">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-5 rounded" />
        <Skeleton className="h-5 w-32" />
      </div>
      <Skeleton className="h-7 w-7 rounded-md" />
    </div>
    <div className="flex-1 p-4 space-y-5 overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3">
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-4 w-[80%] max-w-[340px]" />
            {i % 2 === 0 && <Skeleton className="h-4 w-[55%] max-w-[220px]" />}
          </div>
        </div>
      ))}
    </div>
    <div className="p-3 border-t shrink-0">
      <Skeleton className="h-11 w-full rounded-xl" />
    </div>
  </div>
);

export const BoardGridSkeleton = () => (
  <div className="flex h-full flex-col bg-background">
    <div className="flex h-[49px] items-center justify-between border-b px-4 shrink-0">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-8 w-28 rounded-md" />
    </div>
    <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
          <div className="flex items-center justify-between pt-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-6 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const KanbanBoardSkeleton = () => (
  <div className="flex h-full flex-col bg-background">
    <div className="flex h-[49px] items-center justify-between border-b px-4 shrink-0">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-14 rounded" />
        <Skeleton className="h-5 w-36" />
      </div>
      <div className="flex items-center gap-1.5">
        <Skeleton className="h-7 w-7 rounded-full" />
        <Skeleton className="h-7 w-7 rounded-full" />
      </div>
    </div>
    {/* Mobile list pills */}
    <div className="flex md:hidden items-center gap-2 px-3 py-2.5 border-b">
      <Skeleton className="h-7 w-20 rounded-full" />
      <Skeleton className="h-7 w-24 rounded-full" />
      <Skeleton className="h-7 w-16 rounded-full" />
    </div>
    <div className="flex flex-1 gap-4 p-4 overflow-hidden">
      {Array.from({ length: 3 }).map((_, col) => (
        <div
          key={col}
          className={`w-full md:w-72 shrink-0 rounded-xl border border-border p-3 space-y-3 ${
            col > 0 ? "hidden md:block" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-6 rounded-full" />
          </div>
          {Array.from({ length: 3 }).map((_, card) => (
            <div
              key={card}
              className="rounded-lg border border-border/60 p-3 space-y-2"
            >
              <Skeleton className="h-4 w-4/5" />
              <div className="flex items-center justify-between pt-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const AttendanceDashboardSkeleton = () => (
  <div className="flex h-full flex-col bg-background">
    <div className="flex h-[49px] items-center border-b px-4 shrink-0">
      <Skeleton className="h-5 w-44" />
    </div>
    <div className="p-4 sm:p-5 space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border p-3.5 flex items-center gap-3"
          >
            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-5 w-10" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-7 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const TreePageSkeleton = () => (
  <div className="flex h-full flex-col bg-background">
    <div className="flex h-[49px] items-center border-b px-4 shrink-0">
      <Skeleton className="h-5 w-40" />
    </div>
    <div className="p-3 md:p-6 space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border p-3 flex items-center gap-3"
          style={{ marginLeft: `${(i % 3) * 20}px` }}
        >
          <Skeleton className="h-4 w-4 rounded shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-2.5 w-16" />
          </div>
          <Skeleton className="h-7 w-7 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  </div>
);

export const WorkspaceSidebarSkeleton = () => (
  <div className="flex h-full flex-col gap-y-3 bg-sidebar border-r border-sidebar-border p-3">
    <div className="flex items-center justify-between px-1 py-1">
      <Skeleton className="h-5 w-28 bg-sidebar-accent" />
      <Skeleton className="h-6 w-6 rounded bg-sidebar-accent" />
    </div>
    <div className="space-y-2 pt-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-7 w-full rounded-md bg-sidebar-accent/70"
        />
      ))}
    </div>
  </div>
);

export const NotificationListSkeleton = () => (
  <div className="divide-y divide-border/50">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="px-4 py-3 flex items-start gap-3">
        <Skeleton className="h-4 w-4 rounded-full mt-0.5 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-2.5 w-24" />
        </div>
      </div>
    ))}
  </div>
);

export const SecretsPageSkeleton = () => (
  <div className="p-4 sm:p-6 space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-36" />
      <Skeleton className="h-8 w-24 rounded-md" />
    </div>
    <div className="space-y-2.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg border border-border p-3.5 flex items-center justify-between gap-3"
        >
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
          <Skeleton className="h-8 w-16 rounded-md" />
        </div>
      ))}
    </div>
  </div>
);
