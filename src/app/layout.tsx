import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import HeaderNav from "@/components/HeaderNav";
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
  title: "사각지대 검증실 | 조희대 대법원장 탄핵 논리·누락 아카이브",
  description:
    "우열 없는 양대 기준(헌법과 법률 · 민주주의 가치)으로 뉴스와 시국선언문이 놓치고 있는 사실관계·법조문·논리적 오류를 시각화하는 팩트·논리 검증실.",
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
        <HeaderNav />
        <main className="flex-1">{children}</main>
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
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
