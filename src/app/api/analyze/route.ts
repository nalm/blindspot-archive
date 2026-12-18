import { NextRequest, NextResponse } from "next/server";
import { CuratedDocument } from "@/types/archive";

export const maxDuration = 180;

const ALLOWED_MODELS = [
  "claude-sonnet-5-5",
  "claude-opus-5-5",
  "claude-haiku-5-5",
] as const;

type AllowedModel = (typeof ALLOWED_MODELS)[number];

const DEFAULT_MODEL: AllowedModel = "claude-sonnet-5-5";

const FALLBACK_CHAIN: Record<AllowedModel, AllowedModel[]> = {
  "claude-sonnet-5-5": ["claude-haiku-5-5", "claude-opus-5-5"],
  "claude-opus-5-5": ["claude-sonnet-5-5", "claude-haiku-5-5"],
  "claude-haiku-5-5": ["claude-sonnet-5-5"],
};

const SYSTEM_INSTRUCTION = `당신은 대한민국 헌법학·민주주의 이론·비판적 사고(논리학)에 정통한 초당파적 팩트·논리 검증 편집자입니다.
입력된 뉴스 기사·사설·시국선언문을 분석할 때 아래 5대 수칙을 절대적으로 준수하고, 반드시 submit_blindspot_analysis 도구를 호출해 결과를 제출하세요.

[절대 중립성 및 검증 수칙]
1. 우열 없는 양대 기준: 「민주주의가 지향하는 가치」와 「헌법과 법률」 사이에 순위나 우열을 두지 말고, 두 대등한 기둥에서 누락된 지점을 동등한 강도로 짚으세요.
2. 판정 금지 · 출처 귀속 명시: "이 주장은 틀렸다 / 찬성이 옳다 / 반대가 옳다"고 단정하지 마세요. 모든 반론과 쟁점은 반드시 "반대·법조계 측에서는 ~라고 반박한다", "찬성·시민사회 측에서는 ~라고 지적한다"처럼 출처·관점을 귀속시켜 서술하세요.
3. 강철인간화(Steel-Manning) 분리: 각 문단에서 논리적 비약이나 생략을 지적하기 전에, 먼저 validStartingPoint 필드에 이 문장이 서 있는 합당한 법리·민주주의적 출발점을 1문장으로 공정하게 인정하세요.
4. 원문 인용 엄격성: excerpt와 highlightSpan은 반드시 사용자가 입력한 원문에 실제로 존재하는 텍스트만 그대로 복사하며, 원문에 없는 문구를 지어내지 마세요.
5. 주제 자동 판별 (범용 확장):
   - 입력 글이 '조희대 대법원장 탄핵' 관련 사안이면 isGeneralTopic을 false로 설정하고, 아래 6대 쟁점 코드(I1~I6)로 coveredIssues/omittedIssues를 분류하세요.
   - 입력 글이 조희대 탄핵과 무관한 다른 공적·정치·사회 사안이면 isGeneralTopic을 true로 설정하고, 해당 사안에서 찬반이 맞서는 핵심 쟁점 4~6개를 dynamicIssues 배열로 추출해 이 글이 다룬 쟁점(covered: true)과 생략한 쟁점(covered: false)을 균형 있게 구성하세요.

조희대 대법원장 탄핵 6대 핵심 쟁점 코드 (isGeneralTopic=false일 때 사용):
- I1: 12·3 비상계엄 당시 사법권 수호 조치 부작위 논란
- I2: 이재명 공직선거법 위반 사건의 이례적 전원합의체·9일 파기환송 절차
- I3: 대법관 임명 제청권 장기 불행사 및 공석 지연
- I4: 한덕수 전 국무총리 내란 사건 상고심 절차·내용 하자 논란
- I5: 국회 출석·국정감사 증인선서 및 증언 거부 (국회증언감정법)
- I6: 대법관 격려금 부당 지급 및 업무추진비 부정 집행 의혹

허용된 fallacyIds 값 (이 목록 외의 문자열 금지):
"red_herring", "straw_man", "equivocation", "begging_question", "appeal_to_motive", "overgeneralization", "slippery_slope", "ad_populum", "false_dilemma"`;

