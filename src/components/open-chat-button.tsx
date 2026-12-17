"use client";

import type { ReactNode } from "react";

/** Opens the AI assistant (ChatWidget listens for "open-ai-chat"). */
export function OpenChatButton({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("open-ai-chat"))} className={className}>
      {children}
    </button>
  );
}
