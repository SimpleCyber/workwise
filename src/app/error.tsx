"use client";

import { useEffect } from "react";
import { NotFoundView } from "@/components/not-found-view";

export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <NotFoundView
      title="Page unavailable"
      description="This page couldn't be loaded, doesn't exist, or you don't have permission to view it."
    />
  );
}
