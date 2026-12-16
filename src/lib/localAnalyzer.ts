import { SIX_ISSUES } from "@/data/issues";
import { FALLACIES } from "@/data/fallacies";
import {
  FallacyId,
  FocusProfile,
  IssueId,
  LocalAnalysisResult,
  LogicFlowStep,
} from "@/types/archive";
import { FALLACY_MAP } from "@/data/fallacies";
import { ISSUE_MAP } from "@/data/issues";

const P1_IMPEACHMENT_PATTERNS = [
  /헌법\s*제?65조/g,
  /탄핵\s*소추/g,
  /작위\s*의무/g,
  /직무\s*유기/g,
  /부작위/g,
  /국회증언감정법/g,
  /위법|위헌/g,
  /중대한\s*(법|헌법|법률)?\s*위반/g,
];

const P1_INDEPENDENCE_PATTERNS = [
  /헌법\s*제?103조/g,
  /재판\s*(상)?\s*독립/g,
  /사법(부|권)?\s*독립/g,
  /양심에\s*따라/g,
  /내규/g,
  /소추권\s*남용/g,
  /각하/g,
  /재량/g,
];

const P2_CONTROL_PATTERNS = [
  /민주적\s*통제/g,
  /상호\s*견제/g,
  /사법\s*신뢰/g,
  /사법\s*개혁/g,
  /국민\s*신뢰/g,
  /책임/g,
  /주권자/g,
];

const P2_DELIBERATION_PATTERNS = [
  /숙의/g,
  /절차적\s*정당성/g,
  /삼권분립/g,
  /다수결/g,
  /공론화/g,
  /설득/g,
  /소수자/g,
  /기본권/g,
];

function countMatches(text: string, patterns: RegExp[]): number {
  return patterns.reduce((sum, regex) => {
    const matches = text.match(regex);
    return sum + (matches ? matches.length : 0);
  }, 0);
}

