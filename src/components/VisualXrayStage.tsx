"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileText,
  Globe,
  KeyRound,
  Layers,
  Link2,
  Loader2,
  RotateCcw,
  ScanEye,
  Sparkles,
  Zap,
} from "lucide-react";
import { CURATED_DOCUMENTS, DOC_MAP } from "@/data/documents";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP, SIX_ISSUES } from "@/data/issues";
import { PRINCIPLE_ARTICLES } from "@/data/principles";
import { analyzeTextLocally } from "@/lib/localAnalyzer";
import { CuratedDocument, LocalAnalysisResult } from "@/types/archive";
import LogicFlowDiagram from "@/components/LogicFlowDiagram";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";
import MissingSlotsBar from "@/components/MissingSlotsBar";
import SplitInspector from "@/components/SplitInspector";

type InputMode = "url" | "text";
type DrawerKey = "sentences" | "omitted" | "compare" | "deepdive" | null;

interface ActiveInspection {
  kind: "curated" | "custom";
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  rawText?: string;
  curatedDoc?: CuratedDocument;
  localResult?: LocalAnalysisResult;
  aiDoc?: CuratedDocument;
  usedAiModel?: string;
}

const AI_MODEL_OPTIONS = [
  {
    id: "gemini-3.1-pro-preview",
    label: "Gemini 3.1 Pro (권장 · 민감 사안 심층 추론)",
  },
  {
    id: "gemini-3.8-flash",
    label: "Gemini 3.8 Flash (고속 안정형)",
  },
  {
    id: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro (안정 호환형)",
  },
] as const;

const QUICK_EXAMPLES = [
  { id: "doc-assembly-impeachment", label: "국회 탄핵소추안", tag: "찬성" },
  { id: "doc-court-presidents", label: "전국법원장회의 입장문", tag: "반대" },
  { id: "doc-university-declarations", label: "대학가 시국선언", tag: "반대" },
  { id: "doc-minbyun-pspd", label: "민변·참여연대 논평", tag: "제3입장" },
  { id: "doc-media-framing", label: "언론 '169표 vs 100대학' 보도", tag: "보도" },
];

