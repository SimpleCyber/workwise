"use client";

import { NotFoundView } from "@/components/not-found-view";

export default function GlobalError() {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#020817" />
      </head>
      <body className="antialiased bg-background text-foreground">
        <NotFoundView
          title="Page unavailable"
          description="This page couldn't be loaded, doesn't exist, or you don't have permission to view it."
        />
      </body>
    </html>
  );
}
