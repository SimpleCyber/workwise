"use client";

import { Loader, Undo2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import VerificationInput from "react-verification-input";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { useJoin } from "@/features/workspaces/api/use-join";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { cn } from "@/lib/utils";

const JoinWorkspaceIdPage = () => {
  const router = useRouter();
  const workspaceId = useWorkspaceId();

  const { mutate, isPending } = useJoin();
  const { data, isLoading } = useGetWorkspaceInfo({ id: workspaceId });

  const isMember = useMemo(() => data?.isMember, [data?.isMember]);

  useEffect(() => {
    if (isMember) router.push(`/workspace/${workspaceId}`);
  }, [isMember, router, workspaceId]);

  const handleComplete = (value: string) => {
    mutate(
      { workspaceId, joinCode: value.toLowerCase() },
      {
        onSuccess: (id) => {
          router.replace(`/workspace/${id}`);
          toast.success("Workspace joined.");
        },
        onError: () => {
          toast.error("Failed to join workspace.");
        },
      },
    );
  };

  if (isLoading || isMember) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-y-6 bg-background p-4 sm:p-8">
      <Image src="/logo.svg" alt="Logo" width={56} height={56} />

      <div className="flex w-full max-w-md flex-col items-center justify-center gap-y-4 text-center">
        <div className="flex flex-col items-center justify-center gap-y-2">
          <h1 className="text-xl sm:text-2xl font-bold">
            Join {data?.name ?? "Workspace"}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground">
            Enter the workspace code to join.
          </p>
        </div>

        <VerificationInput
          onComplete={handleComplete}
          validChars="A-Za-z0-9"
          length={6}
          classNames={{
            container: cn(
              "flex gap-x-1.5 sm:gap-x-2 w-full max-w-[320px] justify-center",
              isPending && "opacity-50 cursor-not-allowed pointer-events-none",
            ),
            character:
              "uppercase h-12 flex-1 rounded-md border border-input bg-background outline-rose-500 flex items-center justify-center text-lg font-medium text-foreground",
            characterInactive: "bg-muted text-muted-foreground",
            characterSelected:
              "bg-background text-foreground ring-2 ring-primary",
            characterFilled: "bg-background text-foreground",
          }}
          autoFocus
        />
      </div>

      <div className="flex gap-x-4">
        <Button size="lg" variant="outline" asChild>
          <Link href="/">
            <Undo2 className="mr-2 size-4" /> Back to home
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default JoinWorkspaceIdPage;
