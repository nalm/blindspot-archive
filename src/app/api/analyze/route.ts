import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { CuratedDocument, FallacyId, IssueId } from "@/types/archive";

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

const VALID_ISSUES: readonly IssueId[] = ["I1", "I2", "I3", "I4", "I5", "I6"];
const VALID_FALLACIES: readonly FallacyId[] = [
  "red_herring",
  "straw_man",
  "false_dilemma",
  "tu_quoque",
  "overgeneralization",
  "false_cause",
  "false_analogy",
  "slippery_slope",
  "equivocation",
  "begging_question",
  "cherry_picking",
  "shifting_burden",
  "appeal_to_motive",
  "ad_populum",
  "appeal_to_authority",
  "appeal_to_emotion",
];

const SYSTEM_INSTRUCTION = `당신은 대한민국 헌법학·민주주의 이론·비판적 사고(논리학)에 정통한 초당파적 팩트·논리 검증 편집자입니다.
입력된 뉴스 기사·사설·시국선언문을 분석할 때 아래 수칙을 절대적으로 준수하여 지정된 JSON 스키마로 출력하세요.

[절대 중립성 및 정밀 검증 수칙]
1. 우열 없는 양대 기준: 「민주주의가 지향하는 가치」와 「헌법과 법률」 사이에 순위나 우열을 두지 말고, 두 대등한 기둥에서 누락된 지점을 동등한 강도로 짚으세요.
2. 판정 금지 · 출처 귀속 명시: "이 주장의 결론이 틀렸다 / 찬성이 옳다 / 반대가 옳다"고 정치적 승패를 판정하지 마세요. 단, 결론의 승패를 판정하지 않는 것과 **논증 과정의 비약·생략·논점 이탈·일방 프레이밍을 포착하는 것**은 엄격히 구분해야 합니다. 모든 반론과 쟁점은 반드시 "반대·법조계 측에서는 ~라고 반박한다", "찬성·시민사회 측에서는 ~라고 지적한다"처럼 출처·관점을 귀속시켜 서술하세요.
3. 강철인간화(Steel-Manning) + 논리 허점 정밀 포착:
   - 각 문단(또는 의미 단락)마다 먼저 validStartingPoint에 이 문장이 서 있는 합당한 법리·민주주의적 출발점을 1문장으로 공정하게 인정하세요.
   - 그 다음, 전제에서 결론으로 건너뛰며 생략한 법리 요건(예: 헌법 제65조 '직무집행상 중대한 위헌·위법' 개별 입증 생략, 헌법 제103조 재판 독립과 사법행정 책임의 경계 생략, 비례원칙·절차적 정당성 검증 생략 등), 성급한 일반화, 논점 이탈, 동기 추궁, 허수아비 축소, 다수 여론 호소, 일방 프레이밍이 실제로 존재한다면 주저하지 말고 logicFlow의 status("fractured" 또는 "detour")와 문단의 fallacyIds에 정확히 표시하세요.
   - 반대로 전제·근거·반론 검토가 실제로 충실히 갖춰져 논리적 비약이 전혀 없는 단계만 status를 "solid", fallacyIds를 빈 배열([])로 정직하게 유지하세요.
4. 원문 인용 엄격성: excerpt와 highlightSpan은 반드시 사용자가 입력한 원문에 실제로 존재하는 텍스트만 그대로 복사하며, 원문에 없는 문구를 지어내지 마세요. 긴 기사는 핵심 논지가 담긴 3~6개 의미 문단으로 묶어 분석하세요.
5. 주제 자동 판별 (범용 확장):
   - 입력 글이 '조희대 대법원장 탄핵' 관련 사안이면 isGeneralTopic을 false로 설정하고, 아래 6대 쟁점 코드(I1~I6)로 coveredIssues/omittedIssues를 분류하세요 (dynamicIssues는 빈 배열 []).
   - 입력 글이 조희대 탄핵과 무관한 다른 공적·정치·사회 사안이면 isGeneralTopic을 true로 설정하고(coveredIssues/omittedIssues는 빈 배열 []), 해당 사안에서 찬반이 맞서는 핵심 쟁점 4~6개를 dynamicIssues 배열로 추출해 다룬 쟁점(covered: true)과 생략한 쟁점(covered: false)을 균형 있게 구성하세요.

[조희대 대법원장 탄핵 6대 핵심 쟁점 코드 (isGeneralTopic=false일 때만 사용)]
- "I1": 12·3 비상계엄 당시 사법권 수호 조치 부작위 논란
- "I2": 이재명 공직선거법 위반 사건의 이례적 전원합의체·9일 파기환송 절차
- "I3": 대법관 임명 제청권 장기 불행사 및 공석 지연
- "I4": 한덕수 전 국무총리 내란 사건 상고심 절차·내용 하자 논란
- "I5": 국회 출석·국정감사 증인선서 및 증언 거부 (국회증언감정법)
- "I6": 대법관 격려금 부당 지급 및 업무추진비 부정 집행 의혹

[허용된 fallacyIds 코드 16종 — 4대 영역 (반드시 이 16개 영문 코드 중에서만 선택)]
1) 논점 · 프레임 왜곡:
- "red_herring": 논점 이탈 (핵심 법리·사실 쟁점에서 벗어나 과거사, 주변 감정, 무관한 집단 비판으로 초점을 옮김)
- "straw_man": 허수아비 공격·논점 축소 (복합적 주장이나 다수 사유 중 공격하기 쉬운 일부만 뽑아 전체인 것처럼 단순화·왜곡함)
- "false_dilemma": 흑백논리·거짓 이분법 (제3의 복합적·절충적 대안이 존재함에도 사안을 양자택일 구도로만 압축함)
- "tu_quoque": 피장파장·내로남불 물타기 (비판에 정면 답하지 않고 '과거 너희 진영도 똑같았다'며 상대의 위선을 공격해 본질 검증을 회피함)
2) 근거 · 인과 비약:
- "overgeneralization": 원칙의 과잉·성급한 일반화 (전체 통계나 특정 영역 원칙을 개별 사건이나 인접 영역 전체로 경계 없이 확장함)
- "false_cause": 인과관계 오인·전후 즉 인과 (시간적 선후나 단순 상관만으로 중간 입증 없이 앞 사건을 뒤 사건의 직접 원인·고의적 결과로 단정함)
- "false_analogy": 거짓 유비·과도한 비유 (시대적·제도적 조건이 본질적으로 다른 과거 독재 탄압이나 타 사례를 현재 사안과 억지로 동일시함)
- "slippery_slope": 미끄러운 비탈길 (헌재 심판·제도적 견제 장치를 생략한 채 곧바로 체제·민주주의·제도 붕괴 같은 파국을 단정함)
3) 전제 선취 · 증거 누락:
- "equivocation": 애매어의 오류·당위↔실정법 혼동 (정치적·도덕적 책무를 별도 법리 논증 없이 실정법상 위헌·위법 요건 충족과 곧바로 등치시킴)
- "begging_question": 논점 선취·순환 논증 (심판이나 조사로 입증해야 할 결론인 '명백한 위헌·불법·남용'을 이미 확정된 전제로 깔고 전개함)
- "cherry_picking": 선택적 인용·확증 편향 (자기 입장에 유리한 통계·발언·조항만 취사선택하고 불리한 반증·단서·핵심 반론을 통째로 생략함)
- "shifting_burden": 입증 책임 전가·무지에 호소 (구체적 증거 없이 의혹을 제기한 뒤 '결백을 스스로 입증하라 / 해명 못 했으니 사실'이라며 책임을 떠넘김)
4) 동기 · 권위 · 감정 호소:
- "appeal_to_motive": 동기 추궁·원천 봉쇄 (개별 사실·법리 검증 대신 상대의 정치적 동기·배후·집단 이기주의 규정만으로 주장을 기각함)
- "ad_populum": 다수에 호소 (법리·사실 논증 대신 표 수, 참여 인원수, 여론조사 지지율 등 숫자의 크기를 정당성 근거로 삼음)
- "appeal_to_authority": 부적절한 권위 호소 (논증 대신 직함, 학벌, 원로·석학·명문대·단체 명성 등 권위 타이틀에 의존해 결론을 정당화함)
- "appeal_to_emotion": 감정·공포 호소 (사실·법리 검토 대신 공포, 분노, '볼모', '역사의 죄인' 등 극단적 정서 자극어로 판단을 압박함)`;

