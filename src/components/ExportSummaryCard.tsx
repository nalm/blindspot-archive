"use client";

import { forwardRef } from "react";
import { AlertTriangle, Check, Layers, Sparkles, Zap } from "lucide-react";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";
import { SIX_ISSUES } from "@/data/issues";
import {
  DynamicIssueSlot,
  FocusProfile,
  IssueId,
  LogicFlowStep,
} from "@/types/archive";

export interface ExportSummaryCardProps {
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  topicLabel?: string;
  usedAiModel?: string;
  isLocalFallback?: boolean;
  isGeneralTopic: boolean;
  fractureCount: number;
  omittedCount: number;
  totalIssuesCount: number;
  activeCovered: IssueId[];
  dynamicIssues: DynamicIssueSlot[];
  blindAxisNames: string[];
  logicFlow: LogicFlowStep[];
  overallBlindspotNote?: string;
  focusProfile?: FocusProfile;
  compareProfile?: FocusProfile;
  compareLabel?: string;
  dateLabel?: string;
}

function compact(text: string, max = 44): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

const ExportSummaryCard = forwardRef<HTMLDivElement, ExportSummaryCardProps>(
  function ExportSummaryCard(
    {
      title,
      sourceLabel,
      sourceUrl,
      topicLabel,
      usedAiModel,
      isLocalFallback,
      isGeneralTopic,
      fractureCount,
      omittedCount,
      totalIssuesCount,
      activeCovered,
      dynamicIssues,
      blindAxisNames,
      logicFlow,
      overallBlindspotNote,
      focusProfile,
      compareProfile,
      compareLabel,
      dateLabel,
    },
    ref
  ) {
    const today =
      dateLabel || new Date().toISOString().slice(0, 10).replace(/-/g, ".");
    const visibleSteps = logicFlow.slice(0, 4);

    return (
      <div
        ref={ref}
        style={{ width: 1200 }}
        className="relative bg-[#f6f3ec] p-8 text-[#1a1917]"
      >
        {/* Outer archival double border */}
        <div className="rounded-sm border-2 border-[#252320] bg-[#f8f5ee] p-6">
          {/* Header Strip */}
          <div className="flex items-start justify-between gap-6 border-b-2 border-[#252320] pb-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-sm bg-[#1a1917] px-2.5 py-1 font-bold text-[#fdfbf7]">
                  사각지대 검증실
                </span>
                <span className="rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 font-semibold text-[#3d3932]">
                  {sourceLabel}
                </span>
                {topicLabel && isGeneralTopic && (
                  <span className="rounded-sm border border-[#c1d6ca] bg-[#eaf2ee] px-2.5 py-1 font-semibold text-[#264b3c]">
                    주제: {topicLabel}
                  </span>
                )}
                {usedAiModel && (
                  <span className="inline-flex items-center gap-1 rounded-sm border border-[#bfd0df] bg-[#ebf0f5] px-2.5 py-1 font-mono font-semibold text-[#243b53]">
                    <Sparkles className="h-3 w-3" />
                    {usedAiModel}
                  </span>
                )}
                {isLocalFallback && (
                  <span className="rounded-sm border border-[#e3c3b8] bg-[#fbf0ec] px-2.5 py-1 font-semibold text-[#8d311b]">
                    로컬 규칙 참고 분석
                  </span>
                )}
              </div>

              <h1 className="font-editorial mt-2.5 text-2xl font-bold leading-snug tracking-tight text-[#1a1917]">
                {title}
              </h1>

              {sourceUrl && (
                <p className="mt-1 truncate font-mono text-xs text-[#5d574d]">
                  원문: {sourceUrl}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cfc7b6] bg-[#fdfbf7] px-3.5 py-1.5 text-xs font-bold text-[#3d3932]">
                <span>우열 없는 기준</span>
                <span className="text-[#aba292]">·</span>
                <span className="text-[#264b3c]">민주주의</span>
                <span>⚖️</span>
                <span className="text-[#243b53]">헌법과 법률</span>
              </div>
              <span className="font-mono text-xs font-semibold text-[#6e675c]">
                impeach.nalm.info
              </span>
            </div>
          </div>

          {/* 3-Gauge Strip */}
          <div className="mt-5 grid grid-cols-3 gap-4">
            <div className="flex items-center justify-between rounded-sm border border-[#e3c3b8] bg-[#fbf4f1] px-4 py-3.5">
              <div>
                <div className="font-mono text-xs font-semibold text-[#8d311b]">
                  논리 단절 · 비약
                </div>
                <div className="mt-0.5 text-2xl font-bold text-[#9b3d26]">
                  {fractureCount}곳 포착
                </div>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#9b3d26] text-[#fdfbf7]">
                <Zap className="h-5 w-5" />
              </span>
            </div>

            <div className="flex items-center justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] px-4 py-3.5">
              <div>
                <div className="font-mono text-xs font-semibold text-[#665f54]">
                  {isGeneralTopic
                    ? "이 사안의 핵심 쟁점 미언급"
                    : "6대 핵심 쟁점 중 미언급"}
                </div>
                <div className="mt-0.5 text-2xl font-bold text-[#1a1917]">
                  {omittedCount} / {totalIssuesCount} 건너뜀
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {isGeneralTopic
                  ? dynamicIssues.map((issue) => (
                      <span
                        key={issue.id}
                        className={`h-4 w-4 rounded-full ${
                          issue.covered
                            ? "bg-[#1a1917]"
                            : "border border-dashed border-[#c2593e] bg-[#fbf0ec]"
                        }`}
                      />
                    ))
                  : SIX_ISSUES.map((issue) => {
                      const covered = activeCovered.includes(issue.id);
                      return (
                        <span
                          key={issue.id}
                          className={`h-4 w-4 rounded-full ${
                            covered
                              ? "bg-[#1a1917]"
                              : "border border-dashed border-[#c2593e] bg-[#fbf0ec]"
                          }`}
                        />
                      );
                    })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] px-4 py-3.5">
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-[#243b53]">
                  비워둔 헌법 · 민주주의 축
                </div>
                <div className="mt-0.5 truncate text-lg font-bold text-[#1a2b3c]">
                  {blindAxisNames.length > 0
                    ? blindAxisNames.join(" · ")
                    : "4개 축 고르게 언급"}
                </div>
              </div>
              <Layers className="h-5 w-5 shrink-0 text-[#243b53]" />
            </div>
          </div>

          {/* Main 2-Column Visual Snapshot (8 : 4) */}
          <div className="mt-5 grid grid-cols-12 gap-5">
            {/* Left: Logic Flow Diagram */}
            <div className="col-span-8 flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#e5dfd2] pb-2.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-editorial text-lg font-bold text-[#1a1917]">
                      논리 흐름 &amp; 단절 지점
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

                {/* Horizontal Step Cards */}
                <div
                  className={`mt-4 grid gap-3.5 ${
                    visibleSteps.length === 3 ? "grid-cols-3" : "grid-cols-4"
                  }`}
                >
                  {visibleSteps.map((step, index) => {
                    const isFractured = step.status === "fractured";
                    const isDetour = step.status === "detour";
                    const isBroken = isFractured || isDetour;
                    const hasNext = index < visibleSteps.length - 1;

                    return (
                      <div
                        key={step.id}
                        className="relative flex flex-col items-stretch"
                      >
                        {hasNext && (
                          <div
                            aria-hidden="true"
                            className="absolute top-10 -right-3.5 z-10 flex w-3.5 items-center justify-center"
                          >
                            <svg
                              width="18"
                              height="22"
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

                        <div
                          className={`flex min-h-[148px] flex-1 flex-col justify-between rounded-sm border p-3 ${
                            isFractured
                              ? "border-dashed border-[#c76c54] bg-[#fdf6f3]"
                              : isDetour
                                ? "border-dashed border-[#c79a4b] bg-[#fcf8ee]"
                                : "border-[#d4cbb8] bg-[#faf8f3]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#665f54]">
                              0{index + 1}
                            </span>
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                                isFractured
                                  ? "bg-[#9b3d26] text-[#fdfbf7]"
                                  : isDetour
                                    ? "bg-[#8a5a14] text-[#fdfbf7]"
                                    : "bg-[#1a1917] text-[#fdfbf7]"
                              }`}
                            >
                              {isBroken ? (
                                <Zap className="h-3.5 w-3.5" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                            </span>
                          </div>

                          <div className="my-2 text-sm font-bold leading-snug text-[#1a1917]">
                            {step.headline}
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold text-[#6e675c]">
                              {step.stageLabel}
                            </div>
                            {step.fractureLabel && (
                              <div
                                className={`inline-block rounded-sm px-1.5 py-0.5 text-[11px] font-bold ${
                                  isDetour
                                    ? "bg-[#f5e4c2] text-[#7a4d0e]"
                                    : "bg-[#f7dbd2] text-[#8d311b]"
                                }`}
                              >
                                {step.fractureLabel.replace(/^⚡\s*/, "")}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 min-h-[38px]">
                          {step.droppedUnderBridge ? (
                            <div className="flex items-start gap-1 rounded-sm bg-[#252320] px-2.5 py-1.5 text-[11px] leading-snug text-[#f6f3ec]">
                              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[#e8a48c]" />
                              <span>{compact(step.droppedUnderBridge, 38)}</span>
                            </div>
                          ) : (
                            <div className="flex h-full items-center justify-center rounded-sm border border-dashed border-[#e5dfd2] text-xs text-[#aba292]">
                              —
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Overall Blindspot Summary Strip */}
              {overallBlindspotNote && (
                <div className="mt-4 rounded-sm border border-[#e0d8c8] bg-[#f4f0e6] px-4 py-3 text-xs leading-relaxed text-[#38342e]">
                  <strong className="mr-1.5 font-bold text-[#1a1917]">
                    종합 사각지대 요약:
                  </strong>
                  <span>{overallBlindspotNote}</span>
                </div>
              )}
            </div>

            {/* Right: 4-Axis Blindspot Compass */}
            <div className="col-span-4 flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
              <div className="border-b border-[#e5dfd2] pb-2.5">
                <h2 className="font-editorial text-lg font-bold text-[#1a1917]">
                  4축 사각지대 지도
                </h2>
                {compareLabel && (
                  <p className="mt-1 truncate text-xs font-semibold text-[#264b3c]">
                    겹쳐 비교: {compareLabel}
                  </p>
                )}
              </div>

              {focusProfile && (
                <div className="my-auto pt-2">
                  <BalanceRadarSvg
                    primary={focusProfile}
                    primaryLabel="이 글"
                    compare={compareProfile}
                    compareLabel={compareLabel}
                    isGeneralTopic={isGeneralTopic}
                    size={250}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer Attribution & Neutrality Notice */}
          <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#d8d0bf] pt-3 text-xs text-[#5d574d]">
            <p className="font-medium">
              ※ 특정 진영의 결론을 판정하지 않고, 우열 없는 양대 기준(민주주의 가치 · 헌법과 법률)으로 논리 비약과 생략된 관점을 대칭적으로 드러냅니다.
            </p>
            <div className="shrink-0 font-mono text-[11px] font-semibold text-[#4a453c]">
              {usedAiModel || "큐레이션 아카이브"} · {today} · impeach.nalm.info
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default ExportSummaryCard;
