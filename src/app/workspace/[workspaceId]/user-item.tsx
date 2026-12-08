import { type VariantProps, cva } from "class-variance-authority";
import Link from "next/link";

import type { Id } from "@/../convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { cn } from "@/lib/utils";

const userItemVariants = cva(
  "flex items-center gap-1.5 justify-start font-normal h-7 px-4 text-sm overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "text-foreground [[data-sidebar=true]_&]:text-sidebar-foreground/80 md:text-[#f9EDFFCC] font-medium md:font-normal",
        active:
          "text-primary/90 bg-accent/90 hover:bg-accent [[data-sidebar=true]_&]:text-sidebar-foreground [[data-sidebar=true]_&]:bg-white/20 [[data-sidebar=true]_&]:hover:bg-white/30 md:text-sidebar-foreground md:bg-white/20 md:hover:bg-white/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface UserItemProps {
  id: Id<"members">;
  label?: string;
  image?: string;
  variant?: VariantProps<typeof userItemVariants>["variant"];
}

export const UserItem = ({
  id,
  label = "Member",
  image,
  variant,
}: UserItemProps) => {
  const workspaceId = useWorkspaceId();
  const avatarFallback = label.charAt(0).toUpperCase();

  return (
    <Button
      variant="transparent"
      className={cn(userItemVariants({ variant }))}
      size="sm"
      asChild
    >
      <Link href={`/workspace/${workspaceId}/member/${id}`}>
        <Avatar className="mr-1 size-5">
          <AvatarImage alt={label} src={image} />

          <AvatarFallback className="text-xs">{avatarFallback}</AvatarFallback>
        </Avatar>

        <span className="truncate text-sm">{label}</span>
      </Link>
    </Button>
  );
};
