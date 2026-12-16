"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  KeyRound,
  Layers,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { analyzeTextLocally } from "@/lib/localAnalyzer";
import { CuratedDocument, LocalAnalysisResult } from "@/types/archive";
import { CURATED_DOCUMENTS } from "@/data/documents";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP } from "@/data/issues";
import MissingSlotsBar from "@/components/MissingSlotsBar";
import SplitInspector from "@/components/SplitInspector";
import LogicFlowDiagram from "@/components/LogicFlowDiagram";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";

const SAMPLE_TEXTS = [
  {
    label: "샘플 1 · 탄핵 찬성 성명 유형",
    title: "사법 신뢰 회복과 헌법 수호를 위한 시민 성명 (예시)",
    text: `12·3 비상계엄 당시 인권과 법치의 최후 보루여야 할 대법원장이 침묵으로 방관한 것은 명백한 위헌이자 헌법 수호 책무의 포기이다. 과거 군사독재 시절 사법살인 등 사법부의 역사적 과오가 여전히 청산되지 않았음을 보여준다.

대선을 앞둔 시점에 공직선거법 사건을 불과 9일 만에 파기환송한 이례적 절차 운영은 국민의 상식을 배반한 권한 남용이다. 국회가 169표 압도적 다수로 의결한 탄핵소추는 주권자의 명령이며 헌법재판소는 즉각 파면을 결정해야 한다.`,
  },
  {
    label: "샘플 2 · 탄핵 반대 시국선언 유형",
    title: "사법 독립과 자유민주주의 수호를 위한 시국선언 (예시)",
    text: `거대 여당이 특정 재판 판결이 마음에 안 든다는 이유로 사법부 수장을 탄핵하는 것은 명백한 정치 보복이자 재판 불복이다. 헌법 제103조가 보장하는 사법부 독립을 흔드는 이번 탄핵은 자유민주주의를 뿌리째 파괴하는 국헌문란적 폭거이다.

전국 100개 대학과 변호사 895명, 로스쿨생 1,000여 명이 한목소리로 우려하는 것처럼, 국회의 다수결이 모든 법관의 독립을 위협하는 선례를 남겨서는 안 된다. 헌법재판소는 소추권 남용에 해당하는 이번 탄핵안을 즉각 각하해야 한다.`,
  },
  {
    label: "샘플 3 · 숫자 대결 뉴스 기사 유형",
    title: "‘169표 가결’ vs ‘100여 대학 반대’… 조희대 탄핵 찬반 격돌 (예시)",
    text: `국회 본회의에서 조희대 대법원장 탄핵소추안이 169표로 가결되면서 정국이 급격히 얼어붙고 있다. 여권과 진보 진영은 헌법 수호를 위한 정당한 견제라며 파면을 촉구하는 반면, 야권과 법조계는 정치 보복이라며 강력 반발하고 있다.

가결 직후 전국 100여 개 대학에서 시국선언이 잇따르고 변호사 895명과 법학 교수 160여 명이 반대 성명을 발표하면서 찬반 여론전은 최고조에 달했다. 양측이 한 치의 양보 없이 맞서면서 극심한 국론 분열이 불가피할 전망이다.`,
  },
];

