"use client";

import { Download } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0b0d12] px-5 text-sm font-medium text-white">
      <Download className="size-4" /> Download PDF / Print
    </button>
  );
}
