"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { StudioStageHandle } from "@/components/StudioStage";
import { WorkspaceStudio } from "@/components/WorkspaceStudio";
import { BUILTIN_SAMPLES } from "@/lib/samples";
import { BUILTIN_THEMES } from "@living-ascii/ascii-engine";
import { useStudioStore } from "@/store/studioStore";

function StudioContent() {
  const stageRef = useRef<StudioStageHandle | null>(null);
  const [debugTarget, setDebugTarget] = useState<"eye0" | "eye1" | "face">("eye0");
  const searchParams = useSearchParams();

  useEffect(() => {
    const sampleId = searchParams.get("sample");
    const tab = searchParams.get("tab");
    if (tab === "gift" || tab === "gallery" || tab === "export") {
      useStudioStore.getState().setActiveTab(tab);
    }
    if (sampleId) {
      const sample = BUILTIN_SAMPLES.find((s) => s.id === sampleId);
      if (sample) {
        const theme = BUILTIN_THEMES.find((t) => t.id === sample.themeId) ?? BUILTIN_THEMES[0]!;
        useStudioStore.getState().updateSettings({
          rig: structuredClone(sample.rig),
          revealId: sample.revealId,
          theme
        });
        setTimeout(() => {
          stageRef.current?.loadSource({ type: "url", url: sample.url, label: sample.name }, sample.name.toUpperCase());
        }, 120);
      }
    }
  }, [searchParams]);

  return (
    <WorkspaceStudio
      stageRef={stageRef}
      debugTarget={debugTarget}
      onSelectDebugTarget={setDebugTarget}
    />
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="w-screen h-screen bg-[#07080c]" />}>
      <StudioContent />
    </Suspense>
  );
}