export default function VisualXrayStage() {
  const [inputMode, setInputMode] = useState<InputMode>("url");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [inspection, setInspection] = useState<ActiveInspection | null>(null);
  const [openDrawer, setOpenDrawer] = useState<DrawerKey>(null);
  const [compareDocId, setCompareDocId] = useState<string>("none");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showKeyOverride, setShowKeyOverride] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [selectedModel, setSelectedModel] = useState<string>(
    "gemini-3.1-pro-preview"
  );

  async function triggerAiAnalysis(
    targetTitle: string,
    targetText: string,
    modelToUse: string
  ) {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: targetTitle,
          text: targetText,
          apiKey: customApiKey.trim() || undefined,
          model: modelToUse,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "AI 정밀 분석에 실패했습니다.");
      } else if (data.document) {
        setInspection((prev) =>
          prev
            ? {
                ...prev,
                title: data.document.title || prev.title,
                aiDoc: data.document,
                usedAiModel: data.usedModel || modelToUse,
              }
            : prev
        );
      }
    } catch {
      setAiError("AI 분석 서버에 연결하지 못했습니다. 기본 규칙 분석 결과를 표시합니다.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    setFetchingUrl(true);
    setFetchError(null);

    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFetchError(
          data.error ||
            "URL 본문을 불러오지 못했습니다. '텍스트 직접 붙이기' 탭을 이용해 주세요."
        );
        return;
      }

      const localResult = analyzeTextLocally(data.text);
      setInspection({
        kind: "custom",
        title: data.title,
        sourceLabel: data.hostname,
        sourceUrl: data.url,
        rawText: data.text,
        localResult,
      });
      setOpenDrawer(null);
      setCompareDocId("none");
      setAiError(null);
      setFetchingUrl(false);

      // Immediately launch Gemini Pro AI analysis automatically
      void triggerAiAnalysis(data.title, data.text, selectedModel);
    } catch {
      setFetchError(
        "네트워크 오류로 URL을 불러오지 못했습니다. '텍스트 직접 붙이기' 탭을 이용해 주세요."
      );
      setFetchingUrl(false);
    }
  }

  function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (trimmed.length < 20) {
      setFetchError("분석할 기사나 시국선언문 내용을 20자 이상 입력해 주세요.");
      return;
    }
    setFetchError(null);
    const localResult = analyzeTextLocally(trimmed);
    const firstLine = trimmed.split(/\n/)[0].slice(0, 48);
    const derivedTitle =
      firstLine.length < trimmed.length ? `${firstLine}…` : firstLine;

    setInspection({
      kind: "custom",
      title: derivedTitle,
      sourceLabel: "직접 입력한 텍스트",
      rawText: trimmed,
      localResult,
    });
    setOpenDrawer(null);
    setCompareDocId("none");
    setAiError(null);

    // Immediately launch Gemini Pro AI analysis automatically
    void triggerAiAnalysis(derivedTitle, trimmed, selectedModel);
  }

  function loadCuratedExample(docId: string) {
    const doc = DOC_MAP[docId];
    if (!doc) return;
    setFetchError(null);
    setInspection({
      kind: "curated",
      title: doc.title,
      sourceLabel: `${doc.stanceLabel} · ${doc.date}`,
      curatedDoc: doc,
    });
    setOpenDrawer(null);
    setCompareDocId("none");
    setAiError(null);
    setAiLoading(false);
  }

  async function runOptionalGeminiAi() {
    if (!inspection?.rawText) return;
    await triggerAiAnalysis(inspection.title, inspection.rawText, selectedModel);
  }

  function resetToStart() {
    setInspection(null);
    setOpenDrawer(null);
    setCompareDocId("none");
    setFetchError(null);
    setAiError(null);
  }

  const activeFlow =
    inspection?.aiDoc?.logicFlow ??
    inspection?.curatedDoc?.logicFlow ??
    inspection?.localResult?.logicFlow ??
    [];

  const activeProfile =
    inspection?.aiDoc?.focusProfile ??
    inspection?.curatedDoc?.focusProfile ??
    inspection?.localResult?.focusProfile;

  const activeCovered =
    inspection?.aiDoc?.coveredIssues ??
    inspection?.curatedDoc?.coveredIssues ??
    inspection?.localResult?.coveredIssues ??
    [];

  const activeOmitted =
    inspection?.aiDoc?.omittedIssues ??
    inspection?.curatedDoc?.omittedIssues ??
    inspection?.localResult?.omittedIssues ??
    [];

  const compareDoc =
    compareDocId !== "none" ? DOC_MAP[compareDocId] : undefined;

  const fractureCount = activeFlow.filter((s) => s.status !== "solid").length;
  const sentenceAlertCount = inspection?.aiDoc
    ? inspection.aiDoc.paragraphs.reduce(
        (acc, p) => acc + p.fallacyIds.length,
        0
      )
    : inspection?.curatedDoc
      ? inspection.curatedDoc.paragraphs.reduce(
          (acc, p) => acc + p.fallacyIds.length,
          0
        )
      : (inspection?.localResult?.detectedFallacies.length ?? 0);

  const blindAxisNames = activeProfile
    ? [
        { name: "헌법 제65조", v: activeProfile.p1Impeachment },
        { name: "민주 통제", v: activeProfile.p2Control },
        { name: "헌법 제103조", v: activeProfile.p1Independence },
        { name: "숙의·절제", v: activeProfile.p2Deliberation },
      ]
        .filter((a) => a.v <= 25)
        .map((a) => a.name)
    : [];

  // =========================================================================
  // STATE A: CLEAN LANDING + VISUAL 3-FRAME ANALYSIS EXPLAINER
  // =========================================================================
  if (!inspection) {
    return (
      <div className="mx-auto max-w-5xl space-y-9 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero + Unified Input */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-editorial text-2xl font-bold leading-snug tracking-tight text-[#1a1917] sm:text-4xl">
            기사나 시국선언문 URL을 넣으면
            <br />
            <span className="border-b-2 border-[#9b3d26] pb-0.5">
              논리의 빈틈
            </span>
            이 한눈에 드러납니다
          </h1>

          {/* Input Box */}
          <div className="mt-6 rounded-sm border-2 border-[#252320] bg-[#fdfbf7] p-4 text-left shadow-sm sm:mt-7 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-2.5 text-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInputMode("url");
                    setFetchError(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-2 font-semibold transition-colors ${
                    inputMode === "url"
                      ? "bg-[#1a1917] text-[#fdfbf7]"
                      : "text-[#5a544a] hover:bg-[#efeae0]"
                  }`}
                >
                  <Link2 className="h-4 w-4" />
                  <span>URL 주소 넣기</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInputMode("text");
                    setFetchError(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-2 font-semibold transition-colors ${
                    inputMode === "text"
                      ? "bg-[#1a1917] text-[#fdfbf7]"
                      : "text-[#5a544a] hover:bg-[#efeae0]"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  <span>텍스트 직접 붙이기</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#243b53]" />
                <select
                  aria-label="AI 분석 모델 선택"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] px-2 py-1.5 text-xs font-semibold text-[#243b53]"
                >
                  {AI_MODEL_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {inputMode === "url" ? (
              <form
                onSubmit={handleUrlSubmit}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8a8275]" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https:// 뉴스 기사 또는 시국선언문 URL 입력"
                    className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] py-3 pr-3.5 pl-10 text-base text-[#1a1917] placeholder:text-[#8c8477] focus:border-[#1a1917] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={fetchingUrl || !urlInput.trim()}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-3 text-base font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {fetchingUrl ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>추출 중...</span>
                    </>
                  ) : (
                    <>
                      <ScanEye className="h-4 w-4" />
                      <span>빈틈 비추기</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleTextSubmit} className="space-y-3">
                <textarea
                  rows={4}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="기사나 시국선언문 본문을 붙여넣으세요."
                  className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] p-3.5 text-base leading-relaxed text-[#1a1917] placeholder:text-[#8c8477] focus:border-[#1a1917] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-3 text-base font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                  >
                    <ScanEye className="h-4 w-4" />
                    <span>빈틈 비추기</span>
                  </button>
                </div>
              </form>
            )}

            {fetchError && (
              <div className="mt-3 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] p-3.5 text-sm text-[#8d311b]">
                {fetchError}
              </div>
            )}
          </div>

          {/* 1-Click Quick Chips (Touch-friendly larger text) */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold text-[#6e675c] sm:text-sm">
              바로 체험:
            </span>
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => loadCuratedExample(ex.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4cbb8] bg-[#fdfbf7] px-3.5 py-2 text-xs font-semibold text-[#2c2924] transition-all hover:border-[#9b3d26] hover:bg-[#fbf3ef] sm:text-sm"
              >
                <span className="font-mono text-xs text-[#756e62]">
                  {ex.tag}
                </span>
                <span>{ex.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* IMAGE-FIRST ANALYSIS CRITERIA SHOWCASE (Larger, crisp mobile-friendly typography) */}
        <section className="space-y-5">
          <div className="flex flex-col gap-2.5 border-b-2 border-[#252320] pb-3.5 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-[#1a1917]">
              이렇게 비춥니다
            </h2>
            <span className="inline-flex self-start items-center gap-1.5 rounded-full border border-[#cfc7b6] bg-[#fdfbf7] px-3.5 py-1.5 text-xs font-semibold text-[#3d3932] sm:self-auto sm:text-sm">
              <span>우열 없는 기준</span>
              <span className="text-[#aba292]">·</span>
              <span className="text-[#264b3c]">민주주의</span>
              <span>⚖️</span>
              <span className="text-[#243b53]">헌법과 법률</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1: Co-Equal Balance */}
            <article className="flex flex-col overflow-hidden rounded-sm border border-[#d6cebc] bg-[#fdfbf7] transition-shadow hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden border-b border-[#e5dfd2] bg-[#faf8f3]">
                <img
                  src="/images/criteria-balance.jpg"
                  alt="민주주의와 헌법과 법률이 수평을 이루는 균형 저울 일러스트"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 text-center">
                <div>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#6e675c]">
                    CRITERION · 우열 없음
                  </span>
                  <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#1a1917]">
                    민주주의 ⚖️ 헌법과 법률
                  </h3>
                </div>

                <div className="mt-4 space-y-2 text-xs font-semibold sm:text-sm">
                  <div className="flex items-center justify-between gap-2 rounded-sm bg-[#eef5f1] px-3 py-2 text-[#204234]">
                    <span className="shrink-0">민주주의</span>
                    <span>통제 · 신뢰 ↔ 숙의 · 절제</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-sm bg-[#eef3f8] px-3 py-2 text-[#1f354d]">
                    <span className="shrink-0">헌법·법률</span>
                    <span>65조 책임 ↕ 103조 독립</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Card 2: Logic Fracture X-Ray */}
            <article className="flex flex-col overflow-hidden rounded-sm border border-[#d6cebc] bg-[#fdfbf7] transition-shadow hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden border-b border-[#e5dfd2] bg-[#faf8f3]">
                <img
                  src="/images/criteria-xray.jpg"
                  alt="끊어진 아치 다리의 틈을 돋보기 X-Ray로 비춰 빠진 돌을 드러내는 일러스트"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 text-center">
                <div>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#9b3d26]">
                    X-RAY · 논리 단절
                  </span>
                  <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#1a1917]">
                    어디서 비약 · 이탈했나
                  </h3>
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-semibold sm:text-sm">
                  {["논점 이탈", "허수아비 축소", "동기 추궁", "당위 혼동", "미끄러운 비탈길"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-[#e3c3b8] bg-[#fbf3ef] px-2.5 py-1.5 text-[#8d311b]"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>
            </article>

            {/* Card 3: Missing Issue Slots */}
            <article className="flex flex-col overflow-hidden rounded-sm border border-[#d6cebc] bg-[#fdfbf7] transition-shadow hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden border-b border-[#e5dfd2] bg-[#faf8f3]">
                <img
                  src="/images/criteria-missing.jpg"
                  alt="일부 퍼즐만 채워지고 나머지 빈칸이 점선으로 표시된 쟁점 보드 일러스트"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 text-center">
                <div>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#243b53]">
                    BLINDSPOT · 빈칸 체크
                  </span>
                  <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#1a1917]">
                    무엇을 안 말했나
                  </h3>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold sm:grid-cols-3 sm:text-sm">
                  {[
                    { label: "계엄", on: true },
                    { label: "선거법", on: true },
                    { label: "제청", on: false },
                    { label: "내란재판", on: false },
                    { label: "증언거부", on: false },
                    { label: "예산", on: false },
                  ].map((item) => (
                    <span
                      key={item.label}
                      className={`rounded-sm border px-2 py-1.5 ${
                        item.on
                          ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                          : "border-dashed border-[#c7755e] bg-[#fbf0ec] text-[#9b3d26]"
                      }`}
                    >
                      {item.on ? "●" : "○"} {item.label}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // STATE B: ULTRA-INTUITIVE VISUAL REVEAL + ON-DEMAND DRAWERS
  // =========================================================================
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Top Source Bar */}
      <div className="flex flex-col gap-3 rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-sm bg-[#1a1917] px-2.5 py-0.5 font-semibold text-[#fdfbf7]">
              {inspection.sourceLabel}
            </span>
            {aiLoading ? (
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#bfd0df] bg-[#ebf0f5] px-2.5 py-0.5 font-mono font-semibold text-[#243b53]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {selectedModel} 심층 분석 중... (1차 프리뷰 표시 중)
              </span>
            ) : inspection.usedAiModel ? (
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#bfd0df] bg-[#ebf0f5] px-2 py-0.5 font-mono font-semibold text-[#243b53]">
                <Sparkles className="h-3 w-3" />
                {inspection.usedAiModel} 정밀 분석 완료
              </span>
            ) : inspection.kind === "custom" ? (
              <button
                type="button"
                onClick={() => void runOptionalGeminiAi()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] px-2 py-0.5 font-semibold text-[#9b3d26] hover:bg-[#f6dfd6]"
              >
                <Sparkles className="h-3 w-3" />
                <span>AI 재시도 ({selectedModel})</span>
              </button>
            ) : null}
            {inspection.sourceUrl && (
              <a
                href={inspection.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="truncate font-mono text-[#243b53] hover:underline"
              >
                {inspection.sourceUrl}
              </a>
            )}
          </div>
          <h1 className="font-editorial mt-1.5 text-lg font-bold leading-snug text-[#1a1917] sm:text-xl">
            {inspection.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={resetToStart}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#2e2b26] hover:bg-[#efeae0]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>다른 URL · 글 점검</span>
        </button>
      </div>

      {/* Live AI Progress / Error Banner (for instant URL/Text auto-analysis) */}
      {aiLoading && (
        <div className="flex items-center justify-between gap-3 rounded-sm border border-[#bfd0df] bg-[#ebf0f5] px-4 py-3 text-sm text-[#1e354d]">
          <div className="flex items-center gap-2.5">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#243b53]" />
            <span>
              <strong>{selectedModel}</strong> 모델이 문맥적 논리 비약과 양측
              반론을 정밀 해부하고 있습니다. 완료되면 아래 흐름도와 4축 지도가
              자동으로 정밀 결과로 업데이트됩니다.
            </span>
          </div>
        </div>
      )}

      {aiError && !aiLoading && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] px-4 py-3 text-sm text-[#8d311b]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{aiError}</span>
          </div>
          {inspection.kind === "custom" && (
            <button
              type="button"
              onClick={() => void runOptionalGeminiAi()}
              className="cursor-pointer rounded-sm bg-[#9b3d26] px-3 py-1 text-xs font-semibold text-[#fdfbf7] hover:bg-[#7d2e1b]"
            >
              AI 분석 다시 시도
            </button>
          )}
        </div>
      )}

      {/* 3-GAUGE AT-A-GLANCE VISUAL STRIP */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() =>
            setOpenDrawer(openDrawer === "sentences" ? null : "sentences")
          }
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#e3c3b8] bg-[#fbf4f1] px-4 py-3.5 text-left transition-colors hover:bg-[#f7e7e1]"
        >
          <div>
            <div className="font-mono text-xs font-semibold text-[#8d311b]">
              논리 단절 · 비약
            </div>
            <div className="mt-0.5 text-xl font-bold text-[#9b3d26]">
              {fractureCount}곳 포착
            </div>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#9b3d26] text-[#fdfbf7]">
            <Zap className="h-5 w-5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            setOpenDrawer(openDrawer === "omitted" ? null : "omitted")
          }
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] px-4 py-3.5 text-left transition-colors hover:bg-[#f4f0e6]"
        >
          <div>
            <div className="font-mono text-xs font-semibold text-[#665f54]">
              6대 핵심 쟁점 중 미언급
            </div>
            <div className="mt-0.5 text-xl font-bold text-[#1a1917]">
              {activeOmitted.length} / 6 건너뜀
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {SIX_ISSUES.map((issue) => {
              const covered = activeCovered.includes(issue.id);
              return (
                <span
                  key={issue.id}
                  title={`${issue.id} ${issue.shortTitle}`}
                  className={`h-4 w-4 rounded-full ${
                    covered
                      ? "bg-[#1a1917]"
                      : "border border-dashed border-[#c2593e] bg-[#fbf0ec]"
                  }`}
                />
              );
            })}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            const next = openDrawer === "compare" ? null : "compare";
            setOpenDrawer(next);
            if (next === "compare" && compareDocId === "none") {
              setCompareDocId(
                inspection.curatedDoc?.recommendedCounterDocId ||
                  "doc-minbyun-pspd"
              );
            }
          }}
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] px-4 py-3.5 text-left transition-colors hover:bg-[#e8eff6]"
        >
          <div className="min-w-0">
            <div className="font-mono text-xs font-semibold text-[#243b53]">
              비워둔 헌법 · 민주주의 축
            </div>
            <div className="mt-0.5 truncate text-base font-bold text-[#1a2b3c]">
              {blindAxisNames.length > 0
                ? blindAxisNames.join(" · ")
                : "4개 축 고르게 언급"}
            </div>
          </div>
          <Layers className="h-5 w-5 shrink-0 text-[#243b53]" />
        </button>
      </div>

      {/* LAYER 1: VISUAL SNAPSHOT (Minimal Infographic Flow + Clean 4-Axis Compass) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <LogicFlowDiagram
            steps={activeFlow}
            title="논리 흐름 & 단절 지점 (단계를 클릭해 세부 확인)"
            onSelectParagraph={() => setOpenDrawer("sentences")}
          />
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 xl:col-span-4">
          <div className="border-b border-[#e5dfd2] pb-2.5">
            <h2 className="font-editorial text-base font-bold text-[#1a1917]">
              4축 사각지대 지도
            </h2>
          </div>

          {activeProfile && (
            <div className="my-2">
              <BalanceRadarSvg
                primary={activeProfile}
                primaryLabel="이 글"
                compare={compareDoc?.focusProfile}
                compareLabel={compareDoc?.stanceLabel}
                size={235}
              />
            </div>
          )}
        </div>
      </div>

      {/* LAYER 2: ON-DEMAND CURIOSITY TABS (All closed by default) */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() =>
              setOpenDrawer(openDrawer === "sentences" ? null : "sentences")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-4 text-left transition-all ${
              openDrawer === "sentences"
                ? "border-2 border-[#9b3d26] bg-[#fbf0ec]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#9b3d26]"
            }`}
          >
            <div>
              <div className="font-mono text-xs font-bold text-[#9b3d26]">
                01 · 문장 보기 ({sentenceAlertCount || fractureCount})
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                어느 문장이 문제인가?
              </div>
            </div>
            {openDrawer === "sentences" ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#9b3d26]" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#756e62]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenDrawer(openDrawer === "omitted" ? null : "omitted")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-4 text-left transition-all ${
              openDrawer === "omitted"
                ? "border-2 border-[#243b53] bg-[#ebf0f5]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#243b53]"
            }`}
          >
            <div>
              <div className="font-mono text-xs font-bold text-[#243b53]">
                02 · 빈칸 보기 ({activeOmitted.length}/6)
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                뭘 안 다뤘는가?
              </div>
            </div>
            {openDrawer === "omitted" ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#243b53]" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#756e62]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = openDrawer === "compare" ? null : "compare";
              setOpenDrawer(next);
              if (next === "compare" && compareDocId === "none") {
                setCompareDocId(
                  inspection.curatedDoc?.recommendedCounterDocId ||
                    "doc-minbyun-pspd"
                );
              }
            }}
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-4 text-left transition-all ${
              openDrawer === "compare"
                ? "border-2 border-[#264b3c] bg-[#eaf2ee]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#264b3c]"
            }`}
          >
            <div>
              <div className="font-mono text-xs font-bold text-[#264b3c]">
                03 · 겹쳐 보기
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                반대편은 어떻게 말하나?
              </div>
            </div>
            {openDrawer === "compare" ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#264b3c]" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#756e62]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenDrawer(openDrawer === "deepdive" ? null : "deepdive")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-4 text-left transition-all ${
              openDrawer === "deepdive"
                ? "border-2 border-[#1a1917] bg-[#efeae0]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#1a1917]"
            }`}
          >
            <div>
              <div className="font-mono text-xs font-bold text-[#4c473e]">
                04 · 헌법 · AI 심화
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                법조문 · AI 정밀 해부
              </div>
            </div>
            {openDrawer === "deepdive" ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#1a1917]" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#756e62]" />
            )}
          </button>
        </div>

        {/* Drawer 1: Sentences */}
        {openDrawer === "sentences" && (
          <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
            {inspection.aiDoc ? (
              <SplitInspector doc={inspection.aiDoc} isCustomAi />
            ) : inspection.curatedDoc ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
                  <h3 className="font-editorial text-base font-bold text-[#1a1917]">
                    문단별 1:1 허점 · 반론 대조
                  </h3>
                  <Link
                    href={`/doc/${inspection.curatedDoc.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#243b53] hover:underline"
                  >
                    <span>전체 화면 스플릿 뷰로 열기</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {inspection.curatedDoc.paragraphs.map((para) => (
                  <div
                    key={para.id}
                    className="grid grid-cols-1 gap-4 rounded-sm border border-[#e3dccd] bg-[#faf8f3] p-4 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-5">
                      <span className="font-mono text-xs font-semibold text-[#6e675c]">
                        0{para.order} · {para.label}
                      </span>
                      <blockquote className="font-editorial mt-2 border-l-2 border-[#9b3d26] pl-3.5 text-base leading-relaxed text-[#1a1917]">
                        “{para.excerpt}”
                      </blockquote>
                    </div>
                    <div className="space-y-3 text-sm lg:col-span-7">
                      <div className="rounded-sm border border-[#e6cbc1] bg-[#fbf4f1] p-3.5 leading-relaxed">
                        <strong className="text-[#9b3d26]">허점 진단:</strong>{" "}
                        <span className="text-[#3e2822]">
                          {para.fallacyAnalysis}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] p-3 leading-relaxed">
                          <strong className="text-[#243b53]">
                            헌법·법률 누락:
                          </strong>{" "}
                          {para.principle1Omission.explanation}
                        </div>
                        <div className="rounded-sm border border-[#c1d6ca] bg-[#f3f8f5] p-3 leading-relaxed">
                          <strong className="text-[#264b3c]">
                            민주주의 가치 누락:
                          </strong>{" "}
                          {para.principle2Omission.explanation}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : inspection.localResult ? (
              <div className="space-y-4">
                <h3 className="font-editorial text-base font-bold text-[#1a1917]">
                  포착된 논리 오류 신호 &amp; 문단별 쟁점
                </h3>
                {inspection.localResult.detectedFallacies.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {inspection.localResult.detectedFallacies.map((det, i) => {
                      const def = FALLACY_MAP[det.fallacyId];
                      return (
                        <div
                          key={`${det.fallacyId}-${i}`}
                          className="rounded-sm border border-[#e3c7be] bg-[#fdf7f5] p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#9b3d26]">
                              {def?.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#756e62]">
                              문단 0{det.paragraphIndex + 1}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {det.matchedPhrases.map((p) => (
                              <span
                                key={p}
                                className="blindspot-mark font-mono text-[11px] font-semibold text-[#1a1917]"
                              >
                                “{p}”
                              </span>
                            ))}
                          </div>
                          <p className="mt-2 leading-relaxed text-[#4f2e25]">
                            {def?.definition}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="divide-y divide-[#e6dfd2] border-t border-[#e6dfd2] pt-3">
                  {inspection.localResult.paragraphs.map((p) => (
                    <div key={p.index} className="py-3">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-mono font-semibold text-[#6b6459]">
                          문단 0{p.index + 1}
                        </span>
                        {p.matchedIssues.map((id) => (
                          <span
                            key={id}
                            className="rounded-sm border border-[#c7d4e0] bg-[#ebf0f5] px-1.5 py-0.5 font-mono text-[10px] text-[#243b53]"
                          >
                            {id} {ISSUE_MAP[id]?.shortTitle}
                          </span>
                        ))}
                        {p.matchedFallacies.map((fid) => (
                          <span
                            key={fid}
                            className="rounded-sm border border-[#dec3b9] bg-[#fbf0ec] px-1.5 py-0.5 text-[10px] font-medium text-[#9b3d26]"
                          >
                            ⚠ {FALLACY_MAP[fid]?.name}
                          </span>
                        ))}
                      </div>
                      <p className="font-editorial mt-1.5 text-sm leading-relaxed text-[#2a2723]">
                        {p.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Drawer 2: Omitted 6 Issues */}
        {openDrawer === "omitted" && (
          <MissingSlotsBar
            coveredIssues={activeCovered}
            omittedIssues={activeOmitted}
          />
        )}

        {/* Drawer 3: Compare Overlay */}
        {openDrawer === "compare" && (
          <div className="rounded-sm border border-[#c1d6ca] bg-[#fdfbf7] p-5">
            <div className="flex flex-col gap-3 border-b border-[#e5dfd2] pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#264b3c]" />
                <h3 className="font-editorial text-base font-bold text-[#1a1917]">
                  상단 4축 지도에 다른 관점을 겹쳐 비교 중입니다
                </h3>
              </div>

              <select
                value={compareDocId}
                onChange={(e) => setCompareDocId(e.target.value)}
                className="rounded-sm border border-[#bfd4c8] bg-[#f2f7f4] px-3 py-1.5 text-xs font-semibold text-[#1c382c]"
              >
                <option value="none">겹쳐 보기 해제</option>
                {CURATED_DOCUMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    [{d.stanceLabel}] {d.title}
                  </option>
                ))}
              </select>
            </div>

            {compareDoc && (
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-sm border border-[#e3dccd] bg-[#faf8f3] p-4 text-xs lg:col-span-4">
                  <span className="rounded-sm bg-[#264b3c] px-2 py-0.5 text-[10px] font-semibold text-[#fdfbf7]">
                    {compareDoc.stanceLabel}
                  </span>
                  <h4 className="font-editorial mt-2 text-sm font-bold text-[#1a1917]">
                    {compareDoc.title}
                  </h4>
                  <p className="mt-2 leading-relaxed text-[#474239]">
                    {compareDoc.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => loadCuratedExample(compareDoc.id)}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1 font-semibold text-[#243b53] hover:underline"
                  >
                    <span>이 문서를 기준으로 전환</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="lg:col-span-8">
                  <LogicFlowDiagram
                    steps={compareDoc.logicFlow}
                    title={`비교 문서 「${compareDoc.stanceLabel}」 논리 흐름`}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Drawer 4: Constitutional Articles & Optional AI Deep Dive */}
        {openDrawer === "deepdive" && (
          <div className="grid grid-cols-1 gap-5 rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#e5dfd2] pb-2">
                <h3 className="font-editorial text-base font-bold text-[#1a1917]">
                  핵심 기준 조항 (헌법과 법률 · 민주주의 가치)
                </h3>
                <Link
                  href="/reference"
                  className="text-xs font-semibold text-[#243b53] hover:underline"
                >
                  전체 사전 보기 →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PRINCIPLE_ARTICLES.slice(0, 4).map((art) => (
                  <div
                    key={art.id}
                    className="rounded-sm border border-[#d6cebc] bg-[#faf8f3] p-3 text-xs"
                  >
                    <div className="font-mono text-[10px] font-bold text-[#243b53]">
                      {art.code}
                    </div>
                    <div className="mt-0.5 font-bold text-[#1a1917]">
                      {art.title}
                    </div>
                    <p className="mt-1 leading-relaxed text-[#524c42]">
                      {art.tensionNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] p-4 text-xs lg:col-span-5">
              <div className="flex items-center gap-1.5 font-bold text-[#243b53]">
                <Sparkles className="h-4 w-4" />
                <span>선택적 Gemini AI 문단별 정밀 해부</span>
              </div>
              {inspection.kind === "curated" ? (
                <div className="mt-2 space-y-3">
                  <p className="leading-relaxed text-[#354c63]">
                    이 문서는 이미 1차 출처 기반으로 문단별 정밀 검증이 완료된
                    큐레이션 문서입니다.
                  </p>
                  <Link
                    href={`/doc/${inspection.curatedDoc?.id}`}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-[#243b53] px-3.5 py-2 font-semibold text-[#fdfbf7] hover:bg-[#1a2b3c]"
                  >
                    <span>1:1 스플릿 뷰 페이지로 이동</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-2.5 space-y-3 text-sm">
                  <p className="leading-relaxed text-[#354c63]">
                    민감한 헌정 사안의 맥락적 비약과 양측 반론을 놓치지 않도록
                    기본 추론 모델로 <strong>Gemini 3.1 Pro</strong>를
                    사용합니다. (API 키 권한에 따라 자동 폴백 지원)
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-[#243b53]">
                      분석 모델 선택
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="mt-1 w-full rounded-sm border border-[#bfd0df] bg-[#fdfbf7] px-2.5 py-2 text-sm font-medium text-[#1a1917]"
                    >
                      {AI_MODEL_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={runOptionalGeminiAi}
                    disabled={aiLoading}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#243b53] px-4 py-2.5 text-sm font-semibold text-[#fdfbf7] hover:bg-[#1a2b3c] disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    <span>
                      {aiLoading
                        ? "Pro 모델로 문맥 심층 해부 중..."
                        : "선택한 모델로 문단 정밀 해부"}
                    </span>
                  </button>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowKeyOverride((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#4b6075] hover:text-[#1a2b3c] hover:underline"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>
                        {showKeyOverride
                          ? "개인 API 키 입력 닫기"
                          : "개인 Gemini API 키로 직접 실행 (선택)"}
                      </span>
                    </button>
                    {showKeyOverride && (
                      <input
                        type="password"
                        value={customApiKey}
                        onChange={(e) => setCustomApiKey(e.target.value)}
                        placeholder="AIza..."
                        className="mt-1.5 w-full rounded-sm border border-[#bfd0df] bg-[#fdfbf7] px-3 py-2 font-mono text-base text-[#1a1917]"
                      />
                    )}
                  </div>
                  {aiError && (
                    <div className="flex items-start gap-1.5 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] p-3 text-xs text-[#8d311b]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{aiError}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
