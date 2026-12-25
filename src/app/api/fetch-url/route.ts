import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";

function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower === "[::1]"
  ) {
    return true;
  }
  // Block IPv4 private/loopback/link-local ranges
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function extractArticleFromHtml(html: string): {
  title: string;
  paragraphs: string[];
} {
  // Title from og:title or <title>
  const ogTitleMatch =
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(
      html
    ) ||
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i.exec(
      html
    );
  const titleTagMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = stripTags(ogTitleMatch?.[1] || titleTagMatch?.[1] || "");

  // Remove noisy structural blocks
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ");

  // Prefer <article> or <main> if present and substantial
  const articleMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(cleaned);
  const mainMatch = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(cleaned);
  const scope =
    articleMatch && articleMatch[1].length > 300
      ? articleMatch[1]
      : mainMatch && mainMatch[1].length > 300
        ? mainMatch[1]
        : cleaned;

  // Collect readable paragraphs from <p> tags
  const paragraphs: string[] = [];
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = pRegex.exec(scope)) !== null) {
    const text = stripTags(match[1]);
    if (text.length >= 25 && !paragraphs.includes(text)) {
      paragraphs.push(text);
    }
  }

  // Fallback for Korean news portals that use <div> or <br> inside article body
  if (paragraphs.length < 2) {
    const brSplit = scope
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(div|li|h[1-6]|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, " ");
    const lines = decodeHtmlEntities(brSplit)
      .split(/\n+/)
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter((l) => l.length >= 35);
    for (const line of lines.slice(0, 25)) {
      if (!paragraphs.includes(line)) paragraphs.push(line);
    }
  }

  return {
    title,
    paragraphs: paragraphs.slice(0, 20),
  };
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = getSessionFromRequest(request);
    if (!sessionUser) {
      return NextResponse.json(
        {
          error: "‘빈틈 비추기’ URL 불러오기는 Google 로그인 후 이용할 수 있습니다.",
          code: "AUTH_REQUIRED",
        },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { url?: string };
    const rawUrl = body.url?.trim();
    if (!rawUrl) {
      return NextResponse.json(
        { error: "분석할 기사나 시국선언문의 URL을 입력해 주세요." },
        { status: 400 }
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(
        rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
          ? rawUrl
          : `https://${rawUrl}`
      );
    } catch {
      return NextResponse.json(
        { error: "올바른 URL 형식이 아닙니다. (예: https://...)" },
        { status: 400 }
      );
    }

    if (
      (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") ||
      isDisallowedHost(parsedUrl.hostname)
    ) {
      return NextResponse.json(
        { error: "공개 웹 주소(http/https)만 불러올 수 있습니다." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    let res: Response;
    try {
      res = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; BlindspotArchive/1.0; +https://localhost)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
          "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.5",
        },
        redirect: "follow",
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          error: `해당 페이지를 불러올 수 없습니다 (HTTP ${res.status}). 본문을 복사해 '텍스트 직접 넣기'로 점검해 보세요.`,
        },
        { status: 422 }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/") && !contentType.includes("xml")) {
      return NextResponse.json(
        {
          error:
            "HTML 또는 텍스트 문서가 아닙니다. 기사 본문을 복사해 '텍스트 직접 넣기'로 점검해 보세요.",
        },
        { status: 422 }
      );
    }

    const html = await res.text();
    const { title, paragraphs } = extractArticleFromHtml(html);

    if (paragraphs.length === 0) {
      return NextResponse.json(
        {
          error:
            "이 페이지는 스크립트 렌더링 또는 접근 제한으로 본문을 자동 추출하지 못했습니다. 본문을 복사해 '텍스트 직접 넣기'에 붙여넣어 주세요.",
        },
        { status: 422 }
      );
    }

    const combinedText = paragraphs.join("\n\n").slice(0, 6000);

    return NextResponse.json({
      url: parsedUrl.toString(),
      hostname: parsedUrl.hostname,
      title: title || parsedUrl.hostname,
      text: combinedText,
      paragraphCount: paragraphs.length,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: isAbort
          ? "페이지 응답 시간이 초과되었습니다. 본문을 복사해 '텍스트 직접 넣기'로 점검해 보세요."
          : "URL을 불러오는 중 오류가 발생했습니다. 본문을 복사해 '텍스트 직접 넣기'로 점검해 보세요.",
      },
      { status: 500 }
    );
  }
}
