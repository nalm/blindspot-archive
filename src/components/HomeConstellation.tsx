"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Zap } from "lucide-react";
import { CuratedDocument } from "@/types/archive";
import BalanceRadarSvg from "@/components/BalanceRadarSvg";
import LogicFlowDiagram from "@/components/LogicFlowDiagram";

interface HomeConstellationProps {
  documents: CuratedDocument[];
}

export default function HomeConstellation({
  documents,
}: HomeConstellationProps) {
  const [primaryId, setPrimaryId] = useState<string>(documents[0]?.id ?? "");
  const [compareId, setCompareId] = useState<string>(
    "doc-chief-justice-rebuttal"
  );

  const primaryDoc =
    documents.find((d) => d.id === primaryId) ?? documents[0];
  const compareDoc =
    compareId === "none"
      ? undefined
      : documents.find((d) => d.id === compareId);

  return (
    <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-[#e5dfd2] pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#767066]">
            Interactive Blindspot Constellation · 한눈에 보는 논리 흐름 &amp;
            사각지대 비교
          </p>
          <h2 className="font-editorial mt-1 text-xl font-bold text-[#1a1917] sm:text-2xl">
            두 주장을 겹쳐 보면, 서로 무엇을 비워두었는지 한눈에 드러납니다
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[#1a1917]">기준 문서:</span>
            <select
              value={primaryId}
              onChange={(e) => setPrimaryId(e.target.value)}
              className="rounded-sm border border-[#cfc7b6] bg-[#faf8f3] px-2.5 py-1.5 text-xs font-medium text-[#1a1917]"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.stanceLabel}] {d.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#264b3c]" />
            <span className="font-semibold text-[#264b3c]">겹쳐 보기:</span>
            <select
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
              className="rounded-sm border border-[#bfd4c8] bg-[#f2f7f4] px-2.5 py-1.5 text-xs font-medium text-[#1c382c]"
            >
              <option value="none">단독 보기 (겹치지 않음)</option>
              {documents
                .filter((d) => d.id !== primaryId)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    [{d.stanceLabel}] {d.title}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top Row: 4-Axis Radar + Selected Summary */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="rounded-sm border border-[#e3dccd] bg-[#faf8f3] p-4 lg:col-span-5">
          <div className="mb-1 text-center font-mono text-[10px] uppercase tracking-wider text-[#6e675c]">
            헌법과 법률 × 민주주의 가치 4축 컴퍼스 (빗금 = 사각지대)
          </div>
          <BalanceRadarSvg
            primary={primaryDoc.focusProfile}
            primaryLabel={primaryDoc.stanceLabel}
            compare={compareDoc?.focusProfile}
            compareLabel={compareDoc?.stanceLabel}
            size={260}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-sm border border-[#1a1917] bg-[#1a1917] px-2 py-0.5 text-[11px] font-medium text-[#fdfbf7]">
                {primaryDoc.stanceLabel}
              </span>
              <h3 className="font-editorial mt-2 text-lg font-bold text-[#1a1917]">
                {primaryDoc.title}
              </h3>
            </div>
            <Link
              href={`/doc/${primaryDoc.id}`}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#9b3d26] px-3.5 py-2 text-xs font-semibold text-[#fdfbf7] transition-colors hover:bg-[#7d2e1b]"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>이 문서 X-Ray 스플릿 뷰 열기</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="text-xs leading-relaxed text-[#474239] sm:text-sm">
            {primaryDoc.overallBlindspotNote}
          </p>

          {/* Quick Preset Pairs */}
          <div className="rounded-sm border border-[#e2dacb] bg-[#f6f3ec] p-3 text-xs">
            <div className="font-semibold text-[#2e2b26]">
              추천 겹쳐 보기 조합 (클릭 시 4축 도형이 퍼즐처럼 맞물립니다)
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPrimaryId("doc-assembly-impeachment");
                  setCompareId("doc-chief-justice-rebuttal");
                }}
                className="cursor-pointer rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-[11px] font-medium text-[#2c2924] hover:bg-[#efeae0]"
              >
                국회 소추안 vs 조희대 측 반박
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId("doc-court-presidents");
                  setCompareId("doc-minbyun-pspd");
                }}
                className="cursor-pointer rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-[11px] font-medium text-[#2c2924] hover:bg-[#efeae0]"
              >
                전국법원장회의 vs 민변·참여연대(제3입장)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId("doc-korea-univ-assembly");
                  setCompareId("doc-pro-students");
                }}
                className="cursor-pointer rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-[11px] font-medium text-[#2c2924] hover:bg-[#efeae0]"
              >
                고려대 학생총회(12.18) vs 대학생 찬성 모임
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId("doc-civic-350-coalition");
                  setCompareId("doc-kba-snu-lawschool");
                }}
                className="cursor-pointer rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-[11px] font-medium text-[#2c2924] hover:bg-[#efeae0]"
              >
                350여 시민사회 연대 vs 대한변협·서울대 로스쿨
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId("doc-media-framing");
                  setCompareId("doc-minbyun-pspd");
                }}
                className="cursor-pointer rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1 text-[11px] font-medium text-[#2c2924] hover:bg-[#efeae0]"
              >
                언론 숫자 대결 보도 vs 제3입장
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Logic Flow Bridge Preview of Primary Document */}
      <div className="mt-6">
        <LogicFlowDiagram
          steps={primaryDoc.logicFlow}
          title={`「${primaryDoc.title}」 논리 전개 & 단절 지점 한눈에 보기`}
        />
      </div>
    </section>
  );
}
