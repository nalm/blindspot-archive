"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  FileDown,
  FileText,
  Globe,
  ImageDown,
  KeyRound,
  Layers,
  Link2,
  Loader2,
  Lock,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  Scale,
  ScanEye,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { CURATED_DOCUMENTS, DOC_MAP } from "@/data/documents";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP, SIX_ISSUES } from "@/data/issues";
import { PRINCIPLE_ARTICLES } from "@/data/principles";
import { analyzeTextLocally } from "@/lib/localAnalyzer";
import {
  AnalyzedParagraph,
  CuratedDocument,
  LocalAnalysisResult,
} from "@/types/archive";
import LogicFlowDiagram from "@/components/LogicFlowDiagram";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";
import MissingSlotsBar from "@/components/MissingSlotsBar";
import DynamicSlotsBar from "@/components/DynamicSlotsBar";
import ScanningInterstitial from "@/components/ScanningInterstitial";
import ExportSummaryCard from "@/components/ExportSummaryCard";
import { GoogleLogoIcon, useAuth } from "@/components/AuthProvider";
import { downloadSummaryPdf, downloadSummaryPng } from "@/lib/exportReport";

type InputMode = "url" | "text";
type DrawerKey = "sentences" | "omitted" | "compare" | "laws" | null;
type ScanPhase = "idle" | "fetching" | "analyzing";

interface ActiveInspection {
  kind: "curated" | "ai" | "local_fallback";
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  rawText?: string;
  curatedDoc?: CuratedDocument;
  aiDoc?: CuratedDocument;
  localResult?: LocalAnalysisResult;
  usedAiModel?: string;
}

interface FailedScanState {
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  rawText: string;
  errorMessage: string;
}

const AI_MODEL_OPTIONS = [
  {
    id: "claude-sonnet-5-5",
    label: "Claude Sonnet 5.5 (권장 · 균형·빠름)",
  },
  {
    id: "claude-opus-5-5",
    label: "Claude Opus 5.5 (심층 추론 · 다소 느림)",
  },
  {
    id: "claude-haiku-5-5",
    label: "Claude Haiku 5.5 (초고속)",
  },
] as const;

interface RecentHistoryItem {
  id: string;
  savedAt: string;
  inspection: ActiveInspection;
}

const ACTIVE_STORAGE_KEY = "blindspot_active_state_v1";
const HISTORY_STORAGE_KEY = "blindspot_recent_history_v1";
const PENDING_DRAFT_KEY = "blindspot_pending_draft_v1";
const MAX_HISTORY_ITEMS = 5;

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  not_configured:
    "서버에 Google OAuth 환경변수(GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)가 아직 등록되지 않았습니다.",
  cancelled: "Google 로그인이 취소되었습니다.",
  invalid_state: "로그인 보안 검증이 만료되었습니다. 다시 시도해 주세요.",
  token_exchange_failed: "Google 인증 토큰 교환에 실패했습니다. 잠시 후 다시 시도해 주세요.",
  userinfo_failed: "Google 계정 정보를 불러오지 못했습니다. 다시 시도해 주세요.",
  oauth_failed: "Google 로그인 처리 중 오류가 발생했습니다. 다시 시도해 주세요.",
};

const QUICK_EXAMPLES = [
  { id: "doc-assembly-impeachment", label: "국회 탄핵소추안", tag: "찬성" },
  { id: "doc-civic-350-coalition", label: "350여 시민사회 연대", tag: "찬성" },
  { id: "doc-korea-univ-assembly", label: "고려대 학생총회(12.18)", tag: "반대" },
  { id: "doc-kba-snu-lawschool", label: "대한변협·서울대 로스쿨", tag: "반대" },
  { id: "doc-minbyun-pspd", label: "민변·참여연대 논평", tag: "제3입장" },
];

function renderHighlightedExcerpt(excerpt: string, highlightSpan?: string) {
  if (!highlightSpan || !excerpt.includes(highlightSpan)) {
    return <span>{excerpt}</span>;
  }
  const idx = excerpt.indexOf(highlightSpan);
  return (
    <>
      <span>{excerpt.slice(0, idx)}</span>
      <mark className="blindspot-mark text-[#1a1917]">{highlightSpan}</mark>
      <span>{excerpt.slice(idx + highlightSpan.length)}</span>
    </>
  );
}

