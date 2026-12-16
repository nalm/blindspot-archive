"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { IssueId } from "@/types/archive";
import { ISSUE_MAP, SIX_ISSUES } from "@/data/issues";

interface MissingSlotsBarProps {
  coveredIssues: IssueId[];
  omittedIssues: IssueId[];
}

export default function MissingSlotsBar({
  coveredIssues,
  omittedIssues,
}: MissingSlotsBarProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<IssueId | null>(null);
  const selectedIssue = selectedIssueId ? ISSUE_MAP[selectedIssueId] : null;

  return (
    <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#6e675c]">
            6대 핵심 쟁점 커버리지 체크
          </p>
          <h2 className="mt-1 text-base font-bold text-[#1a1917]">
            {omittedIssues.length === 0 ? (
              <span className="text-[#264b3c]">
                6대 소추 사유를 모두 언급했습니다 (각 칸을 눌러 양측 논리를
                확인하세요).
              </span>
            ) : (
              <>
                6대 핵심 쟁점 중{" "}
                <span className="text-[#9b3d26] underline decoration-dashed underline-offset-4">
                  {omittedIssues.length}건을 언급하지 않았습니다.
                </span>{" "}
                <span className="block text-sm font-normal text-[#5d574d] sm:inline">
                  (칸을 누르면 양측 논리가 열립니다)
                </span>
              </>
            )}
          </h2>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {SIX_ISSUES.map((issue) => {
          const isCovered = coveredIssues.includes(issue.id);
          const isSelected = selectedIssueId === issue.id;

          return (
            <button
              key={issue.id}
              type="button"
              onClick={() =>
                setSelectedIssueId(isSelected ? null : issue.id)
              }
              className={`cursor-pointer rounded-sm border p-3 text-left transition-all ${
                isCovered
                  ? isSelected
                    ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                    : "border-[#cbc3b2] bg-[#f4f0e6] text-[#1a1917] hover:border-[#6e675c]"
                  : isSelected
                    ? "border-[#9b3d26] bg-[#9b3d26] text-[#fdfbf7]"
                    : "border-dashed border-[#c7755e] bg-[#fbf0ec] text-[#84301c] hover:bg-[#f7e2da]"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-xs font-bold">{issue.id}</span>
                {isCovered ? (
                  <CheckCircle2 className="h-4 w-4 opacity-85" />
                ) : (
                  <AlertCircle className="h-4 w-4 opacity-90" />
                )}
              </div>
              <div className="mt-1.5 text-sm font-bold leading-snug">
                {issue.shortTitle}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs opacity-85">
                <span>{isCovered ? "언급됨" : "미언급"}</span>
                {isSelected ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selectedIssue && (
        <div className="mt-4 rounded-sm border border-[#d6cebc] bg-[#f6f3ec] p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dcd4c3] pb-2.5">
            <div>
              <span className="font-mono text-xs font-bold text-[#243b53]">
                {selectedIssue.id} · {selectedIssue.category}
              </span>
              <h3 className="font-editorial mt-0.5 text-base font-bold text-[#1a1917]">
                {selectedIssue.title}
              </h3>
            </div>
            <span className="rounded-sm border border-[#c7d4e0] bg-[#ebf0f5] px-2.5 py-1 text-xs font-semibold text-[#243b53]">
              {coveredIssues.includes(selectedIssue.id)
                ? "이 문서에서 다룸"
                : "이 문서에서 누락됨"}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-3.5">
              <div className="font-bold text-[#243b53]">
                찬성·소추 측 주장 ({selectedIssue.proSource})
              </div>
              <p className="mt-1.5 leading-relaxed text-[#332f29]">
                {selectedIssue.proClaim}
              </p>
            </div>
            <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-3.5">
              <div className="font-bold text-[#8a5a14]">
                반대·피청구인 측 반박 ({selectedIssue.antiSource})
              </div>
              <p className="mt-1.5 leading-relaxed text-[#332f29]">
                {selectedIssue.antiRebuttal}
              </p>
            </div>
            <div className="rounded-sm border border-[#c1d6ca] bg-[#eaf2ee] p-3.5">
              <div className="font-bold text-[#264b3c]">
                헌법재판소 심판 핵심 쟁점
              </div>
              <p className="mt-1.5 leading-relaxed text-[#20382d]">
                {selectedIssue.constitutionalCore}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
