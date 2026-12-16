import { FallacyDefinition } from "@/types/archive";

export const FALLACIES: FallacyDefinition[] = [
  {
    id: "red_herring",
    name: "논점 이탈",
    englishName: "Red Herring",
    definition:
      "핵심 쟁점(현행 직무집행 중 중대한 헌법·법률 위반 여부)에서 벗어나, 감정적으로 강렬하지만 법리적으로 직접 연결되지 않는 과거사나 주변 쟁점으로 초점을 이동시키는 오류.",
    howItAppearsHere:
      "과거 군사정권 시절의 '사법살인'이나 사법부 전반의 역사적 과오를 근거로 조희대 개인의 탄핵 요건 입증을 대체하거나, 반대로 탄핵 당사자의 행위 검증 대신 국회 정당의 과거 행적 비판으로 논점을 옮기는 경우.",
    signalPhrases: ["사법살인", "역사적 과오", "과거 사법부", "구태", "청산"],
    patternRegexes: ["사법살인|역사적\\s*과오|과거\\s*독재|적폐|내란\\s*청산"],
  },
  {
    id: "straw_man",
    name: "허수아비 공격 · 논점 축소",
    englishName: "Straw Man / Cherry-Picking",
    definition:
      "상대방의 복합적 주장 중 공격하기 쉬운 일부만 뽑아내어 전체 주장인 것처럼 단순화·왜곡한 뒤 반박하는 오류.",
    howItAppearsHere:
      "6대 소추 사유 중 재판 관련 2개 사유만 부각해 탄핵 전체를 '판결이 마음에 안 든다는 재판 불복'으로 축소하면서 제청 지연·국회증언감정법·예산 집행 사유를 통째로 생략하는 경우.",
    signalPhrases: [
      "판결이 마음에 안",
      "재판 불복",
      "오직 판결",
      "결론이 불만",
      "단순 보복",
    ],
    patternRegexes: [
      "판결(이|에)\\s*(마음에|불만)|재판\\s*불복|결론(이|에)\\s*불만|오로지\\s*재판",
    ],
  },
  {
    id: "equivocation",
    name: "애매어의 오류 (당위↔실정법 혼동)",
    englishName: "Equivocation",
    definition:
      "도덕적·정치적·민주적 책무('마땅히 했어야 한다')를 실정법상 명시된 법적 작위의무 위반('법률을 위반했다')과 같은 의미인 것처럼 슬쩍 치환하는 오류.",
    howItAppearsHere:
      "12·3 비상계엄 당시 대외 규탄 성명을 내지 않은 정치적·도덕적 침묵(민주주의 책무)을 별도 법리 논증 없이 곧바로 헌법 제65조의 중대한 법률 위반(실정법 요건)으로 등치시키는 경우.",
    signalPhrases: [
      "침묵은 곧 위헌",
      "방관은 위법",
      "당연히 했어야",
      "책무를 저버린 위법",
    ],
    patternRegexes: [
      "침묵.{0,12}(위헌|위법|탄핵)|방관.{0,12}(위헌|위법)|당연히.{0,12}위반",
    ],
  },
  {
    id: "begging_question",
    name: "논점 선취 (순환 논증)",
    englishName: "Begging the Question",
    definition:
      "헌법재판소 심판이나 사실조사를 통해 입증해야 할 결론('중대한 위헌·위법' 또는 '명백한 소추권 남용')을 이미 확정된 전제로 깔고 논리를 전개하는 오류.",
    howItAppearsHere:
      "이례적 심리 속도를 입증 없이 곧바로 '위헌적 권한 남용'으로 단정하거나, 반대로 6대 사유 검증 없이 '명백히 위헌·무효인 탄핵'을 전제하고 주장을 이어가는 경우.",
    signalPhrases: ["명백한 위헌", "명백한 불법", "이견의 여지 없이", "자명한"],
    patternRegexes: [
      "명백한\\s*(위헌|위법|불법|남용|폭거)|이견의\\s*여지|자명(한|하다)",
    ],
  },
  {
    id: "appeal_to_motive",
    name: "동기 추궁의 오류 (원천 봉쇄)",
    englishName: "Appeal to Motive",
    definition:
      "주장이나 의혹의 사실 여부·법리적 타당성을 따지지 않고, 제기한 주체의 정치적 동기('보복', '방탄', '권력 장악')를 문제 삼아 주장을 원천 기각하는 오류.",
    howItAppearsHere:
      "'거대 여당의 정치 보복', '방탄 탄핵', '사법부 장악 음모' 등 동기 규정만으로 대법관 제청 지연·국회 불출석·예산 의혹 등 개별 사실관계 검증을 건너뛰는 경우.",
    signalPhrases: ["정치 보복", "보복성", "방탄", "정략적", "사법부 장악"],
    patternRegexes: [
      "정치\\s*보복|보복성|방탄\\s*탄핵|정략적\\s*(목적|탄핵)|사법부\\s*장악|권력\\s*길들이기",
    ],
  },
  {
    id: "overgeneralization",
    name: "원칙의 과잉 일반화",
    englishName: "Overgeneralization",
    definition:
      "특정 영역에 적용되는 헌법 원칙을 경계 없이 인접 영역 전체로 과도하게 확장 적용하는 오류.",
    howItAppearsHere:
      "헌법 제103조의 '법관의 재판상 독립'을 대법원장의 인사 제청, 예산 집행, 국회 증언 의무 등 사법행정 전반에 대한 포괄적 면책처럼 확장하거나, 반대로 국회 다수 의결권을 무제한적 권력으로 확장하는 경우.",
    signalPhrases: [
      "어떠한 경우에도",
      "절대적 독립",
      "모든 사법 작용",
      "일체의 통제 불가",
    ],
    patternRegexes: [
      "어떠한\\s*경우에도|절대적\\s*독립|모든\\s*법관.{0,12}위협|무제한",
    ],
  },
  {
    id: "slippery_slope",
    name: "미끄러운 비탈길",
    englishName: "Slippery Slope",
    definition:
      "중간 단계의 제도적 견제 장치(헌법재판소 심판·기각 가능성 등)를 생략한 채, 현재 사건이 필연적으로 체제 붕괴라는 파국으로 이어진다고 단정하는 오류.",
    howItAppearsHere:
      "국회의 탄핵소추 의결만으로 곧바로 '자유민주주의 붕괴', '국헌문란', '모든 법관의 권력 예속'이 도래한다고 단정하면서 헌재의 최종 사법 심사 기능을 생략하는 경우.",
    signalPhrases: ["자유민주주의 붕괴", "국헌문란", "뿌리째", "파괴", "종말"],
    patternRegexes: [
      "자유민주주의.{0,10}(붕괴|파괴)|국헌문란|뿌리째\\s*(흔들|파괴)|사법부\\s*사망|법치.{0,8}종말",
    ],
  },
  {
    id: "ad_populum",
    name: "다수에 호소하는 오류",
    englishName: "Argumentum ad Populum",
    definition:
      "헌법·법률적 논증 대신 찬성 표 수, 시국선언 참여 대학 수, 서명 인원수 등 '숫자의 크기'를 정당성의 근거로 제시하는 오류.",
    howItAppearsHere:
      "언론 보도나 선언문에서 6대 쟁점의 법리 분석 대신 '169표 압도적 가결' 혹은 '100여 대학·변호사 895명·로스쿨생 1,000명 반대'라는 세(勢) 대결 숫자를 정당성 지표처럼 강조하는 경우.",
    signalPhrases: ["169표", "100여", "895명", "1,000여 명", "압도적 다수"],
    patternRegexes: [
      "(\\d{2,4}(,\\d{3})?\\s*(명|표|곳|개\\s*대학))|압도적\\s*(다수|가결|반대)|국민의\\s*뜻",
    ],
  },
  {
    id: "false_dilemma",
    name: "흑백논리 (거짓 이분법)",
    englishName: "False Dilemma",
    definition:
      "실제로는 제3의 복합적 입장이 존재함에도 사안을 오직 '탄핵 찬성(사법개혁) vs 탄핵 반대(사법독립)'의 양자택일로만 압축하는 오류.",
    howItAppearsHere:
      "민변·참여연대처럼 '조희대의 책임과 사퇴 필요성은 인정하되 국회의 속전속결 탄핵 절차에는 반대·우려한다'는 제3지대를 보도나 논쟁에서 지워버리는 경우.",
    signalPhrases: ["둘 중 하나", "찬성이냐 반대냐", "내란 옹호", "탄핵 찬반"],
    patternRegexes: [
      "내란\\s*옹호|반대하면\\s*적폐|찬성하면\\s*독재|양자택일|둘\\s*중\\s*하나",
    ],
  },
];

export const FALLACY_MAP: Record<string, FallacyDefinition> = Object.fromEntries(
  FALLACIES.map((f) => [f.id, f])
);