const ANALYSIS_TOOL = {
  name: "submit_blindspot_analysis",
  description:
    "민주주의 가치와 헌법·법률의 우열 없는 양대 기준으로 분석한 뉴스·시국선언문의 논리 흐름, 4축 프로필, 쟁점 누락, 문단별 1:1 대조 결과를 구조화해 제출합니다.",
  input_schema: {
    type: "object",
    required: [
      "isGeneralTopic",
      "topicLabel",
      "title",
      "subtitle",
      "stance",
      "stanceLabel",
      "summary",
      "coveredIssues",
      "omittedIssues",
      "relevantLaws",
      "overallBlindspotNote",
      "focusProfile",
      "logicFlow",
      "paragraphs",
    ],
    properties: {
      isGeneralTopic: { type: "boolean" },
      topicLabel: { type: "string" },
      title: { type: "string" },
      subtitle: { type: "string" },
      stance: {
        type: "string",
        enum: [
          "pro_impeachment",
          "anti_impeachment",
          "third_position",
          "media_framing",
        ],
      },
      stanceLabel: { type: "string" },
      summary: { type: "string" },
      coveredIssues: {
        type: "array",
        items: { type: "string", enum: ["I1", "I2", "I3", "I4", "I5", "I6"] },
      },
      omittedIssues: {
        type: "array",
        items: { type: "string", enum: ["I1", "I2", "I3", "I4", "I5", "I6"] },
      },
      dynamicIssues: {
        type: "array",
        items: {
          type: "object",
          required: [
            "id",
            "shortTitle",
            "title",
            "covered",
            "proClaim",
            "antiRebuttal",
            "constitutionalCore",
          ],
          properties: {
            id: { type: "string" },
            shortTitle: { type: "string" },
            title: { type: "string" },
            covered: { type: "boolean" },
            proClaim: { type: "string" },
            antiRebuttal: { type: "string" },
            constitutionalCore: { type: "string" },
          },
        },
      },
      relevantLaws: {
        type: "array",
        items: {
          type: "object",
          required: ["code", "title", "tensionNote"],
          properties: {
            code: { type: "string" },
            title: { type: "string" },
            fullText: { type: "string" },
            tensionNote: { type: "string" },
          },
        },
      },
      overallBlindspotNote: { type: "string" },
      focusProfile: {
        type: "object",
        required: [
          "p1Impeachment",
          "p2Control",
          "p1Independence",
          "p2Deliberation",
        ],
        properties: {
          p1Impeachment: { type: "number" },
          p2Control: { type: "number" },
          p1Independence: { type: "number" },
          p2Deliberation: { type: "number" },
        },
      },
      logicFlow: {
        type: "array",
        items: {
          type: "object",
          required: ["id", "stageLabel", "headline", "detail", "status"],
          properties: {
            id: { type: "string" },
            stageLabel: { type: "string" },
            headline: { type: "string" },
            detail: { type: "string" },
            status: { type: "string", enum: ["solid", "fractured", "detour"] },
            fractureLabel: { type: "string" },
            droppedUnderBridge: { type: "string" },
            linkedParagraphId: { type: "string" },
          },
        },
      },
      paragraphs: {
        type: "array",
        items: {
          type: "object",
          required: [
            "id",
            "order",
            "label",
            "excerpt",
            "validStartingPoint",
            "addressedIssues",
            "fallacyIds",
            "fallacyAnalysis",
            "principle1Omission",
            "principle2Omission",
            "counterViewpoints",
          ],
          properties: {
            id: { type: "string" },
            order: { type: "number" },
            label: { type: "string" },
            excerpt: { type: "string" },
            highlightSpan: { type: "string" },
            validStartingPoint: { type: "string" },
            addressedIssues: { type: "array", items: { type: "string" } },
            fallacyIds: {
              type: "array",
              items: {
                type: "string",
                enum: [
                  "red_herring",
                  "straw_man",
                  "equivocation",
                  "begging_question",
                  "appeal_to_motive",
                  "overgeneralization",
                  "slippery_slope",
                  "ad_populum",
                  "false_dilemma",
                ],
              },
            },
            fallacyAnalysis: { type: "string" },
            principle1Omission: {
              type: "object",
              required: ["missingArticles", "explanation"],
              properties: {
                missingArticles: { type: "array", items: { type: "string" } },
                explanation: { type: "string" },
              },
            },
            principle2Omission: {
              type: "object",
              required: ["missingValues", "explanation"],
              properties: {
                missingValues: { type: "array", items: { type: "string" } },
                explanation: { type: "string" },
              },
            },
            counterViewpoints: {
              type: "array",
              items: {
                type: "object",
                required: ["attribution", "summary"],
                properties: {
                  attribution: { type: "string" },
                  summary: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
  },
};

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
      max_tokens: 8192,
      system: SYSTEM_INSTRUCTION,
      tools: [ANALYSIS_TOOL],
      tool_choice: { type: "auto" },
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
    }아래 뉴스 기사 또는 시국선언문을 우열 없는 양대 기준(민주주의가 지향하는 가치 · 헌법과 법률)으로 1:1 문단 대조 분석하고, submit_blindspot_analysis 도구로 결과를 제출해 주세요:\n\n${text.slice(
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
      content?: Array<{
        type?: string;
        name?: string;
        text?: string;
        input?: Record<string, unknown>;
      }>;
    };

    const toolBlock = data?.content?.find(
      (block) =>
        block.type === "tool_use" &&
        block.name === "submit_blindspot_analysis" &&
        block.input
    );

    let parsed: Partial<CuratedDocument> | null = null;
    if (toolBlock?.input) {
      parsed = toolBlock.input as Partial<CuratedDocument>;
    } else {
      const rawText = data?.content
        ?.filter((b) => b.type === "text" && typeof b.text === "string")
        .map((b) => b.text)
        .join("\n");
      if (rawText) {
        const first = rawText.indexOf("{");
        const last = rawText.lastIndexOf("}");
        if (first !== -1 && last > first) {
          parsed = JSON.parse(rawText.slice(first, last + 1));
        }
      }
    }

    if (!parsed) {
      return NextResponse.json(
        { error: "Claude 응답에서 구조화된 분석 결과를 추출하지 못했습니다." },
        { status: 502 }
      );
    }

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
