export type StanceCategory =
  | "pro_impeachment"
  | "anti_impeachment"
  | "third_position"
  | "media_framing";

export type IssueId = "I1" | "I2" | "I3" | "I4" | "I5" | "I6";

export type FallacyCategory =
  | "framing"
  | "inference"
  | "evidence"
  | "rhetoric";

export type FallacyId =
  | "red_herring"
  | "straw_man"
  | "false_dilemma"
  | "tu_quoque"
  | "overgeneralization"
  | "false_cause"
  | "false_analogy"
  | "slippery_slope"
  | "equivocation"
  | "begging_question"
  | "cherry_picking"
  | "shifting_burden"
  | "appeal_to_motive"
  | "ad_populum"
  | "appeal_to_authority"
  | "appeal_to_emotion";

export interface PrincipleArticle {
  id: string;
  principle: "P1_LAW" | "P2_DEMOCRACY";
  code: string;
  title: string;
  summary: string;
  fullText?: string;
  tensionNote: string;
}

export interface IssueItem {
  id: IssueId;
  shortTitle: string;
  title: string;
  category: "계엄·헌정" | "재판 절차" | "사법행정·의회";
  proClaim: string;
  proSource: string;
  antiRebuttal: string;
  antiSource: string;
  constitutionalCore: string;
  relatedArticles: string[];
  keywords: string[];
}

export interface FallacyDefinition {
  id: FallacyId;
  category: FallacyCategory;
  name: string;
  englishName: string;
  definition: string;
  howItAppearsHere: string;
  signalPhrases: string[];
  patternRegexes: string[];
}

export interface CounterViewpoint {
  attribution: string;
  summary: string;
  linkedDocId?: string;
}

export interface AnalyzedParagraph {
  id: string;
  order: number;
  label: string;
  excerpt: string;
  highlightSpan?: string;
  validStartingPoint?: string;
  addressedIssues: IssueId[];
  fallacyIds: FallacyId[];
  fallacyAnalysis: string;
  principle1Omission: {
    missingArticles: string[];
    explanation: string;
  };
  principle2Omission: {
    missingValues: string[];
    explanation: string;
  };
  counterViewpoints: CounterViewpoint[];
}

export interface DynamicIssueSlot {
  id: string;
  shortTitle: string;
  title: string;
  covered: boolean;
  proClaim: string;
  antiRebuttal: string;
  constitutionalCore: string;
}

export interface RelevantLawRef {
  code: string;
  title: string;
  fullText?: string;
  tensionNote: string;
}

export interface LogicFlowStep {
  id: string;
  stageLabel: string; // 예: "출발 전제", "핵심 근거", "법리·가치 관문", "최종 결론"
  headline: string; // 짧은 핵심 명제 (18자 내외)
  detail: string;
  status: "solid" | "fractured" | "detour";
  fractureLabel?: string; // 예: "⚡ 애매어의 오류 (당위→실정법 비약)"
  droppedUnderBridge?: string; // 다리 아래 빠뜨린 반론/법조문
  linkedParagraphId?: string;
}

export interface FocusProfile {
  // 0~100: 텍스트가 해당 헌법·민주주의 축을 얼마나 명시적으로 다뤘는지(언급 비중 프로필)
  p1Impeachment: number; // 12시: 제1원칙 A (헌법 제65조 · 위법 책임)
  p2Control: number; // 3시: 제2원칙 A (민주적 통제 · 사법 신뢰)
  p1Independence: number; // 6시: 제1원칙 B (헌법 제103조 · 재판 독립)
  p2Deliberation: number; // 9시: 제2원칙 B (숙의 절차 · 삼권분립 절제)
}

export interface CuratedDocument {
  id: string;
  title: string;
  subtitle: string;
  stance: StanceCategory;
  stanceLabel: string;
  author: string;
  date: string;
  sourceNote: string;
  summary: string;
  coveredIssues: IssueId[];
  omittedIssues: IssueId[];
  overallBlindspotNote: string;
  recommendedCounterDocId: string;
  focusProfile: FocusProfile;
  logicFlow: LogicFlowStep[];
  paragraphs: AnalyzedParagraph[];
  isGeneralTopic?: boolean;
  topicLabel?: string;
  dynamicIssues?: DynamicIssueSlot[];
  relevantLaws?: RelevantLawRef[];
}

export interface LocalAnalysisResult {
  wordCount: number;
  paragraphCount: number;
  coveredIssues: IssueId[];
  omittedIssues: IssueId[];
  principleBalance: {
    p1ImpeachmentCount: number;
    p1IndependenceCount: number;
    p2ControlCount: number;
    p2DeliberationCount: number;
  };
  focusProfile: FocusProfile;
  logicFlow: LogicFlowStep[];
  detectedFallacies: {
    fallacyId: FallacyId;
    matchedPhrases: string[];
    paragraphIndex: number;
    sentenceSnippet: string;
  }[];
  missingChecklist: {
    title: string;
    principle: "P1_LAW" | "P2_DEMOCRACY";
    reason: string;
    suggestedReadingDocId: string;
  }[];
  paragraphs: {
    index: number;
    text: string;
    matchedIssues: IssueId[];
    matchedFallacies: FallacyId[];
  }[];
}