export default function VisualXrayStage() {
  const {
    user: authUser,
    loading: authLoading,
    oauthConfigured,
    refresh: refreshAuth,
    startGoogleLogin,
  } = useAuth();

  const [inputMode, setInputMode] = useState<InputMode>("url");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  const [scanPhase, setScanPhase] = useState<ScanPhase>("idle");
  const [scanHint, setScanHint] = useState<string>("");
  const [failedScan, setFailedScan] = useState<FailedScanState | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [inspection, setInspection] = useState<ActiveInspection | null>(null);
  const [recentHistory, setRecentHistory] = useState<RecentHistoryItem[]>([]);
  const [openDrawer, setOpenDrawer] = useState<DrawerKey>(null);
  const [compareDocId, setCompareDocId] = useState<string>("none");
  const hydratedRef = useRef(false);

  const [selectedModel, setSelectedModel] = useState<string>("claude-sonnet-5-5");
  const [showModelPopover, setShowModelPopover] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<"png" | "pdf" | null>(
    null
  );
  const [exportedFormat, setExportedFormat] = useState<"png" | "pdf" | null>(
    null
  );
  const [exportError, setExportError] = useState<string | null>(null);
  const exportCardRef = useRef<HTMLDivElement | null>(null);

  // Restore active inspection & recent history across page navigation
  useEffect(() => {
    try {
      const savedActive = window.localStorage.getItem(ACTIVE_STORAGE_KEY);
      if (savedActive) {
        const parsed = JSON.parse(savedActive) as {
          inspection?: ActiveInspection | null;
          openDrawer?: DrawerKey;
          compareDocId?: string;
        };
        if (parsed.inspection) {
          setInspection(parsed.inspection);
          setOpenDrawer(parsed.openDrawer ?? null);
          setCompareDocId(parsed.compareDocId ?? "none");
        }
      }

      const savedHistory = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory) as RecentHistoryItem[];
        if (Array.isArray(parsedHistory)) {
          setRecentHistory(parsedHistory.slice(0, MAX_HISTORY_ITEMS));
        }
      }

      // Restore draft saved prior to Google Login redirect
      const savedDraft = window.sessionStorage.getItem(PENDING_DRAFT_KEY);
      if (savedDraft) {
        const draft = JSON.parse(savedDraft) as {
          inputMode?: InputMode;
          urlInput?: string;
          textInput?: string;
        };
        if (draft.inputMode === "url" || draft.inputMode === "text") {
          setInputMode(draft.inputMode);
        }
        if (draft.urlInput) setUrlInput(draft.urlInput);
        if (draft.textInput) setTextInput(draft.textInput);
        window.sessionStorage.removeItem(PENDING_DRAFT_KEY);
      }

      // Surface any OAuth callback error clearly and clean query string
      const params = new URLSearchParams(window.location.search);
      const authErrorCode = params.get("authError");
      if (authErrorCode) {
        setInputError(
          AUTH_ERROR_MESSAGES[authErrorCode] || AUTH_ERROR_MESSAGES.oauth_failed
        );
        params.delete("authError");
        const nextUrl = `${window.location.pathname}${
          params.toString() ? `?${params.toString()}` : ""
        }${window.location.hash}`;
        window.history.replaceState({}, "", nextUrl);
      }
    } catch {
      // Ignore storage parsing errors
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Persist active state whenever inspection / drawer / compare changes
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      if (inspection) {
        window.localStorage.setItem(
          ACTIVE_STORAGE_KEY,
          JSON.stringify({ inspection, openDrawer, compareDocId })
        );
      } else {
        window.localStorage.removeItem(ACTIVE_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [inspection, openDrawer, compareDocId]);

  function saveToRecentHistory(nextInspection: ActiveInspection) {
    if (nextInspection.kind === "curated") return;
    const entryId =
      nextInspection.sourceUrl ||
      `${nextInspection.title}-${nextInspection.rawText?.slice(0, 40) ?? ""}`;
    const newItem: RecentHistoryItem = {
      id: entryId,
      savedAt: new Date().toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      inspection: nextInspection,
    };

    setRecentHistory((prev) => {
      const deduped = prev.filter((item) => item.id !== entryId);
      const updated = [newItem, ...deduped].slice(0, MAX_HISTORY_ITEMS);
      try {
        window.localStorage.setItem(
          HISTORY_STORAGE_KEY,
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function removeHistoryItem(id: string) {
    setRecentHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(
          HISTORY_STORAGE_KEY,
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function saveDraftAndLogin() {
    try {
      window.sessionStorage.setItem(
        PENDING_DRAFT_KEY,
        JSON.stringify({ inputMode, urlInput, textInput })
      );
    } catch {
      // Ignore storage errors
    }
    startGoogleLogin("/");
  }

  function cancelOngoingScan() {
    abortRef.current?.abort();
    abortRef.current = null;
    setScanPhase("idle");
    setScanHint("");
  }

  async function executeAiAnalysis(params: {
    title: string;
    sourceLabel: string;
    sourceUrl?: string;
    rawText: string;
    modelToUse: string;
  }) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setScanPhase("analyzing");
    setScanHint(params.title || params.sourceLabel);
    setFailedScan(null);
    setShowModelPopover(false);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: params.title,
          text: params.rawText,
          apiKey: customApiKey.trim() || undefined,
          model: params.modelToUse,
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        void refreshAuth();
        setScanPhase("idle");
        setInputError(
          "‘빈틈 비추기’ AI 분석은 Google 로그인 후 이용할 수 있습니다."
        );
        return;
      }

      if (!res.ok || !data.document) {
        setFailedScan({
          title: params.title,
          sourceLabel: params.sourceLabel,
          sourceUrl: params.sourceUrl,
          rawText: params.rawText,
          errorMessage:
            data.error || "AI 정밀 분석 중 오류가 발생했습니다.",
        });
        setScanPhase("idle");
        return;
      }

      const nextInspection: ActiveInspection = {
        kind: "ai",
        title: data.document.title || params.title,
        sourceLabel: params.sourceLabel,
        sourceUrl: params.sourceUrl,
        rawText: params.rawText,
        aiDoc: data.document,
        usedAiModel: data.usedModel || params.modelToUse,
      };
      setInspection(nextInspection);
      saveToRecentHistory(nextInspection);
      setOpenDrawer(null);
      setCompareDocId("none");
      setScanPhase("idle");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setFailedScan({
        title: params.title,
        sourceLabel: params.sourceLabel,
        sourceUrl: params.sourceUrl,
        rawText: params.rawText,
        errorMessage: "네트워크 오류로 AI 분석 서버에 연결하지 못했습니다.",
      });
      setScanPhase("idle");
    }
  }

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (!authLoading && !authUser) {
      saveDraftAndLogin();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setInputError(null);
    setFailedScan(null);
    setScanPhase("fetching");
    setScanHint(trimmed);

    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();

      if (res.status === 401) {
        void refreshAuth();
        setScanPhase("idle");
        setInputError(
          "‘빈틈 비추기’ URL 불러오기는 Google 로그인 후 이용할 수 있습니다."
        );
        return;
      }

      if (!res.ok) {
        setScanPhase("idle");
        setInputError(
          data.error ||
            "URL 본문을 불러오지 못했습니다. '텍스트 직접 붙이기' 탭을 이용해 주세요."
        );
        return;
      }

      await executeAiAnalysis({
        title: data.title,
        sourceLabel: data.hostname,
        sourceUrl: data.url,
        rawText: data.text,
        modelToUse: selectedModel,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setScanPhase("idle");
      setInputError(
        "네트워크 오류로 URL을 불러오지 못했습니다. '텍스트 직접 붙이기' 탭을 이용해 주세요."
      );
    }
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (trimmed.length < 30) {
      setInputError("분석할 기사나 시국선언문 내용을 30자 이상 입력해 주세요.");
      return;
    }

    if (!authLoading && !authUser) {
      saveDraftAndLogin();
      return;
    }

    setInputError(null);
    const firstLine = trimmed.split(/\n/)[0].slice(0, 48);
    const derivedTitle =
      firstLine.length < trimmed.length ? `${firstLine}…` : firstLine;

    await executeAiAnalysis({
      title: derivedTitle,
      sourceLabel: "직접 입력한 텍스트",
      rawText: trimmed,
      modelToUse: selectedModel,
    });
  }

  function openLocalFallbackFromFailure() {
    if (!failedScan) return;
    const localResult = analyzeTextLocally(failedScan.rawText);
    const nextInspection: ActiveInspection = {
      kind: "local_fallback",
      title: failedScan.title,
      sourceLabel: failedScan.sourceLabel,
      sourceUrl: failedScan.sourceUrl,
      rawText: failedScan.rawText,
      localResult,
    };
    setInspection(nextInspection);
    saveToRecentHistory(nextInspection);
    setFailedScan(null);
    setOpenDrawer(null);
    setCompareDocId("none");
  }

  function loadCuratedExample(docId: string) {
    const doc = DOC_MAP[docId];
    if (!doc) return;
    setInputError(null);
    setFailedScan(null);
    setInspection({
      kind: "curated",
      title: doc.title,
      sourceLabel: `${doc.stanceLabel} · ${doc.date}`,
      curatedDoc: doc,
    });
    setOpenDrawer(null);
    setCompareDocId("none");
  }

  function resetToStart() {
    abortRef.current?.abort();
    setScanPhase("idle");
    setFailedScan(null);
    setInspection(null);
    setOpenDrawer(null);
    setCompareDocId("none");
    setShowModelPopover(false);
    setInputError(null);
  }

  // Unified derived values for the Result Stage
  const activeDoc: CuratedDocument | undefined =
    inspection?.aiDoc ?? inspection?.curatedDoc;

  const isGeneralTopic = Boolean(
    activeDoc?.isGeneralTopic &&
      activeDoc.dynamicIssues &&
      activeDoc.dynamicIssues.length > 0
  );

  const activeFlow =
    activeDoc?.logicFlow ?? inspection?.localResult?.logicFlow ?? [];

  const activeProfile =
    activeDoc?.focusProfile ?? inspection?.localResult?.focusProfile;

  const activeCovered =
    activeDoc?.coveredIssues ?? inspection?.localResult?.coveredIssues ?? [];

  const activeOmitted =
    activeDoc?.omittedIssues ?? inspection?.localResult?.omittedIssues ?? [];

  const dynamicIssues = activeDoc?.dynamicIssues ?? [];
  const totalIssuesCount = isGeneralTopic ? dynamicIssues.length : 6;
  const omittedCount = isGeneralTopic
    ? dynamicIssues.filter((i) => !i.covered).length
    : activeOmitted.length;

  const compareDoc =
    compareDocId !== "none" ? DOC_MAP[compareDocId] : undefined;

  const fractureCount = activeFlow.filter((s) => s.status !== "solid").length;
  const sentenceAlertCount = activeDoc
    ? activeDoc.paragraphs.reduce((acc, p) => acc + p.fallacyIds.length, 0)
    : (inspection?.localResult?.detectedFallacies.length ?? 0);

  const blindAxisNames = activeProfile
    ? [
        {
          name: isGeneralTopic ? "헌법·법률(책임)" : "헌법 제65조",
          v: activeProfile.p1Impeachment,
        },
        { name: "민주 통제", v: activeProfile.p2Control },
        {
          name: isGeneralTopic ? "헌법·법률(권리·독립)" : "헌법 제103조",
          v: activeProfile.p1Independence,
        },
        { name: "숙의·절제", v: activeProfile.p2Deliberation },
      ]
        .filter((a) => a.v <= 25)
        .map((a) => a.name)
    : [];

  async function handleCopySummary() {
    if (!inspection) return;
    const fractures = activeFlow
      .filter((s) => s.status !== "solid")
      .map(
        (s) =>
          `- ${s.headline}${s.fractureLabel ? ` (${s.fractureLabel})` : ""}${
            s.droppedUnderBridge ? ` → 생략: ${s.droppedUnderBridge}` : ""
          }`
      );
    const omittedNames = isGeneralTopic
      ? dynamicIssues.filter((i) => !i.covered).map((i) => i.shortTitle)
      : activeOmitted.map((id) => ISSUE_MAP[id]?.shortTitle || id);

    const lines = [
      `[사각지대 검증실 X-Ray 요약] ${inspection.title}`,
      inspection.sourceUrl ? `원문: ${inspection.sourceUrl}` : "",
      `• 논리 단절·비약: ${fractureCount}곳`,
      ...fractures,
      `• 비워둔 축: ${blindAxisNames.length > 0 ? blindAxisNames.join(" · ") : "4축 고르게 언급"}`,
      `• 미언급 핵심 쟁점 (${omittedCount}/${totalIssuesCount}): ${omittedNames.length > 0 ? omittedNames.join(", ") : "없음"}`,
      activeDoc?.overallBlindspotNote
        ? `• 종합 사각지대: ${activeDoc.overallBlindspotNote}`
        : "",
      `— https://impeach.nalm.info`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      // Clipboard blocked fallback ignored silently
    }
  }

  async function handleExport(format: "png" | "pdf") {
    if (!inspection || !exportCardRef.current || exportingFormat) return;
    setExportingFormat(format);
    setExportError(null);
    try {
      if (format === "png") {
        await downloadSummaryPng(exportCardRef.current, inspection.title);
      } else {
        await downloadSummaryPdf(exportCardRef.current, inspection.title);
      }
      setExportedFormat(format);
      setTimeout(() => setExportedFormat(null), 2400);
    } catch {
      setExportError(
        `${format === "png" ? "이미지(PNG)" : "PDF"} 내보내기 중 오류가 발생했습니다. 다시 시도해 주세요.`
      );
    } finally {
      setExportingFormat(null);
    }
  }

  // =========================================================================
  // STATE 1: ZERO-PREJUDICE X-RAY SCANNING INTERSTITIAL (NO BIASED PREVIEW!)
  // =========================================================================
  if (scanPhase !== "idle") {
    return (
      <ScanningInterstitial
        phase={scanPhase}
        modelName={selectedModel}
        sourceHint={scanHint}
        onCancel={cancelOngoingScan}
      />
    );
  }

  // =========================================================================
  // STATE 2: AI FAILURE RECOVERY CARD (EXPLICIT CHOICE, NO FORCED PREVIEW)
  // =========================================================================
  if (failedScan) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-sm border-2 border-[#9b3d26] bg-[#fdfbf7] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-base font-bold text-[#9b3d26]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>AI 정밀 분석을 완료하지 못했습니다</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4f2e25]">
            {failedScan.errorMessage}
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                void executeAiAnalysis({
                  title: failedScan.title,
                  sourceLabel: failedScan.sourceLabel,
                  sourceUrl: failedScan.sourceUrl,
                  rawText: failedScan.rawText,
                  modelToUse: selectedModel,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#243b53] px-4 py-2.5 text-sm font-semibold text-[#fdfbf7] hover:bg-[#1a2b3c]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>AI 정밀 분석 다시 시도</span>
            </button>

            <button
              type="button"
              onClick={openLocalFallbackFromFailure}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-4 py-2.5 text-sm font-semibold text-[#2e2b26] hover:bg-[#efeae0]"
            >
              <span>로컬 규칙 분석으로 대신 보기 (참고용)</span>
            </button>

            <button
              type="button"
              onClick={resetToStart}
              className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#6b6459] hover:text-[#1a1917]"
            >
              <span>처음으로</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 3: CLEAN URL-FIRST LANDING + IMAGE-FIRST CRITERIA SHOWCASE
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
                    setInputError(null);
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
                    setInputError(null);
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
                  disabled={!urlInput.trim()}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-3 text-base font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {!authLoading && !authUser ? (
                    <Lock className="h-4 w-4" />
                  ) : (
                    <ScanEye className="h-4 w-4" />
                  )}
                  <span>
                    {!authLoading && !authUser
                      ? "로그인 후 빈틈 비추기"
                      : "빈틈 비추기"}
                  </span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleTextSubmit} className="space-y-3">
                <textarea
                  rows={4}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="기사나 시국선언문 본문을 붙여넣으세요. (조희대 탄핵 외 일반 공적 사안도 분석합니다)"
                  className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] p-3.5 text-base leading-relaxed text-[#1a1917] placeholder:text-[#8c8477] focus:border-[#1a1917] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#9b3d26] px-5 py-3 text-base font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                  >
                    {!authLoading && !authUser ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <ScanEye className="h-4 w-4" />
                    )}
                    <span>
                      {!authLoading && !authUser
                        ? "로그인 후 빈틈 비추기"
                        : "빈틈 비추기"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {!authLoading && !authUser && (
              <div className="mt-3.5 flex flex-col gap-2.5 rounded-sm border border-[#d6cebc] bg-[#f6f3ec] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2 text-xs leading-relaxed text-[#4a453c] sm:items-center sm:text-sm">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#243b53] sm:mt-0" />
                  <span>
                    AI <strong className="text-[#1a1917]">빈틈 비추기</strong>는
                    Google 로그인 후 이용할 수 있습니다.{" "}
                    <span className="text-[#6e675c]">
                      (아래 바로 체험·아카이브는 비로그인 열람 가능)
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={saveDraftAndLogin}
                  disabled={!oauthConfigured}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#c7bfb0] bg-[#ffffff] px-3.5 py-2 text-xs font-semibold text-[#1a1917] shadow-2xs transition-colors hover:border-[#8e8575] hover:bg-[#faf8f3] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <GoogleLogoIcon className="h-4 w-4 shrink-0" />
                  <span>Google로 로그인</span>
                </button>
              </div>
            )}

            {inputError && (
              <div className="mt-3 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] p-3.5 text-sm text-[#8d311b]">
                {inputError}
              </div>
            )}
          </div>

          {/* Recent Custom Analyses History (persisted in localStorage!) */}
          {recentHistory.length > 0 && (
            <div className="mt-5 rounded-sm border border-[#dfd7c7] bg-[#faf8f3] p-3.5 text-left">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4a453c]">
                <Clock className="h-3.5 w-3.5 text-[#243b53]" />
                <span>내가 최근 분석한 글 (페이지 이동 후에도 보관됨)</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {recentHistory.map((item) => (
                  <div
                    key={item.id}
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#c7d4e0] bg-[#fdfbf7] py-1 pr-1.5 pl-3 text-xs font-semibold text-[#1f354d]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setInspection(item.inspection);
                        setOpenDrawer(null);
                        setCompareDocId("none");
                      }}
                      className="flex min-w-0 cursor-pointer items-center gap-1.5 hover:underline"
                    >
                      <span className="truncate max-w-[200px] sm:max-w-[260px]">
                        {item.inspection.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-normal text-[#6e7f91]">
                        {item.savedAt}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="기록 삭제"
                      onClick={() => removeHistoryItem(item.id)}
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#7c7467] hover:bg-[#efeae0] hover:text-[#9b3d26]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 1-Click Quick Chips */}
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

        {/* IMAGE-FIRST ANALYSIS CRITERIA SHOWCASE */}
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
                    <span>책임 추궁 ↕ 독립 · 권리</span>
                  </div>
                </div>
              </div>
            </article>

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
                  {[
                    "논점 이탈",
                    "허수아비 축소",
                    "동기 추궁",
                    "당위 혼동",
                    "미끄러운 비탈길",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="whitespace-nowrap rounded-sm border border-[#e3c3b8] bg-[#fbf3ef] px-2.5 py-1.5 text-[#8d311b]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            <article className="flex flex-col overflow-hidden rounded-sm border border-[#d6cebc] bg-[#fdfbf7] transition-shadow hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden border-b border-[#e5dfd2] bg-[#faf8f3]">
                <img
                  src="/images/criteria-missing.jpg"
                  alt="일부 퍼즐만 채워지고 나머지 빈칸이 점선으로 표시된 쟁점 보드 일러스트"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between px-4 py-5 text-center">
                <div>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#243b53]">
                    BLINDSPOT · 빈칸 체크
                  </span>
                  <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#1a1917]">
                    무엇을 안 말했나
                  </h3>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-1.5 text-xs font-semibold md:grid-cols-2 lg:grid-cols-3 lg:text-[13px]">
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
                      className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-1.5 tracking-tight ${
                        item.on
                          ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                          : "border-dashed border-[#c7755e] bg-[#fbf0ec] text-[#9b3d26]"
                      }`}
                    >
                      <span className="text-[11px] leading-none">
                        {item.on ? "●" : "○"}
                      </span>
                      <span>{item.label}</span>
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
  // STATE 4: COMPLETE VISUAL RESULT + PURIFIED 4-PANEL EXPLORATION
  // =========================================================================
  const lawsToShow =
    activeDoc?.relevantLaws && activeDoc.relevantLaws.length > 0
      ? activeDoc.relevantLaws
      : PRINCIPLE_ARTICLES.slice(0, 4).map((a) => ({
          code: a.code,
          title: a.title,
          fullText: a.fullText,
          tensionNote: a.tensionNote,
        }));

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Source Bar + Copy Summary + Compact Model Switcher */}
      <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-sm bg-[#1a1917] px-2.5 py-0.5 font-semibold text-[#fdfbf7]">
                {inspection.sourceLabel}
              </span>
              {activeDoc?.topicLabel && isGeneralTopic && (
                <span className="rounded-sm border border-[#c1d6ca] bg-[#eaf2ee] px-2 py-0.5 font-semibold text-[#264b3c]">
                  자동 감지 주제: {activeDoc.topicLabel}
                </span>
              )}
              {inspection.usedAiModel && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#bfd0df] bg-[#ebf0f5] px-2 py-0.5 font-mono font-semibold text-[#243b53]">
                  <Sparkles className="h-3 w-3" />
                  {inspection.usedAiModel}
                </span>
              )}
              {inspection.kind === "local_fallback" && (
                <span className="rounded-sm border border-[#e3c3b8] bg-[#fbf0ec] px-2 py-0.5 font-semibold text-[#8d311b]">
                  로컬 규칙 참고 분석
                </span>
              )}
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => void handleExport("png")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#c1d6ca] bg-[#eef5f1] px-3 py-2 text-xs font-semibold text-[#204234] transition-colors hover:bg-[#dfece5] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {exportingFormat === "png" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : exportedFormat === "png" ? (
                <Check className="h-4 w-4 text-[#264b3c]" />
              ) : (
                <ImageDown className="h-4 w-4" />
              )}
              <span>
                {exportingFormat === "png"
                  ? "생성 중…"
                  : exportedFormat === "png"
                    ? "PNG 저장됨"
                    : "이미지(PNG)"}
              </span>
            </button>

            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => void handleExport("pdf")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#e3c3b8] bg-[#fbf3ef] px-3 py-2 text-xs font-semibold text-[#8d311b] transition-colors hover:bg-[#f5e3dc] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {exportingFormat === "pdf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : exportedFormat === "pdf" ? (
                <Check className="h-4 w-4 text-[#264b3c]" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              <span>
                {exportingFormat === "pdf"
                  ? "생성 중…"
                  : exportedFormat === "pdf"
                    ? "PDF 저장됨"
                    : "PDF 저장"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#243b53] bg-[#ebf0f5] px-3 py-2 text-xs font-semibold text-[#243b53] transition-colors hover:bg-[#dce6ef] sm:text-sm"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-4 w-4 text-[#264b3c]" />
                  <span>요약 복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>중립 요약 복사</span>
                </>
              )}
            </button>

            {inspection.rawText && (
              <button
                type="button"
                onClick={() => setShowModelPopover((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-3 py-2 text-xs font-semibold text-[#3d3932] hover:bg-[#efeae0] sm:text-sm"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>모델 변경</span>
              </button>
            )}

            <button
              type="button"
              onClick={resetToStart}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-3 py-2 text-xs font-semibold text-[#2e2b26] hover:bg-[#efeae0] sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>다른 URL · 글 점검</span>
            </button>
          </div>
        </div>

        {/* Compact Utility Bar for Re-running with Another Model or Custom Key */}
        {showModelPopover && inspection.rawText && (
          <div className="mt-3 flex flex-col gap-3 border-t border-[#e5dfd2] pt-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-[#243b53]">
                다른 AI 모델로 다시 분석
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#bfd0df] bg-[#faf8f3] px-3 py-2 text-sm font-medium text-[#1a1917]"
              >
                {AI_MODEL_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="flex items-center gap-1 text-xs font-semibold text-[#5a544a]">
                <KeyRound className="h-3.5 w-3.5" />
                <span>개인 Anthropic API 키 덮어쓰기 (선택)</span>
              </label>
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder="sk-ant-... (비워 두면 서버 키 사용)"
                className="mt-1 w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] px-3 py-2 font-mono text-base text-[#1a1917]"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!authLoading && !authUser) {
                  startGoogleLogin("/");
                  return;
                }
                void executeAiAnalysis({
                  title: inspection.title,
                  sourceLabel: inspection.sourceLabel,
                  sourceUrl: inspection.sourceUrl,
                  rawText: inspection.rawText!,
                  modelToUse: selectedModel,
                });
              }}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#243b53] px-4 py-2.5 text-sm font-semibold text-[#fdfbf7] hover:bg-[#1a2b3c]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>다시 분석</span>
            </button>
          </div>
        )}
        {exportError && (
          <div className="mt-3 rounded-sm border border-[#e3b7a8] bg-[#fbf0ec] px-3.5 py-2.5 text-xs font-medium text-[#8d311b]">
            {exportError}
          </div>
        )}
      </div>

      {/* Offscreen 1200px Landscape Summary Card for Crisp PNG / A4 PDF Export */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-[-10000px] z-[-1]"
      >
        <ExportSummaryCard
          ref={exportCardRef}
          title={inspection.title}
          sourceLabel={inspection.sourceLabel}
          sourceUrl={inspection.sourceUrl}
          topicLabel={activeDoc?.topicLabel}
          usedAiModel={inspection.usedAiModel}
          isLocalFallback={inspection.kind === "local_fallback"}
          isGeneralTopic={isGeneralTopic}
          fractureCount={fractureCount}
          omittedCount={omittedCount}
          totalIssuesCount={totalIssuesCount}
          activeCovered={activeCovered}
          dynamicIssues={dynamicIssues}
          blindAxisNames={blindAxisNames}
          logicFlow={activeFlow}
          overallBlindspotNote={activeDoc?.overallBlindspotNote}
          focusProfile={activeProfile}
          compareProfile={compareDoc?.focusProfile}
          compareLabel={
            compareDoc
              ? compareDoc.title.length > 20
                ? `${compareDoc.title.slice(0, 20)}…`
                : compareDoc.title
              : undefined
          }
          dateLabel={activeDoc?.date}
        />
      </div>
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
              {isGeneralTopic
                ? "이 사안의 핵심 쟁점 미언급"
                : "6대 핵심 쟁점 중 미언급"}
            </div>
            <div className="mt-0.5 text-xl font-bold text-[#1a1917]">
              {omittedCount} / {totalIssuesCount} 건너뜀
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isGeneralTopic
              ? dynamicIssues.map((issue) => (
                  <span
                    key={issue.id}
                    title={`${issue.id} ${issue.shortTitle}`}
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
            if (next === "compare" && !isGeneralTopic && compareDocId === "none") {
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

      {/* LAYER 1: VISUAL SNAPSHOT */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <LogicFlowDiagram
            steps={activeFlow}
            title="논리 흐름 & 단절 지점 (단계를 클릭해 세부 확인)"
            onSelectParagraph={() => setOpenDrawer("sentences")}
          />
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 xl:col-span-4">
          <div className="space-y-2.5 border-b border-[#e5dfd2] pb-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-base font-bold text-[#1a1917] sm:text-lg">
                4축 사각지대 지도
              </h2>
              {compareDoc && (
                <button
                  type="button"
                  onClick={() => setCompareDocId("none")}
                  className="cursor-pointer text-xs font-semibold text-[#6e675c] hover:text-[#9b3d26] hover:underline"
                >
                  겹침 해제
                </button>
              )}
            </div>

            {!isGeneralTopic && (
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 shrink-0 text-[#264b3c]" />
                <select
                  aria-label="4축 지도에 겹쳐 볼 아카이브 문서 선택"
                  value={compareDocId}
                  onChange={(e) => setCompareDocId(e.target.value)}
                  className="min-w-0 flex-1 rounded-sm border border-[#bfd4c8] bg-[#f2f7f4] px-2.5 py-1.5 text-xs font-semibold text-[#1c382c] sm:text-sm"
                >
                  <option value="none">겹쳐 보기 없음 (이 글만 보기)</option>
                  {CURATED_DOCUMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      [{d.stanceLabel.split(" · ")[0]}] {d.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {activeProfile && (
            <div className="my-2">
              <BalanceRadarSvg
                primary={activeProfile}
                primaryLabel="이 글"
                compare={compareDoc?.focusProfile}
                compareLabel={
                  compareDoc
                    ? compareDoc.title.length > 18
                      ? `${compareDoc.title.slice(0, 18)}…`
                      : compareDoc.title
                    : undefined
                }
                isGeneralTopic={isGeneralTopic}
                size={255}
              />
            </div>
          )}
        </div>
      </div>

      {/* LAYER 2: PURIFIED 4 CURIOSITY PANELS (All closed by default) */}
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
                02 · 빈칸 보기 ({omittedCount}/{totalIssuesCount})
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
              if (
                next === "compare" &&
                !isGeneralTopic &&
                compareDocId === "none"
              ) {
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
                {isGeneralTopic
                  ? "03 · 다른 시각"
                  : `03 · 아카이브 비교 (${CURATED_DOCUMENTS.length})`}
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                {isGeneralTopic
                  ? "이 글과 다른 관점은?"
                  : `아카이브 ${CURATED_DOCUMENTS.length}개와 겹쳐 보기`}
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
              setOpenDrawer(openDrawer === "laws" ? null : "laws")
            }
            className={`flex cursor-pointer items-center justify-between rounded-sm border px-4 py-4 text-left transition-all ${
              openDrawer === "laws"
                ? "border-2 border-[#1a1917] bg-[#efeae0]"
                : "border-[#d6cebc] bg-[#fdfbf7] hover:border-[#1a1917]"
            }`}
          >
            <div>
              <div className="font-mono text-xs font-bold text-[#4c473e]">
                04 · 헌법 · 법률 ({lawsToShow.length})
              </div>
              <div className="mt-1 text-base font-bold text-[#1a1917]">
                관련 헌법 · 법률 원문
              </div>
            </div>
            {openDrawer === "laws" ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#1a1917]" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#756e62]" />
            )}
          </button>
        </div>

        {/* DRAWER 1: SENTENCES WITH INLINE HIGHLIGHT + STEEL-MANNING */}
        {openDrawer === "sentences" && (
          <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
            {activeDoc ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
                  <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                    문단별 1:1 허점 · 출발점 · 반론 대조
                  </h3>
                  {inspection.curatedDoc && (
                    <Link
                      href={`/doc/${inspection.curatedDoc.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#243b53] hover:underline"
                    >
                      <span>전체 화면 스플릿 뷰로 열기</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>

                {activeDoc.paragraphs.map((para: AnalyzedParagraph) => (
                  <div
                    key={para.id}
                    className="grid grid-cols-1 gap-4 rounded-sm border border-[#e3dccd] bg-[#faf8f3] p-4 sm:p-5 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#6e675c]">
                          0{para.order} · {para.label}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {para.fallacyIds.map((fid) => (
                            <span
                              key={fid}
                              className="rounded-sm border border-[#dec3b9] bg-[#fbf0ec] px-2 py-0.5 text-xs font-semibold text-[#9b3d26]"
                            >
                              {FALLACY_MAP[fid]?.name || fid}
                            </span>
                          ))}
                        </div>
                      </div>
                      <blockquote className="font-editorial mt-2.5 border-l-2 border-[#9b3d26] pl-3.5 text-base leading-[1.85] text-[#1a1917]">
                        “
                        {renderHighlightedExcerpt(
                          para.excerpt,
                          para.highlightSpan
                        )}
                        ”
                      </blockquote>
                    </div>

                    <div className="space-y-3 text-sm lg:col-span-7">
                      {para.validStartingPoint && (
                        <div className="rounded-sm border border-[#c1d6ca] bg-[#f2f7f4] p-3.5 leading-relaxed">
                          <div className="flex items-center gap-1.5 font-bold text-[#264b3c]">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>타당한 출발점 · 문제의식</span>
                          </div>
                          <p className="mt-1 text-[#213b30]">
                            {para.validStartingPoint}
                          </p>
                        </div>
                      )}

                      <div className="rounded-sm border border-[#e6cbc1] bg-[#fbf4f1] p-3.5 leading-relaxed">
                        <div className="flex items-center gap-1.5 font-bold text-[#9b3d26]">
                          <Zap className="h-4 w-4 shrink-0" />
                          <span>끊어진 비약 · 허점 진단</span>
                        </div>
                        <p className="mt-1 text-[#3e2822]">
                          {para.fallacyAnalysis}
                        </p>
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

                      {para.counterViewpoints.length > 0 && (
                        <div className="rounded-sm border border-[#ddd5c5] bg-[#f8f5ee] p-3 leading-relaxed">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#3d3932]">
                            <MessageSquareQuote className="h-3.5 w-3.5" />
                            <span>생략된 반론</span>
                          </div>
                          {para.counterViewpoints.map((cv, idx) => (
                            <p key={idx} className="mt-1 text-[#3a3630]">
                              <strong className="text-[#1a1917]">
                                {cv.attribution}:
                              </strong>{" "}
                              {cv.summary}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : inspection.localResult ? (
              <div className="space-y-4">
                <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                  포착된 논리 오류 신호 &amp; 문단별 쟁점 (로컬 참고 분석)
                </h3>
                {inspection.localResult.detectedFallacies.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {inspection.localResult.detectedFallacies.map((det, i) => {
                      const def = FALLACY_MAP[det.fallacyId];
                      return (
                        <div
                          key={`${det.fallacyId}-${i}`}
                          className="rounded-sm border border-[#e3c7be] bg-[#fdf7f5] p-4 text-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#9b3d26]">
                              {def?.name}
                            </span>
                            <span className="font-mono text-xs text-[#756e62]">
                              문단 0{det.paragraphIndex + 1}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {det.matchedPhrases.map((p) => (
                              <span
                                key={p}
                                className="blindspot-mark font-mono text-xs font-semibold text-[#1a1917]"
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
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono font-semibold text-[#6b6459]">
                          문단 0{p.index + 1}
                        </span>
                        {p.matchedIssues.map((id) => (
                          <span
                            key={id}
                            className="rounded-sm border border-[#c7d4e0] bg-[#ebf0f5] px-2 py-0.5 font-mono text-xs text-[#243b53]"
                          >
                            {id} {ISSUE_MAP[id]?.shortTitle}
                          </span>
                        ))}
                      </div>
                      <p className="font-editorial mt-1.5 text-base leading-relaxed text-[#2a2723]">
                        {p.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* DRAWER 2: OMITTED ISSUES (JO HEE-DAE 6 ISSUES OR DYNAMIC GENERAL TOPIC ISSUES!) */}
        {openDrawer === "omitted" &&
          (isGeneralTopic ? (
            <DynamicSlotsBar
              topicLabel={activeDoc?.topicLabel}
              issues={dynamicIssues}
            />
          ) : (
            <MissingSlotsBar
              coveredIssues={activeCovered}
              omittedIssues={activeOmitted}
            />
          ))}

        {/* DRAWER 3: COUNTER VIEWPOINTS & OVERLAY COMPARISON */}
        {openDrawer === "compare" && (
          <div className="rounded-sm border border-[#c1d6ca] bg-[#fdfbf7] p-5">
            {isGeneralTopic && activeDoc ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#e5dfd2] pb-3">
                  <MessageSquareQuote className="h-5 w-5 text-[#264b3c]" />
                  <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                    이 글이 생략한 반대편 · 제3입장의 핵심 반론 모아보기
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {activeDoc.paragraphs
                    .flatMap((p) => p.counterViewpoints)
                    .map((cv, idx) => (
                      <div
                        key={idx}
                        className="rounded-sm border border-[#d6cebc] bg-[#faf8f3] p-4 text-sm"
                      >
                        <div className="font-bold text-[#264b3c]">
                          {cv.attribution}
                        </div>
                        <p className="mt-1.5 leading-relaxed text-[#38342e]">
                          {cv.summary}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 border-b border-[#e5dfd2] pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Layers className="h-5 w-5 text-[#264b3c]" />
                      <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                        아카이브 {CURATED_DOCUMENTS.length}개 문서와 4축 지도 겹쳐 비교
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-[#5a544a]">
                      반대 입장은 물론, 같은 진영의 다른 선언문과도 논리 차이를
                      나란히 비교할 수 있습니다.
                    </p>
                  </div>

                  <select
                    value={compareDocId}
                    onChange={(e) => setCompareDocId(e.target.value)}
                    className="rounded-sm border border-[#bfd4c8] bg-[#f2f7f4] px-3 py-2 text-sm font-semibold text-[#1c382c]"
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
                    <div className="rounded-sm border border-[#e3dccd] bg-[#faf8f3] p-4 text-sm lg:col-span-4">
                      <span className="rounded-sm bg-[#264b3c] px-2.5 py-0.5 text-xs font-semibold text-[#fdfbf7]">
                        {compareDoc.stanceLabel}
                      </span>
                      <h4 className="font-editorial mt-2 text-base font-bold text-[#1a1917]">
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
                        <ArrowRight className="h-4 w-4" />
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
              </>
            )}
          </div>
        )}

        {/* DRAWER 4: PURIFIED RELEVANT CONSTITUTION & LAW ARTICLES ONLY */}
        {openDrawer === "laws" && (
          <div className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#243b53]" />
                <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                  이 글과 직결된 헌법 · 법률 기준 조항
                </h3>
              </div>
              <Link
                href="/reference"
                className="text-sm font-semibold text-[#243b53] hover:underline"
              >
                전체 헌법·논리 사전 보기 →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {lawsToShow.map((law, idx) => (
                <article
                  key={`${law.code}-${idx}`}
                  className="rounded-sm border border-[#c7d4e0] bg-[#faf8f3] p-4 text-sm"
                >
                  <div className="font-mono text-xs font-bold text-[#243b53]">
                    {law.code}
                  </div>
                  <h4 className="mt-1 text-base font-bold text-[#1a1917]">
                    {law.title}
                  </h4>
                  {law.fullText && (
                    <blockquote className="font-editorial mt-2 border-l-2 border-[#243b53] bg-[#f4f7fa] p-3 text-sm leading-relaxed text-[#253647]">
                      {law.fullText}
                    </blockquote>
                  )}
                  <p className="mt-2.5 leading-relaxed text-[#454038]">
                    <strong className="text-[#1a1917]">핵심 쟁점:</strong>{" "}
                    {law.tensionNote}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