export function analyzeTextLocally(rawText: string): LocalAnalysisResult {
  const cleaned = rawText.trim();
  const paragraphsRaw = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const coveredSet = new Set<IssueId>();
  const detectedFallacies: LocalAnalysisResult["detectedFallacies"] = [];

  const paragraphs = paragraphsRaw.map((text, index) => {
    const matchedIssues: IssueId[] = [];
    for (const issue of SIX_ISSUES) {
      const hit = issue.keywords.some((kw) => text.includes(kw));
      if (hit) {
        matchedIssues.push(issue.id);
        coveredSet.add(issue.id);
      }
    }

    const matchedFallacies: FallacyId[] = [];
    for (const fallacy of FALLACIES) {
      const matchedPhrases: string[] = [];
      for (const pat of fallacy.patternRegexes) {
        const re = new RegExp(pat, "g");
        const found = text.match(re);
        if (found) {
          found.forEach((m) => {
            if (!matchedPhrases.includes(m)) matchedPhrases.push(m);
          });
        }
      }
      if (matchedPhrases.length > 0) {
        matchedFallacies.push(fallacy.id);
        detectedFallacies.push({
          fallacyId: fallacy.id,
          matchedPhrases,
          paragraphIndex: index,
          sentenceSnippet:
            text.length > 120 ? `${text.slice(0, 120).trim()}…` : text,
        });
      }
    }

    return {
      index,
      text,
      matchedIssues,
      matchedFallacies,
    };
  });

  const allIssueIds: IssueId[] = ["I1", "I2", "I3", "I4", "I5", "I6"];
  const coveredIssues = allIssueIds.filter((id) => coveredSet.has(id));
  const omittedIssues = allIssueIds.filter((id) => !coveredSet.has(id));

  const p1ImpeachmentCount = countMatches(cleaned, P1_IMPEACHMENT_PATTERNS);
  const p1IndependenceCount = countMatches(cleaned, P1_INDEPENDENCE_PATTERNS);
  const p2ControlCount = countMatches(cleaned, P2_CONTROL_PATTERNS);
  const p2DeliberationCount = countMatches(cleaned, P2_DELIBERATION_PATTERNS);

  const missingChecklist: LocalAnalysisResult["missingChecklist"] = [];

  if (p1ImpeachmentCount > 0 && p1IndependenceCount === 0) {
    missingChecklist.push({
      title: "헌법 제103조(재판 독립) 및 대법원 내규 검토 누락",
      principle: "P1_LAW",
      reason:
        "탄핵소추·위법 책임 논거는 등장하지만, 법관의 재판상 독립 범위나 대법원 내규상 예외 조항과의 충돌 지점은 검토하지 않았습니다.",
      suggestedReadingDocId: "doc-law-profs-lawyers",
    });
  }

  if (p1IndependenceCount > 0 && p1ImpeachmentCount === 0) {
    missingChecklist.push({
      title: "헌법 제65조(법관 탄핵 요건) 및 개별 위법 사실 검증 누락",
      principle: "P1_LAW",
      reason:
        "사법 독립 원칙은 강조했지만, 헌법이 법관을 탄핵 대상에 명시한 취지와 6대 소추 사유 중 재판 외 사법행정 사유의 사실 검증이 빠져 있습니다.",
      suggestedReadingDocId: "doc-assembly-impeachment",
    });
  }

  if (
    (coveredSet.has("I2") || coveredSet.has("I4")) &&
    !coveredSet.has("I3") &&
    !coveredSet.has("I5") &&
    !coveredSet.has("I6")
  ) {
    missingChecklist.push({
      title: "재판 외 사법행정·의회·예산 쟁점(I3·I5·I6) 일괄 누락",
      principle: "P1_LAW",
      reason:
        "특정 재판 절차만 다루고 대법관 제청 지연, 국회 출석·증언 거부, 격려금·업추비 집행 의혹을 언급하지 않아 논점이 축소될 위험이 있습니다.",
      suggestedReadingDocId: "doc-assembly-impeachment",
    });
  }

  if (p2ControlCount > 0 && p2DeliberationCount === 0) {
    missingChecklist.push({
      title: "숙의 민주주의 및 절차적 정당성(보고 하루 만의 표결) 검토 누락",
      principle: "P2_DEMOCRACY",
      reason:
        "민주적 통제와 책임은 강조했으나, 헌정사 최초 대법원장 탄핵 과정에서 충분한 사실 조사와 공론화가 선행되었는지(민주주의의 숙의 축)는 짚지 않았습니다.",
      suggestedReadingDocId: "doc-minbyun-pspd",
    });
  }

  if (p2DeliberationCount > 0 && p2ControlCount === 0) {
    missingChecklist.push({
      title: "사법 신뢰 훼손 및 민주적 설명 책임 축 누락",
      principle: "P2_DEMOCRACY",
      reason:
        "삼권분립과 절차적 숙의는 강조했으나, 12·3 계엄 침묵·이례적 속도전 등으로 촉발된 사법 신뢰 위기와 사법행정 분권화 과제는 누락되었습니다.",
      suggestedReadingDocId: "doc-minbyun-pspd",
    });
  }

  if (missingChecklist.length === 0 && omittedIssues.length >= 3) {
    missingChecklist.push({
      title: `6대 핵심 쟁점 중 ${omittedIssues.length}건 미언급`,
      principle: "P1_LAW",
      reason:
        "전체 소추 사유 중 일부만 다루고 있어 독자가 나머지 쟁점의 사실관계와 반대 논거를 함께 확인해야 균형 잡힌 판단이 가능합니다.",
      suggestedReadingDocId: "doc-chief-justice-rebuttal",
    });
  }

  const wordCount = cleaned ? cleaned.split(/\s+/).length : 0;

  // Build normalized 0~100 FocusProfile for 4-axis Blindspot Compass
  const scale = (count: number) =>
    count === 0 ? 6 : Math.min(96, 22 + count * 18);
  const focusProfile: FocusProfile = {
    p1Impeachment: scale(p1ImpeachmentCount),
    p2Control: scale(p2ControlCount),
    p1Independence: scale(p1IndependenceCount),
    p2Deliberation: scale(p2DeliberationCount),
  };

  // Build dynamic 4-stage Logic Flow & Fracture Bridge for visual display
  const uniqueFallacyNames = Array.from(
    new Set(detectedFallacies.map((d) => FALLACY_MAP[d.fallacyId]?.name).filter(Boolean))
  ) as string[];

  const coveredTitles = coveredIssues.map(
    (id) => `${id} ${ISSUE_MAP[id]?.shortTitle}`
  );
  const omittedTitles = omittedIssues.map(
    (id) => `${id} ${ISSUE_MAP[id]?.shortTitle}`
  );

  const proWeight = p1ImpeachmentCount + p2ControlCount;
  const antiWeight = p1IndependenceCount + p2DeliberationCount;

  const stanceDirection =
    proWeight > antiWeight + 1
      ? "탄핵 책임·민주적 통제 강조 흐름"
      : antiWeight > proWeight + 1
        ? "사법 독립·절차 숙의 강조 흐름"
        : "복합 언급 또는 경마식 중계 흐름";

  const logicFlow: LogicFlowStep[] = [
    {
      id: "local-f1",
      stageLabel: "1. 출발 지점",
      headline:
        coveredTitles.length > 0
          ? `${coveredTitles.slice(0, 2).join(" · ")}${coveredTitles.length > 2 ? ` 외 ${coveredTitles.length - 2}건` : ""} 중심 제기`
          : "구체적 6대 소추 사유 언급 없이 규범·여론 구호로 출발",
      detail:
        coveredTitles.length > 0
          ? `입력 글은 6대 쟁점 중 ${coveredTitles.length}건을 출발 근거로 삼고 있습니다.`
          : "구체적 사유(I1~I6)보다 추상적 원칙이나 여론 대결 구도를 전면에 놓았습니다.",
      status: coveredTitles.length === 0 ? "detour" : "solid",
      fractureLabel:
        coveredTitles.length === 0 ? "↪ 구체 쟁점 이탈 (사실 근거 희박)" : undefined,
      droppedUnderBridge:
        coveredTitles.length === 0
          ? "6대 핵심 쟁점(계엄·재판·제청·증언·예산) 전체가 출발 근거에서 빠졌습니다."
          : undefined,
    },
    {
      id: "local-f2",
      stageLabel: "2. 논리 전개",
      headline:
        uniqueFallacyNames.length > 0
          ? `${uniqueFallacyNames.slice(0, 2).join(" · ")} 신호 포착`
          : "뚜렷한 오류 신호어 없음 (문맥 점검 권장)",
      detail:
        uniqueFallacyNames.length > 0
          ? `입력 텍스트에서 ${uniqueFallacyNames.join(", ")} 패턴이 감지되었습니다.`
          : "규칙 기반 패턴상 강한 단정·비약 표현은 포착되지 않았습니다.",
      status: uniqueFallacyNames.length > 0 ? "fractured" : "solid",
      fractureLabel:
        uniqueFallacyNames.length > 0
          ? `⚡ ${uniqueFallacyNames.slice(0, 2).join(" · ")}`
          : undefined,
      droppedUnderBridge:
        missingChecklist[0]?.reason ||
        (omittedTitles.length > 0
          ? `생략된 쟁점: ${omittedTitles.slice(0, 3).join(", ")}`
          : undefined),
    },
    {
      id: "local-f3",
      stageLabel: "3. 원칙 관문",
      headline:
        missingChecklist.length > 0
          ? missingChecklist[0].title
          : "헌법·민주주의 양대 기준 동시 언급",
      detail:
        missingChecklist.length > 0
          ? `한쪽 헌법·민주주의 축에 집중하면서 맞은편 검증 관문을 건너뛰었습니다.`
          : "대립하는 두 원칙의 키워드가 함께 등장합니다.",
      status: missingChecklist.length > 0 ? "fractured" : "solid",
      fractureLabel:
        missingChecklist.length > 0
          ? "⚡ 맞은편 헌법·민주주의 관문 생략"
          : undefined,
      droppedUnderBridge:
        omittedTitles.length > 0
          ? `다리 아래 빠진 ${omittedTitles.length}개 쟁점: ${omittedTitles.join(" · ")}`
          : "6대 쟁점은 언급되었으나 각 사유별 상대 반론 확인 필요",
    },
    {
      id: "local-f4",
      stageLabel: "4. 귀결 방향",
      headline: stanceDirection,
      detail: `헌법·법률(책임 ${p1ImpeachmentCount} vs 독립 ${p1IndependenceCount}) · 민주주의 가치(통제 ${p2ControlCount} vs 숙의 ${p2DeliberationCount}) 비중으로 귀결됩니다.`,
      status: "solid",
    },
  ];

  return {
    wordCount,
    paragraphCount: paragraphs.length,
    coveredIssues,
    omittedIssues,
    principleBalance: {
      p1ImpeachmentCount,
      p1IndependenceCount,
      p2ControlCount,
      p2DeliberationCount,
    },
    focusProfile,
    logicFlow,
    detectedFallacies,
    missingChecklist,
    paragraphs,
  };
}
