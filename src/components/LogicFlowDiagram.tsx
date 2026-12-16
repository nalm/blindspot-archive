"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CornerDownRight,
  MousePointerClick,
  Zap,
} from "lucide-react";
import { LogicFlowStep } from "@/types/archive";

interface LogicFlowDiagramProps {
  steps: LogicFlowStep[];
  title?: string;
  onSelectParagraph?: (paragraphId: string) => void;
}

function compactText(text: string, max = 28): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export default function LogicFlowDiagram({
  steps,
  title = "논리 흐름 & 단절 지점",
  onSelectParagraph,
}: LogicFlowDiagramProps) {
  const defaultFocus =
    steps.find((s) => s.status !== "solid")?.id ?? steps[0]?.id ?? null;
  const [selectedStepId, setSelectedStepId] = useState<string | null>(
    defaultFocus
  );

  if (!steps || steps.length === 0) return null;

  const selectedStep =
    steps.find((s) => s.id === selectedStepId) ?? steps[0];
  const fractureCount = steps.filter((s) => s.status !== "solid").length;

  return (
    <section className="flex h-full flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-editorial text-base font-bold text-[#1a1917]">
            {title}
          </h2>
          {fractureCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf0ec] px-2 py-0.5 font-mono text-[11px] font-bold text-[#9b3d26]">
              <Zap className="h-3 w-3" />
              단절 {fractureCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[#6b6459]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1a1917]" />
            연결
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#b54a30]" />
            비약·단절
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#a8711c]" />
            이탈
          </span>
        </div>
      </div>

      {/* VISUAL INFOGRAPHIC TRACK (Minimal text, high visual signal) */}
      <div className="my-5">
        <div
          className={`grid grid-cols-1 gap-4 ${
            steps.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"
          }`}
        >
          {steps.map((step, index) => {
            const isFractured = step.status === "fractured";
            const isDetour = step.status === "detour";
            const isBroken = isFractured || isDetour;
            const isSelected = selectedStep?.id === step.id;
            const hasNext = index < steps.length - 1;

            return (
              <div key={step.id} className="relative flex flex-col items-stretch">
                {/* Horizontal SVG Connector to Next Node */}
                {hasNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-9 -right-4 z-10 hidden w-4 items-center justify-center md:flex"
                  >
                    <svg
                      width="20"
                      height="24"
                      viewBox="0 0 20 24"
                      fill="none"
                      className="overflow-visible"
                    >
                      {isBroken ? (
                        <>
                          <path
                            d="M 0 12 L 5 12 L 8 5 L 12 19 L 15 12 L 19 12"
                            stroke={isDetour ? "#a8711c" : "#b54a30"}
                            strokeWidth="2.2"
                          />
                          <path
                            d="M 15 8 L 20 12 L 15 16"
                            stroke={isDetour ? "#a8711c" : "#b54a30"}
                            strokeWidth="2"
                            fill="none"
                          />
                        </>
                      ) : (
                        <>
                          <line
                            x1="0"
                            y1="12"
                            x2="18"
                            y2="12"
                            stroke="#1a1917"
                            strokeWidth="2"
                          />
                          <path
                            d="M 14 8 L 19 12 L 14 16"
                            stroke="#1a1917"
                            strokeWidth="2"
                            fill="none"
                          />
                        </>
                      )}
                    </svg>
                  </div>
                )}

                {/* Compact Visual Node Card */}
                <button
                  type="button"
                  onClick={() => setSelectedStepId(step.id)}
                  className={`flex min-h-[126px] flex-1 cursor-pointer flex-col justify-between rounded-sm border p-3 text-left transition-all ${
                    isFractured
                      ? isSelected
                        ? "border-2 border-[#9b3d26] bg-[#fbf0ec] shadow-sm"
                        : "border-dashed border-[#c76c54] bg-[#fdf6f3] hover:border-[#9b3d26]"
                      : isDetour
                        ? isSelected
                          ? "border-2 border-[#8a5a14] bg-[#faf3e4] shadow-sm"
                          : "border-dashed border-[#c79a4b] bg-[#fcf8ee] hover:border-[#8a5a14]"
                        : isSelected
                          ? "border-2 border-[#1a1917] bg-[#f3efe6] shadow-sm"
                          : "border-[#d4cbb8] bg-[#faf8f3] hover:border-[#756e62]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#6e675c]">
                      0{index + 1}
                    </span>
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                        isFractured
                          ? "bg-[#b54a30] text-[#fdfbf7]"
                          : isDetour
                            ? "bg-[#a8711c] text-[#fdfbf7]"
                            : "bg-[#1a1917] text-[#fdfbf7]"
                      }`}
                    >
                      {isFractured ? (
                        <Zap className="h-3.5 w-3.5" />
                      ) : isDetour ? (
                        <CornerDownRight className="h-3.5 w-3.5" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </div>

                  <div className="font-editorial mt-2 text-[13px] font-bold leading-snug text-[#1a1917]">
                    {compactText(step.headline, 34)}
                  </div>

                  <div className="mt-2">
                    {step.fractureLabel ? (
                      <span
                        className={`inline-block rounded-sm px-1.5 py-0.5 text-[10px] font-bold ${
                          isDetour
                            ? "bg-[#f2e2c2] text-[#73490c]"
                            : "bg-[#f4d8ce] text-[#8d311b]"
                        }`}
                      >
                        {step.fractureLabel.replace(/^[⚡↪]\s*/, "")}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-[#756e62]">
                        {step.stageLabel.replace(/^\d+\.\s*/, "")}
                      </span>
                    )}
                  </div>
                </button>

                {/* Ultra-Compact Dropped Pill underneath ONLY fractured nodes */}
                {step.droppedUnderBridge ? (
                  <button
                    type="button"
                    onClick={() => setSelectedStepId(step.id)}
                    className="relative mt-2 cursor-pointer pt-1.5 text-left"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute top-0 left-5 h-2 border-l-2 border-dashed border-[#c2593e]"
                    />
                    <div className="flex items-center gap-1.5 rounded-sm bg-[#2a2320] px-2.5 py-1.5 text-[10px] font-medium text-[#f2e7e1] hover:bg-[#3a302c]">
                      <AlertTriangle className="h-3 w-3 shrink-0 text-[#f1a18b]" />
                      <span className="truncate">
                        {compactText(step.droppedUnderBridge, 24)}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="mt-2 hidden h-[30px] items-center justify-center rounded-sm border border-dashed border-[#e5dfd2] font-mono text-[10px] text-[#a39c8f] md:flex">
                    —
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SINGLE FOCUSED CALLOUT STRIP (Only for the clicked node — keeps screen super clean!) */}
      {selectedStep && (
        <div className="rounded-sm border border-[#dfd8c8] bg-[#f6f3ec] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[#1a1917]">
              <MousePointerClick className="h-3.5 w-3.5 text-[#767066]" />
              <span>
                선택한 단계 ({selectedStep.stageLabel}): {selectedStep.headline}
              </span>
            </div>
            {selectedStep.linkedParagraphId && onSelectParagraph && (
              <button
                type="button"
                onClick={() =>
                  onSelectParagraph(selectedStep.linkedParagraphId!)
                }
                className="cursor-pointer font-semibold text-[#9b3d26] hover:underline"
              >
                원문 문장 바로 보기 →
              </button>
            )}
          </div>

          <p className="mt-1 leading-relaxed text-[#4c473e]">
            {selectedStep.detail}
          </p>

          {selectedStep.droppedUnderBridge && (
            <div className="mt-2 flex items-start gap-1.5 rounded-sm bg-[#2a2320] px-3 py-2 text-[11px] text-[#f3eae5]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f1a18b]" />
              <span>
                <strong className="text-[#f5b4a2]">생략된 핵심:</strong>{" "}
                {selectedStep.droppedUnderBridge}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
