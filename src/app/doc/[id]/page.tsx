import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CURATED_DOCUMENTS, DOC_MAP } from "@/data/documents";
import SplitInspector from "@/components/SplitInspector";
import { pageMetadata } from "@/lib/site";

type DocumentProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: DocumentProps) {
  const { id } = await params;
  const doc = DOC_MAP[id];
  if (!doc) notFound();
  return pageMetadata(`/doc/${doc.id}`, doc.title, doc.subtitle);
}

export function generateStaticParams() {
  return CURATED_DOCUMENTS.map((doc) => ({ id: doc.id }));
}

export default async function DocumentDetailPage({ params }: DocumentProps) {
  const { id } = await params;
  const doc = DOC_MAP[id];

  if (!doc) {
    notFound();
  }

  const counterDoc = DOC_MAP[doc.recommendedCounterDocId];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4">
        <Link
          href="/archive"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5a544a] hover:text-[#1a1917]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>아카이브 목록 및 6대 쟁점 매트릭스로 돌아가기</span>
        </Link>
      </div>

      <SplitInspector
        doc={doc}
        counterDoc={counterDoc}
        allDocs={CURATED_DOCUMENTS}
      />
    </div>
  );
}
