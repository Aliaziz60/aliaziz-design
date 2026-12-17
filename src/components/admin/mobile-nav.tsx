"use client";

import { useState } from "react";
import { AdminNav } from "./admin-nav";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink" aria-expanded={open}>
        Menu
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex" onClick={() => setOpen(false)}>
          <div className="h-full w-64 overflow-y-auto bg-[#0b0b0c] py-5" onClick={(e) => e.stopPropagation()}>
            <AdminNav onNavigate={() => setOpen(false)} />
          </div>
          <div className="flex-1 bg-ink/30" />
        </div>
      )}
    </div>
  );
}
