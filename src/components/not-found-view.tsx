"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotFoundIllustrationProps {
  variant?: "page" | "website";
}

export function NotFoundIllustration({
  variant = "page",
}: NotFoundIllustrationProps) {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[420px] h-44 sm:h-56 mx-auto flex items-center justify-center select-none">
      <svg
        viewBox="0 0 380 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="spaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0a3b4e" />
            <stop offset="60%" stopColor="#072a3a" />
            <stop offset="100%" stopColor="#051d29" />
          </linearGradient>
          <clipPath id="clip404">
            <text
              x="190"
              y="165"
              textAnchor="middle"
              fontSize="152"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
              letterSpacing="8"
            >
              {variant === "website" ? "404" : "404"}
            </text>
          </clipPath>
        </defs>

        {/* Big Space-Filled 404 Numerals */}
        <g clipPath="url(#clip404)">
          <rect x="0" y="0" width="380" height="210" fill="url(#spaceGrad)" />

          {/* Subtle cosmic waves inside 404 */}
          <path
            d="M0 120 Q95 75 190 115 T380 95 L380 210 L0 210 Z"
            fill="#0e4a60"
            opacity="0.45"
          />
          <path
            d="M0 155 Q120 125 240 155 T380 140 L380 210 L0 210 Z"
            fill="#135c75"
            opacity="0.35"
          />

          {/* Twinkling stars inside 404 */}
          {[
            { cx: 52, cy: 112, r: 1.5, d: "2.1s" },
            { cx: 88, cy: 70, r: 1.8, d: "2.8s" },
            { cx: 112, cy: 140, r: 1.4, d: "1.9s" },
            { cx: 165, cy: 62, r: 1.7, d: "2.5s" },
            { cx: 175, cy: 145, r: 1.5, d: "3.1s" },
            { cx: 215, cy: 88, r: 1.6, d: "2.3s" },
            { cx: 268, cy: 120, r: 1.5, d: "2.7s" },
            { cx: 300, cy: 76, r: 1.8, d: "2.0s" },
            { cx: 332, cy: 138, r: 1.4, d: "2.9s" },
          ].map((s, idx) => (
            <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} fill="#e2f8ff">
              <animate
                attributeName="opacity"
                values="0.25;1;0.25"
                dur={s.d}
                repeatCount="indefinite"
              />
            </circle>
          ))}

          {/* Small ringed planet inside '0' */}
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 -2; 0 2; 0 -2"
              dur="4.5s"
              repeatCount="indefinite"
            />
            <circle cx="170" cy="68" r="6" fill="#34d399" />
            <path
              d="M162 68 Q170 64 178 68"
              stroke="#064e3b"
              strokeWidth="1.2"
              fill="none"
            />
          </g>

          {/* Cute Planet peeking into '0' */}
          <g>
            <circle
              cx="236"
              cy="98"
              r="21"
              fill="#22d3ee"
              stroke="#051d29"
              strokeWidth="2"
            />
            <path
              d="M216 95 Q228 90 245 96"
              stroke="#0e7490"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="228" cy="91" r="1.8" fill="#051d29" />
            <circle cx="236" cy="91" r="1.8" fill="#051d29" />
            {/* Orbiting mini moon */}
            <circle
              cx="242"
              cy="74"
              r="5"
              fill="#a3e635"
              stroke="#051d29"
              strokeWidth="1.5"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 236 98"
                to="360 236 98"
                dur="7s"
                repeatCount="indefinite"
              />
            </circle>
          </g>

          {/* Tiny Telescope at bottom of '0' */}
          <g transform="translate(172, 134)">
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="-4 185 150; 4 185 150; -4 185 150"
              dur="5s"
              additive="sum"
              repeatCount="indefinite"
            />
            <line
              x1="12"
              y1="14"
              x2="6"
              y2="30"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            <line
              x1="12"
              y1="14"
              x2="18"
              y2="30"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            <rect
              x="0"
              y="6"
              width="26"
              height="8"
              rx="3"
              transform="rotate(-18 12 10)"
              fill="#38bdf8"
              stroke="#051d29"
              strokeWidth="1.5"
            />
          </g>
        </g>

        {/* 1. Moving Satellite (Top-Left of first 4) */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 -4; 4 4; 0 -4"
            dur="4.2s"
            repeatCount="indefinite"
          />
          <g transform="translate(64, 42) rotate(-32)">
            {/* Solar wings */}
            <rect
              x="-24"
              y="-7"
              width="16"
              height="14"
              rx="2"
              fill="#86efac"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <rect
              x="22"
              y="-7"
              width="16"
              height="14"
              rx="2"
              fill="#86efac"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            {/* Body */}
            <rect
              x="-6"
              y="-11"
              width="26"
              height="22"
              rx="4"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="3" cy="-2" r="1.5" fill="#0f172a" />
            <circle cx="11" cy="-2" r="1.5" fill="#0f172a" />
            <path
              d="M5 3 Q7 5 9 3"
              stroke="#0f172a"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Antenna + Blinking Signal */}
            <line
              x1="7"
              y1="-11"
              x2="7"
              y2="-19"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="7" cy="-20" r="2.8" fill="#e78468">
              <animate
                attributeName="opacity"
                values="1;0.2;1"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </circle>
            <path
              d="M1 -24 Q7 -29 13 -24"
              stroke="#e78468"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            >
              <animate
                attributeName="opacity"
                values="0;1;0"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        </g>

        {/* 2. Cruising Green Rocket (Bottom of first 4) */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="-6 0; 10 -2; -6 0"
            dur="3.4s"
            repeatCount="indefinite"
          />
          <g transform="translate(88, 128)">
            {/* Thruster flame */}
            <path d="M-12 7 L-24 10 L-12 13 Z" fill="#fb923c">
              <animate
                attributeName="opacity"
                values="1;0.4;1"
                dur="0.4s"
                repeatCount="indefinite"
              />
            </path>
            <path
              d="M-6 2 L-12 -5 L4 2 Z"
              fill="#4ade80"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            <path
              d="M-6 18 L-12 25 L4 18 Z"
              fill="#4ade80"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            <ellipse
              cx="10"
              cy="10"
              rx="18"
              ry="10"
              fill="#84cc16"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle
              cx="14"
              cy="10"
              r="4.5"
              fill="#e0f2fe"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          </g>
        </g>

        {/* 3. Hovering UFO + Cute Alien (Top of second 4) */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 -5; 0 4; 0 -5"
            dur="3.2s"
            repeatCount="indefinite"
          />
          <g transform="translate(306, 46)">
            {/* Pulsing Tractor Beam */}
            <path
              d="M-10 12 L-16 28 M0 13 L0 30 M10 12 L16 28"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.65"
            >
              <animate
                attributeName="opacity"
                values="0.2;0.85;0.2"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </path>
            {/* Alien dome */}
            <path
              d="M-14 0 C-14 -14 14 -14 14 0 Z"
              fill="#a3e635"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="-4" cy="-5" r="1.6" fill="#0f172a" />
            <circle cx="4" cy="-5" r="1.6" fill="#0f172a" />
            {/* Saucer */}
            <ellipse
              cx="0"
              cy="4"
              rx="23"
              ry="7.5"
              fill="#e2e8f0"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="-12" cy="4" r="2.2" fill="#e78468" />
            <circle cx="0" cy="5" r="2.2" fill="#38bdf8" />
            <circle cx="12" cy="4" r="2.2" fill="#a3e635" />
          </g>
        </g>

        {/* 4. Waving Friendly Alien (Right side of second 4) */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 3; 0 -5; 0 3"
            dur="2.9s"
            repeatCount="indefinite"
          />
          <g transform="translate(334, 134)">
            {/* Waving arms */}
            <path
              d="M-14 2 Q-24 -6 -20 -12"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M14 2 Q24 -6 20 -12"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="-8 14 2; 12 14 2; -8 14 2"
                dur="1.4s"
                repeatCount="indefinite"
              />
            </path>
            {/* Legs */}
            <line
              x1="-6"
              y1="18"
              x2="-8"
              y2="25"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="6"
              y1="18"
              x2="8"
              y2="25"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Antennae */}
            <line
              x1="-7"
              y1="-13"
              x2="-11"
              y2="-21"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="-11" cy="-22" r="2.8" fill="#e78468" />
            <line
              x1="7"
              y1="-13"
              x2="11"
              y2="-21"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            <circle cx="11" cy="-22" r="2.8" fill="#e78468" />
            {/* Body */}
            <rect
              x="-15"
              y="-15"
              width="30"
              height="34"
              rx="14"
              fill="#4ade80"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
            {/* Eyes & Smile */}
            <circle cx="-5" cy="-3" r="2" fill="#0f172a" />
            <circle cx="5" cy="-3" r="2" fill="#0f172a" />
            <path
              d="M-3 4 Q0 7 3 4"
              stroke="#0f172a"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>

        {/* Small floating ringed planet (Bottom-right) */}
        <g transform="translate(274, 140)">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 -2; 0 3; 0 -2"
            dur="3.8s"
            additive="sum"
            repeatCount="indefinite"
          />
          <circle
            cx="0"
            cy="0"
            r="6"
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="11"
            ry="3.2"
            transform="rotate(-20)"
            stroke="#bae6fd"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}

interface NotFoundViewProps {
  title?: string;
  description?: string;
}

export function NotFoundView({
  title = "Page not found",
  description = "The page you're looking for doesn't exist, was moved, or you don't have permission to view it.",
}: NotFoundViewProps) {
  const router = useRouter();

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-background text-foreground px-4 py-10">
      <div className="w-full max-w-md flex flex-col items-center text-center space-y-5">
        <NotFoundIllustration />

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full pt-2">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="w-full sm:w-auto h-10 gap-2"
          >
            <ArrowLeft className="size-4" />
            Go Back
          </Button>
          <Button asChild className="w-full sm:w-auto h-10 gap-2">
            <Link href="/">
              <Home className="size-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
