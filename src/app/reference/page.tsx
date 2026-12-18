import Link from "next/link";
import { BookOpenCheck, Landmark, Scale, ShieldAlert } from "lucide-react";
import { PRINCIPLE_ARTICLES, PRINCIPLES_META } from "@/data/principles";
import { SIX_ISSUES } from "@/data/issues";
import { FALLACIES, FALLACY_CATEGORIES } from "@/data/fallacies";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/reference",
  "헌법과 쟁점 사전",
  "탄핵 논쟁을 읽을 때 참고할 헌법 조항과 민주주의 원칙, 여섯 가지 쟁점과 논리 오류 유형을 살펴봅니다."
);

export default function ReferencePage() {
  const p1Articles = PRINCIPLE_ARTICLES.filter((a) => a.principle === "P1_LAW");
  const p2Articles = PRINCIPLE_ARTICLES.filter(
    (a) => a.principle === "P2_DEMOCRACY"
  );

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <header className="double-rule-top double-rule-bottom py-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[#767066]">
          Constitutional &amp; Logical Reference
        </p>
        <h1 className="font-editorial mt-2 text-2xl font-bold text-[#1a1917] sm:text-3xl">
          헌법 조항 · 6대 쟁점 · 논리 오류 기준 사전
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4f493f]">
          선언문이나 뉴스 기사가 어떤 법조문과 민주주의 가치를 생략했는지
          판단할 때 기준으로 삼는 우열 없는 양대 기준(헌법과 법률 · 민주주의
          가치), 6대 소추 사유별 양측 논리, 그리고 공론장에서 반복되는 4대 영역
          {FALLACIES.length}가지 논리 오류 분류표입니다.
        </p>
      </header>

      {/* Principle 1 & 2 Grid */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-[#243b53] pb-2">
            <Scale className="h-5 w-5 text-[#243b53]" />
            <div>
              <span className="font-mono text-[11px] font-semibold text-[#243b53]">
                {PRINCIPLES_META.P1_LAW.code}
              </span>
              <h2 className="font-editorial text-xl font-bold text-[#1a1917]">
                {PRINCIPLES_META.P1_LAW.title}
              </h2>
            </div>
          </div>

          <div className="space-y-3">
            {p1Articles.map((art) => (
              <article
                key={art.id}
                className="rounded-sm border border-[#c7d4e0] bg-[#fdfbf7] p-4"
              >
                <div className="font-mono text-xs font-semibold text-[#243b53]">
                  {art.code}
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1a1917]">
                  {art.title}
                </h3>
                {art.fullText ? (
                  <blockquote className="font-editorial mt-2 border-l-2 border-[#243b53] bg-[#f4f7fa] p-3 text-sm leading-relaxed text-[#253647]">
                    {art.fullText}
                  </blockquote>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#443f37]">
                    {art.summary}
                  </p>
                )}
                <p className="mt-2.5 text-sm leading-relaxed text-[#524c42]">
                  <strong className="text-[#1a1917]">핵심 해석 긴장:</strong>{" "}
                  {art.tensionNote}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-[#264b3c] pb-2">
            <Landmark className="h-5 w-5 text-[#264b3c]" />
            <div>
              <span className="font-mono text-[11px] font-semibold text-[#264b3c]">
                {PRINCIPLES_META.P2_DEMOCRACY.code}
              </span>
              <h2 className="font-editorial text-xl font-bold text-[#1a1917]">
                {PRINCIPLES_META.P2_DEMOCRACY.title}
              </h2>
            </div>
          </div>

          <div className="space-y-3">
            {p2Articles.map((art) => (
              <article
                key={art.id}
                className="rounded-sm border border-[#c1d6ca] bg-[#fdfbf7] p-4"
              >
                <div className="font-mono text-xs font-semibold text-[#264b3c]">
                  {art.code}
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1a1917]">
                  {art.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#374a41]">
                  {art.summary}
                </p>
                <p className="mt-2.5 rounded-sm bg-[#f2f7f4] p-3 text-sm leading-relaxed text-[#254236]">
                  <strong>가치 간 충돌 지점:</strong> {art.tensionNote}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Issues 3-Column Comparison */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b-2 border-[#252320] pb-2">
          <BookOpenCheck className="h-5 w-5 text-[#1a1917]" />
          <h2 className="font-editorial text-xl font-bold text-[#1a1917]">
            조희대 대법원장 탄핵 6대 사유 3열 대조표
          </h2>
        </div>

        <div className="space-y-4">
          {SIX_ISSUES.map((issue) => (
            <article
              key={issue.id}
              className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dfd2] pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#243b53]">
                    {issue.id} · {issue.category}
                  </span>
                  <h3 className="font-editorial mt-0.5 text-base font-bold text-[#1a1917]">
                    {issue.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1">
                  {issue.relatedArticles.map((rel) => (
                    <span
                      key={rel}
                      className="rounded-sm border border-[#d5cdbc] bg-[#f3efe6] px-2 py-0.5 font-mono text-[10px] text-[#4b453b]"
                    >
                      {rel}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-sm border border-[#c7d4e0] bg-[#f6f9fc] p-4 text-sm">
                  <div className="font-bold text-[#243b53]">
                    소추·찬성 측 논리
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#2d3b49]">
                    {issue.proClaim}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#647485]">
                    출처: {issue.proSource}
                  </p>
                </div>

                <div className="rounded-sm border border-[#e3d2b1] bg-[#fcf9f2] p-4 text-sm">
                  <div className="font-bold text-[#8a5a14]">
                    피청구인·반대 측 반박
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#4b3e29]">
                    {issue.antiRebuttal}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#7c6a4d]">
                    출처: {issue.antiSource}
                  </p>
                </div>

                <div className="rounded-sm border border-[#c1d6ca] bg-[#f2f7f4] p-4 text-sm">
                  <div className="font-bold text-[#264b3c]">
                    헌법재판소 심판 핵심 쟁점
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#233d32]">
                    {issue.constitutionalCore}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 16 Fallacies Dictionary (Grouped into 4 Categories) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#9b3d26] pb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#9b3d26]" />
            <h2 className="font-editorial text-xl font-bold text-[#1a1917]">
              뉴스·시국선언문에서 자주 나타나는 {FALLACIES.length}가지 논리적 오류 (4대 영역)
            </h2>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-[#243b53] hover:underline sm:text-sm"
          >
            내 글에 이 오류가 있는지 점검하기 →
          </Link>
        </div>

        <div className="space-y-7">
          {FALLACY_CATEGORIES.map((cat) => {
            const items = FALLACIES.filter((f) => f.category === cat.id);
            return (
              <div key={cat.id} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e5dfd2] pb-2">
                  <h3 className="font-editorial text-lg font-bold text-[#1a1917]">
                    {cat.title}
                  </h3>
                  <span className="text-xs font-medium text-[#6e675c] sm:text-sm">
                    {cat.subtitle}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {items.map((f) => (
                    <article
                      key={f.id}
                      className="flex flex-col justify-between rounded-sm border border-[#dec8bf] bg-[#fdfbf7] p-4"
                    >
                      <div>
                        <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b3d26]">
                          {f.englishName}
                        </div>
                        <h4 className="mt-1 text-base font-bold text-[#1a1917]">
                          {f.name}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-[#454038]">
                          {f.definition}
                        </p>
                      </div>
                      <div className="mt-3 rounded-sm bg-[#fbf3ef] p-3 text-xs leading-relaxed text-[#523229]">
                        <strong>담론 예시:</strong> {f.howItAppearsHere}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
