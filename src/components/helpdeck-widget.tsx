"use client";

import { useEffect } from "react";
import Script from "next/script";
import { useCurrentUser } from "@/features/auth/api/use-current-user";

declare global {
  interface Window {
    HELPDECK_WEBSITE_ID?: string;
    HELPDECK_OWNER_ID?: string;
    HELPDECK_USER?: {
      name: string;
      email: string;
      userId: string;
    };
  }
}

export function HelpDeckWidget() {
  const { data: user } = useCurrentUser();

  useEffect(() => {
    window.HELPDECK_WEBSITE_ID = "ws_1797066606136_jjpcc63je";
    window.HELPDECK_OWNER_ID = "c77uN9hZnAd7NUCxmcspVJxPapm1";
    if (user) {
      window.HELPDECK_USER = {
        name: user.name || "User",
        email: user.email || "",
        userId: user._id,
      };
    }
  }, [user]);

  useEffect(() => {
    const hideHelpDeckUI = (root: ParentNode = document) => {
      const selectors = [
        'iframe[src*="help-deck-gamma.vercel.app"]',
        '[id*="helpdeck" i]',
        '[class*="helpdeck" i]',
        "[data-helpdeck]",
      ];
      root.querySelectorAll(selectors.join(",")).forEach((el) => {
        if (el instanceof HTMLElement) {
          el.style.setProperty("display", "none", "important");
          el.style.setProperty("visibility", "hidden", "important");
          el.style.setProperty("pointer-events", "none", "important");
        }
      });
    };

    hideHelpDeckUI();

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            const id = node.id?.toLowerCase() || "";
            const cls =
              typeof node.className === "string"
                ? node.className.toLowerCase()
                : "";
            const hasHelpDeckIframe = Boolean(
              node.querySelector?.('iframe[src*="help-deck-gamma.vercel.app"]'),
            );
            const isHelpDeckIframe =
              node.tagName === "IFRAME" &&
              (node as HTMLIFrameElement).src?.includes(
                "help-deck-gamma.vercel.app",
              );

            if (
              id.includes("helpdeck") ||
              cls.includes("helpdeck") ||
              hasHelpDeckIframe ||
              isHelpDeckIframe
            ) {
              node.style.setProperty("display", "none", "important");
              node.style.setProperty("visibility", "hidden", "important");
              node.style.setProperty("pointer-events", "none", "important");
            } else {
              hideHelpDeckUI(node);
            }
          }
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style jsx global>{`
        iframe[src*="help-deck-gamma.vercel.app"],
        [id*="helpdeck" i],
        [class*="helpdeck" i],
        [data-helpdeck] {
          display: none !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `}</style>
      <Script id="helpdeck-widget" strategy="afterInteractive">{`
        window.HELPDECK_WEBSITE_ID = "ws_1797066606136_jjpcc63je";
        window.HELPDECK_OWNER_ID = "c77uN9hZnAd7NUCxmcspVJxPapm1";
        (function() {
          if (document.querySelector('script[src="https://help-deck-gamma.vercel.app/widget-loader.js"]')) return;
          var s = document.createElement("script");
          s.src = "https://help-deck-gamma.vercel.app/widget-loader.js";
          s.async = 1;
          document.head.appendChild(s);
        })();
      `}</Script>
    </>
  );
}
