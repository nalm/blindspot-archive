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
  Landmark,
  Layers,
  Link2,
  Loader2,
  RotateCcw,
  Scale,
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
}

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
  const [customApiKey, setCustomApiKey] = useState("");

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
    } catch {
      setFetchError(
        "네트워크 오류로 URL을 불러오지 못했습니다. '텍스트 직접 붙이기' 탭을 이용해 주세요."
      );
    } finally {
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
    setInspection({
      kind: "custom",
      title: firstLine.length < trimmed.length ? `${firstLine}…` : firstLine,
      sourceLabel: "직접 입력한 텍스트",
      rawText: trimmed,
      localResult,
    });
    setOpenDrawer(null);
    setCompareDocId("none");
    setAiError(null);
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
  }

  async function runOptionalGeminiAi() {
    if (!inspection?.rawText) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: inspection.title,
          text: inspection.rawText,
          apiKey: customApiKey.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "AI 정밀 분석에 실패했습니다.");
      } else if (data.document) {
        setInspection((prev) =>
          prev ? { ...prev, aiDoc: data.document } : prev
        );
      }
    } catch {
      setAiError("AI 분석 서버에 연결하지 못했습니다.");
    } finally {
      setAiLoading(false);
    }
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
  const sentenceAlertCount = inspection?.curatedDoc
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
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero + Unified Input */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-editorial text-3xl font-bold leading-snug tracking-tight text-[#1a1917] sm:text-4xl">
            기사나 시국선언문 URL을 넣으면
            <br />
            <span className="border-b-2 border-[#9b3d26] pb-0.5">
              논리의 빈틈
            </span>
            이 한눈에 드러납니다
          </h1>

          {/* Input Box */}
          <div className="mt-7 rounded-sm border-2 border-[#252320] bg-[#fdfbf7] p-4 text-left shadow-sm sm:p-5">
            <div className="mb-3 flex items-center gap-2 border-b border-[#e5dfd2] pb-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setInputMode("url");
                  setFetchError(null);
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 font-semibold transition-colors ${
                  inputMode === "url"
                    ? "bg-[#1a1917] text-[#fdfbf7]"
                    : "text-[#5a544a] hover:bg-[#efeae0]"
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>URL 주소 넣기</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInputMode("text");
                  setFetchError(null);
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 font-semibold transition-colors ${
                  inputMode === "text"
                    ? "bg-[#1a1917] text-[#fdfbf7]"
                    : "text-[#5a544a] hover:bg-[#efeae0]"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>텍스트 직접 붙이기</span>
              </button>
            </div>

            {inputMode === "url" ? (
              <form
                onSubmit={handleUrlSubmit}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a8275]" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https:// 뉴스 기사 또는 시국선언문 URL 입력"
                    className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] py-3 pr-3 pl-9 text-sm text-[#1a1917] placeholder:text-[#968e80] focus:border-[#1a1917] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={fetchingUrl || !urlInput.trim()}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-3 text-sm font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45"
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
                  className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] p-3 text-sm leading-relaxed text-[#1a1917] placeholder:text-[#968e80] focus:border-[#1a1917] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-2.5 text-sm font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <ScanEye className="h-4 w-4" />
                    <span>빈틈 비추기</span>
                  </button>
                </div>
              </form>
            )}

            {fetchError && (
              <div className="mt-3 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] p-3 text-xs text-[#8d311b]">
                {fetchError}
              </div>
            )}
          </div>

          {/* 1-Click Quick Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-medium text-[#756e62]">
              바로 체험:
            </span>
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => loadCuratedExample(ex.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4cbb8] bg-[#fdfbf7] px-3 py-1 text-xs font-medium text-[#2c2924] transition-all hover:border-[#9b3d26] hover:bg-[#fbf3ef]"
              >
                <span className="font-mono text-[10px] text-[#7c7467]">
                  {ex.tag}
                </span>
                <span>{ex.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* HERO-SCALE VISUAL ANALYSIS CRITERIA (Prominent, No Hierarchy!) */}
        <section className="rounded-sm border-2 border-[#252320] bg-[#fdfbf7] p-6 shadow-sm sm:p-8">
          {/* Bold Section Header */}
          <div className="flex flex-col gap-2 border-b-2 border-[#252320] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block rounded-sm bg-[#1a1917] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[#fdfbf7]">
                ANALYSIS CRITERIA · 우열 없는 양대 기준
              </span>
              <h2 className="font-editorial mt-2 text-2xl font-bold tracking-tight text-[#1a1917] sm:text-[26px]">
                어느 편도 먼저 세우지 않고, 두 기둥을 나란히 비춥니다
              </h2>
            </div>
            <p className="text-xs font-medium text-[#5a544a] sm:text-right">
              순위를 매기지 않는 대등한 검증 프레임
              <br />
              <span className="text-[#9b3d26]">
                찬·반 판정 대신 비워둔 논리만 표시
              </span>
            </p>
          </div>

          {/* TWO CO-EQUAL PILLARS (No 1st/2nd Ranking!) */}
          <div className="mt-6 grid grid-cols-1 items-stretch gap-4 md:grid-cols-11">
            {/* Pillar: 민주주의가 지향하는 가치 */}
            <div className="flex flex-col justify-between rounded-sm border border-[#b9d2c4] border-t-4 border-t-[#264b3c] bg-[#f3f8f5] p-5 md:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#264b3c]">
                    대등 기준 · 민주주의
                  </span>
                  <Landmark className="h-5 w-5 text-[#264b3c]" />
                </div>
                <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#183328]">
                  민주주의가 지향하는 가치
                </h3>
              </div>

              <div className="my-4 flex items-center justify-between gap-2 rounded-sm border border-[#c3d9cc] bg-[#fdfbf7] px-3 py-2.5 text-xs font-bold">
                <span className="text-[#264b3c]">민주적 통제 · 신뢰</span>
                <span className="font-mono text-[#7c7467]">↔</span>
                <span className="text-[#4c3d5c]">숙의 절차 · 권력 절제</span>
              </div>

              <p className="text-xs leading-relaxed text-[#2d4a3d] sm:text-[13px]">
                선출되지 않은 권력에 대한 견제와 사법 신뢰 회복, 그리고 다수결
                이전의 충분한 공론화·절차적 정당성이 함께 살아 있는지 살핍니다.
              </p>
            </div>

            {/* Center Equal Fulcrum */}
            <div className="flex items-center justify-center md:col-span-1">
              <div className="flex flex-row items-center gap-2 rounded-full border border-[#cfc7b6] bg-[#efeae0] px-3 py-1.5 text-center md:flex-col md:rounded-sm md:px-2 md:py-4">
                <span className="text-lg leading-none">⚖️</span>
                <span className="font-mono text-[10px] font-bold leading-tight text-[#4a453c]">
                  우열
                  <br className="hidden md:inline" /> 없음
                </span>
              </div>
            </div>

            {/* Pillar: 헌법과 법률 */}
            <div className="flex flex-col justify-between rounded-sm border border-[#c2d1df] border-t-4 border-t-[#243b53] bg-[#f3f7fb] p-5 md:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#243b53]">
                    대등 기준 · 법치주의
                  </span>
                  <Scale className="h-5 w-5 text-[#243b53]" />
                </div>
                <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#192c40]">
                  헌법과 법률
                </h3>
              </div>

              <div className="my-4 flex items-center justify-between gap-2 rounded-sm border border-[#c5d4e2] bg-[#fdfbf7] px-3 py-2.5 text-xs font-bold">
                <span className="text-[#243b53]">헌법 제65조 (위법 책임)</span>
                <span className="font-mono text-[#7c7467]">↕</span>
                <span className="text-[#8a5a14]">헌법 제103조 (재판 독립)</span>
              </div>

              <p className="text-xs leading-relaxed text-[#2c4257] sm:text-[13px]">
                탄핵 요건인 ‘중대한 헌법·법률 위반’ 입증 여부와 법관의 재판상
                독립, 대법관 제청·국회 증언·예산 관련 실정법 근거를 대조합니다.
              </p>
            </div>
          </div>

          {/* 3 AMPLIFIED VISUAL LENSES */}
          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#e2dacb] pt-6 md:grid-cols-3">
            {/* Lens 1: 4-Axis Compass Schematic */}
            <div className="flex flex-col justify-between rounded-sm border border-[#d9d1c0] bg-[#faf8f3] p-5">
              <div>
                <div className="font-mono text-[11px] font-bold text-[#243b53]">
                  LENS A · 4축 사각지대 지도
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1a1917]">
                  어느 축을 비워두었는가
                </h3>
              </div>

              <div className="my-4 flex justify-center">
                <svg viewBox="0 0 220 132" className="h-32 w-56">
                  <polygon
                    points="110,18 166,66 110,114 54,66"
                    fill="#fbf0ec"
                    stroke="#d4b5aa"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <line
                    x1="110"
                    y1="18"
                    x2="110"
                    y2="114"
                    stroke="#bfb7a7"
                    strokeWidth="1"
                  />
                  <line
                    x1="54"
                    y1="66"
                    x2="166"
                    y2="66"
                    stroke="#bfb7a7"
                    strokeWidth="1"
                  />
                  <polygon
                    points="110,26 156,66 110,74 96,66"
                    fill="#243b53"
                    fillOpacity="0.34"
                    stroke="#1a1917"
                    strokeWidth="2"
                  />
                  <circle cx="110" cy="74" r="4.2" fill="#b54a30" />
                  <circle cx="96" cy="66" r="4.2" fill="#b54a30" />
                  <text
                    x="110"
                    y="12"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#243b53"
                  >
                    헌법 65조(책임)
                  </text>
                  <text
                    x="110"
                    y="128"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#8a5a14"
                  >
                    헌법 103조(독립)
                  </text>
                  <text
                    x="171"
                    y="70"
                    textAnchor="start"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#264b3c"
                  >
                    통제
                  </text>
                  <text
                    x="49"
                    y="70"
                    textAnchor="end"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#4c3d5c"
                  >
                    숙의
                  </text>
                </svg>
              </div>

              <p className="text-xs leading-relaxed text-[#4b453c]">
                한쪽 축에만 치우치면 반대편에{" "}
                <strong className="text-[#9b3d26]">빗금 사각지대</strong>와 붉은
                점이 즉시 드러납니다.
              </p>
            </div>

            {/* Lens 2: Logic Fracture Bridge Schematic */}
            <div className="flex flex-col justify-between rounded-sm border border-[#d9d1c0] bg-[#faf8f3] p-5">
              <div>
                <div className="font-mono text-[11px] font-bold text-[#9b3d26]">
                  LENS B · 논리 단절 X-Ray
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1a1917]">
                  어디서 비약·논점 이탈이 생겼나
                </h3>
              </div>

              <div className="my-4 flex flex-col items-center justify-center gap-2.5 py-2">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="shrink-0 rounded-sm border-2 border-[#1a1917] bg-[#fdfbf7] px-2.5 py-1.5 text-xs font-bold text-[#1a1917]">
                    전제
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[#1a1917]">
                    →
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-sm border-2 border-dashed border-[#b54a30] bg-[#fbf0ec] px-2 py-1.5 text-xs font-bold text-[#9b3d26]">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    비약·이탈
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[#b54a30]">
                    ⚡→
                  </span>
                  <span className="shrink-0 rounded-sm border-2 border-[#1a1917] bg-[#fdfbf7] px-2.5 py-1.5 text-xs font-bold text-[#1a1917]">
                    결론
                  </span>
                </div>
                <div className="h-4 border-l-2 border-dashed border-[#c2593e]" />
                <span className="rounded-sm bg-[#2a2320] px-3 py-1.5 text-[11px] font-semibold text-[#f4d8ce]">
                  ↓ 다리 아래 빠진 반론 · 법조문
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#4b453c]">
                논점 이탈·허수아비 축소·동기 추궁·당위 혼동 등{" "}
                <strong>9가지 오류 지점</strong>을 끊어진 선으로 찍습니다.
              </p>
            </div>

            {/* Lens 3: 6-Issue Missing Slots Schematic */}
            <div className="flex flex-col justify-between rounded-sm border border-[#d9d1c0] bg-[#faf8f3] p-5">
              <div>
                <div className="font-mono text-[11px] font-bold text-[#264b3c]">
                  LENS C · 6대 쟁점 빈칸 체크
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1a1917]">
                  무엇을 슬쩍 건너뛰었나
                </h3>
              </div>

              <div className="my-4 grid grid-cols-2 gap-2">
                {SIX_ISSUES.map((issue, idx) => {
                  const sampleCovered = idx === 0 || idx === 1;
                  return (
                    <div
                      key={issue.id}
                      className={`flex items-center justify-between rounded-sm border px-2 py-1.5 text-[11px] font-semibold ${
                        sampleCovered
                          ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                          : "border-dashed border-[#c7755e] bg-[#fbf0ec] text-[#9b3d26]"
                      }`}
                    >
                      <span className="truncate">{issue.shortTitle}</span>
                      <span className="ml-1 font-mono">
                        {sampleCovered ? "●" : "○"}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs leading-relaxed text-[#4b453c]">
                계엄·재판·제청·증언·예산 <strong>6대 핵심 쟁점</strong> 중
                다룬 칸(●)과 생략한 칸(○)을 즉시 대조합니다.
              </p>
            </div>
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
      <div className="flex flex-col gap-3 rounded-sm border border-[#d6cebc] bg-[#fdfbf7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-sm bg-[#1a1917] px-2 py-0.5 font-medium text-[#fdfbf7]">
              {inspection.sourceLabel}
            </span>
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
          <h1 className="font-editorial mt-1 truncate text-lg font-bold text-[#1a1917] sm:text-xl">
            {inspection.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={resetToStart}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-3 py-1.5 text-xs font-semibold text-[#2e2b26] hover:bg-[#efeae0]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>다른 URL · 글 점검</span>
        </button>
      </div>

      {/* 3-GAUGE AT-A-GLANCE VISUAL STRIP (Scannable in 1 second!) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() =>
            setOpenDrawer(openDrawer === "sentences" ? null : "sentences")
          }
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#e3c3b8] bg-[#fbf4f1] px-4 py-3 text-left transition-colors hover:bg-[#f7e7e1]"
        >
          <div>
            <div className="font-mono text-[10px] font-semibold text-[#8d311b]">
              논리 단절 · 비약
            </div>
            <div className="mt-0.5 text-lg font-bold text-[#9b3d26]">
              {fractureCount}곳 포착
            </div>
          </div>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#9b3d26] text-[#fdfbf7]">
            <Zap className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            setOpenDrawer(openDrawer === "omitted" ? null : "omitted")
          }
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] px-4 py-3 text-left transition-colors hover:bg-[#f4f0e6]"
        >
          <div>
            <div className="font-mono text-[10px] font-semibold text-[#6b6459]">
              6대 핵심 쟁점 중 미언급
            </div>
            <div className="mt-0.5 text-lg font-bold text-[#1a1917]">
              {activeOmitted.length} / 6 건너뜀
            </div>
          </div>
          <div className="flex items-center gap-1">
            {SIX_ISSUES.map((issue) => {
              const covered = activeCovered.includes(issue.id);
              return (
                <span
                  key={issue.id}
                  title={`${issue.id} ${issue.shortTitle}`}
                  className={`h-3.5 w-3.5 rounded-full ${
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
          className="flex cursor-pointer items-center justify-between rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] px-4 py-3 text-left transition-colors hover:bg-[#e8eff6]"
        >
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-semibold text-[#243b53]">
              비워둔 헌법 · 민주주의 축
            </div>
            <div className="mt-0.5 truncate text-sm font-bold text-[#1a2b3c]">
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
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-3.5 text-left transition-all ${
              openDrawer === "sentences"
                ? "border-2 border-[#9b3d26] bg-[#fbf0ec]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#9b3d26]"
            }`}
          >
            <div>
              <div className="font-mono text-[10px] font-bold text-[#9b3d26]">
                01 · 문장 보기 ({sentenceAlertCount || fractureCount})
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#1a1917]">
                어느 문장이 문제인가?
              </div>
            </div>
            {openDrawer === "sentences" ? (
              <ChevronUp className="h-4 w-4 text-[#9b3d26]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#756e62]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenDrawer(openDrawer === "omitted" ? null : "omitted")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-3.5 text-left transition-all ${
              openDrawer === "omitted"
                ? "border-2 border-[#243b53] bg-[#ebf0f5]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#243b53]"
            }`}
          >
            <div>
              <div className="font-mono text-[10px] font-bold text-[#243b53]">
                02 · 빈칸 보기 ({activeOmitted.length}/6)
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#1a1917]">
                뭘 안 다뤘는가?
              </div>
            </div>
            {openDrawer === "omitted" ? (
              <ChevronUp className="h-4 w-4 text-[#243b53]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#756e62]" />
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
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-3.5 text-left transition-all ${
              openDrawer === "compare"
                ? "border-2 border-[#264b3c] bg-[#eaf2ee]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#264b3c]"
            }`}
          >
            <div>
              <div className="font-mono text-[10px] font-bold text-[#264b3c]">
                03 · 겹쳐 보기
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#1a1917]">
                반대편은 어떻게 말하나?
              </div>
            </div>
            {openDrawer === "compare" ? (
              <ChevronUp className="h-4 w-4 text-[#264b3c]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#756e62]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenDrawer(openDrawer === "deepdive" ? null : "deepdive")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-3.5 text-left transition-all ${
              openDrawer === "deepdive"
                ? "border-2 border-[#1a1917] bg-[#efeae0]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#1a1917]"
            }`}
          >
            <div>
              <div className="font-mono text-[10px] font-bold text-[#4c473e]">
                04 · 헌법 · AI 심화
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#1a1917]">
                법조문 · AI 정밀 해부
              </div>
            </div>
            {openDrawer === "deepdive" ? (
              <ChevronUp className="h-4 w-4 text-[#1a1917]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#756e62]" />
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
                      <span className="font-mono text-[10px] font-semibold text-[#756e62]">
                        0{para.order} · {para.label}
                      </span>
                      <blockquote className="font-editorial mt-2 border-l-2 border-[#9b3d26] pl-3 text-sm leading-relaxed text-[#1a1917]">
                        “{para.excerpt}”
                      </blockquote>
                    </div>
                    <div className="space-y-2.5 text-xs lg:col-span-7">
                      <div className="rounded-sm border border-[#e6cbc1] bg-[#fbf4f1] p-3">
                        <strong className="text-[#9b3d26]">허점 진단:</strong>{" "}
                        <span className="text-[#3e2822]">
                          {para.fallacyAnalysis}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="rounded-sm border border-[#c7d4e0] bg-[#f4f7fa] p-2.5">
                          <strong className="text-[#243b53]">
                            헌법·법률 누락:
                          </strong>{" "}
                          {para.principle1Omission.explanation}
                        </div>
                        <div className="rounded-sm border border-[#c1d6ca] bg-[#f3f8f5] p-2.5">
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
                <div className="mt-2 space-y-3">
                  <p className="leading-relaxed text-[#354c63]">
                    가져온 본문의 문맥적 비약과 문단별 반론을 Gemini AI로 1:1
                    해부합니다.
                  </p>
                  <div>
                    <label className="flex items-center gap-1 font-medium text-[#243b53]">
                      <KeyRound className="h-3 w-3" />
                      <span>임시 Gemini API 키 (서버 설정 시 비워둠)</span>
                    </label>
                    <input
                      type="password"
                      value={customApiKey}
                      onChange={(e) => setCustomApiKey(e.target.value)}
                      placeholder="AIza..."
                      className="mt-1 w-full rounded-sm border border-[#bfd0df] bg-[#fdfbf7] px-2.5 py-1.5 font-mono text-xs text-[#1a1917]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={runOptionalGeminiAi}
                    disabled={aiLoading}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#243b53] px-4 py-2 font-semibold text-[#fdfbf7] hover:bg-[#1a2b3c] disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {aiLoading ? "AI 분석 생성 중..." : "Gemini AI로 해부"}
                    </span>
                  </button>
                  {aiError && (
                    <div className="flex items-start gap-1.5 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] p-2.5 text-[#8d311b]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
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
