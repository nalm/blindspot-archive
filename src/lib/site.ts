import type { Metadata } from "next";

export const SITE_URL = "https://impeach.nalm.info";
export const shareImage = {
  url: "/images/og-image.png",
  width: 1200,
  height: 630,
  alt: "사각지대 검증실 — 민주주의와 헌법과 법률 기준, 16종 논리 단절과 6대 쟁점",
};

export function pageMetadata(path: string, name: string, description: string): Metadata {
  const url = new URL(path, SITE_URL).href;
  const title = `${name} | 사각지대 검증실`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: "사각지대 검증실 · Blindspot Archive",
      url,
      title,
      description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}
