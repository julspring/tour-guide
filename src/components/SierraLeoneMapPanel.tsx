"use client";

import dynamic from "next/dynamic";

const SierraLeoneMap = dynamic(() => import("@/components/SierraLeoneMap"), {
  ssr: false,
  loading: () => (
    <div className="glass-panel flex h-[420px] items-center justify-center rounded-[2rem] text-sm text-gray-600">
      Loading interactive map…
    </div>
  ),
});

export default function SierraLeoneMapPanel() {
  return <SierraLeoneMap />;
}
