"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";

interface ScanningInterstitialProps {
  phase: "fetching" | "analyzing";
  modelName: string;
  sourceHint?: string;
  onCancel: () => void;
}

const SCAN_STAGES = [
  {
    step: "STEP 01",
    title: "원문 주장과 핵심 쟁점을 추출하고 있습니다",
    image: "/images/criteria-missing.jpg",
    alt: "쟁점 보드 일러스트",
    caption: "선입견 없이 글의 전제·근거·결론 구조를 먼저 분리합니다.",
  },
  {
    step: "STEP 02",
    title: "민주주의 가치 ⚖️ 헌법과 법률을 나란히 비추고 있습니다",
    image: "/images/criteria-balance.jpg",
    alt: "민주주의와 헌법 균형 저울 일러스트",
    caption: "어느 기준도 앞세우지 않고 양대 기둥의 균형을 점검합니다.",
  },
  {
    step: "STEP 03",
    title: "논리 단절 지점과 생략된 반론을 교차 검증하고 있습니다",
    image: "/images/criteria-xray.jpg",
    alt: "논리 단절 X-Ray 다리 일러스트",
    caption: "합당한 출발점과 비약·생략 지점을 분리해 도식화합니다.",
  },
];

export default function ScanningInterstitial({
  phase,
  modelName,
  sourceHint,
  onCancel,
}: ScanningInterstitialProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SCAN_STAGES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const currentStage = SCAN_STAGES[activeIndex];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-sm border-2 border-[#252320] bg-[#fdfbf7] shadow-sm">
        {/* Top status bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] bg-[#f4f0e6] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1a1917] sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-[#9b3d26]" />
            <span>
              {phase === "fetching"
                ? "URL 본문을 불러오고 있습니다..."
                : `${modelName} 정밀 X-Ray 분석 중...`}
            </span>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-xs font-semibold text-[#5a544a] hover:bg-[#efeae0]"
          >
            <X className="h-3.5 w-3.5" />
            <span>취소</span>
          </button>
        </div>

        {/* Visual Editorial Stage — ZERO premature numbers or biased previews */}
        <div className="p-6 sm:p-8">
          {sourceHint && (
            <p className="mb-4 truncate text-center font-mono text-xs text-[#6e675c]">
              대상: {sourceHint}
            </p>
          )}

          {/* 3 Editorial Illustrations with gentle active spotlight */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            {SCAN_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={stage.step}
                  className={`overflow-hidden rounded-sm border transition-all duration-500 ${
                    isActive
                      ? "scale-[1.02] border-2 border-[#9b3d26] bg-[#faf8f3] opacity-100 shadow-md"
                      : "border-[#dfd7c7] bg-[#faf8f3] opacity-40"
                  }`}
                >
                  <div className="aspect-video w-full overflow-hidden">
                    <img
                      src={stage.image}
                      alt={stage.alt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-2 py-2 text-center font-mono text-[11px] font-bold text-[#3d3932]">
                    {stage.step}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Calm Current Step Message */}
          <div className="mt-7 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#c7d4e0] bg-[#ebf0f5] px-3 py-1 font-mono text-xs font-semibold text-[#243b53]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>선입견 방지를 위해 분석이 끝난 뒤 결과를 한 번에 공개합니다</span>
            </div>

            <h2 className="font-editorial mt-4 text-xl font-bold text-[#1a1917] sm:text-2xl">
              {currentStage.title}
            </h2>
            <p className="mt-2 text-sm text-[#575147]">{currentStage.caption}</p>

            {/* Subtle 3-dot progress bar */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {SCAN_STAGES.map((s, idx) => (
                <span
                  key={s.step}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-10 bg-[#9b3d26]"
                      : "w-2.5 bg-[#d5cdbc]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