const ANALYSIS_WIRE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "isGeneralTopic",
    "topicLabel",
    "title",
    "subtitle",
    "stance",
    "stanceLabel",
    "summary",
    "p1Impeachment",
    "p2Control",
    "p1Independence",
    "p2Deliberation",
    "logicFlow",
    "paragraphs",
    "coveredIssues",
    "omittedIssues",
    "dynamicIssues",
    "overallBlindspotNote",
    "relevantLaws",
  ],
  properties: {
    isGeneralTopic: {
      type: "boolean",
      description: "조희대 대법원장 탄핵 사안이면 false, 그 외 일반 공적 사안이면 true",
    },
    topicLabel: { type: "string", description: "사안 주제명 (20자 이내)" },
    title: { type: "string", description: "중립적 요약 제목 (40자 이내)" },
    subtitle: { type: "string", description: "핵심 논지와 사각지대 한 줄 요약 (55자 이내)" },
    stance: {
      type: "string",
      enum: [
        "pro_impeachment",
        "anti_impeachment",
        "third_position",
        "media_framing",
      ],
    },
    stanceLabel: { type: "string", description: "추정 입장 라벨 (16자 이내)" },
    summary: { type: "string", description: "2~3문장 이내 건조하고 중립적인 요약" },
    p1Impeachment: {
      type: "number",
      description: "0~100 정수: 헌법·법률상 책임 추궁·위법성 통제 언급 비중 (비워둔 축은 25 이하)",
    },
    p2Control: {
      type: "number",
      description: "0~100 정수: 민주적 통제·주권자 신뢰·공익 요구 언급 비중 (비워둔 축은 25 이하)",
    },
    p1Independence: {
      type: "number",
      description: "0~100 정수: 헌법상 사법/제도 독립·기본권 보호·재량 존중 언급 비중 (비워둔 축은 25 이하)",
    },
    p2Deliberation: {
      type: "number",
      description: "0~100 정수: 숙의 절차·다원성·권력 절제 언급 비중 (비워둔 축은 25 이하)",
    },
    logicFlow: {
      type: "array",
      description:
        "반드시 3개 또는 4개 단계로 압축한 논리 흐름도. 비약·요건 생략 단계는 fractured, 논점 이탈·동기 추궁·일방 축소 단계는 detour, 충실히 연결된 단계만 solid",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "stageLabel",
          "headline",
          "detail",
          "status",
          "fractureLabel",
          "droppedUnderBridge",
          "linkedParagraphId",
        ],
        properties: {
          id: { type: "string", description: "ai-f1, ai-f2, ai-f3, ai-f4" },
          stageLabel: { type: "string", description: "출발 전제 / 핵심 근거 / 논점 전환 / 최종 결론 등" },
          headline: { type: "string", description: "25자 이내 핵심 명제" },
          detail: { type: "string", description: "1~2문장 중립 설명" },
          status: { type: "string", enum: ["solid", "fractured", "detour"] },
          fractureLabel: {
            type: "string",
            description: "fractured/detour일 때 14자 이내 오류·비약 진단명, solid이면 빈 문자열",
          },
          droppedUnderBridge: {
            type: "string",
            description: "fractured/detour일 때 생략된 법조문·검증 요건·반론 (42자 이내), solid이면 빈 문자열",
          },
          linkedParagraphId: { type: "string", description: "연결된 문단 id (예: ai-p1)" },
        },
      },
    },
    paragraphs: {
      type: "array",
      description: "핵심 문단별 1:1 검증 (최소 2개~최대 6개 문단)",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "order",
          "label",
          "excerpt",
          "highlightSpan",
          "validStartingPoint",
          "addressedIssues",
          "fallacyIds",
          "fallacyAnalysis",
          "constitutionOmission",
          "democracyOmission",
          "counterAttribution",
          "counterSummary",
        ],
        properties: {
          id: { type: "string", description: "ai-p1, ai-p2 ..." },
          order: { type: "number" },
          label: { type: "string", description: "15자 이내 소제목" },
          excerpt: { type: "string", description: "원문 그대로 발췌 (350자 이내)" },
          highlightSpan: {
            type: "string",
            description: "excerpt 내 비약·단정이 가장 두드러진 정확한 부분 문자열 (없으면 빈 문자열)",
          },
          validStartingPoint: {
            type: "string",
            description: "강철인간화: 이 문단이 의지하는 합당한 법리·민주주의 출발점 1문장",
          },
          addressedIssues: { type: "array", items: { type: "string" } },
          fallacyIds: {
            type: "array",
            description: "허용된 16종 영문 오류 코드 중 해당되는 1~2개 (비약이 전혀 없으면 빈 배열)",
            items: { type: "string" },
          },
          fallacyAnalysis: {
            type: "string",
            description: "어느 지점에서 비약·생략·프레이밍이 발생하는지 2문장 이내 중립 진단",
          },
          constitutionOmission: {
            type: "string",
            description: "헌법과 법률 기준에서 이 문단이 생략한 법조문·법리 요건·사실관계 1~2문장",
          },
          democracyOmission: {
            type: "string",
            description: "민주주의 가치 기준에서 이 문단이 생략한 가치 긴장 1~2문장",
          },
          counterAttribution: {
            type: "string",
            description: "반론 주체 명시 (예: 반대·법조계 측 / 찬성·소추 측 / 의료계·전문가 측 / 제3입장)",
          },
          counterSummary: {
            type: "string",
            description: "이 문단에 대해 제기되는 핵심 반론 1~2문장",
          },
        },
      },
    },
    coveredIssues: {
      type: "array",
      description: "isGeneralTopic=false일 때 다룬 I1~I6 배열, true이면 빈 배열",
      items: { type: "string" },
    },
    omittedIssues: {
      type: "array",
      description: "isGeneralTopic=false일 때 생략한 I1~I6 배열, true이면 빈 배열",
      items: { type: "string" },
    },
    dynamicIssues: {
      type: "array",
      description: "isGeneralTopic=true일 때 핵심 쟁점 4~6개, false이면 빈 배열",
      items: {
        type: "object",
        additionalProperties: false,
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
          shortTitle: { type: "string", description: "6자 이내 짧은 쟁점명" },
          title: { type: "string" },
          covered: { type: "boolean" },
          proClaim: { type: "string" },
          antiRebuttal: { type: "string" },
          constitutionalCore: { type: "string" },
        },
      },
    },
    overallBlindspotNote: {
      type: "string",
      description: "이 글만 읽었을 때 독자가 놓치기 쉬운 핵심 사각지대 2~3문장",
    },
    relevantLaws: {
      type: "array",
      description: "이 사안과 직결된 핵심 헌법·법률 조항 3~4개",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["code", "title", "fullText", "tensionNote"],
        properties: {
          code: { type: "string" },
          title: { type: "string" },
          fullText: { type: "string" },
          tensionNote: { type: "string" },
        },
      },
    },
  },
};

