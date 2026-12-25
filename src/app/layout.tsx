import type { Metadata } from "next";
import Script from "next/script";
import { IBM_Plex_Mono, Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import HeaderNav from "@/components/HeaderNav";
import { CURATED_DOCUMENTS } from "@/data/documents";
import { SITE_URL, shareImage } from "@/lib/site";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSerifKr = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "사각지대 검증실 | 뉴스·시국선언문 논리·누락 X-Ray 아카이브",
  description:
    "우열 없는 양대 기준(민주주의가 지향하는 가치 · 헌법과 법률)으로 뉴스와 시국선언문의 16종 논리 오류와 누락된 핵심 쟁점을 한눈에 비추는 팩트·논리 검증실.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: `${SITE_URL}/`,
    siteName: "사각지대 검증실 · Blindspot Archive",
    title: "사각지대 검증실 — 기사·시국선언문의 논리 빈틈을 한눈에",
    description:
      "우열 없는 기준(민주주의 ⚖️ 헌법과 법률)으로 어디서 비약·이탈했는지, 무엇을 안 말했는지 시각화합니다.",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "사각지대 검증실 — 기사·시국선언문의 논리 빈틈을 한눈에",
    description:
      "우열 없는 기준(민주주의 ⚖️ 헌법과 법률)으로 뉴스·시국선언문의 논리 단절과 누락 쟁점을 비춥니다.",
    images: [shareImage.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${notoSerifKr.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f6f3ec] text-[#1a1917]">
        <AuthProvider>
          <HeaderNav />
          <main className="flex-1">{children}</main>
        </AuthProvider>
        <footer className="mt-16 border-t border-[#d8d0bf] bg-[#efeae0] py-8 text-xs text-[#5d574d]">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <p className="font-editorial text-sm font-semibold text-[#1a1917]">
                사각지대 검증실 · Blindspot Archive
              </p>
              <p className="mt-1">
                특정 진영의 결론을 강요하지 않고, 우열 없는 양대 기준(헌법과
                법률 · 민주주의 가치)에 비추어 모든 주장의 빈틈을 대칭적으로
                드러냅니다.
              </p>
            </div>
            <div className="font-mono text-[11px] text-[#756e62]">
              기준 시점: 2026년 12월 18일 공개 자료 (12개 큐레이션 문서)
              <details
                id="work-stats"
                hidden
                data-doc-paths={CURATED_DOCUMENTS.map(({ id }) => `/doc/${id}`).join(" ")}
                className="mt-2 max-w-xs font-sans text-xs text-[#4e4940]"
              >
                <summary className="cursor-pointer">방문 통계</summary>
                <p className="mt-2 leading-relaxed">
                  Cloudflare로 공개 페이지의 방문과 조회를 집계합니다. 분석 쿠키를 사용하지 않으며
                  입력한 주소와 본문은 통계에 보내지 않습니다.
                </p>
                <button type="button" className="mt-2 cursor-pointer underline underline-offset-2" />
                <span role="status" className="block" />
              </details>
            </div>
          </div>
        </footer>
        <Script src="/public-project-analytics.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
