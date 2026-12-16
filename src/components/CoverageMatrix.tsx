"use client";

import Link from "next/link";
import { CuratedDocument } from "@/types/archive";
import { SIX_ISSUES } from "@/data/issues";

interface CoverageMatrixProps {
  documents: CuratedDocument[];
}

const STANCE_BADGE: Record<CuratedDocument["stance"], string> = {
  pro_impeachment: "bg-[#ebf0f5] text-[#243b53] border-[#c4d3e1]",
  anti_impeachment: "bg-[#faf3e4] text-[#7c4f12] border-[#e2cfa9]",
  third_position: "bg-[#eef3ef] text-[#244a3a] border-[#bfd4c8]",
  media_framing: "bg-[#f2eef6] text-[#4c3d5c] border-[#d3c8de]",
};

export default function CoverageMatrix({ documents }: CoverageMatrixProps) {
  return (
    <section className="rounded-sm border border-[#d6cebc] bg-[#fdfbf7] p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#767066]">
            6-Issue Coverage Matrix
          </p>
          <h2 className="font-editorial mt-1 text-lg font-bold text-[#1a1917] sm:text-xl">
            누가 무엇을 말하고, 무엇을 건너뛰었는가?
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#5b554b]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1f2933]" />
            언급·다룸
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[#b54a30] bg-[#fbf0ec]" />
            언급 안 함 (사각지대)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-y-2 border-[#252320] bg-[#f3efe6] text-[#2a2723]">
              <th className="py-2.5 pr-4 pl-3 font-semibold">문서 / 주체</th>
              {SIX_ISSUES.map((issue) => (
                <th
                  key={issue.id}
                  className="px-2 py-2.5 text-center font-medium"
                  title={issue.title}
                >
                  <div className="font-mono text-[10px] text-[#756e62]">
                    {issue.id}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-tight">
                    {issue.shortTitle}
                  </div>
                </th>
              ))}
              <th className="px-3 py-2.5 text-right font-semibold">누락 수</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e4ddd0]">
            {documents.map((doc) => (
              <tr
                key={doc.id}
                className="transition-colors hover:bg-[#f6f1e6]"
              >
                <td className="py-3 pr-4 pl-3">
                  <Link
                    href={`/doc/${doc.id}`}
                    className="group block"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-block rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${STANCE_BADGE[doc.stance]}`}
                      >
                        {doc.stanceLabel}
                      </span>
                      <span className="font-medium text-[#1a1917] group-hover:underline">
                        {doc.title}
                      </span>
                    </div>
                  </Link>
                </td>
                {SIX_ISSUES.map((issue) => {
                  const covered = doc.coveredIssues.includes(issue.id);
                  return (
                    <td key={issue.id} className="px-2 py-3 text-center">
                      {covered ? (
                        <span
                          title={`${doc.title}: ${issue.shortTitle} 언급됨`}
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1f2933] text-[10px] text-[#fdfbf7]"
                        >
                          ●
                        </span>
                      ) : (
                        <span
                          title={`${doc.title}: ${issue.shortTitle} 미언급(누락)`}
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-dashed border-[#c2593e] bg-[#fbf0ec] text-[10px] font-bold text-[#9b3d26]"
                        >
                          –
                        </span>
                      )}
                    </td>
                  );
                })}
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {doc.omittedIssues.length === 0 ? (
                    <span className="text-[#264b3c]">0 / 6</span>
                  ) : (
                    <span className="font-semibold text-[#9b3d26]">
                      {doc.omittedIssues.length} / 6 누락
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