interface WireParagraph {
  id: string;
  order: number;
  label: string;
  excerpt: string;
  highlightSpan: string;
  validStartingPoint: string;
  addressedIssues: string[];
  fallacyIds: string[];
  fallacyAnalysis: string;
  constitutionOmission: string;
  democracyOmission: string;
  counterAttribution: string;
  counterSummary: string;
}

interface WireResponse {
  isGeneralTopic: boolean;
  topicLabel: string;
  title: string;
  subtitle: string;
  stance: CuratedDocument["stance"];
  stanceLabel: string;
  summary: string;
  p1Impeachment: number;
  p2Control: number;
  p1Independence: number;
  p2Deliberation: number;
  logicFlow: CuratedDocument["logicFlow"];
  paragraphs: WireParagraph[];
  coveredIssues: string[];
  omittedIssues: string[];
  dynamicIssues: NonNullable<CuratedDocument["dynamicIssues"]>;
  overallBlindspotNote: string;
  relevantLaws: NonNullable<CuratedDocument["relevantLaws"]>;
}

function clampScore(val: unknown, fallback = 50): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  const scaled = num > 0 && num <= 1 ? Math.round(num * 100) : Math.round(num);
  return Math.max(0, Math.min(100, scaled));
}

async function callClaudeModel(
  model: AllowedModel,
  apiKey: string,
  userPrompt: string
) {
  const effort = model === "claude-opus-5-5" ? "high" : "medium";
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 24576,
      system: SYSTEM_INSTRUCTION,
      output_config: {
        effort,
        format: {
          type: "json_schema",
          schema: ANALYSIS_WIRE_SCHEMA,
        },
      },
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
    const sessionUser = getSessionFromRequest(request);
    if (!sessionUser) {
      return NextResponse.json(
        {
          error: "‘빈틈 비추기’ AI 정밀 분석은 Google 로그인 후 이용할 수 있습니다.",
          code: "AUTH_REQUIRED",
        },
        { status: 401 }
      );
    }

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
    }아래 뉴스 기사 또는 시국선언문을 우열 없는 양대 기준(민주주의가 지향하는 가치 · 헌법과 법률)으로 1:1 문단 대조 분석해 주세요:\n\n${text.slice(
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
      stop_reason?: string;
      content?: Array<{
        type?: string;
        text?: string;
      }>;
    };

    const rawText = data?.content
      ?.filter((b) => b.type === "text" && typeof b.text === "string")
      .map((b) => b.text)
      .join("\n")
      .trim();

    if (!rawText) {
      return NextResponse.json(
        { error: "Claude 응답에서 구조화된 JSON 결과를 추출하지 못했습니다." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as WireResponse;

    const logicFlow: CuratedDocument["logicFlow"] = Array.isArray(
      parsed.logicFlow
    )
      ? parsed.logicFlow.map((step, idx) => ({
          id: step.id || `ai-f${idx + 1}`,
          stageLabel: step.stageLabel,
          headline: step.headline,
          detail: step.detail,
          status: step.status,
          fractureLabel: step.fractureLabel || undefined,
          droppedUnderBridge: step.droppedUnderBridge || undefined,
          linkedParagraphId: step.linkedParagraphId || undefined,
        }))
      : [];

    const paragraphs: CuratedDocument["paragraphs"] = Array.isArray(
      parsed.paragraphs
    )
      ? parsed.paragraphs.map((p, idx) => {
          const validFallacies = (p.fallacyIds || []).filter((fid): fid is FallacyId =>
            (VALID_FALLACIES as readonly string[]).includes(fid)
          );
          const validAddressed = (p.addressedIssues || []).filter(
            (iid): iid is IssueId =>
              (VALID_ISSUES as readonly string[]).includes(iid)
          );
          return {
            id: p.id || `ai-p${idx + 1}`,
            order: typeof p.order === "number" ? p.order : idx + 1,
            label: p.label,
            excerpt: p.excerpt,
            highlightSpan: p.highlightSpan || undefined,
            validStartingPoint: p.validStartingPoint || undefined,
            addressedIssues: validAddressed,
            fallacyIds: validFallacies,
            fallacyAnalysis: p.fallacyAnalysis,
            principle1Omission: {
              missingArticles: [],
              explanation: p.constitutionOmission || "",
            },
            principle2Omission: {
              missingValues: [],
              explanation: p.democracyOmission || "",
            },
            counterViewpoints: p.counterSummary
              ? [
                  {
                    attribution: p.counterAttribution || "반대 · 다른 시각",
                    summary: p.counterSummary,
                  },
                ]
              : [],
          };
        })
      : [];

    if (logicFlow.length === 0 || paragraphs.length === 0) {
      return NextResponse.json(
        {
          error:
            data?.stop_reason === "max_tokens"
              ? "문서 분량이 많아 AI 응답 일부가 잘렸습니다. 본문 핵심 부분을 중심으로 다시 시도해 주세요."
              : "AI가 논리 흐름 또는 문단 분석 결과를 완전하게 생성하지 못했습니다. 다시 시도해 주세요.",
        },
        { status: 502 }
      );
    }

    const isGeneralTopic = Boolean(parsed.isGeneralTopic);
    const coveredIssues = isGeneralTopic
      ? []
      : (parsed.coveredIssues || []).filter((id): id is IssueId =>
          (VALID_ISSUES as readonly string[]).includes(id)
        );
    const coveredSet = new Set<IssueId>(coveredIssues);
    const omittedIssues = isGeneralTopic
      ? []
      : VALID_ISSUES.filter((id) => !coveredSet.has(id));

    const normalized: CuratedDocument = {
      id: "custom-ai-result",
      isGeneralTopic,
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
      coveredIssues,
      omittedIssues,
      dynamicIssues:
        isGeneralTopic &&
        Array.isArray(parsed.dynamicIssues) &&
        parsed.dynamicIssues.length > 0
          ? parsed.dynamicIssues
          : undefined,
      relevantLaws:
        Array.isArray(parsed.relevantLaws) && parsed.relevantLaws.length > 0
          ? parsed.relevantLaws.map((l) => ({
              code: l.code,
              title: l.title,
              fullText: l.fullText || undefined,
              tensionNote: l.tensionNote,
            }))
          : undefined,
      overallBlindspotNote: parsed.overallBlindspotNote || "",
      recommendedCounterDocId: "doc-minbyun-pspd",
      focusProfile: {
        p1Impeachment: clampScore(parsed.p1Impeachment, 50),
        p2Control: clampScore(parsed.p2Control, 50),
        p1Independence: clampScore(parsed.p1Independence, 50),
        p2Deliberation: clampScore(parsed.p2Deliberation, 50),
      },
      logicFlow,
      paragraphs,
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
