import { NextRequest, NextResponse } from "next/server";
import { CuratedDocument } from "@/types/archive";

export const maxDuration = 60;

const ALLOWED_MODELS = [
  "claude-opus-5-5",
  "claude-sonnet-5-5",
  "claude-haiku-5-5",
] as const;

type AllowedModel = (typeof ALLOWED_MODELS)[number];

const DEFAULT_MODEL: AllowedModel = "claude-opus-5-5";

const FALLBACK_CHAIN: Record<AllowedModel, AllowedModel[]> = {
  "claude-opus-5-5": ["claude-sonnet-5-5", "claude-haiku-5-5"],
  "claude-sonnet-5-5": ["claude-haiku-5-5"],
  "claude-haiku-5-5": ["claude-sonnet-5-5"],
};

const SYSTEM_INSTRUCTION = `당신은 대한민국 헌법학·민주주의 이론·비판적 사고(논리학)에 정통한 초당파적 팩트·논리 검증 편집자입니다.
입력된 뉴스 기사·사설·시국선언문을 분석할 때 아래 5대 수칙을 절대적으로 준수하세요.

[절대 중립성 및 검증 수칙]
1. 우열 없는 양대 기준: 「민주주의가 지향하는 가치」와 「헌법과 법률」 사이에 순위나 우열을 두지 말고, 두 대등한 기둥에서 누락된 지점을 동등한 강도로 짚으세요.
2. 판정 금지 · 출처 귀속 명시: "이 주장은 틀렸다 / 찬성이 옳다 / 반대가 옳다"고 단정하지 마세요. 모든 반론과 쟁점은 반드시 "반대·법조계 측에서는 ~라고 반박한다", "찬성·시민사회 측에서는 ~라고 지적한다"처럼 출처·관점을 귀속시켜 서술하세요.
3. 강철인간화(Steel-Manning) 분리: 각 문단에서 논리적 비약이나 생략을 지적하기 전에, 먼저 validStartingPoint 필드에 이 문장이 서 있는 합당한 법리·민주주의적 출발점을 1문장으로 공정하게 인정하세요.
4. 원문 인용 엄격성: excerpt와 highlightSpan은 반드시 사용자가 입력한 원문에 실제로 존재하는 텍스트만 그대로 복사하며, 원문에 없는 문구를 지어내지 마세요.
5. 주제 자동 판별 (범용 확장):
   - 입력 글이 '조희대 대법원장 탄핵' 관련 사안이면 isGeneralTopic을 false로 설정하고, 아래 조희대 탄핵 6대 쟁점 코드(I1~I6)로 coveredIssues/omittedIssues를 분류하세요.
   - 입력 글이 조희대 탄핵과 무관한 다른 공적·정치·사회 사안이면 isGeneralTopic을 true로 설정하고, 해당 사안에서 찬반이 맞서는 핵심 쟁점 4~6개를 dynamicIssues 배열로 추출해 이 글이 다룬 쟁점(covered: true)과 생략한 쟁점(covered: false)을 균형 있게 구성하세요.

조희대 대법원장 탄핵 6대 핵심 쟁점 코드 (isGeneralTopic=false일 때 사용):
- I1: 12·3 비상계엄 당시 사법권 수호 조치 부작위 논란
- I2: 이재명 공직선거법 위반 사건의 이례적 전원합의체·9일 파기환송 절차
- I3: 대법관 임명 제청권 장기 불행사 및 공석 지연
- I4: 한덕수 전 국무총리 내란 사건 상고심 절차·내용 하자 논란
- I5: 국회 출석·국정감사 증인선서 및 증언 거부 (국회증언감정법)
- I6: 대법관 격려금 부당 지급 및 업무추진비 부정 집행 의혹

허용된 fallacyIds 값 (이 목록 외의 문자열 금지):
"red_herring", "straw_man", "equivocation", "begging_question", "appeal_to_motive", "overgeneralization", "slippery_slope", "ad_populum", "false_dilemma"

반드시 아래 JSON 스키마만 출력하세요. 마크다운 코드 펜스(\`\`\`)나 앞뒤 설명 문장 없이 순수 JSON 객체({ ... })만 응답하세요:
{
  "isGeneralTopic": false,
  "topicLabel": "사안 주제명 (예: 조희대 대법원장 탄핵 또는 입력 기사의 핵심 공적 의제)",
  "title": "입력 텍스트의 중립적 요약 제목",
  "subtitle": "핵심 논지 한 줄 요약",
  "stance": "pro_impeachment" | "anti_impeachment" | "third_position" | "media_framing",
  "stanceLabel": "추정 입장 라벨 (예: 탄핵 찬성 성향 / 찬성 입장 / 비판 입장 / 복합 비판 / 언론 보도)",
  "summary": "2문장 이내의 건조하고 중립적인 요약",
  "coveredIssues": ["I1"],
  "omittedIssues": ["I3"],
  "dynamicIssues": [
    {
      "id": "D1",
      "shortTitle": "6자 이내 짧은 쟁점명",
      "title": "핵심 쟁점 한 줄 제목",
      "covered": true,
      "proClaim": "이 쟁점에 대한 찬성/문제제기 측 논리",
      "antiRebuttal": "이 쟁점에 대한 반대/방어 측 논리",
      "constitutionalCore": "헌법·법률 또는 민주주의 가치의 핵심 충돌 지점"
    }
  ],
  "relevantLaws": [
    {
      "code": "헌법 제65조 (또는 이 사안과 직결된 헌법·법률 조항명)",
      "title": "조항 핵심 제목",
      "fullText": "조항 원문 요지 (정확히 아는 헌법·법률 조항일 때만 기입, 불확실하면 빈 문자열)",
      "tensionNote": "이 글과 관련해 해당 조항이 어떻게 쟁점이 되는지 1~2문장"
    }
  ],
  "overallBlindspotNote": "이 글만 읽었을 때 독자가 놓치기 쉬운 핵심 사각지대 2~3문장",
  "focusProfile": {
    "p1Impeachment": 0~100 숫자 (헌법·법률상 책임 추궁·통제 언급 비중),
    "p2Control": 0~100 숫자 (민주적 통제·공적 신뢰 언급 비중),
    "p1Independence": 0~100 숫자 (헌법상 독립·권리 보호·재량 존중 언급 비중),
    "p2Deliberation": 0~100 숫자 (숙의 절차·다원성·권력 절제 언급 비중)
  },
  "logicFlow": [
    {
      "id": "ai-f1",
      "stageLabel": "1. 출발 전제",
      "headline": "25자 이내의 짧고 선명한 핵심 명제",
      "detail": "1~2문장 중립 설명",
      "status": "solid" | "fractured" | "detour",
      "fractureLabel": "오류나 비약이 있을 때만 예: ⚡ 애매어의 오류",
      "droppedUnderBridge": "이 단계에서 생략된 법조문이나 반론(있을 때만, 45자 이내)",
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
      "validStartingPoint": "강철인간화: 이 문단이 의지하는 합당한 법리·민주주의 출발점 1문장",
      "addressedIssues": ["I1"],
      "fallacyIds": ["equivocation"],
      "fallacyAnalysis": "정확히 어느 지점에서 논리적 비약·생략·프레이밍이 발생하는지 중립적 분석",
      "principle1Omission": {
        "missingArticles": ["헌법 제65조", "헌법 제103조"],
        "explanation": "헌법과 법률 관점에서 이 문단이 생략한 법조문·법리·사실관계"
      },
      "principle2Omission": {
        "missingValues": ["숙의 민주주의"],
        "explanation": "민주주의 가치 관점에서 이 문단이 생략한 가치 긴장"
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

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return candidate.slice(firstBrace, lastBrace + 1);
  }
  return candidate;
}

async function callClaudeModel(
  model: string,
  apiKey: string,
  userPrompt: string
) {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0.1,
      system: SYSTEM_INSTRUCTION,
      messages: [
        {
          role: "user",
          content: userPrompt,
        },
      ],
    }),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      text?: string;
      title?: string;
      apiKey?: string;
      model?: string;
    };

    const text = body.text?.trim();
    if (!text || text.length < 30) {
      return NextResponse.json(
        { error: "분석할 텍스트를 30자 이상 입력해 주세요." },
        { status: 400 }
      );
    }

    const resolvedKey = body.apiKey?.trim() || process.env.ANTHROPIC_API_KEY;
    if (!resolvedKey) {
      return NextResponse.json(
        {
          error:
            "Claude(Anthropic) API 키가 설정되어 있지 않습니다. Vercel 환경변수(ANTHROPIC_API_KEY)를 설정하거나 개인 API 키를 입력해 주세요.",
        },
        { status: 400 }
      );
    }

    const envDefault = process.env.ANTHROPIC_MODEL as AllowedModel | undefined;
    const requestedModel: AllowedModel = ALLOWED_MODELS.includes(
      body.model as AllowedModel
    )
      ? (body.model as AllowedModel)
      : envDefault && ALLOWED_MODELS.includes(envDefault)
        ? envDefault
        : DEFAULT_MODEL;

    const candidateModels: AllowedModel[] = [
      requestedModel,
      ...FALLBACK_CHAIN[requestedModel],
    ];

    const userPrompt = `${
      body.title ? `제목: ${body.title}\n\n` : ""
    }아래 뉴스 기사 또는 시국선언문을 우열 없는 양대 기준(민주주의가 지향하는 가치 · 헌법과 법률)으로 1:1 문단 대조 분석하고, 요청된 순수 JSON 객체만 출력해 주세요:\n\n${text.slice(
      0,
      8000
    )}`;

    let finalRes: Response | null = null;
    let usedModel: string = requestedModel;
    let lastErrText = "";

    for (const candidate of candidateModels) {
      const res = await callClaudeModel(candidate, resolvedKey, userPrompt);
      if (res.ok) {
        finalRes = res;
        usedModel = candidate;
        break;
      }
      lastErrText = await res.text();
      if (
        res.status !== 404 &&
        res.status !== 429 &&
        res.status !== 503 &&
        res.status !== 529
      ) {
        return NextResponse.json(
          {
            error: `Claude API 호출에 실패했습니다 (HTTP ${res.status}, 모델: ${candidate}). API 키 유효성 또는 잔액을 확인해 주세요.`,
            detail: lastErrText.slice(0, 300),
          },
          { status: 502 }
        );
      }
    }

    if (!finalRes) {
      return NextResponse.json(
        {
          error: `요청한 Claude 모델(${candidateModels.join(" → ")}) 호출에 실패했습니다. API 키 권한 또는 할당량을 확인해 주세요.`,
          detail: lastErrText.slice(0, 300),
        },
        { status: 502 }
      );
    }

    const data = (await finalRes.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const rawText = data?.content
      ?.filter((block) => block.type === "text" && typeof block.text === "string")
      .map((block) => block.text)
      .join("\n");

    if (!rawText) {
      return NextResponse.json(
        { error: "Claude 응답에서 텍스트 결과를 추출하지 못했습니다." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(extractJsonObject(rawText));

    const normalized: CuratedDocument = {
      id: "custom-ai-result",
      isGeneralTopic: Boolean(parsed.isGeneralTopic),
      topicLabel: parsed.topicLabel || undefined,
      title: parsed.title || body.title || "사용자 입력 문서 Claude 정밀 분석",
      subtitle:
        parsed.subtitle ||
        "민주주의 가치와 헌법·법률 기준 Claude 1:1 문단 대조 결과",
      stance: parsed.stance || "media_framing",
      stanceLabel: parsed.stanceLabel || `Claude 정밀 분석 (${usedModel})`,
      author: "사용자 입력 원문",
      date: new Date().toISOString().slice(0, 10).replace(/-/g, "."),
      sourceNote: `사용자가 입력한 텍스트를 ${usedModel} 모델로 구조화한 결과입니다. 최종 사실관계는 1차 원문과 대조해 확인하세요.`,
      summary: parsed.summary || "",
      coveredIssues: Array.isArray(parsed.coveredIssues)
        ? parsed.coveredIssues
        : [],
      omittedIssues: Array.isArray(parsed.omittedIssues)
        ? parsed.omittedIssues
        : [],
      dynamicIssues: Array.isArray(parsed.dynamicIssues)
        ? parsed.dynamicIssues
        : undefined,
      relevantLaws: Array.isArray(parsed.relevantLaws)
        ? parsed.relevantLaws
        : undefined,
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

    return NextResponse.json({
      document: normalized,
      usedModel,
      requestedModel,
      fellBack: usedModel !== requestedModel,
    });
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
