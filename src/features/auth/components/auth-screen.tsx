"use client";

import { useState } from "react";
import Image from "next/image";

import type { SignInFlow } from "../types";
import { SignInCard } from "./sign-in-card";
import { SignUpCard } from "./sign-up-card";

export const AuthScreen = () => {
  const [state, setState] = useState<SignInFlow>("signIn");

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-gray-900 px-4 py-8 overflow-y-auto">
      <div className="mb-5 flex items-center gap-2.5 text-white">
        <Image src="/logo.svg" alt="Woodls" width={36} height={36} />
        <span className="text-2xl font-bold tracking-tight">Woodls</span>
      </div>
      <div className="w-full max-w-[440px]">
        {state === "signIn" ? (
          <SignInCard setState={setState} />
        ) : (
          <SignUpCard setState={setState} />
        )}
      </div>
    </div>
  );
};
