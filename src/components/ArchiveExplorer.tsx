"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, CheckCircle2, Filter } from "lucide-react";
import { CuratedDocument, StanceCategory } from "@/types/archive";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP } from "@/data/issues";

interface ArchiveExplorerProps {
  documents: CuratedDocument[];
}

const FILTER_OPTIONS: { value: "all" | StanceCategory; label: string }[] = [
  { value: "all", label: "전체 문서 (8)" },
  { value: "pro_impeachment", label: "탄핵 찬성 (2)" },
  { value: "anti_impeachment", label: "탄핵 반대 (4)" },
  { value: "third_position", label: "복합 비판 · 제3입장 (1)" },
  { value: "media_framing", label: "언론 보도 프레이밍 (1)" },
];

const STANCE_STYLE: Record<
  StanceCategory,
  { badge: string; borderTop: string }
> = {
  pro_impeachment: {
    badge: "bg-[#ebf0f5] text-[#243b53] border-[#c4d3e1]",
    borderTop: "border-t-[#243b53]",
  },
  anti_impeachment: {
    badge: "bg-[#faf3e4] text-[#7c4f12] border-[#e2cfa9]",
    borderTop: "border-t-[#8a5a14]",
  },
  third_position: {
    badge: "bg-[#eaf2ee] text-[#264b3c] border-[#bfd4c8]",
    borderTop: "border-t-[#264b3c]",
  },
  media_framing: {
    badge: "bg-[#f2eef6] text-[#4c3d5c] border-[#d3c8de]",
    borderTop: "border-t-[#4c3d5c]",
  },
};

export default function ArchiveExplorer({ documents }: ArchiveExplorerProps) {
  const [filter, setFilter] = useState<"all" | StanceCategory>("all");

  const filteredDocs =
    filter === "all"
      ? documents
      : documents.filter((doc) => doc.stance === filter);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-[#d6cebc] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#5f594f]" />
          <h2 className="font-editorial text-lg font-bold text-[#1a1917] sm:text-xl">
            큐레이션 문서 1:1 대조 아카이브
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                filter === opt.value
                  ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                  : "border-[#d4cbb8] bg-[#fdfbf7] text-[#4c473e] hover:bg-[#efeae0]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredDocs.map((doc) => {
          const uniqueFallacies = Array.from(
            new Set(doc.paragraphs.flatMap((p) => p.fallacyIds))
          );
          const style = STANCE_STYLE[doc.stance];

          return (
            <article
              key={doc.id}
              className={`flex flex-col justify-between rounded-sm border border-[#d6cebc] border-t-4 ${style.borderTop} bg-[#fdfbf7] p-5 transition-shadow hover:shadow-md`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-medium ${style.badge}`}
                  >
                    {doc.stanceLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#756e62]">
                    {doc.date}
                  </span>
                </div>

                <h3 className="font-editorial mt-3 text-lg font-bold leading-snug text-[#1a1917]">
                  <Link href={`/doc/${doc.id}`} className="hover:underline">
                    {doc.title}
                  </Link>
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5e584e]">
                  {doc.author}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#38342e]">
                  {doc.summary}
                </p>

                {/* Blindspot Highlight Box */}
                <div className="mt-4 rounded-sm border border-[#e7cfc6] bg-[#fbf4f1] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9b3d26]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>이 글이 놓치고 있는 핵심 사각지대</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4f322a]">
                    {doc.overallBlindspotNote}
                  </p>
                </div>

                {/* Tags for omitted issues and fallacies */}
                <div className="mt-3.5 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-[#5f594f]">
                      미언급 쟁점:
                    </span>
                    {doc.omittedIssues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[#264b3c]">
                        <CheckCircle2 className="h-3 w-3" /> 6대 사유 모두 언급
                      </span>
                    ) : (
                      doc.omittedIssues.map((id) => (
                        <span
                          key={id}
                          className="rounded-sm border border-dashed border-[#c7755e] bg-[#fdf7f5] px-1.5 py-0.5 font-mono text-[10px] text-[#9b3d26]"
                        >
                          {id} {ISSUE_MAP[id]?.shortTitle}
                        </span>
                      ))
                    )}
                  </div>

                  {uniqueFallacies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-semibold text-[#5f594f]">
                        주요 논리 오류:
                      </span>
                      {uniqueFallacies.map((fid) => (
                        <span
                          key={fid}
                          className="rounded-sm border border-[#dfd5c3] bg-[#f4efe4] px-1.5 py-0.5 text-[10px] font-medium text-[#4f473c]"
                        >
                          {FALLACY_MAP[fid]?.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#e5dfd2] pt-3.5">
                <span className="font-mono text-[11px] text-[#756e62]">
                  문단 1:1 대조 {doc.paragraphs.length}개 섹션
                </span>
                <Link
                  href={`/doc/${doc.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a1917] hover:text-[#9b3d26]"
                >
                  <span>1:1 스플릿 뷰로 해부하기</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
