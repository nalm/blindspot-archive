import { NextRequest, NextResponse } from "next/server";
import { CuratedDocument } from "@/types/archive";

const SYSTEM_INSTRUCTION = `당신은 대한민국 헌법과 민주주의 원리에 기반한 중립적 팩트·논리 검증 편집자입니다.
어느 정파나 진영의 편을 들지 말고, 입력된 뉴스 기사나 시국선언문이 제1원칙(헌법과 법률)과 제2원칙(민주주의가 지향하는 가치) 관점에서 무엇을 말하고 무엇을 놓치고 있는지(논점 이탈, 허수아비 공격, 애매어의 오류, 논점 선취, 동기 추궁, 과잉 일반화, 미끄러운 비탈길, 다수 호소, 흑백논리) 1:1 문단 대조 형식으로 해부하세요.

6대 핵심 쟁점 코드:
- I1: 12·3 비상계엄 당시 사법권 수호 조치 부작위 논란
- I2: 이재명 공직선거법 위반 사건의 이례적 전원합의체·9일 파기환송 절차
- I3: 대법관 임명 제청권 장기 불행사 및 공석 지연
- I4: 한덕수 전 국무총리 내란 사건 상고심 절차·내용 하자 논란
- I5: 국회 출석·국정감사 증인선서 및 증언 거부 (국회증언감정법)
- I6: 대법관 격려금 부당 지급 및 업무추진비 부정 집행 의혹

허용된 fallacyIds 값 (이 목록 외의 문자열 금지):
"red_herring", "straw_man", "equivocation", "begging_question", "appeal_to_motive", "overgeneralization", "slippery_slope", "ad_populum", "false_dilemma"

반드시 아래 JSON 스키마만 출력하세요 (마크다운 펜스 없이 순수 JSON):
{
  "title": "입력 텍스트의 요약 제목",
  "subtitle": "핵심 논지 한 줄 요약",
  "stance": "pro_impeachment" | "anti_impeachment" | "third_position" | "media_framing",
  "stanceLabel": "추정 입장 라벨 (예: 탄핵 찬성 성향 / 탄핵 반대 성향 / 복합 비판 / 언론 보도)",
  "summary": "2문장 이내의 중립적 요약",
  "coveredIssues": ["I1", ...],
  "omittedIssues": ["I3", ...],
  "overallBlindspotNote": "이 글만 읽었을 때 독자가 놓치기 쉬운 핵심 사각지대 2~3문장",
  "focusProfile": {
    "p1Impeachment": 0~100 숫자 (헌법 제65조·위법 책임 언급 비중),
    "p2Control": 0~100 숫자 (민주적 통제·사법 신뢰 언급 비중),
    "p1Independence": 0~100 숫자 (헌법 제103조·재판 독립 언급 비중),
    "p2Deliberation": 0~100 숫자 (숙의 절차·삼권분립 절제 언급 비중)
  },
  "logicFlow": [
    {
      "id": "ai-f1",
      "stageLabel": "1. 출발 전제",
      "headline": "짧은 핵심 명제",
      "detail": "1문장 설명",
      "status": "solid" | "fractured" | "detour",
      "fractureLabel": "오류나 비약이 있을 때만 예: ⚡ 애매어의 오류",
      "droppedUnderBridge": "이 단계에서 생략된 법조문이나 반론(있을 때만)",
      "linkedParagraphId": "ai-p1"
    }
  ],
  "paragraphs": [
    {
      "id": "ai-p1",
      "order": 1,
      "label": "문단 소제목",
      "excerpt": "입력된 원문 문단 그대로",
      "highlightSpan": "오류나 비약이 두드러진 원문 내 정확한 부분 문자열(없으면 빈 문자열)",
      "addressedIssues": ["I1"],
      "fallacyIds": ["equivocation"],
      "fallacyAnalysis": "포착된 논리적 오류 또는 프레이밍에 대한 중립적 분석",
      "principle1Omission": {
        "missingArticles": ["헌법 제65조", "헌법 제103조"],
        "explanation": "제1원칙(헌법과 법률) 관점에서 이 문단이 생략한 법조문·법리·사실관계"
      },
      "principle2Omission": {
        "missingValues": ["가치 3 · 숙의 민주주의"],
        "explanation": "제2원칙(민주주의 가치) 관점에서 이 문단이 생략한 가치 긴장"
      },
      "counterViewpoints": [
        {
          "attribution": "상대 측 또는 제3입장 주체 명시",
          "summary": "이 문단에 대해 제기되는 핵심 반론"
        }
      ]
    }
  ]
}`;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      text?: string;
      title?: string;
      apiKey?: string;
    };

    const text = body.text?.trim();
    if (!text || text.length < 30) {
      return NextResponse.json(
        { error: "분석할 텍스트를 30자 이상 입력해 주세요." },
        { status: 400 }
      );
    }

    const resolvedKey = process.env.GEMINI_API_KEY || body.apiKey?.trim();
    if (!resolvedKey) {
      return NextResponse.json(
        {
          error:
            "Gemini API 키가 설정되어 있지 않습니다. 서버 환경변수(GEMINI_API_KEY)를 설정하거나 아래 입력란에 임시 API 키를 넣어주세요. (로컬 규칙 점검은 API 키 없이 즉시 이용 가능합니다.)",
        },
        { status: 400 }
      );
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      resolvedKey
    )}`;

    const userPrompt = `${
      body.title ? `제목: ${body.title}\n\n` : ""
    }아래 뉴스 기사 또는 시국선언문을 제1원칙(헌법과 법률)과 제2원칙(민주주의 가치)으로 1:1 문단 대조 분석해 주세요:\n\n${text.slice(
      0,
      8000
    )}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        {
          error: `Gemini API 호출에 실패했습니다 (HTTP ${res.status}). API 키 유효성 또는 할당량을 확인해 주세요.`,
          detail: errText.slice(0, 300),
        },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawJsonText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawJsonText) {
      return NextResponse.json(
        { error: "AI 응답에서 구조화된 JSON 결과를 추출하지 못했습니다." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawJsonText);

    const normalized: CuratedDocument = {
      id: "custom-ai-result",
      title: parsed.title || body.title || "사용자 입력 문서 AI 정밀 분석",
      subtitle:
        parsed.subtitle ||
        "제1원칙(헌법·법률)과 제2원칙(민주주의 가치) 기준 AI 1:1 문단 대조 결과",
      stance: parsed.stance || "media_framing",
      stanceLabel: parsed.stanceLabel || "AI 정밀 분석",
      author: "사용자 입력 원문",
      date: new Date().toISOString().slice(0, 10).replace(/-/g, "."),
      sourceNote:
        "사용자가 직접 붙여넣은 텍스트를 Gemini AI가 구조화한 결과입니다. 최종 사실관계는 1차 원문과 대조해 확인하세요.",
      summary: parsed.summary || "",
      coveredIssues: Array.isArray(parsed.coveredIssues)
        ? parsed.coveredIssues
        : [],
      omittedIssues: Array.isArray(parsed.omittedIssues)
        ? parsed.omittedIssues
        : [],
      overallBlindspotNote: parsed.overallBlindspotNote || "",
      recommendedCounterDocId: "doc-minbyun-pspd",
      focusProfile: parsed.focusProfile || {
        p1Impeachment: 50,
        p2Control: 50,
        p1Independence: 50,
        p2Deliberation: 50,
      },
      logicFlow: Array.isArray(parsed.logicFlow) ? parsed.logicFlow : [],
      paragraphs: Array.isArray(parsed.paragraphs) ? parsed.paragraphs : [],
    };

    return NextResponse.json({ document: normalized });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `분석 처리 중 오류가 발생했습니다: ${err.message}`
            : "알 수 없는 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
