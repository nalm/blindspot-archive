import { CURATED_DOCUMENTS } from "@/data/documents";
import HomeConstellation from "@/components/HomeConstellation";
import CoverageMatrix from "@/components/CoverageMatrix";
import ArchiveExplorer from "@/components/ArchiveExplorer";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/archive",
  "조희대 대법원장 탄핵 관련 문서 아카이브",
  "탄핵소추안과 반박문, 시국선언문, 언론 보도에서 다룬 쟁점과 빠진 쟁점을 비교합니다."
);

export default function ArchivePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <header className="double-rule-top double-rule-bottom py-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[#767066]">
          Curated Archive · 2026.12.18 기준 조희대 대법원장 탄핵 공론장
        </p>
        <h1 className="font-editorial mt-2 text-2xl font-bold text-[#1a1917] sm:text-3xl">
          12개 대표 문서 아카이브 &amp; 6대 쟁점 커버리지
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4f493f]">
          국회 탄핵소추안, 대법원장 측(이종석 전 헌재소장 대리인단) 반박,
          전국법원장·법관대표회의, 대한변협·서울대 로스쿨생, 고려대
          학생총회(12.18)와 대학생 찬성 모임, 350여 시민사회단체 연대,
          민변·참여연대 제3입장, 언론 보도 프레이밍까지 12개 문서를 한곳에서
          교차 비교합니다.
        </p>
      </header>

      <HomeConstellation documents={CURATED_DOCUMENTS} />
      <CoverageMatrix documents={CURATED_DOCUMENTS} />
      <ArchiveExplorer documents={CURATED_DOCUMENTS} />
    </div>
  );
}
