"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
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

function compactText(text: string, max = 38): string {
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
    <section className="flex h-full flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-editorial text-base font-bold text-[#1a1917] sm:text-lg">
            {title}
          </h2>
          {fractureCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf0ec] px-2.5 py-0.5 font-mono text-xs font-bold text-[#9b3d26]">
              <Zap className="h-3.5 w-3.5" />
              단절 {fractureCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-[#5c564c]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1a1917]" />
            연결
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#b54a30]" />
            비약·단절
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#a8711c]" />
            이탈
          </span>
        </div>
      </div>

      {/* VISUAL INFOGRAPHIC TRACK (Responsive Horizontal on Desktop, Vertical Arrow Spine on Mobile) */}
      <div className="my-5">
        <div
          className={`grid grid-cols-1 gap-3 md:gap-4 ${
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
                {/* Desktop Horizontal SVG Connector */}
                {hasNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-10 -right-4 z-10 hidden w-4 items-center justify-center md:flex"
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

                {/* Visual Node Card */}
                <button
                  type="button"
                  onClick={() => setSelectedStepId(step.id)}
                  className={`flex min-h-[132px] flex-1 cursor-pointer flex-col justify-between rounded-sm border p-3.5 text-left transition-all ${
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
                    <span className="font-mono text-xs font-bold text-[#665f54]">
                      0{index + 1}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
                        isFractured
                          ? "bg-[#b54a30] text-[#fdfbf7]"
                          : isDetour
                            ? "bg-[#a8711c] text-[#fdfbf7]"
                            : "bg-[#1a1917] text-[#fdfbf7]"
                      }`}
                    >
                      {isFractured ? (
                        <Zap className="h-4 w-4" />
                      ) : isDetour ? (
                        <CornerDownRight className="h-4 w-4" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                    </span>
                  </div>

                  <div className="font-editorial mt-2 text-sm font-bold leading-snug text-[#1a1917] sm:text-[15px]">
                    {compactText(step.headline, 38)}
                  </div>

                  <div className="mt-2.5">
                    {step.fractureLabel ? (
                      <span
                        className={`inline-block rounded-sm px-2 py-0.5 text-xs font-bold ${
                          isDetour
                            ? "bg-[#f2e2c2] text-[#73490c]"
                            : "bg-[#f4d8ce] text-[#8d311b]"
                        }`}
                      >
                        {step.fractureLabel.replace(/^[⚡↪]\s*/, "")}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[#6b6459]">
                        {step.stageLabel.replace(/^\d+\.\s*/, "")}
                      </span>
                    )}
                  </div>
                </button>

                {/* Dropped Pill underneath ONLY fractured/detour nodes */}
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
                    <div className="flex items-center gap-1.5 rounded-sm bg-[#2a2320] px-3 py-2 text-xs font-medium text-[#f2e7e1] hover:bg-[#3a302c]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#f1a18b]" />
                      <span className="truncate">
                        {compactText(step.droppedUnderBridge, 28)}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="mt-2 hidden h-[36px] items-center justify-center rounded-sm border border-dashed border-[#e5dfd2] font-mono text-xs text-[#a39c8f] md:flex">
                    —
                  </div>
                )}

                {/* Mobile Vertical Connector Arrow between stacked steps */}
                {hasNext && (
                  <div
                    aria-hidden="true"
                    className="flex justify-center pt-2 md:hidden"
                  >
                    {isBroken ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isDetour
                            ? "bg-[#faf3e4] text-[#8a5a14]"
                            : "bg-[#fbf0ec] text-[#9b3d26]"
                        }`}
                      >
                        <Zap className="h-3 w-3" />
                        <ArrowDown className="h-3 w-3" />
                      </span>
                    ) : (
                      <ArrowDown className="h-4 w-4 text-[#6e675c]" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SINGLE FOCUSED CALLOUT STRIP (Larger, highly legible 14px text) */}
      {selectedStep && (
        <div className="rounded-sm border border-[#dfd8c8] bg-[#f6f3ec] p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[#1a1917]">
              <MousePointerClick className="h-4 w-4 shrink-0 text-[#767066]" />
              <span>
                {selectedStep.stageLabel}: {selectedStep.headline}
              </span>
            </div>
            {selectedStep.linkedParagraphId && onSelectParagraph && (
              <button
                type="button"
                onClick={() =>
                  onSelectParagraph(selectedStep.linkedParagraphId!)
                }
                className="cursor-pointer text-sm font-semibold text-[#9b3d26] hover:underline"
              >
                원문 문장 바로 보기 →
              </button>
            )}
          </div>

          <p className="mt-1.5 leading-relaxed text-[#423d35]">
            {selectedStep.detail}
          </p>

          {selectedStep.droppedUnderBridge && (
            <div className="mt-2.5 flex items-start gap-2 rounded-sm bg-[#2a2320] px-3.5 py-2.5 text-xs leading-relaxed text-[#f3eae5] sm:text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f1a18b]" />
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