export default function AnalyzerWorkbench() {
  // Pre-load Sample 2 on first view so users immediately experience the visual Logic Flow & Compass
  const [title, setTitle] = useState(SAMPLE_TEXTS[1].title);
  const [text, setText] = useState(SAMPLE_TEXTS[1].text);
  const [localResult, setLocalResult] = useState<LocalAnalysisResult | null>(
    () => analyzeTextLocally(SAMPLE_TEXTS[1].text)
  );
  const [compareRefId, setCompareRefId] = useState<string>("doc-minbyun-pspd");
  const [aiDoc, setAiDoc] = useState<CuratedDocument | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");

  const compareRefDoc =
    compareRefId === "none"
      ? undefined
      : CURATED_DOCUMENTS.find((d) => d.id === compareRefId);

  function handleLocalAnalyze() {
    if (!text.trim()) return;
    setAiDoc(null);
    setAiError(null);
    setLocalResult(analyzeTextLocally(text));
  }

  async function handleAiAnalyze() {
    if (!text.trim()) return;
    setLocalResult(analyzeTextLocally(text));
    setAiLoading(true);
    setAiError(null);
    setAiDoc(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || undefined,
          text: text.trim(),
          apiKey: customApiKey.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAiError(data.error || "AI 정밀 분석에 실패했습니다.");
      } else if (data.document) {
        setAiDoc(data.document);
      }
    } catch {
      setAiError("네트워크 오류로 AI 분석 서버에 연결하지 못했습니다.");
    } finally {
      setAiLoading(false);
    }
  }

  function applySample(sample: (typeof SAMPLE_TEXTS)[number]) {
    setTitle(sample.title);
    setText(sample.text);
    setAiDoc(null);
    setAiError(null);
    setLocalResult(analyzeTextLocally(sample.text));
  }

  return (
    <div className="space-y-8">
      {/* Compact Input Workbench */}
      <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-[#e5dfd2] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-editorial text-lg font-bold text-[#1a1917]">
              기사 · 시국선언문 텍스트 입력
            </h2>
            <p className="mt-0.5 text-xs text-[#5d574d]">
              텍스트를 붙여넣거나 아래 샘플을 전환하면 논리 흐름도(단절 지점)와
              4축 사각지대 컴퍼스가 즉시 그려집니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_TEXTS.map((s) => {
              const active = title === s.title;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => applySample(s)}
                  className={`cursor-pointer rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                      : "border-[#d2cab9] bg-[#f4f0e6] text-[#3d3932] hover:bg-[#e8e1d1]"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="글 제목 또는 출처 (선택 입력)"
            className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] px-3 py-2 text-sm text-[#1a1917] placeholder:text-[#968e80] focus:border-[#1a1917] focus:outline-none"
          />
          <textarea
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="점검하고 싶은 뉴스 기사, 사설, 시국선언문, 성명서 텍스트를 붙여넣으세요."
            className="w-full rounded-sm border border-[#d4cbb8] bg-[#faf8f3] p-3 text-sm leading-relaxed text-[#1a1917] placeholder:text-[#968e80] focus:border-[#1a1917] focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLocalAnalyze}
              disabled={!text.trim()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#1a1917] px-4 py-2 text-xs font-semibold text-[#fdfbf7] transition-colors hover:bg-[#33302c] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>즉시 X-Ray 시각화 점검 (API 키 불필요)</span>
            </button>

            <button
              type="button"
              onClick={handleAiAnalyze}
              disabled={!text.trim() || aiLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#243b53] bg-[#ebf0f5] px-4 py-2 text-xs font-semibold text-[#243b53] transition-colors hover:bg-[#dce6ef] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>
                {aiLoading
                  ? "Gemini AI 1:1 대조 생성 중..."
                  : "선택적 Gemini AI 1:1 정밀 해부"}
              </span>
            </button>

            {text && (
              <button
                type="button"
                onClick={() => {
                  setTitle("");
                  setText("");
                  setLocalResult(null);
                  setAiDoc(null);
                  setAiError(null);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#ddd5c5] px-2.5 py-2 text-xs text-[#6b6459] hover:bg-[#f2ede2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>비우기</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowKeyInput((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5a544a] hover:text-[#1a1917]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>
              {showKeyInput ? "API 키 입력 닫기" : "임시 Gemini API 키 설정 (선택)"}
            </span>
          </button>
        </div>

        {showKeyInput && (
          <div className="mt-3 rounded-sm border border-[#d6cebc] bg-[#f4f0e6] p-3 text-xs">
            <label className="block font-semibold text-[#2a2723]">
              브라우저 세션용 임시 Gemini API 키 (서버 `.env.local`에{" "}
              <code>GEMINI_API_KEY</code>가 있다면 비워 두셔도 됩니다)
            </label>
            <input
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="AIza..."
              className="mt-1.5 w-full max-w-md rounded-sm border border-[#ccc3b1] bg-[#fdfbf7] px-2.5 py-1.5 font-mono text-xs text-[#1a1917]"
            />
          </div>
        )}

        {aiError && (
          <div className="mt-4 rounded-sm border border-[#e0b8ab] bg-[#fbf0ec] p-3 text-xs text-[#9b3d26]">
            <strong>AI 분석 안내:</strong> {aiError}
          </div>
        )}
      </section>

      {/* AI 1:1 Split-View Result (when available) */}
      {aiDoc && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#243b53]">
            <Sparkles className="h-4 w-4" />
            <span>Gemini AI 1:1 문단 대조 &amp; 논리 흐름 X-Ray</span>
          </div>
          <SplitInspector doc={aiDoc} isCustomAi />
        </div>
      )}

      {/* INSTANT VISUAL X-RAY REPORT */}
      {localResult && (
        <div className="space-y-6">
          {/* 1. AT-A-GLANCE VISUAL ROW: Logic Fracture Bridge + 4-Axis Blindspot Compass */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <LogicFlowDiagram
                steps={localResult.logicFlow}
                title="한눈에 보는 입력 글의 논리 흐름 & 단절 지점"
              />
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 xl:col-span-4">
              <div className="border-b border-[#e5dfd2] pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#767066]">
                      4-Axis Blindspot Compass
                    </p>
                    <h3 className="font-editorial mt-0.5 text-base font-bold text-[#1a1917]">
                      헌법 · 민주주의 사각지대 지도
                    </h3>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px]">
                  <Layers className="h-3.5 w-3.5 text-[#264b3c]" />
                  <span className="font-medium text-[#264b3c]">기준 겹쳐보기:</span>
                  <select
                    value={compareRefId}
                    onChange={(e) => setCompareRefId(e.target.value)}
                    className="flex-1 rounded-sm border border-[#bfd4c8] bg-[#f2f7f4] px-2 py-1 text-[11px] font-medium text-[#1c382c]"
                  >
                    <option value="none">단독 보기</option>
                    {CURATED_DOCUMENTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.stanceLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="my-2">
                <BalanceRadarSvg
                  primary={localResult.focusProfile}
                  primaryLabel="입력한 글"
                  compare={compareRefDoc?.focusProfile}
                  compareLabel={compareRefDoc?.stanceLabel}
                  size={235}
                />
              </div>
            </div>
          </div>

          {/* 2. 6-Issue Missing Slots */}
          <MissingSlotsBar
            coveredIssues={localResult.coveredIssues}
            omittedIssues={localResult.omittedIssues}
          />

          {/* 3. Omission Checklist + Detected Fallacy Signals Side-by-Side */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#9b3d26]">
                <AlertTriangle className="h-4 w-4" />
                <span>이 글이 건너뛴 핵심 관점</span>
              </div>

              {localResult.missingChecklist.length === 0 ? (
                <div className="mt-4 flex items-start gap-2 rounded-sm border border-[#c1d6ca] bg-[#f2f7f4] p-3.5 text-xs text-[#264b3c]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    키워드 기준으로는 양측 축이 고르게 언급되었습니다. 문맥적
                    비약은 상단 AI 정밀 해부로 확인해 보세요.
                  </p>
                </div>
              ) : (
                <div className="mt-3.5 space-y-3">
                  {localResult.missingChecklist.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-sm border border-[#e6cbc1] bg-[#fbf4f1] p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#1a1917]">
                          {item.title}
                        </span>
                        <span className="rounded-sm border border-[#d6c2ba] bg-[#fdfbf7] px-1.5 py-0.5 font-mono text-[10px] text-[#7a3724]">
                          {item.principle === "P1_LAW"
                            ? "기준 축 · 헌법/법률"
                            : "기준 축 · 민주주의 가치"}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[#4f2e25]">
                        {item.reason}
                      </p>
                      <Link
                        href={`/doc/${item.suggestedReadingDocId}`}
                        className="mt-2 inline-flex items-center gap-1 font-semibold text-[#243b53] hover:underline"
                      >
                        <span>대조 아카이브 문서 보기</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 lg:col-span-7">
              <h3 className="text-sm font-bold text-[#1a1917]">
                문장 속 논리 오류 · 프레이밍 포착 (
                {localResult.detectedFallacies.length}건)
              </h3>

              {localResult.detectedFallacies.length === 0 ? (
                <p className="mt-2 text-xs text-[#5d574d]">
                  규칙 기반 패턴에서 뚜렷한 오류 신호 표현이 검출되지
                  않았습니다.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {localResult.detectedFallacies.map((det, idx) => {
                    const def = FALLACY_MAP[det.fallacyId];
                    return (
                      <div
                        key={`${det.fallacyId}-${idx}`}
                        className="rounded-sm border border-[#e3c7be] bg-[#fdf7f5] p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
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
            </section>
          </div>

          {/* 4. Paragraph Mapping */}
          <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5">
            <h3 className="text-sm font-bold text-[#1a1917]">
              문단별 쟁점 · 오류 매핑 ({localResult.paragraphCount}문단 ·{" "}
              {localResult.wordCount}어절)
            </h3>
            <div className="mt-3 divide-y divide-[#e6dfd2]">
              {localResult.paragraphs.map((p) => (
                <div key={p.index} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-mono font-semibold text-[#6b6459]">
                      문단 0{p.index + 1}
                    </span>
                    {p.matchedIssues.length > 0 ? (
                      p.matchedIssues.map((id) => (
                        <span
                          key={id}
                          className="rounded-sm border border-[#c7d4e0] bg-[#ebf0f5] px-1.5 py-0.5 font-mono text-[10px] text-[#243b53]"
                        >
                          {id} {ISSUE_MAP[id]?.shortTitle}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-sm border border-dashed border-[#c7755e] bg-[#fbf0ec] px-1.5 py-0.5 text-[10px] text-[#9b3d26]">
                        6대 구체 쟁점 미언급 문단
                      </span>
                    )}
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
          </section>
        </div>
      )}
    </div>
  );
}
