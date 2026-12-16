"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  ExternalLink,
  Eye,
  EyeOff,
  Landmark,
  Layers,
  MessageSquareQuote,
  Scale,
  ScanEye,
} from "lucide-react";
import { AnalyzedParagraph, CuratedDocument } from "@/types/archive";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP } from "@/data/issues";
import MissingSlotsBar from "@/components/MissingSlotsBar";
import LogicFlowDiagram from "@/components/LogicFlowDiagram";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";

interface SplitInspectorProps {
  doc: CuratedDocument;
  counterDoc?: CuratedDocument;
  allDocs?: CuratedDocument[];
  isCustomAi?: boolean;
}

function renderHighlightedExcerpt(excerpt: string, highlightSpan?: string) {
  if (!highlightSpan || !excerpt.includes(highlightSpan)) {
    return <span>{excerpt}</span>;
  }
  const idx = excerpt.indexOf(highlightSpan);
  const before = excerpt.slice(0, idx);
  const after = excerpt.slice(idx + highlightSpan.length);
  return (
    <>
      <span>{before}</span>
      <mark className="blindspot-mark text-[#1a1917]">{highlightSpan}</mark>
      <span>{after}</span>
    </>
  );
}

export default function SplitInspector({
  doc,
  counterDoc,
  allDocs,
  isCustomAi = false,
}: SplitInspectorProps) {
  const [xrayMode, setXrayMode] = useState(true);
  const [overlayCounter, setOverlayCounter] = useState(true);
  const [focusedParagraphId, setFocusedParagraphId] = useState<string | null>(
    null
  );
  const [activeFallacyTooltip, setActiveFallacyTooltip] = useState<
    string | null
  >(null);

  function handleSelectParagraph(paragraphId: string) {
    setFocusedParagraphId(paragraphId);
    setXrayMode(true);
    const el = document.getElementById(`para-section-${paragraphId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <header className="double-rule-top border-b border-[#d6cebc] pb-5 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-sm border border-[#1a1917] bg-[#1a1917] px-2 py-0.5 font-medium text-[#fdfbf7]">
              {doc.stanceLabel}
            </span>
            <span className="font-mono text-[#6b6459]">{doc.date}</span>
            <span className="text-[#aba292]">·</span>
            <span className="font-medium text-[#464139]">{doc.author}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tactile X-Ray Mode Switch */}
            <button
              type="button"
              onClick={() => setXrayMode((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-all ${
                xrayMode
                  ? "border-[#9b3d26] bg-[#9b3d26] text-[#fdfbf7] shadow-xs hover:bg-[#7d2e1b]"
                  : "border-[#1a1917] bg-[#fdfbf7] text-[#1a1917] hover:bg-[#efeae0]"
              }`}
            >
              {xrayMode ? (
                <>
                  <ScanEye className="h-3.5 w-3.5" />
                  <span>사각지대 X-Ray ON (원문만 보기로 전환)</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>원문 그대로 읽기 중 (X-Ray 켜기)</span>
                </>
              )}
            </button>

            {counterDoc && (
              <Link
                href={`/doc/${counterDoc.id}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#243b53] bg-[#ebf0f5] px-2.5 py-1.5 text-xs font-semibold text-[#243b53] hover:bg-[#dce6ef]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>대칭 반론 문서: {counterDoc.stanceLabel}</span>
              </Link>
            )}
          </div>
        </div>

        <h1 className="font-editorial mt-3 text-2xl font-bold leading-snug text-[#1a1917] sm:text-3xl">
          {doc.title}
        </h1>
        <p className="mt-1.5 text-sm text-[#534d43]">{doc.subtitle}</p>
        <p className="mt-2 font-mono text-[10px] text-[#756e62]">
          출처: {doc.sourceNote}
        </p>
      </header>

      {/* TOP VISUAL OVERVIEW: Logic Flow & Fracture Bridge + 4-Axis Blindspot Compass */}
      {xrayMode && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <LogicFlowDiagram
              steps={doc.logicFlow}
              title="한눈에 보는 논리 전개 & 단절 X-Ray (단계를 클릭하면 해당 문단으로 이동)"
              onSelectParagraph={handleSelectParagraph}
            />
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 xl:col-span-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#767066]">
                  4-Axis Blindspot Compass
                </p>
                <h2 className="font-editorial mt-0.5 text-base font-bold text-[#1a1917]">
                  어느 축을 비워두었는가?
                </h2>
              </div>
              {counterDoc && (
                <button
                  type="button"
                  onClick={() => setOverlayCounter((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-sm border px-2 py-1 text-[10px] font-semibold transition-colors ${
                    overlayCounter
                      ? "border-[#264b3c] bg-[#eaf2ee] text-[#264b3c]"
                      : "border-[#d4cbb8] bg-[#faf8f3] text-[#5c564c]"
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>{overlayCounter ? "반론 겹침 ON" : "반론 겹쳐보기"}</span>
                </button>
              )}
            </div>

            <div className="my-2">
              <BalanceRadarSvg
                primary={doc.focusProfile}
                primaryLabel={doc.stanceLabel}
                compare={
                  overlayCounter && counterDoc
                    ? counterDoc.focusProfile
                    : undefined
                }
                compareLabel={counterDoc?.stanceLabel}
                size={235}
              />
            </div>
          </div>
        </div>
      )}

      {/* 6-Issue Missing Slots Bar */}
      {xrayMode && (
        <MissingSlotsBar
          coveredIssues={doc.coveredIssues}
          omittedIssues={doc.omittedIssues}
        />
      )}

      {/* Clean Persuasive Reading Mode Banner (when X-Ray is OFF) */}
      {!xrayMode && (
        <div className="flex flex-col gap-3 rounded-sm border border-[#d6cebc] bg-[#fbf8f2] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1a1917]">
              <EyeOff className="h-4 w-4 text-[#6e675c]" />
              <span>원문 그대로 읽기 모드</span>
            </div>
            <p className="mt-1 text-xs text-[#544e44]">
              주석과 오류 표시를 모두 가린 상태입니다. 하나의 선언·기사만 읽을
              때 왜 그럴듯하게 들리는지 먼저 체감한 뒤, 오른쪽 버튼을 눌러
              사각지대 X-Ray를 켜 보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setXrayMode(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm bg-[#9b3d26] px-4 py-2 text-xs font-semibold text-[#fdfbf7] hover:bg-[#7d2e1b]"
          >
            <ScanEye className="h-4 w-4" />
            <span>사각지대 X-Ray 켜서 빈틈 보기</span>
          </button>
        </div>
      )}

      {/* Split-View Column Legend (only in X-Ray mode) */}
      {xrayMode && (
        <div className="hidden grid-cols-12 gap-6 border-y-2 border-[#252320] bg-[#efeae0] px-4 py-2.5 text-xs font-semibold text-[#2a2723] lg:grid">
          <div className="col-span-5 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            <span>원문 발췌 (선언 · 주장 · 보도 문단)</span>
          </div>
          <div className="col-span-7 flex items-center gap-2">
            <Scale className="h-4 w-4" />
            <span>
              1:1 대조 검증 (논리 오류 · 제1원칙 헌법/법률 누락 · 제2원칙 가치
              누락 · 핵심 반론)
            </span>
          </div>
        </div>
      )}

      {/* Paragraphs: Clean Single Column (X-Ray OFF) vs 1:1 Paired Split-View (X-Ray ON) */}
      <div className="space-y-6">
        {doc.paragraphs.map((para: AnalyzedParagraph) => {
          const isFocused = focusedParagraphId === para.id;

          if (!xrayMode) {
            return (
              <section
                key={para.id}
                id={`para-section-${para.id}`}
                className="mx-auto max-w-3xl rounded-sm border border-[#ddd6c7] bg-[#fdfbf7] p-6 sm:p-8"
              >
                <div className="font-mono text-[11px] font-semibold text-[#756e62]">
                  0{para.order} · {para.label}
                </div>
                <blockquote className="font-editorial mt-3 text-base leading-[1.95] text-[#1a1917] sm:text-lg">
                  “{para.excerpt}”
                </blockquote>
              </section>
            );
          }

          return (
            <section
              key={para.id}
              id={`para-section-${para.id}`}
              className={`grid grid-cols-1 overflow-hidden rounded-sm border bg-[#fdfbf7] transition-all lg:grid-cols-12 ${
                isFocused
                  ? "border-2 border-[#9b3d26] ring-2 ring-[#f4d8ce]"
                  : "border-[#d6cebc]"
              }`}
            >
              {/* LEFT COLUMN: Original Excerpt */}
              <div className="flex flex-col justify-between border-b border-[#e2dacb] bg-[#fbf8f2] p-5 lg:col-span-5 lg:border-r lg:border-b-0">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6e675c]">
                      Paragraph 0{para.order}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {para.addressedIssues.map((issueId) => (
                        <span
                          key={issueId}
                          className="rounded-sm border border-[#d2cab9] bg-[#f1ece1] px-1.5 py-0.5 font-mono text-[10px] text-[#3d3932]"
                        >
                          {issueId} {ISSUE_MAP[issueId]?.shortTitle}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-[#1a1917]">
                    {para.label}
                  </h3>

                  <blockquote className="font-editorial mt-3.5 border-l-2 border-[#252320] pl-4 text-[15px] leading-[1.85] text-[#1a1917]">
                    “{renderHighlightedExcerpt(para.excerpt, para.highlightSpan)}
                    ”
                  </blockquote>
                </div>

                {/* Fallacy Chips inside Left Column */}
                <div className="mt-5 border-t border-[#e5dfd2] pt-3">
                  <div className="text-[11px] font-semibold text-[#5d574d]">
                    이 문단에서 포착된 논리적 오류 · 프레이밍:
                  </div>
                  {para.fallacyIds.length === 0 ? (
                    <p className="mt-1 text-xs text-[#264b3c]">
                      뚜렷한 논리적 오류 없음 — 다만 우측의 누락 맥락과 함께
                      읽어야 균형이 맞습니다.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {para.fallacyIds.map((fid) => {
                        const f = FALLACY_MAP[fid];
                        const isExpanded =
                          activeFallacyTooltip === `${para.id}-${fid}`;
                        return (
                          <button
                            key={fid}
                            type="button"
                            onClick={() =>
                              setActiveFallacyTooltip(
                                isExpanded ? null : `${para.id}-${fid}`
                              )
                            }
                            className="cursor-pointer rounded-sm border border-[#d79e8d] bg-[#fbf0ec] px-2 py-0.5 text-[11px] font-semibold text-[#9b3d26] hover:bg-[#f6dfd6]"
                          >
                            {f ? `${f.name} (${f.englishName})` : fid}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {para.fallacyIds.map((fid) => {
                    const f = FALLACY_MAP[fid];
                    if (activeFallacyTooltip !== `${para.id}-${fid}` || !f)
                      return null;
                    return (
                      <div
                        key={fid}
                        className="mt-2 rounded-sm border border-[#e3c7be] bg-[#fdf7f5] p-2.5 text-[11px] leading-relaxed text-[#4f2e25]"
                      >
                        <strong>{f.name} 정의:</strong> {f.definition}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT COLUMN: 1:1 Counter-Inspection Panel */}
              <div className="space-y-3.5 p-5 lg:col-span-7">
                {/* 1. Logical Fallacy / Framing Diagnosis */}
                <div className="rounded-sm border border-[#e6cbc1] bg-[#fbf4f1] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#9b3d26]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>논리 구조 · 오류 진단</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3e2822]">
                    {para.fallacyAnalysis}
                  </p>
                </div>

                {/* 2. Principle 1 & Principle 2 Omissions Side-by-Side */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#243b53]">
                      <Scale className="h-3.5 w-3.5 shrink-0" />
                      <span>제1원칙(헌법·법률)에서 빠진 것</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {para.principle1Omission.missingArticles.map((art) => (
                        <span
                          key={art}
                          className="rounded-sm border border-[#bfd0df] bg-[#e6eef6] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1e354d]"
                        >
                          {art}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#2b3f52]">
                      {para.principle1Omission.explanation}
                    </p>
                  </div>

                  <div className="rounded-sm border border-[#c1d6ca] bg-[#f3f8f5] p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#264b3c]">
                      <Landmark className="h-3.5 w-3.5 shrink-0" />
                      <span>제2원칙(민주주의 가치)에서 빠진 것</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {para.principle2Omission.missingValues.map((val) => (
                        <span
                          key={val}
                          className="rounded-sm border border-[#b5cfc0] bg-[#e4f0e9] px-1.5 py-0.5 text-[10px] font-medium text-[#1e3f32]"
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#254236]">
                      {para.principle2Omission.explanation}
                    </p>
                  </div>
                </div>

                {/* 3. Counter Viewpoints */}
                <div className="rounded-sm border border-[#ddd5c5] bg-[#f8f5ee] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#2f2c27]">
                    <MessageSquareQuote className="h-3.5 w-3.5 shrink-0" />
                    <span>이 문장이 생략한 상대 측 · 제3입장의 핵심 반론</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {para.counterViewpoints.map((cv, i) => (
                      <div
                        key={i}
                        className="flex flex-col gap-1 border-l-2 border-[#948a78] pl-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#1a1917]">
                            {cv.attribution}
                          </span>
                          {cv.linkedDocId && !isCustomAi && (
                            <Link
                              href={`/doc/${cv.linkedDocId}`}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#243b53] hover:underline"
                            >
                              <span>해당 문서 보기</span>
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                        <p className="leading-relaxed text-[#433e36]">
                          {cv.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Quick Document Switcher */}
      {allDocs && allDocs.length > 1 && (
        <nav className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#767066]">
            다른 관점의 문서로 바로 교차 읽기
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {allDocs.map((item) => {
              const isCurrent = item.id === doc.id;
              return (
                <Link
                  key={item.id}
                  href={`/doc/${item.id}`}
                  className={`rounded-sm border p-2.5 text-xs transition-colors ${
                    isCurrent
                      ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                      : "border-[#dcd4c3] bg-[#f8f5ee] text-[#332f29] hover:bg-[#efeae0]"
                  }`}
                >
                  <div className="text-[10px] opacity-75">
                    {item.stanceLabel}
                  </div>
                  <div className="mt-0.5 line-clamp-1 font-semibold">
                    {item.title}
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
