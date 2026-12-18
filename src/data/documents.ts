import { CuratedDocument } from "@/types/archive";

export const CURATED_DOCUMENTS: CuratedDocument[] = [
  {
    id: "doc-assembly-impeachment",
    title: "국회 「조희대 대법원장 탄핵소추안」 핵심 요지",
    subtitle: "헌정사 최초 대법원장 탄핵 의결(찬성 169표, 반대 4표)에 담긴 6대 소추 사유",
    stance: "pro_impeachment",
    stanceLabel: "탄핵 찬성 · 국회 소추",
    author: "국회 본회의 의결 (더불어민주당 등 범여권 발의)",
    date: "2026.12.10",
    sourceNote:
      "2026년 12월 10일 국회 본회의 가결 탄핵소추안 6대 사유 및 찬성 측 제안 설명 보도(연합뉴스TV·로리더·한국일보 등) 핵심 요지 재구성",
    summary:
      "12·3 비상계엄 당시의 부작위, 이재명 공직선거법·한덕수 내란 사건의 이례적 절차 운영, 대법관 제청 지연, 국회 불출석·증언 거부, 예산 위법 집행 등 6가지 사유를 헌법·법률 위반으로 적시하고 헌법재판소 심판을 청구했습니다.",
    coveredIssues: ["I1", "I2", "I3", "I4", "I5", "I6"],
    omittedIssues: [],
    overallBlindspotNote:
      "6대 쟁점을 모두 망라했으나, 도덕적·정치적 책무(민주주의 가치)와 실정법상 명시적 작위의무(헌법·법률)의 경계를 모호하게 처리했고, 소추안 보고 하루 만의 표결 강행에 따른 '숙의 민주주의 결여' 문제를 스스로 다루지 않았습니다.",
    recommendedCounterDocId: "doc-chief-justice-rebuttal",
    focusProfile: {
      p1Impeachment: 95,
      p2Control: 85,
      p1Independence: 15,
      p2Deliberation: 10,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "계엄 침묵·이례적 9일 심리·제청 지연 등 6대 의혹 제기",
        detail: "헌법 제65조상 대법원장도 탄핵 대상이며 6가지 직무상 문제가 발생함.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 법리 전환",
        headline: "공적 침묵·신속 재판 = 중대한 헌법·법률 위반",
        detail: "도덕적 책무 위반과 절차 이례성을 곧바로 실정법상 중대 위법으로 등치.",
        status: "fractured",
        fractureLabel: "⚡ 애매어의 오류 · 논점 선취",
        droppedUnderBridge: "헌법 제103조(재판 독립) · 대법원 내규 예외 · 긴급 간부회의 내부 조치 반론 생략",
        linkedParagraphId: "p2",
      },
      {
        id: "f3",
        stageLabel: "3. 절차 관문",
        headline: "징계 불가 → 국회 과반 탄핵 의결 불가피",
        detail: "소추안 보고 하루 만에 별도 사실조사 없이 본회의 가결(169표).",
        status: "fractured",
        fractureLabel: "⚡ 숙의 절차 생략 (민주주의 공백)",
        droppedUnderBridge: "충분한 사실조사·청문·공론화 생략 및 직무정지 사법 공백 비용 미검토",
        linkedParagraphId: "p3",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "헌법 수호를 위한 정당한 탄핵심판 청구",
        detail: "헌법재판소에 파면 결정을 요구.",
        status: "solid",
        linkedParagraphId: "p3",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "소추 사유 ① · 비상계엄 부작위",
        excerpt:
          "12·3 비상계엄 선포 당시 인권과 법치주의의 최후 보루인 사법부의 수장으로서 계엄과 포고령의 위헌·위법성을 즉각 대외적으로 천명하고 각급 법원을 보호할 헌법상·조리상 작위의무가 있었음에도 침묵·방관하여 헌법 수호 책무를 중대하게 위반하였다.",
        highlightSpan: "헌법상·조리상 작위의무가 있었음에도 침묵·방관하여 헌법 수호 책무를 중대하게 위반",
        addressedIssues: ["I1"],
        fallacyIds: ["equivocation", "begging_question"],
        fallacyAnalysis:
          "‘사법부 수장으로서 대외적으로 규탄했어야 한다’는 규범적·도덕적 당위(민주주의 가치)를 실정법에 명시된 법적 작위의무 위반(헌법·법률)과 동일시하는 애매어의 오류가 나타납니다. 또한 헌재가 판단해야 할 ‘중대한 위반’을 전제로 단정합니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (중대성 요건)", "부작위 성립의 명시적 법적 근거"],
          explanation:
            "헌법이나 법원조직법에 대법원장이 계엄 선포 직후 대외 성명을 발표해야 한다는 명시적 조문이 부재합니다. ‘조리상 작위의무’만으로 파면에 이를 중대한 위법이 성립하는지 엄격한 법리 입증이 생략되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 사법 독립 (사법부의 정치적 자제 의무)"],
          explanation:
            "사법부 수장이 향후 재판 대상이 될 수 있는 사안에 대해 사전에 공개적 위헌 선언을 하는 것이 오히려 재판의 예단·중립성 원칙과 충돌할 수 있다는 긴장을 다루지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "조희대 대법원장 측·대리인단",
            summary:
              "계엄 당시 긴급 간부회의를 소집해 위헌성을 지적하고 계엄사령부 요구에 불응할 것을 내부 지시하는 등 실질적 조치를 취했다며 부작위 주장을 반박합니다.",
            linkedDocId: "doc-chief-justice-rebuttal",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "소추 사유 ②·④ · 주요 재판의 이례적 절차 운영",
        excerpt:
          "대선을 앞둔 유력 야당 후보의 공직선거법 위반 사건을 전원합의체에 회부해 불과 9일 만에 유죄 취지 파기환송을 선고하고, 한덕수 전 총리 내란 사건 상고심에서도 사건·기일 지정권을 자의적으로 행사하며 회피 의무를 저버려 재판의 공정성을 근본적으로 훼손하였다.",
        highlightSpan: "불과 9일 만에 유죄 취지 파기환송을 선고하고 ... 재판의 공정성을 근본적으로 훼손",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["begging_question"],
        fallacyAnalysis:
          "재판 속도의 ‘이례성’이나 정치적 파장을 곧바로 ‘위헌적 소송지휘권 남용’으로 등치시키는 논점 선취가 발생합니다. 절차의 신속성이 구체적으로 어떤 법률 조항을 위반했는지와 개별 합의 과정의 독립성 검토가 빠져 있습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제103조 (재판 독립)", "대법원 전원합의체 내규 예외 조항"],
          explanation:
            "대법원 내규상 신속한 심리가 필요한 사건의 즉시 지정 예외 규정과, 대법원장이 개별 대법관의 판결 초고·결론을 강제할 법적 통로가 없다는 구조적 사실이 생략되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 사법 독립 (판결 불만에 따른 정치적 보복 방지)"],
          explanation:
            "특정 정치인의 사건 판결을 계기로 사법부 수장을 탄핵할 경우, 향후 정권이 바뀔 때마다 판결에 불만을 품은 다수당이 탄핵을 반복할 수 있는 선례 위험을 다루지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "전국법원장회의 (2026.12.04)",
            summary:
              "재판의 진행 방식과 결론을 이유로 사법부 수장을 탄핵하는 것은 헌법이 보장하는 재판의 독립을 심대하게 침해하는 시도라며 단호히 반대했습니다.",
            linkedDocId: "doc-court-presidents",
          },
          {
            attribution: "조희대 대법원장 측",
            summary:
              "판결문에 반대의견과 보충의견이 모두 실린 점에서 합의 절차를 충실히 거쳤으며, 공직선거법상 신속 재판 취지에 부합한다고 반박합니다.",
            linkedDocId: "doc-chief-justice-rebuttal",
          },
        ],
      },
      {
        id: "p3",
        order: 3,
        label: "소추 사유 ③·⑤·⑥ · 사법행정·의회 통제·예산 위반",
        excerpt:
          "대법관 임명 제청권을 정당한 사유 없이 장기간 불행사해 최고법원 구성을 방해하고, 국회의 적법한 출석 요구와 국정감사 증인선서·증언을 반복 거부하였으며, 대법관 격려금과 업무추진비를 위법하게 집행하였다. 징계로 책임을 물을 수 없는 대법원장에 대해 국회가 헌법 제65조의 탄핵소추권을 행사하는 것은 불가피한 헌법 수호 조치이다.",
        highlightSpan: "국회가 헌법 제65조의 탄핵소추권을 행사하는 것은 불가피한 헌법 수호 조치",
        addressedIssues: ["I3", "I5", "I6"],
        fallacyIds: ["overgeneralization"],
        fallacyAnalysis:
          "재판 외적 사법행정·예산·의회 증언 사유를 별도로 적시한 점은 논리적 근거를 넓혔으나, ‘징계 불가 = 탄핵 불가피’로 연결하면서 국회 소추 과정에서 반드시 갖춰야 할 충분한 사실조사·청문·숙의 절차의 생략을 정당화하는 경향이 있습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (비례성·중대성 심사)", "헌법 제104조 (제청 재량 범위)"],
          explanation:
            "예산 집행 착오나 제청 지연 협의 과정이 실제로 파면을 정당화할 ‘중대한 법 위반’에 해당하는지, 그리고 탄핵소추 전 국회 법사위 차원의 충분한 사실조사가 선행되었는지가 빠져 있습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 3 · 숙의 민주주의 (절차적 정당성)", "가치 4 · 구조적 책임"],
          explanation:
            "소추안 보고 하루 만에 별도 조사와 공론화 없이 본회의 표결을 강행한 점, 그리고 2027년 6월 정년퇴임 시점을 고려할 때 헌재 각하 가능성과 직무 정지에 따른 사법 공백 비용이 누락되었습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "조 대법원장의 사법행정·재판 책임은 무겁지만, 소추안 보고 하루 만의 속전속결 표결은 헌정사 최초 대법원장 탄핵의 무게에 걸맞은 숙의와 검증이 부족했다고 지적했습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-mincheong-support",
    title: "민주화·진보 시민사회 탄핵 지지 성명 요지",
    subtitle: "과거 사법부의 역사적 과오와 사법개혁 당위를 근거로 탄핵 의결을 지지한 선언",
    stance: "pro_impeachment",
    stanceLabel: "탄핵 찬성 · 시민사회 성명",
    author: "민청학련동지회 등 일부 진보·시민사회 단체",
    date: "2026.12",
    sourceNote:
      "2026년 12월 탄핵 의결 전후 오마이뉴스 등 보도에 소개된 민청학련동지회 및 일부 대학·시민단체 지지 선언 요지 재구성",
    summary:
      "권위주의 시절 사법살인 등 사법부가 권력에 굴복해 온 역사적 과오를 상기시키며, 내란 청산과 근본적 사법개혁을 위해 조희대 대법원장 탄핵 의결은 정당하며 헌법재판소가 파면으로 응답해야 한다고 촉구했습니다.",
    coveredIssues: ["I1", "I2", "I4"],
    omittedIssues: ["I3", "I5", "I6"],
    overallBlindspotNote:
      "사법부에 대한 역사적 불신과 정치적 개혁 열망(민주주의 가치의 일면)을 강하게 호소하지만, 헌법 제65조가 요구하는 조희대 개인의 구체적·개별적 법 위반 입증(헌법·법률)으로 연결되는 법리적 가교가 비어 있습니다.",
    recommendedCounterDocId: "doc-law-profs-lawyers",
    focusProfile: {
      p1Impeachment: 40,
      p2Control: 92,
      p1Independence: 8,
      p2Deliberation: 12,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "과거 군사독재 사법살인 등 사법부의 역사적 과오",
        detail: "결정적 국면마다 권력의 편에 섰던 사법부의 구태를 환기.",
        status: "detour",
        fractureLabel: "↪ 논점 이탈 (Red Herring)",
        droppedUnderBridge: "조직의 과거사 ≠ 조희대 개인의 임기 중 구체적 법률 위반 입증",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 쟁점 연결",
        headline: "12·3 계엄 침묵과 주요 판결 = 국민 상식 배반",
        detail: "정치적·역사적 평가를 탄핵 사유 입증의 핵심 근거로 사용.",
        status: "fractured",
        fractureLabel: "⚡ 실정법·구체 법리 공백",
        droppedUnderBridge: "I3(제청)·I5(증언)·I6(예산) 검증 누락 및 헌법 제103조 경계 생략",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 선택지 압축",
        headline: "조희대 파면 없이는 내란 청산·사법개혁 불가",
        detail: "‘파면 아니면 개혁 불가’ 구도와 ‘주권자의 명령’ 호소.",
        status: "fractured",
        fractureLabel: "⚡ 흑백논리 · 다수 호소",
        droppedUnderBridge: "인물 교체 vs 사법행정 분권화(구조 개혁) 구분 및 헌재 독립 심리 존중 생략",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "헌법재판소의 즉각적 파면 결정 촉구",
        detail: "탄핵 의결의 정당성과 즉각 파면을 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "역사적 과오 환기 및 사법 불신",
        excerpt:
          "한국 사법부는 과거 군사독재 시절 사법살인에 가담하는 등 결정적 국면마다 민주주의와 인권 대신 권력의 편에 섰던 어두운 역사를 반성하지 않았다. 12·3 비상계엄 앞에서의 침묵은 그러한 사법부의 구태가 여전히 반복되고 있음을 보여준다.",
        highlightSpan: "과거 군사독재 시절 사법살인에 가담하는 등 ... 그러한 사법부의 구태가 여전히 반복",
        addressedIssues: ["I1"],
        fallacyIds: ["red_herring"],
        fallacyAnalysis:
          "과거 수십 년 전 사법부의 역사적 과오(사법살인)를 끌어와 현직 대법원장 개인의 탄핵 정당성 근거로 삼는 전형적인 논점 이탈(Red Herring)입니다. 기관의 역사적 오점이 개인에 대한 헌법적 파면 사유를 대신할 수는 없습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (개인 직무집행 위법성 원칙)", "자기책임의 원리"],
          explanation:
            "탄핵심판은 조직의 역사적 평가를 내리는 자리가 아니라, 피청구인 개인이 임기 중 직무집행에서 헌법과 법률을 중대하게 위반했는지 가리는 법적 절차입니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 사법 독립", "가치 3 · 숙의 민주주의"],
          explanation:
            "사법 불신을 해소하려는 목적이 타당하더라도, 그 수단이 사법부 독립 자체를 위축시키지 않는지 비교 형량하는 과정이 생략되었습니다.",
        },
        counterViewpoints: [
          {
            attribution: "법학 교수 160여 명 성명 (2026.12.14)",
            summary:
              "특정 사건이나 사법부에 대한 누적된 불만이 곧바로 정치적 탄핵으로 이어질 경우, 모든 법관의 재판상 독립이 위축된다고 경고했습니다.",
            linkedDocId: "doc-law-profs-lawyers",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "내란 청산과 파면 촉구",
        excerpt:
          "내란 사건과 주요 선거 재판에서 국민의 상식을 배반한 대법원장을 그대로 두고서는 내란 청산도 사법개혁도 불가능하다. 국회의 탄핵 의결은 주권자의 명령이며 헌법재판소는 즉각 파면을 결정해야 한다.",
        highlightSpan: "국민의 상식을 배반한 대법원장을 그대로 두고서는 ... 즉각 파면을 결정해야",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["false_dilemma", "ad_populum"],
        fallacyAnalysis:
          "‘파면 아니면 개혁 불가’라는 흑백논리(False Dilemma)와 ‘국민의 상식·주권자의 명령’이라는 다수 호소(Ad Populum)가 결합되어 있습니다. 탄핵 외 제도 개혁 경로와 헌재의 독립적 법리 심사 공간이 배제되었습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제103조 (재판 독립)", "헌법재판소법 (법리 기반 심리)"],
          explanation:
            "‘국민의 상식에 어긋나는 판결’이라는 정치적 평가와 ‘헌법·법률을 중대하게 위반한 위법 행위’는 법적으로 전혀 다른 기준입니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 구조적 책임 (인물 교체 vs 제도 개혁 구분)"],
          explanation:
            "대법원장 1인의 파면이 곧바로 제왕적 대법원장 체제 해체나 사법개혁으로 이어지지 않으며, 오히려 정치적 갈등으로 개혁 동력이 소진될 수 있다는 시민사회 내부의 우려를 생략했습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "개인 파면과 후임 인선에만 매몰되는 속전속결 탄핵이 오히려 사법행정 분권화 등 근본적 사법개혁의 본질을 흐릴 수 있다고 우려했습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-chief-justice-rebuttal",
    title: "조희대 대법원장 측·대리인단 반박 및 각하 주장 요지",
    subtitle: "6대 소추 사유 전면 부인 및 국회의 '소추권 남용'에 따른 각하 논리",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 피청구인 측",
    author: "조희대 대법원장 측 및 대리인단 (이종석 전 헌재소장 등)",
    date: "2026.12.10 ~ 12.18",
    sourceNote:
      "2026년 12월 탄핵 가결 직후 및 12월 18일 헌재 답변서 방향 발표 보도(한겨레·아이뉴스24·법률신문·데일리안 등) 피청구인 측 반박 요지 재구성",
    summary:
      "계엄 당시 내부 긴급 간부회의로 위헌성을 지적했고, 재판 심리 속도는 헌법 제103조 및 내규상 정당한 권한이며, 제청·국회 불출석·예산 사유 역시 재량 또는 실무 착오일 뿐이므로 정치적 소추권 남용으로 각하되어야 한다고 주장합니다.",
    coveredIssues: ["I1", "I2", "I3", "I4", "I5", "I6"],
    omittedIssues: [],
    overallBlindspotNote:
      "6대 사유 각각에 대한 법리적 방어(헌법·법률)는 촘촘히 전개했으나, 형식적 재량·내규 준수만으로 해소되지 않는 '국민적 사법 신뢰 훼손과 민주적 설명 책임'(민주주의 가치)을 사실상 외면했습니다.",
    recommendedCounterDocId: "doc-minbyun-pspd",
    focusProfile: {
      p1Impeachment: 20,
      p2Control: 10,
      p1Independence: 95,
      p2Deliberation: 65,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "계엄 시 내부 간부회의 소집 + 재판 내규 예외 준수",
        detail: "실정법상 명시된 대외 성명 의무가 없고 합의 절차도 거쳤다고 방어.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 동기 규정",
        headline: "재판 절차 비판 = 재판 불복이자 정치 보복",
        detail: "9일 파기환송의 형평성 의문을 정치적 동기로 일괄 환원.",
        status: "fractured",
        fractureLabel: "⚡ 동기 추궁 · 외관상 공정성 누락",
        droppedUnderBridge: "유독 선거 직전 사건에 예외를 발동한 이유와 국민적 신뢰 훼손 책임(민주주의 가치) 생략",
        linkedParagraphId: "p2",
      },
      {
        id: "f3",
        stageLabel: "3. 원칙 확장",
        headline: "제청 지연·국회 불출석·예산도 삼권분립 재량 영역",
        detail: "헌법 제103조의 사법 독립 논리를 사법행정·의회 증언까지 확장.",
        status: "fractured",
        fractureLabel: "⚡ 원칙의 과잉 일반화",
        droppedUnderBridge: "재판 외 사법행정·예산에 대한 의회 통제(국회증언감정법·헌법 제104조) 공백",
        linkedParagraphId: "p3",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "소추권 남용에 따른 헌재 심판 각하 요구",
        detail: "파면 요건 미달 및 각하를 주장.",
        status: "solid",
        linkedParagraphId: "p3",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "계엄 부작위 반박 · 내부 조치 강조",
        excerpt:
          "12·3 비상계엄 당시 긴급 간부회의를 소집해 계엄의 위헌성을 지적하고 계엄사령부의 부당한 요구에 응하지 말 것을 내부적으로 지시하는 등 필요한 조치를 다했다. 법률에 명시되지 않은 추상적 ‘대외 성명 발표 의무’ 불이행을 이유로 사법부 수장을 탄핵하는 것은 부당하다.",
        highlightSpan: "법률에 명시되지 않은 추상적 ‘대외 성명 발표 의무’ 불이행을 이유로 ... 부당",
        addressedIssues: ["I1"],
        fallacyIds: ["equivocation"],
        fallacyAnalysis:
          "실정법상 명시 조문이 없다는 법리 방어는 유력하나, 헌정 위기 시 사법부 수장이 국민에게 헌법 수호 의지를 공표해야 할 공적 책무와 내부 지시의 실질적 전파 여부(각급 법원 지침 부재)에 대한 의문을 ‘추상적 의무’로 일축합니다.",
        principle1Omission: {
          missingArticles: ["헌법 수호 의무 (헌법 전문·제66조·제101조 체계 해석)"],
          explanation:
            "긴급 간부회의의 실제 논의 내용과 각급 법원에 공식 지침이 하달되었는지 여부에 대한 객관적 기록 검증이 아직 헌재 심리 전 단계라 단정할 수 없습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 민주적 설명 책임", "가치 4 · 사법 신뢰"],
          explanation:
            "위헌적 비상계엄 상황에서 대법원이 대외적으로 침묵한 결과가 시민사회에 깊은 사법 불신을 남겼다는 민주주의적 책임을 전혀 인정하지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "국회 소추 측 및 민변·참여연대",
            summary:
              "비상계엄의 위헌·위법성에 대해 사법부 수장이 공개 침묵한 것은 헌정 최후 보루로서의 공적 책임을 저버려 국민 신뢰를 스스로 무너뜨린 행위라고 비판합니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "재판 절차 반박 · 헌법 제103조와 내규 예외",
        excerpt:
          "이재명 대통령 공직선거법 사건과 한덕수 전 총리 사건의 심리 방식과 속도는 대법원 내규의 예외 조항과 대법관 합의를 거친 독립된 재판 사항이다. 판결 내용과 절차에 대한 불만을 탄핵 사유로 삼는 것은 헌법 제103조의 재판 독립을 침해하는 재판 불복이자 정치적 보복이다.",
        highlightSpan: "탄핵 사유로 삼는 것은 헌법 제103조의 재판 독립을 침해하는 재판 불복이자 정치적 보복",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["appeal_to_motive", "overgeneralization"],
        fallacyAnalysis:
          "상대의 문제 제기를 ‘재판 불복·정치 보복’이라는 동기로 환원(동기 추궁)하고, ‘내규상 예외 허용 = 공정성 문제 없음’으로 과잉 일반화합니다. 이례적 9일 파기환송이 왜 유독 해당 사건에만 적용되었는지에 대한 합리적 설명은 빠져 있습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제27조 (공정한 재판을 받을 권리)", "법원조직법상 기일·회피 규율"],
          explanation:
            "대법원 내규에 예외 조항이 있더라도, 예외 발동의 객관적 기준과 타 사건과의 형평성·회피 의무 준수 여부는 별도로 따져야 할 절차적 쟁점입니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 사법부의 외관상 공정성(Appearance of Fairness)"],
          explanation:
            "민주주의 사법은 ‘실제로 공정할 뿐 아니라 공정하게 보여야 한다’는 신뢰의 원리를 갖는데, 선거 직전 이례적 속도전이 남긴 정치적 중립성 훼손 우려를 다루지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01)",
            summary:
              "대선을 앞둔 이례적 심리 진행으로 사법부의 정치적 중립성에 대한 시민의 신뢰를 스스로 훼손한 점은 대법원장이 책임져야 할 사안이라고 지적했습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
      {
        id: "p3",
        order: 3,
        label: "제청·국회 불출석·예산 사유 반박 및 각하 주장",
        excerpt:
          "대법관 제청은 대통령실과의 협의 과정에 따른 헌법상 재량 범위이며, 국회 출석·증언 거부는 삼권분립상 사법부 중립성을 지키기 위한 정당한 대응이었다. 업무추진비 역시 통상 기준 집행과 실무 착오 수준에 불과하므로 이번 탄핵은 정치적 소추권 남용으로서 각하되어야 한다.",
        highlightSpan: "삼권분립상 사법부 중립성을 지키기 위한 정당한 대응 ... 소추권 남용으로서 각하",
        addressedIssues: ["I3", "I5", "I6"],
        fallacyIds: ["overgeneralization"],
        fallacyAnalysis:
          "재판 독립 원칙을 대법관 인사 제청 장기 공백, 국회 국정감사 증언 거부, 예산 집행 같은 순수 사법행정 영역까지 포괄적 면책 사유로 확장 적용하는 과잉 일반화가 나타납니다.",
        principle1Omission: {
          missingArticles: ["헌법 제104조 (대법원 정상 구성 의무)", "국회증언감정법 (정당한 불출석 사유 범위)"],
          explanation:
            "재판에 관여하지 않는 사법행정·예산·인사 문제에 대해서까지 대법원장이 국회의 증언 요구를 포괄적으로 거부할 법적 권리가 있는지 다툼의 여지가 큽니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 선출되지 않은 권력의 민주적 통제"],
          explanation:
            "사법행정과 예산 집행마저 의회 통제와 설명 책임에서 면제된다면, 대법원장 권한을 견제할 민주적 장치가 사실상 사라진다는 반론을 누락했습니다.",
        },
        counterViewpoints: [
          {
            attribution: "국회 탄핵소추안 (2026.12.10)",
            summary:
              "대법관 공석 장기화와 국정감사 증언 거부, 예산 위법 집행은 재판 내용이 아닌 명백한 사법행정·의회 통제 위반 사안이라고 맞섭니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
    ],
  },
  {
    id: "doc-court-presidents",
    title: "전국법원장회의 · 전국법관대표회의 & 일선 판사회의 성명",
    subtitle: "사법부 내부에서 나온 '재판 독립 침해 및 부당한 정치적 탄핵 반대' 공식 입장",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 사법부 내부",
    author: "전국법원장회의(12.04) · 전국법관대표회의 · 각급 법원 판사회의",
    date: "2026.12.04 ~ 12.18",
    sourceNote:
      "2026년 12월 4일 전국법원장회의 공동 입장, 전국법관대표회의 정기회의 공식 입장 및 서울중앙·북부지법 등 일선 판사회의 성명 보도(법률신문·MBC·연합뉴스) 요지",
    summary:
      "국회의 대법원장 탄핵 추진과 가결에 대해 '헌법이 보장하는 재판의 독립을 심대하게 침해하는 부당한 정치적 시도'로 규정하고 단호히 반대한다는 사법부 공식 우려를 표명했습니다.",
    coveredIssues: ["I2", "I4"],
    omittedIssues: ["I1", "I3", "I5", "I6"],
    overallBlindspotNote:
      "6대 탄핵 사유 중 '재판 관련 사유'에만 초점을 맞춰 사법부 방어 논리를 구축하면서, 정작 사법부 내부에서도 비판이 제기된 비상계엄 당시 침묵·대법관 제청 지연·국회 불출석·예산 문제 등 4개 비(非)재판 사유를 통째로 언급하지 않았습니다.",
    recommendedCounterDocId: "doc-assembly-impeachment",
    focusProfile: {
      p1Impeachment: 10,
      p2Control: 12,
      p1Independence: 92,
      p2Deliberation: 70,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "국회의 탄핵 추진 = ‘재판 결과를 이유로 한 압박’",
        detail: "6개 소추 사유 중 재판 관련 2건만 부각해 사태 성격을 규정.",
        status: "fractured",
        fractureLabel: "⚡ 허수아비 공격 · 논점 축소",
        droppedUnderBridge: "계엄 부작위(I1)·제청 지연(I3)·국회 증언 거부(I5)·예산 의혹(I6) 4개 사유 통째로 누락",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 파장 예측",
        headline: "대법원장 직무정지 → 사법행정 전면 마비·기본권 침해",
        detail: "직무 정지가 곧바로 사법부 기능 붕괴로 이어진다고 경고.",
        status: "fractured",
        fractureLabel: "⚡ 미끄러운 비탈길 (대행 체제 생략)",
        droppedUnderBridge: "헌법 제65조 3항·권한대행 규정 및 ‘제왕적 대법원장 체제’ 자체의 구조 문제 누락",
        linkedParagraphId: "p2",
      },
      {
        id: "f3",
        stageLabel: "3. 자성 공백",
        headline: "사법부 신뢰 위기 원인에 대한 내부 성찰 부재",
        detail: "외부 정치권의 개입 중지만 요구하고 사법부 책임은 미언급.",
        status: "detour",
        fractureLabel: "↪ 사법 신뢰 책임(민주주의) 우회",
        droppedUnderBridge: "민변·참여연대가 지적한 ‘자초한 불신’에 대한 설명 책임 생략",
        linkedParagraphId: "p1",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "부당한 탄핵 시도에 단호히 반대",
        detail: "정치권의 사법부 흔들기 즉각 중단 촉구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "재판 독립 침해에 대한 단호한 반대",
        excerpt:
          "전국 법원장들과 각급 법원 판사들은 헌법이 보장하는 재판의 독립을 심대하게 침해하는 부당한 탄핵 등 정치적 시도에 단호히 반대한다. 개별 재판의 진행이나 결과를 이유로 사법부 수장의 직무를 정지시키는 것은 헌정사 초유의 심각한 사태이다.",
        highlightSpan: "개별 재판의 진행이나 결과를 이유로 사법부 수장의 직무를 정지시키는 것은",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["straw_man"],
        fallacyAnalysis:
          "국회가 제시한 6가지 소추 사유 중 재판 관련 사유만 뽑아내어 사안 전체를 ‘개별 재판을 이유로 한 정치적 탄핵’으로 축소하는 허수아비 공격·논점 축소(Cherry-Picking)가 나타납니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조", "헌법 제104조", "국회증언감정법·예산법령"],
          explanation:
            "소추안에 포함된 대법관 제청 장기 지연(I3), 국회 증언 거부(I5), 격려금·업추비 집행 의혹(I6) 등 재판 외 사법행정 사유의 사실 여부와 법리 검토가 완전히 생략되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 상호 견제", "가치 4 · 사법부 내부 자성"],
          explanation:
            "사법부가 스스로의 과오(12·3 계엄 당시 대응 미흡, 이례적 재판 운영으로 촉발된 신뢰 위기)에 대한 자성 없이 외부 견제만 ‘부당한 정치 시도’로 규정할 때 시민적 설득력이 약화되는 지점을 놓쳤습니다.",
        },
        counterViewpoints: [
          {
            attribution: "참여연대 논평 (2026.12.10)",
            summary:
              "이번 탄핵안 가결은 한국 사회에 불행한 일이나, 조 대법원장이 계엄 침묵과 이례적 재판 운영 등으로 국민적 불신을 자초한 측면이 분명하다고 짚었습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "사법 공백 및 삼권분립 훼손 우려",
        excerpt:
          "대법원장 직무 정지가 장기화되면 사법행정 전반의 마비와 재판 지연으로 이어져 결국 국민 기본권 침해로 귀결된다. 정치권은 삼권분립의 원칙을 존중하고 사법부 흔들기를 즉각 중단해야 한다.",
        highlightSpan: "사법행정 전반의 마비와 재판 지연으로 이어져 결국 국민 기본권 침해로 귀결",
        addressedIssues: ["I2"],
        fallacyIds: ["slippery_slope"],
        fallacyAnalysis:
          "대법원장 권한대행 체제(법원조직법상 선임 대법관 대행)와 헌법재판소의 심판 절차가 헌법 체계 내에 마련되어 있음에도 곧바로 ‘사법행정 전반의 마비’를 단정하는 미끄러운 비탈길 성격이 강합니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 제3항 (직무정지 효과)", "법원조직법 (대법원장 권한대행 규정)"],
          explanation:
            "헌법 자체가 탄핵소추 의결 시 직무 정지를 예정하고 권한대행 체제를 법률로 보완하고 있으므로, 직무 정지 효과 자체를 근거로 탄핵권 행사 자체를 위헌이라 단정하기 어렵습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 제왕적 대법원장 체제 개선"],
          explanation:
            "‘대법원장 1인의 직무 정지 = 사법행정 마비’가 사실이라면, 오히려 대법원장에게 과도하게 권한이 집중된 현행 사법행정 구조 자체를 분권화해야 한다는 개혁 논점이 생략되었습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 성명 (2026.12.01)",
            summary:
              "이번 위기의 본질은 개인을 넘어 제왕적 대법원장 체제에 있으며, 사법행정 분권화 같은 근본적 사법개혁으로 나아가야 한다고 강조했습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-law-profs-lawyers",
    title: "법학 교수(160여 명) 성명 & 변호사(895명) 시국선언",
    subtitle: "법학계·재야 법조계가 경고한 '모든 법관의 재판상 독립 위협' 논리",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 법학계·변호사",
    author: "사법 독립 침해 우려 법학 교수 일동(160여 명) · 전국 변호사 895명",
    date: "2026.12.14",
    sourceNote:
      "2026년 12월 14일 발표 「대법원장 탄핵소추에 대한 법학 교수 성명」 및 「법치주의와 사법독립 수호를 위한 변호사 시국선언」(법률신문·중앙일보·시사저널 보도) 요지",
    summary:
      "이번 탄핵소추는 대법원장 개인이 아니라 모든 법관의 재판상 독립에 대한 위협이며, 재판 결론에 대한 불만이 탄핵으로 이어지면 법관들이 정치권력의 눈치를 보게 될 것이라며 헌재의 엄정하고 신속한 심리를 촉구했습니다.",
    coveredIssues: ["I2", "I4"],
    omittedIssues: ["I1", "I3", "I5", "I6"],
    overallBlindspotNote:
      "헌법 제103조의 제도적 취지(헌법·민주주의의 사법 독립 축)를 설득력 있게 제시하지만, 재판 외 4개 소추 사유 검증을 건너뛰고 헌재의 기각·통제 기능보다 최악의 위축 효과(미끄러운 비탈길)에 무게를 실었습니다.",
    recommendedCounterDocId: "doc-assembly-impeachment",
    focusProfile: {
      p1Impeachment: 18,
      p2Control: 15,
      p1Independence: 94,
      p2Deliberation: 75,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "대법원장 탄핵 = 모든 법관의 재판상 독립 위협",
        detail: "개인에 대한 6개 사유 소추를 전체 법관의 독립 문제로 확장.",
        status: "fractured",
        fractureLabel: "⚡ 원칙의 과잉 일반화",
        droppedUnderBridge: "헌법 제65조가 법관을 탄핵 대상에 명시한 견제 취지(상호 견제) 생략",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 인과 추론",
        headline: "판결 불만 → 탄핵 반복 → 법관 전원 권력 눈치보기",
        detail: "헌재의 사법 심사 여과 기능 없이 즉각적 위축 시나리오 제시.",
        status: "fractured",
        fractureLabel: "⚡ 미끄러운 비탈길",
        droppedUnderBridge: "헌법재판소의 기각·각하 통제 기능 및 재판 외 4개 사유(I1·I3·I5·I6) 개별 검증 누락",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 법조 연대",
        headline: "법학교수 160여 명 · 변호사 895명 공동 우려",
        detail: "직무 정지로 인한 재판 지연과 기본권 침해를 강조.",
        status: "solid",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "헌법재판소의 신속·엄정한 법리 심리 촉구",
        detail: "정치 외압 배제와 헌법·법률 기준 판단을 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "모든 법관의 독립에 대한 위협 경고",
        excerpt:
          "이번 대법원장 탄핵소추는 조희대 대법원장 개인에 대한 문제가 아니라 대한민국 모든 법관의 재판상 독립에 대한 중대한 위협이다. 재판의 진행과 결론에 대한 정치적 불만이 탄핵으로 이어진다면 향후 어떤 법관도 정치권력의 눈치를 보지 않고 양심에 따라 심판할 수 없게 된다.",
        highlightSpan: "대한민국 모든 법관의 재판상 독립에 대한 중대한 위협 ... 정치권력의 눈치를 보지 않고 심판할 수 없게 된다",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["overgeneralization", "slippery_slope"],
        fallacyAnalysis:
          "특정 대법원장에 대한 6개 복합 사유 소추를 ‘모든 법관의 재판 독립 붕괴’로 확대하는 과잉 일반화와, 헌법재판소라는 헌법적 여과 장치를 건너뛰어 즉각적인 사법 예속을 단정하는 미끄러운 비탈길이 결합되어 있습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (법관 탄핵 명시)", "헌법 제111조 (헌재 탄핵심판권)"],
          explanation:
            "헌법은 제103조(재판 독립)와 동시에 제65조(법관 탄핵)를 병렬 규정하며, 그 남용 여부는 헌법재판소가 법리로 통제하도록 설계되어 있습니다. 탄핵소추 자체를 제103조 위배로 보면 제65조가 사문화되는 문제가 생깁니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 권력 상호 견제"],
          explanation:
            "사법부 수장이 실제로 헌법적 의무를 위반했을 때 의회가 어떤 수단으로 책임을 물을 수 있는지에 대한 대안적 견제 모델이 제시되지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "국회 소추 측 (2026.12.10)",
            summary:
              "징계로 책임을 묻기 어려운 대법원장에 대해 헌재의 사법적 심판을 구하는 것은 사법 독립 파괴가 아니라 헌법이 정한 견제 장치의 작동이라고 반박합니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "사법 공백 우려 및 헌재 신속 심리 촉구",
        excerpt:
          "전국 변호사 895명과 법학 교수들은 사법부 수장의 직무 정지로 인한 재판 지연과 국민 기본권 침해를 깊이 우려한다. 헌법재판소는 정치적 외압을 배제하고 오직 헌법과 법률에 따라 신속하고 엄정하게 결정을 내려 법치주의를 바로 세워야 한다.",
        highlightSpan: "전국 변호사 895명과 법학 교수들은 ... 오직 헌법과 법률에 따라 신속하고 엄정하게 결정",
        addressedIssues: ["I2"],
        fallacyIds: ["straw_man"],
        fallacyAnalysis:
          "헌법재판소의 법리 중심 심리를 촉구한 결론은 헌법·법률 기준에 충실하지만, 소추안에 포함된 대법관 제청 지연·국회 증언 거부·예산 의혹 등 비(非)재판 사유를 함께 검증해야 한다는 균형점을 생략했습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제104조", "국회증언감정법·예산법령"],
          explanation:
            "재판 사유가 기각되더라도 사법행정·의회 출석·예산 관련 3개 사유가 별도 법리 판단 대상이라는 점이 언급되지 않았습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 사법 신뢰 회복 과제"],
          explanation:
            "헌재가 탄핵을 기각하더라도 이미 훼손된 사법부 신뢰를 어떻게 회복할 것인지(계엄 침묵·이례적 속도전에 대한 설명 책임)는 과제에서 빠져 있습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "조 대법원장이 사법 신뢰를 스스로 훼손해 사태를 자초한 측면이 있으므로, 탄핵 찬반을 넘어 사법부 자체의 책임과 개혁이 병행되어야 한다고 강조합니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-university-declarations",
    title: "전국 대학가 시국선언 & 로스쿨생 공동성명 요지",
    subtitle: "서울대·고려대 등 100여 대학과 25개 로스쿨생이 제기한 '다수결의 한계와 숙의 부족'",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 대학가·청년",
    author: "전국 100여 대학 학생·자치기구 및 25개 로스쿨 재학생 1,000여 명",
    date: "2026.12.10 ~ 12.15",
    sourceNote:
      "2026년 12월 대학시국선언지도 집계 및 동아일보·시사저널·조선일보·경기일보 보도된 대학가·로스쿨 공동성명 핵심 논지 재구성",
    summary:
      "거대 의석을 앞세운 국회의 탄핵 추진이 충분한 숙의와 국민 설득을 생략했으며, '다수결이 곧 절차적 정당성을 보장하지 않는다'며 삼권분립과 사법부 안정성 수호를 촉구했습니다.",
    coveredIssues: ["I2"],
    omittedIssues: ["I1", "I3", "I4", "I5", "I6"],
    overallBlindspotNote:
      "민주주의 가치 중 '숙의 민주주의와 다수결의 한계'를 날카롭게 지적했으나, 정작 탄핵 대상자인 조희대 대법원장 측에 제기된 6대 의혹의 구체적 사실관계와 헌법·법률 위반 여부 검증 자체는 거의 다루지 않았습니다.",
    recommendedCounterDocId: "doc-assembly-impeachment",
    focusProfile: {
      p1Impeachment: 10,
      p2Control: 15,
      p1Independence: 78,
      p2Deliberation: 95,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "국회 다수 의석 ≠ 무제한 권력 (숙의·설득 생략)",
        detail: "소추안 보고 하루 만의 의결이 절차적 정당성을 훼손했다고 비판.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 실체 공백",
        headline: "절차 비판 → 조희대 측 6대 의혹 검증 건너뜀",
        detail: "국회 절차 비판을 곧바로 탄핵 사유 전체의 부당함으로 연결.",
        status: "fractured",
        fractureLabel: "⚡ 절차 문제와 실체 검증의 미분리",
        droppedUnderBridge: "계엄 부작위(I1)·제청 지연(I3)·한덕수 사건(I4)·증언 거부(I5)·예산(I6) 5개 쟁점 누락",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 여론 결집",
        headline: "100여 대학 · 로스쿨생 1,000명 ‘법치 근간 파괴’ 경고",
        detail: "광범위한 청년·대학가 우려와 체제 위기 프레임 강조.",
        status: "fractured",
        fractureLabel: "⚡ 미끄러운 비탈길 · 다수 호소",
        droppedUnderBridge: "대학가 내 소수 탄핵 찬성·사법개혁 선언의 공존과 헌재 안전장치 생략",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "절제된 의회 권력과 사법부 안정성 수호 촉구",
        detail: "정치권의 성찰과 헌재의 공정 판단 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "다수결의 한계와 숙의 절차 비판",
        excerpt:
          "국회의 다수 의석이 곧 무제한의 권력을 의미하지는 않는다. 헌정사 최초의 대법원장 탄핵이라는 중대한 결정을 내리면서 충분한 사실 조사와 사회적 숙의, 국민 설득 과정을 생략한 것은 민주주의의 절차적 정당성을 정면으로 훼손한 것이다.",
        highlightSpan: "국회의 다수 의석이 곧 무제한의 권력을 의미하지는 않는다 ... 충분한 사실 조사와 사회적 숙의",
        addressedIssues: ["I2"],
        fallacyIds: [],
        fallacyAnalysis:
          "이 문단 자체는 논리적 오류라기보다 숙의 민주주의 가치의 핵심을 정확히 짚은 타당한 비판입니다. 다만 이 정당한 절차 비판이 곧바로 ‘조희대 대법원장은 무결하다’는 실체적 결론으로 자동 연결되지는 않는다는 점을 구분해야 합니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (실체적 소추 사유 검증)"],
          explanation:
            "국회 의결 과정의 숙의 부족(절차 문제)과 6대 소추 사유의 실제 위법 여부(실체 문제)는 법리적으로 분리해 살펴야 합니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 사법 권력에 대한 견제 필요성"],
          explanation:
            "국회의 절제 없는 권력 행사는 비판하면서도, 비상계엄 침묵·대법관 제청 장기 지연 등 사법부 수장의 권력 행사에 대한 견제 공백 문제는 함께 다루지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "국회의 속전속결 절차가 숙의를 결여했다는 점에는 동의하면서도, 조 대법원장의 사법 신뢰 훼손 책임 자체는 결코 가볍지 않다고 선을 그었습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "삼권분립 훼손 우려 및 보수·시민연대 서명 확산",
        excerpt:
          "입법 권력을 이용해 사법부를 압박하고 재판의 독립을 흔드는 것은 자유민주주의와 법치주의의 근간을 뿌리째 위협하는 행위이다. 전국 100곳이 넘는 대학과 25개 로스쿨 1,000여 명의 예비 법조인이 한목소리로 우려하는 이유를 정치권은 무겁게 받아들여야 한다.",
        highlightSpan: "자유민주주의와 법치주의의 근간을 뿌리째 위협 ... 100곳이 넘는 대학과 25개 로스쿨 1,000여 명",
        addressedIssues: ["I2"],
        fallacyIds: ["slippery_slope", "ad_populum"],
        fallacyAnalysis:
          "‘법치주의 근간이 뿌리째 위협받는다’는 미끄러운 비탈길 표현과, 참여 대학·인원수를 강조하는 다수 호소(Ad Populum)가 결합되어 있습니다. 대학가 내에서도 일부 찬성·사법개혁 선언이 존재했다는 다양성은 생략됩니다.",
        principle1Omission: {
          missingArticles: ["6대 소추 사유 중 I1·I3·I4·I5·I6 개별 검증"],
          explanation:
            "비상계엄 대응, 대법관 제청 공석, 국정감사 증언 거부, 예산 집행 의혹 등 5개 쟁점이 통째로 누락되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 사법개혁에 대한 청년·시민 내부의 다양한 시선"],
          explanation:
            "대학 시국선언의 다수(80% 이상)가 비판 기조였으나, 동시에 내란 청산과 사법개혁을 요구하는 소수 시국선언도 공존했다는 공론장의 복합성이 지워졌습니다.",
        },
        counterViewpoints: [
          {
            attribution: "일부 대학 찬성 시국선언 및 진보 시민단체",
            summary:
              "절차적 우려만으로 사법부의 헌정 수호 책무 방기와 사법개혁 과제를 덮어서는 안 된다고 반박합니다.",
            linkedDocId: "doc-mincheong-support",
          },
        ],
      },
    ],
  },
  {
    id: "doc-minbyun-pspd",
    title: "민변 성명 & 참여연대 논평 (복합 비판 · 제3입장)",
    subtitle: "“조희대의 책임은 무겁지만, 국회의 속전속결 탄핵 절차에도 반대·우려한다”",
    stance: "third_position",
    stanceLabel: "복합 비판 · 제3입장",
    author: "민주사회를 위한 변호사모임(민변) · 참여연대",
    date: "2026.12.01 / 2026.12.10",
    sourceNote:
      "2026년 12월 1일 민변 성명 「조희대 대법원장은 즉각 사퇴하고, 국회는 탄핵이 아닌 근본적 사법개혁에 나서라」 및 12월 10일 참여연대 논평 보도(민변 공식·신문고뉴스) 요지",
    summary:
      "조희대 대법원장의 비상계엄 침묵·이례적 심리·제청 거부 등 사법 신뢰 훼손 책임을 강하게 비판하며 자진 사퇴를 요구하면서도, 국회가 소추안 보고 하루 만에 실질 조사 없이 탄핵을 밀어붙인 절차와 갈등 악화를 동시에 비판했습니다.",
    coveredIssues: ["I1", "I2", "I3", "I4"],
    omittedIssues: ["I5", "I6"],
    overallBlindspotNote:
      "찬반 양측의 맹점을 동시에 짚어 가장 균형 잡힌 민주주의 가치(사법 신뢰 + 숙의 + 구조 개혁) 시각을 보여주지만, ‘자진 사퇴를 당사자가 거부할 때 탄핵 외에 어떤 실효적 법적 강제 수단이 있는가’라는 실정법상 현실 딜레마에는 명확한 해법을 내놓지 못했습니다.",
    recommendedCounterDocId: "doc-assembly-impeachment",
    focusProfile: {
      p1Impeachment: 55,
      p2Control: 90,
      p1Independence: 55,
      p2Deliberation: 92,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 대법원장 비판",
        headline: "계엄 침묵·이례적 심리·제청 거부로 사법 신뢰 자초",
        detail: "조희대 대법원장의 공적 책임을 분명히 지적하고 자진 사퇴 촉구.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 국회 절차 비판",
        headline: "보고 하루 만의 속전속결 표결은 숙의·검증 결여",
        detail: "헌정사 첫 대법원장 탄핵의 무게에 걸맞지 않은 급박한 처리를 우려.",
        status: "solid",
        linkedParagraphId: "p2",
      },
      {
        id: "f3",
        stageLabel: "3. 실행 딜레마",
        headline: "자진 사퇴 거부 시 탄핵 외 법적 강제 수단 공백",
        detail: "‘탄핵 대신 사퇴·구조 개혁’을 제시하나 즉각적 책임 추궁 경로가 비어 있음.",
        status: "fractured",
        fractureLabel: "⚡ 실정법 현실 집행 공백",
        droppedUnderBridge: "대법원장 징계 불가 구조 + 국회 증언 거부(I5)·예산(I6) 실정법 쟁점 미분해",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "개인 파면을 넘어선 사법행정 분권화·구조 개혁",
        detail: "제왕적 대법원장 체제 해체와 헌재의 엄정 심리 병행 촉구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "조희대 대법원장의 자초한 책임과 사퇴 촉구",
        excerpt:
          "조희대 대법원장은 12·3 비상계엄 당시의 침묵, 대선을 앞둔 이례적 심리 진행, 한덕수 전 총리 사건 파기환송, 대법관 제청 거부 등을 통해 사법부의 정치적 중립성과 독립성에 대한 시민의 신뢰를 스스로 훼손했다. 오늘의 탄핵안 가결은 대법원장 스스로 초래한 측면이 분명하다.",
        highlightSpan: "사법부의 정치적 중립성과 독립성에 대한 시민의 신뢰를 스스로 훼손 ... 스스로 초래한 측면",
        addressedIssues: ["I1", "I2", "I3", "I4"],
        fallacyIds: [],
        fallacyAnalysis:
          "반대 진영이 회피하는 조 대법원장의 공적 책임과 사법 신뢰 훼손을 정면으로 지적합니다. 다만 국회 불출석(I5)과 예산 집행(I6) 등 순수 실정법 위반 쟁점은 비중 있게 다루지 않았습니다.",
        principle1Omission: {
          missingArticles: ["국회증언감정법·예산법령 (I5·I6)", "헌법 제65조 파면 요건 구분"],
          explanation:
            "‘자진 사퇴해야 할 정치적·도덕적 책임’과 ‘헌법재판소가 파면해야 할 법률상 중대 위반’의 경계를 구체적 조문별로 분해하지는 않았습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 재판 결과에 대한 외부 압력 경계"],
          explanation:
            "특정 판결(한덕수 사건 파기환송 등)을 사퇴 요구의 근거로 함께 거론할 때, 법원 내부에서 제기하는 ‘재판 독립 위축’ 우려와 어떻게 선을 그을지 기준이 모호합니다.",
        },
        counterViewpoints: [
          {
            attribution: "조희대 대법원장 측·전국법원장회의",
            summary:
              "재판 진행과 결론에 대한 불만으로 대법원장 사퇴나 탄핵을 요구하는 것 자체가 사법권 독립의 본질을 침해한다고 반박합니다.",
            linkedDocId: "doc-court-presidents",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "국회의 속전속결 탄핵 절차 우려와 구조적 사법개혁 요구",
        excerpt:
          "그러나 판결 결과 등을 계기로 국회가 소추안 보고 하루 만에 별다른 실질적 조사와 숙의 없이 표결을 강행한 것은 헌정사 최초 대법원장 탄핵의 무게에 걸맞지 않으며 한국 사회에 불행한 일이다. 이번 사태가 개인 파면이나 후임 인선에 머물지 말고 제왕적 대법원장 체제 해체와 사법행정 분권화 같은 근본적 사법개혁으로 이어져야 한다.",
        highlightSpan: "소추안 보고 하루 만에 별다른 실질적 조사와 숙의 없이 표결을 강행 ... 근본적 사법개혁",
        addressedIssues: ["I2"],
        fallacyIds: [],
        fallacyAnalysis:
          "찬성 진영이 놓친 ‘숙의 민주주의’와 양 진영이 모두 놓친 ‘제왕적 대법원장 체제 개혁’을 동시에 짚어낸 드문 제3지대 논리입니다. 다만 현실적 실행 공백(사퇴 거부 시 대안 부재)이라는 취약점을 남깁니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 외 대법원장 통제 수단 부재"],
          explanation:
            "현행 헌법·법원조직법상 대법원장이 자진 사퇴를 거부하면 징계 절차로도 해임할 수 없어, 결국 탄핵소추 외에 즉각적 법적 책임을 물을 실정법상 수단이 존재하지 않는다는 딜레마가 생략되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 실효적 책임 추궁의 시급성"],
          explanation:
            "장기적인 사법행정 분권화 입법만으로는 당장 진행 중인 헌정 위기와 사법 불신에 대한 책임을 묻기 어렵다는 찬성 측의 절박함을 충분히 해소하지 못합니다.",
        },
        counterViewpoints: [
          {
            attribution: "국회 탄핵 찬성 측 (범여권)",
            summary:
              "징계로 책임을 물을 수 없고 당사자가 자진 사퇴도 거부하는 상황에서 헌재 심판 청구가 유일한 합헌적 통제 수단이었다고 반론합니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
    ],
  },
  {
    id: "doc-media-framing",
    title: "주요 언론의 '숫자 대결 · 찬반 이분법' 보도 프레이밍 분석",
    subtitle: "6대 법리 쟁점은 사라지고 '169표 vs 100여 대학·895명' 세 대결로 압축된 뉴스 문법",
    stance: "media_framing",
    stanceLabel: "언론 보도 · 프레이밍 분석",
    author: "주요 일간지·방송·온라인 매체 경마식 보도 패턴 종합",
    date: "2026.12.10 ~ 12.16",
    sourceNote:
      "2026년 12월 탄핵 가결 이후 다수 언론이 반복한 제목·리드 문장 구성(표결 수·시국선언 집계 숫자 대비, 양 진영 격돌 구도)을 미디어 비평 관점에서 발췌·유형화",
    summary:
      "개별 소추 사유의 사실관계와 헌법 제65조·제103조의 법리적 충돌을 해부하기보다, 찬성 표 수와 반대 시국선언 참여 숫자, 정당 간 공방을 대립 구도로만 중계해 독자의 판단 근거를 흐리는 보도 관행을 짚습니다.",
    coveredIssues: ["I1", "I2"],
    omittedIssues: ["I3", "I4", "I5", "I6"],
    overallBlindspotNote:
      "뉴스 전달 글 자체가 ‘중립적 중계’를 표방하면서도 실제로는 다수에 호소하는 오류(숫자 경쟁)와 흑백논리(제3입장 삭제)를 구조적으로 재생산하여 6대 쟁점 중 4개 이상의 핵심 사실검증을 지워버립니다.",
    recommendedCounterDocId: "doc-minbyun-pspd",
    focusProfile: {
      p1Impeachment: 22,
      p2Control: 25,
      p1Independence: 22,
      p2Deliberation: 18,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 헤드라인 프레임",
        headline: "‘169표 가결’ vs ‘100여 대학 · 895명 반대’",
        detail: "법리 검증 대신 표결 수와 시국선언 참여 숫자 대결을 전면에 배치.",
        status: "detour",
        fractureLabel: "↪ 다수에 호소 (경마식 세 대결)",
        droppedUnderBridge: "헌재 탄핵심판은 여론 숫자가 아닌 헌법·법률 위반 사실로 결정된다는 법치 기준 실종",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 진영 이분법",
        headline: "여권·진보(찬성) vs 야권·보수·법조(반대) 50:50 병렬",
        detail: "양측 슬로건(‘정당한 견제’ vs ‘정치 보복’)만 기계적으로 대칭 인용.",
        status: "fractured",
        fractureLabel: "⚡ 흑백논리 · 제3입장 삭제",
        droppedUnderBridge: "민변·참여연대의 복합 비판과 I3·I4·I5·I6 개별 사실관계 검증 통째로 증발",
        linkedParagraphId: "p2",
      },
      {
        id: "f3",
        stageLabel: "3. 결말 프레임",
        headline: "‘극심한 국론 분열 불가피’로 체념적 종결",
        detail: "독자에게 판단 기준이나 제도적 해법 대신 피로감과 진영 대립만 남김.",
        status: "fractured",
        fractureLabel: "⚡ 공론장 숙의 기능 방기",
        droppedUnderBridge: "사법행정 분권화·탄핵 절차 보완 등 생산적 공론화 의제 차단",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "경마식 세 대결 · 여론조사 숫자 호소",
        excerpt:
          "‘169표 압도적 가결’에 맞서 전국 100여 개 대학 시국선언과 변호사 895명·법학 교수 180여 명의 반대 성명이 터져 나오고, 한국갤럽 여론조사에서도 반대 54% 대 찬성 32%로 집계되며 헌법재판소를 향한 여론전 압박 수위가 최고조에 달했다.",
        highlightSpan: "169표 압도적 가결에 맞서 ... 반대 54% 대 찬성 32%로 집계되며",
        addressedIssues: ["I2"],
        fallacyIds: ["ad_populum"],
        fallacyAnalysis:
          "기사 본문에서 6대 소추 사유의 법리적 쟁점 대신 의석수·대학 수·서명 인원 등 세(勢)의 크기만 나열함으로써, 독자가 무의식중에 ‘숫자가 더 큰 쪽이 정당하다’고 판단하게 만드는 다수에 호소하는 오류(Ad Populum)를 유발합니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조", "헌법 제103조", "헌법 제104조", "국회증언감정법"],
          explanation:
            "헌법재판소 탄핵심판은 여론조사나 서명 숫자가 아니라 오직 헌법·법률 위반 사실과 그 중대성으로 결정된다는 법치의 핵심 기준이 기사에서 실종되었습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 3 · 숙의 민주주의 (질적 논증의 공론장)"],
          explanation:
            "민주주의 공론장은 ‘누가 더 많은 인원을 동원했는가’가 아니라 ‘어떤 논거가 더 합당한가’를 따지는 장이어야 하는데, 경마식 보도가 숙의를 세 대결로 전락시킵니다.",
        },
        counterViewpoints: [
          {
            attribution: "헌법·법리 검증 관점",
            summary:
              "찬성 169표도, 반대 시국선언 100여 대학도 각각 6대 소추 사유의 사실관계 입증을 대신할 수 없으며, 각 쟁점별 증거와 헌법 조문을 분리해 읽어야 합니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "찬반 이분법 요약 · 제3입장 삭제",
        excerpt:
          "여권과 진보 진영은 ‘헌법 수호를 위한 정당한 견제’라며 파면을 촉구하는 반면, 야권과 보수·법조계는 ‘사법 독립을 파괴하는 정치 보복’이라며 맞서고 있어 극심한 국론 분열이 불가피할 전망이다.",
        highlightSpan: "여권과 진보 진영은 ... 야권과 보수·법조계는 ... 극심한 국론 분열",
        addressedIssues: ["I1", "I2"],
        fallacyIds: ["false_dilemma", "straw_man"],
        fallacyAnalysis:
          "진보=찬성, 보수·법조계=반대라는 도식적 흑백논리(False Dilemma)로 압축하면서, 진보 법조·시민사회(민변·참여연대) 내부의 복합 비판과 사법부 내부의 다양한 문제의식을 삭제했습니다.",
        principle1Omission: {
          missingArticles: ["I3(제청 지연) · I4(한덕수 사건) · I5(국회 증언) · I6(예산) 쟁점 누락"],
          explanation:
            "양측의 대표 슬로건(‘정당한 견제’ vs ‘정치 보복’)만 기계적으로 50:50 병렬 배치할 뿐, 실제로 어떤 사유에 사실 다툼이 있고 어떤 사유가 법리 쟁점인지 검증을 방기했습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 3 · 교차 숙의", "가치 4 · 구조적 대안 보도"],
          explanation:
            "‘국론 분열 불가피’라는 체념적 결말로 닫아버림으로써, 제왕적 대법원장 체제 개선이나 탄핵 절차 보완 같은 생산적 공론화 지점을 독자의 시야에서 차단합니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "‘조희대 책임 비판’과 ‘국회 속전속결 탄핵 우려’는 모순되지 않으며, 두 원칙의 긴장을 동시에 직시해야 사법개혁으로 나아갈 수 있다고 제시했습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-civic-350-coalition",
    title: "350여 개 시민사회단체 연대 공동 성명 요지",
    subtitle: "“조희대 파면이 곧 삼권분립과 헌법을 바로 세우는 길” — 헌재 신속 인용 촉구",
    stance: "pro_impeachment",
    stanceLabel: "탄핵 찬성 · 시민사회 연대",
    author: "350여 개 진보·시민사회단체 연대체",
    date: "2026.12 중순",
    sourceNote:
      "2026년 12월 중순 가톨릭평화방송·평화뉴스 등 보도에 소개된 350여 개 시민사회단체 연명 탄핵 인용 촉구 공동 성명 요지 재구성",
    summary:
      "12·3 비상계엄 당시의 침묵과 주요 내란·선거 재판의 공정성 훼손을 헌정 질서 위협으로 규정하고, 조희대 대법원장의 파면이야말로 무너진 삼권분립과 헌법을 복원하는 길이라며 헌법재판소의 신속한 인용 결정을 촉구했습니다.",
    coveredIssues: ["I1", "I2", "I4"],
    omittedIssues: ["I3", "I5", "I6"],
    overallBlindspotNote:
      "대규모 시민사회 연명(350여 단체)과 규범적 당위(민주적 책임)를 앞세우지만, 6대 사유 중 재판 외 실정법 쟁점(제청·국회 증언·예산) 검증과 국회 속전속결 표결의 숙의 부족 문제를 함께 다루지 않았습니다.",
    recommendedCounterDocId: "doc-kba-snu-lawschool",
    focusProfile: {
      p1Impeachment: 58,
      p2Control: 94,
      p1Independence: 12,
      p2Deliberation: 15,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "계엄 침묵 · 내란/선거 재판으로 사법부 헌정 책무 훼손",
        detail: "사법 신뢰 붕괴의 핵심 책임을 조희대 대법원장에게 귀속.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 규범 전환",
        headline: "대법원장 파면 = 삼권분립과 헌법 복원의 유일한 길",
        detail: "사법 신뢰 회복이라는 민주주의 목표를 곧바로 탄핵 인용으로 등치.",
        status: "fractured",
        fractureLabel: "⚡ 애매어의 오류 · 흑백논리",
        droppedUnderBridge: "헌법 제65조 파면 중대성 법리 기준 및 제도 개혁 대안 논의 생략",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 연대 압박",
        headline: "350여 개 시민사회단체 연명으로 헌재 신속 인용 촉구",
        detail: "대규모 시민사회 연명의 무게를 근거로 신속 파면 결정을 요구.",
        status: "detour",
        fractureLabel: "↪ 다수에 호소 · 숙의 절차 생략",
        droppedUnderBridge: "국회 보고 하루 만의 의결 논란 및 헌재의 독립적 증거 심리 존중 공백",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "헌법재판소의 조속한 파면 인용 결정 요구",
        detail: "헌정 질서 정상화를 위한 파면 선고 촉구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "파면을 통한 삼권분립 복원 주장",
        excerpt:
          "12·3 비상계엄 앞에서의 침묵과 선거·내란 관련 재판의 편파적 진행으로 사법부의 신뢰는 회복 불가능할 정도로 무너졌다. 조희대 대법원장의 파면이야말로 무너진 삼권분립과 헌법을 바로 세우는 유일한 길이다.",
        highlightSpan: "조희대 대법원장의 파면이야말로 무너진 삼권분립과 헌법을 바로 세우는 유일한 길",
        validStartingPoint:
          "사법부 수장이 헌정 위기와 공정성 논란 속에서 국민적 신뢰를 잃었을 때 민주적 책임 추궁이 필요하다는 문제의식은 타당합니다.",
        addressedIssues: ["I1", "I2", "I4"],
        fallacyIds: ["false_dilemma", "equivocation"],
        fallacyAnalysis:
          "‘파면만이 유일한 헌법 복원 경로’라는 흑백논리와, 사법 신뢰 훼손(민주주의 책임)을 실정법상 중대한 위법(헌법 제65조 요건)과 곧바로 동일시하는 애매어의 오류가 나타납니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (중대성 입증)", "헌법 제103조 (재판 독립)"],
          explanation:
            "헌재 탄핵심판은 정치적 신뢰 상실 여부가 아니라 구체적 법률 위반 사실과 그 중대성으로 판단하며, 재판 관련 사유는 헌법 제103조와의 충돌을 엄격히 가려야 합니다.",
        },
        principle2Omission: {
          missingValues: ["가치 3 · 숙의 민주주의", "가치 4 · 구조적 사법개혁"],
          explanation:
            "국회 보고 하루 만의 속전속결 탄핵 절차에 대한 숙의 부족 비판과, 인물 교체만으로 해결되지 않는 제왕적 대법원장 체제 개혁 논의가 빠졌습니다.",
        },
        counterViewpoints: [
          {
            attribution: "대한변호사협회 · 전국법관대표회의",
            summary:
              "탄핵은 중대한 위헌·위법 행위에 대한 최후의 법적 수단이지 사법 신뢰 불만을 해소하기 위한 정치적 수단이 되어서는 안 된다고 반박합니다.",
            linkedDocId: "doc-kba-snu-lawschool",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "350여 단체 연명 및 신속 인용 촉구",
        excerpt:
          "전국 350여 개 시민사회단체는 한목소리로 헌법재판소가 사법 권력의 눈치를 보지 말고 주권자의 요구에 부응해 신속히 파면을 인용할 것을 촉구한다.",
        highlightSpan: "350여 개 시민사회단체는 한목소리로 ... 주권자의 요구에 부응해 신속히 파면을 인용",
        validStartingPoint:
          "시민사회가 헌법재판소의 엄정하고 신속한 심리를 촉구하며 공론장에 참여하는 것은 민주적 표현의 자유에 속합니다.",
        addressedIssues: ["I1"],
        fallacyIds: ["ad_populum"],
        fallacyAnalysis:
          "단체 연명 규모(350여 개)와 ‘주권자의 요구’를 결론의 정당성 근거로 제시하는 다수에 호소하는 오류가 나타나며, 탄핵 반대 여론(한국갤럽 54%)과 대학가·법조계의 우려는 배제됩니다.",
        principle1Omission: {
          missingArticles: ["I3(제청)·I5(증언)·I6(예산) 개별 검증 누락"],
          explanation:
            "재판 외 실정법 쟁점들에 대한 구체적 증거 검토 없이 결론(신속 인용)만을 압박하는 구조입니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 헌재 심판의 정치적·여론적 독립"],
          explanation:
            "사법부 독립과 마찬가지로 헌법재판소 역시 찬반 여론 동원이나 단체 숫자가 아니라 헌법과 증거만으로 판단해야 한다는 원리가 희미해집니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 (2026.12.01) · 참여연대 (2026.12.10)",
            summary:
              "찬반이 첨예하게 갈리는 대법원장 탄핵 사안일수록 여론 압박보다 충분한 조사와 사회적 숙의, 구조 개혁 논의가 선행되어야 한다고 강조합니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
    ],
  },
  {
    id: "doc-pro-students",
    title: "내란 청산·사법개혁 전국 대학생 모임 선언 요지",
    subtitle: "대학가 내 탄핵 반대 주류에 맞서 “비상계엄 방패막이 사법부 개혁”을 촉구한 청년 선언",
    stance: "pro_impeachment",
    stanceLabel: "탄핵 찬성 · 대학생 모임",
    author: "내란 청산과 사법개혁을 바라는 전국 대학생 모임 (서울대지부 등)",
    date: "2026.12 중순",
    sourceNote:
      "2026년 12월 중순 MBC 등 보도에 소개된 전국 대학생 모임(건국대 기자회견·서울대지부 등) 탄핵 지지 및 사법개혁 선언 요지 재구성",
    summary:
      "대학가 시국선언의 다수가 탄핵에 비판적인 가운데, 조희대 대법원장이 12·3 비상계엄과 내란 세력의 방패막이 역할을 했다며 탄핵 정당성과 근본적 사법개혁을 촉구한 대학생 측 맞대응 선언입니다.",
    coveredIssues: ["I1", "I4"],
    omittedIssues: ["I2", "I3", "I5", "I6"],
    overallBlindspotNote:
      "대학가 여론이 단일하지 않음을 보여주며 12·3 계엄 책임을 날카롭게 묻지만, ‘쿠데타 세력의 방패막이’라는 강한 동기 규정으로 실정법 입증 과정을 건너뛰고 6대 사유 중 4건을 생략했습니다.",
    recommendedCounterDocId: "doc-korea-univ-assembly",
    focusProfile: {
      p1Impeachment: 45,
      p2Control: 90,
      p1Independence: 10,
      p2Deliberation: 20,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 출발 전제",
        headline: "12·3 계엄 침묵 · 내란 재판 파기환송에 대한 청년 분노",
        detail: "헌정 위기 당시 사법부가 민주주의 수호 역할을 방기했다고 비판.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 성격 규정",
        headline: "조희대 대법원장 = ‘쿠데타·내란 세력의 방패막이’",
        detail: "부작위와 개별 상고심 결론을 내란 옹호 동기로 직결해 규정.",
        status: "fractured",
        fractureLabel: "⚡ 동기 추궁 · 논점 선취",
        droppedUnderBridge: "계엄 당시 긴급 간부회의 내부 조치 반론 및 헌법 제103조 재판 독립 경계 생략",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 대학가 반론",
        headline: "탄핵 반대 대학 선언만 청년 전체의 뜻이 아님",
        detail: "사법개혁 없는 사법 독립 수호는 기득권 보호라고 반박.",
        status: "detour",
        fractureLabel: "↪ 4개 소추 사유(I2·I3·I5·I6) 검증 생략",
        droppedUnderBridge: "고려대 학생총회 등이 제기한 ‘국회 속전속결 절차·다수결 남용’ 우려 미응답",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "탄핵 인용과 철저한 사법개혁 동시 촉구",
        detail: "내란 청산 완수를 위한 파면 결정을 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "비상계엄·내란 사건 책임 추궁",
        excerpt:
          "조희대 대법원장은 12·3 비상계엄 당시 헌법 수호의 책무를 저버렸을 뿐 아니라 내란 관련 상고심 파기환송으로 사실상 쿠데타 세력의 방패막이 노릇을 했다. 이러한 사법부 수장을 탄핵하는 것은 정당한 민주적 청산이다.",
        highlightSpan: "사실상 쿠데타 세력의 방패막이 노릇을 했다",
        validStartingPoint:
          "12·3 비상계엄이라는 중대한 헌정 위기 앞에서 사법부 수장이 어떤 책임을 졌는지 청년 세대가 묻는 것은 정당한 시민적 문제 제기입니다.",
        addressedIssues: ["I1", "I4"],
        fallacyIds: ["appeal_to_motive", "begging_question"],
        fallacyAnalysis:
          "개별 상고심 판결(한덕수 전 총리 사건)과 계엄 시 대응을 ‘쿠데타 세력의 방패막이’라는 정치적 의도로 단정하는 동기 추궁의 오류와, 위법성 입증을 건너뛰는 논점 선취가 결합되어 있습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제103조 (판결 내용의 독립)", "형사·헌재 증거 법칙"],
          explanation:
            "대법원 전원합의체 판결의 법리적 당부를 검토하지 않은 채 정치적 동기로 단정하면, 헌법 제103조가 보호하는 법관의 독립 심판 원칙과 정면 충돌합니다.",
        },
        principle2Omission: {
          missingValues: ["가치 2 · 사법 독립", "가치 3 · 숙의 절차"],
          explanation:
            "국회가 충분한 사실 조사와 숙의 없이 하루 만에 탄핵안을 의결한 절차적 정당성 논란을 전혀 다루지 않았습니다.",
        },
        counterViewpoints: [
          {
            attribution: "고려대 학생총회 결의안 (2026.12.18)",
            summary:
              "판결 결과나 정치적 불만을 이유로 입법 다수파가 충분한 숙의 없이 대법원장을 탄핵하는 것은 삼권분립의 근간을 흔든다고 맞섭니다.",
            linkedDocId: "doc-korea-univ-assembly",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "사법개혁 당위와 대학가 다양성 강조",
        excerpt:
          "사법부의 과오를 덮어둔 채 ‘사법 독립’만 외치는 것은 특권 지키기에 불과하다. 일부 대학가의 탄핵 반대 움직임이 청년 전체의 목소리가 아니며, 내란 청산과 사법개혁을 위해 탄핵은 반드시 인용되어야 한다.",
        highlightSpan: "‘사법 독립’만 외치는 것은 특권 지키기에 불과하다",
        validStartingPoint:
          "대학가 내에서도 사법개혁을 중시하는 다양한 의견이 공존한다는 지적은 공론장의 흑백 이분법을 깨는 데 유의미합니다.",
        addressedIssues: ["I1"],
        fallacyIds: ["straw_man"],
        fallacyAnalysis:
          "고려대 학생총회·서울대 로스쿨생 등이 제기하는 삼권분립과 절차적 숙의 우려를 일괄해 ‘특권 지키기’로 축소하는 허수아비 공격이 나타납니다.",
        principle1Omission: {
          missingArticles: ["I2·I3·I5·I6 사유 검증 누락"],
          explanation:
            "탄핵소추안의 6가지 사유 중 4가지에 대한 법리·사실 검토 없이 사법개혁 당위로 결론을 도출했습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 3 · 반대 의견에 대한 상호 존중 숙의"],
          explanation:
            "다수 대학생이 우려하는 의회 다수결의 절제 문제를 ‘특권 옹호’로 치부하면 청년 공론장 내 실질적 토론이 차단됩니다.",
        },
        counterViewpoints: [
          {
            attribution: "서울대 로스쿨생 성명 「양심에 따라 독립하여」 (2026.12.18)",
            summary:
              "사법 독립은 법관의 특권이 아니라 정치권력으로부터 국민의 공정한 재판을 지키는 최후의 장치라고 반박합니다.",
            linkedDocId: "doc-kba-snu-lawschool",
          },
        ],
      },
    ],
  },
  {
    id: "doc-korea-univ-assembly",
    title: "고려대 학생총회 「대법원장 탄핵안 통과 규탄 결의안」",
    subtitle: "비상계엄 이후 2년 만의 첫 학생총회 성사 — 투표 2,201명 중 98.4%(2,166명) 가결",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 대학 학생총회",
    author: "고려대학교 학생총회 (중앙비상대책위원회 주관)",
    date: "2026.12.18",
    sourceNote:
      "2026년 12월 17일 소집~18일 새벽 정족수 돌파 가결(투표 2,201명·찬성 2,166명) 고려대 학생총회 결의안 및 연합뉴스·언론 보도 요지 재구성",
    summary:
      "단순 연명 시국선언을 넘어 2년 만에 정족수를 채운 대학 최초의 공식 학생총회 의결로, 국회의 일방적 대법원장 탄핵소추 가결을 삼권분립 훼손과 숙의 파괴로 규탄하고 헌재의 공정한 판단을 촉구했습니다.",
    coveredIssues: ["I2", "I4"],
    omittedIssues: ["I1", "I3", "I5", "I6"],
    overallBlindspotNote:
      "공식 학생총회라는 높은 절차적 대표성을 확보해 국회의 숙의 부족(민주주의 가치)을 강하게 비판했으나, 정작 조희대 대법원장 측에 제기된 비(非)재판 4개 사유(계엄 침묵·제청 지연·증언 거부·예산)의 실체 검증은 다루지 않았습니다.",
    recommendedCounterDocId: "doc-pro-students",
    focusProfile: {
      p1Impeachment: 12,
      p2Control: 16,
      p1Independence: 85,
      p2Deliberation: 96,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 공식 의결",
        headline: "2,201명 현장 투표·98.4% 찬성으로 학생총회 성사",
        detail: "12·3 계엄 이후 2년 만에 정족수를 채워 대학가 첫 공식 집단 결의.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 절차·독립 비판",
        headline: "충분한 숙의 없는 탄핵 의결 = 삼권분립 근간 파괴",
        detail: "다수 의석의 일방적 탄핵 추진이 재판 독립을 위협한다고 규탄.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 실체 검증 공백",
        headline: "재판 불복 프레임 집중 → 비(非)재판 4개 사유 생략",
        detail: "국회 절차 비판과 재판 독립 방어에 집중하며 사법행정 의혹은 미검토.",
        status: "fractured",
        fractureLabel: "⚡ 논점 축소 · 실체 검증 분리 미흡",
        droppedUnderBridge: "계엄 침묵(I1)·대법관 제청 장기 지연(I3)·국회 증언 거부(I5)·예산(I6) 사실 확인 생략",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "국회 탄핵안 규탄 및 헌법재판소의 엄정 판단 촉구",
        detail: "타 대학 공동행동 연대 및 헌정 질서 수호 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "학생총회 성사와 삼권분립·숙의 훼손 규탄",
        excerpt:
          "고려대학교 학생총회는 충분한 사실 조사와 사회적 숙의 없이 국회 다수 의석만으로 헌정사 최초의 대법원장 탄핵안을 통과시킨 것을 강력히 규탄한다. 입법부가 재판 결과를 문제 삼아 사법부 수장의 직무를 정지시키는 것은 삼권분립의 근간을 무너뜨리는 행위이다.",
        highlightSpan: "입법부가 재판 결과를 문제 삼아 사법부 수장의 직무를 정지시키는 것은",
        validStartingPoint:
          "헌정사 초유의 대법원장 탄핵이 충분한 숙의와 국민 설득 없이 하루 만에 처리된 절차적 하자를 비판하는 것은 숙의 민주주의 원칙에 정확히 부합합니다.",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["straw_man"],
        fallacyAnalysis:
          "절차적 숙의 비판은 타당하지만, 탄핵 사유 전체를 ‘재판 결과를 문제 삼은 것’으로 단순화(논점 축소)하면서 재판 외 사법행정·의회 통제 사유를 논의에서 제외했습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제104조 (제청 의무)", "국회증언감정법·예산법령"],
          explanation:
            "소추안에 포함된 대법관 제청 장기 지연(I3), 국정감사 증언 거부(I5), 격려금·업추비 집행 의혹(I6) 등 재판과 무관한 실정법 쟁점이 검토되지 않았습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 사법 권력에 대한 견제와 설명 책임"],
          explanation:
            "입법부의 권력 남용은 경계하면서도, 비상계엄 당시 침묵과 이례적 재판 속도전으로 스스로 사법 신뢰를 훼손한 대법원장의 공적 책임 문제는 빠져 있습니다.",
        },
        counterViewpoints: [
          {
            attribution: "민변 · 참여연대 (제3입장)",
            summary:
              "국회의 속전속결 탄핵 절차는 비판받아야 마땅하지만, 조 대법원장이 사법 신뢰를 자초해 훼손한 책임 자체는 별개로 엄중히 물어야 한다고 짚습니다.",
            linkedDocId: "doc-minbyun-pspd",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "압도적 가결(98.4%)과 대학가 연대 확산",
        excerpt:
          "2,201명이 참여한 학생총회에서 98.4%라는 압도적 찬성으로 규탄 결의안이 가결된 것은 거대 권력의 독주를 좌시하지 않겠다는 청년 세대의 준엄한 경고다. 정치권은 사법부 압박을 중단하고 헌법 질서로 돌아가야 한다.",
        highlightSpan: "98.4%라는 압도적 찬성으로 규탄 결의안이 가결된 것은 ... 청년 세대의 준엄한 경고",
        validStartingPoint:
          "2년 만에 정족수를 돌파해 공식 현장 의결을 이룬 것은 단순 온라인 서명보다 높은 공론장 참여도를 보여줍니다.",
        addressedIssues: ["I2"],
        fallacyIds: ["ad_populum"],
        fallacyAnalysis:
          "현장 총회에 자발적으로 모인 참여자의 98.4% 찬성률을 청년 세대 전체의 단일한 결론처럼 확장 해석하는 경향(다수에 호소·표본 편향 간과)이 나타납니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (법관 탄핵 제도 존재 이유)"],
          explanation:
            "국회의 절차적 남용을 비판하더라도, 헌재가 6대 사유의 사실관계와 법 위반 중대성을 가리는 헌법적 심판 절차 자체가 무효가 되지는 않습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 대학가 내부 이견과 사법개혁 논의"],
          explanation:
            "탄핵에 찬성하거나 사법개혁을 요구하는 소수 대학생들의 문제의식(12·3 계엄 책임 등)과 어떻게 대화할지가 생략되었습니다.",
        },
        counterViewpoints: [
          {
            attribution: "내란 청산·사법개혁 전국 대학생 모임",
            summary:
              "탄핵 반대 총회·선언이 청년 전체의 뜻이 아니며, 사법부의 계엄 당시 책임과 구조 개혁을 외면해서는 안 된다고 반론합니다.",
            linkedDocId: "doc-pro-students",
          },
        ],
      },
    ],
  },
  {
    id: "doc-kba-snu-lawschool",
    title: "대한변호사협회 성명 & 서울대 로스쿨생 「양심에 따라 독립하여」",
    subtitle: "법정 변호사단체와 예비 법조인들이 경고한 '사법 행정 공백과 국민 기본권 침해'",
    stance: "anti_impeachment",
    stanceLabel: "탄핵 반대 · 변협·로스쿨",
    author: "대한변호사협회(김정욱 협회장) · 서울대 로스쿨 재학생 일동",
    date: "2026.11 말 ~ 12.18",
    sourceNote:
      "대한변호사협회 공식 성명 및 2026년 12월 18일 발표 서울대 법학전문대학원 재학생 일동 성명 「양심에 따라 독립하여」(조선일보·대한변협 보도) 요지 재구성",
    summary:
      "탄핵은 중대한 위헌·위법 행위에 대한 최후 수단이어야 하며, 충분한 사실 확정 없는 대법원장 직무 정지는 사법 공백과 재판 지연을 초래해 국민 기본권을 침해하고 헌법 제103조의 양심에 따른 독립 심판을 위협한다고 지적했습니다.",
    coveredIssues: ["I2", "I4"],
    omittedIssues: ["I1", "I3", "I5", "I6"],
    overallBlindspotNote:
      "‘탄핵의 최후수단성’과 ‘국민의 재판받을 권리 보호’라는 정교한 법리(헌법·법률)를 제시하지만, 6대 사유 중 사법행정·의회 증언·예산 쟁점의 개별 사실 확인과 사법부 신뢰 위기 자성 과제를 비워두었습니다.",
    recommendedCounterDocId: "doc-civic-350-coalition",
    focusProfile: {
      p1Impeachment: 22,
      p2Control: 18,
      p1Independence: 95,
      p2Deliberation: 80,
    },
    logicFlow: [
      {
        id: "f1",
        stageLabel: "1. 헌법 원리",
        headline: "헌법 제103조 ‘양심에 따라 독립하여’ + 탄핵의 최후수단성",
        detail: "탄핵은 중대한 법 위반에 대한 최후 법적 책임 수단이지 정치 수단이 아님.",
        status: "solid",
        linkedParagraphId: "p1",
      },
      {
        id: "f2",
        stageLabel: "2. 기본권 우려",
        headline: "사실 미확정 직무정지 → 사법 공백·재판 지연 피해",
        detail: "사법행정 공백의 피해가 결국 일반 국민 기본권 침해로 귀결된다고 지적.",
        status: "fractured",
        fractureLabel: "⚡ 대행 체제 · 제왕적 구조 쟁점 생략",
        droppedUnderBridge: "법원조직법상 권한대행 규정 및 대법원장 1인 집중 구조 개혁 필요성 누락",
        linkedParagraphId: "p1",
      },
      {
        id: "f3",
        stageLabel: "3. 사유 검증 공백",
        headline: "재판 독립 침해 중심 비판 → 비(非)재판 4개 사유 미언급",
        detail: "계엄 부작위·제청 지연·국회 증언 거부·예산 집행의 사실 다툼은 생략.",
        status: "fractured",
        fractureLabel: "⚡ 논점 축소 (Cherry-Picking)",
        droppedUnderBridge: "대법관 공석 장기화(I3) 역시 국민 재판 지연과 직결된다는 역설 누락",
        linkedParagraphId: "p2",
      },
      {
        id: "f4",
        stageLabel: "4. 최종 결론",
        headline: "삼권분립 수호와 헌재의 엄정·신속한 기각 심리 촉구",
        detail: "법치주의와 사법부 안정성 회복을 요구.",
        status: "solid",
        linkedParagraphId: "p2",
      },
    ],
    paragraphs: [
      {
        id: "p1",
        order: 1,
        label: "탄핵의 최후수단성과 국민 기본권 피해 우려",
        excerpt:
          "탄핵 제도는 중대한 위헌·위법 행위에 대한 최후의 법적 책임을 묻는 장치이지 정치적 압박 수단이 아니다. 충분한 사실관계 확정 없이 대법원장 직무가 정지되면 사법행정 공백과 재판 지연이 심화되어 그 피해는 고스란히 국민에게 돌아간다.",
        highlightSpan: "대법원장 직무가 정지되면 사법행정 공백과 재판 지연이 심화되어 그 피해는 고스란히 국민에게",
        validStartingPoint:
          "탄핵권이 최후수단성의 원칙을 지켜야 하며, 사법부 혼란이 국민의 신속한 재판받을 권리를 해쳐서는 안 된다는 법리적 지적은 무겁게 경청할 대목입니다.",
        addressedIssues: ["I2"],
        fallacyIds: ["slippery_slope"],
        fallacyAnalysis:
          "권한대행 체제하에서도 재판 기능이 유지되는 현행 법원조직법 구조를 생략한 채 직무 정지를 곧바로 전면 재판 지연으로 연결하며, 정작 대법관 공석 장기화(I3)가 야기한 재판 지연 문제는 함께 다루지 않습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제104조 (대법관 제청 지연·공석)", "법원조직법 권한대행 규정"],
          explanation:
            "국민의 재판 지연 피해를 우려한다면, 대법관 임명 제청 장기 지연으로 대법원 심리가 지체된 사유(I3) 역시 동일한 잣대로 검증해야 일관성이 유지됩니다.",
        },
        principle2Omission: {
          missingValues: ["가치 4 · 제왕적 대법원장 권한 분산"],
          explanation:
            "대법원장 1인의 공백이 곧 사법행정 마비로 이어지는 구조라면, 사법행정 권한을 합의제 기구로 분산하는 개혁 과제가 함께 제시되어야 합니다.",
        },
        counterViewpoints: [
          {
            attribution: "국회 탄핵소추안 · 민변 성명",
            summary:
              "대법관 제청 장기 불행사 자체가 최고법원 구성과 국민의 신속한 재판권을 해친 사안이며, 제왕적 대법원장 체제 개편이 근본 해법이라고 지적합니다.",
            linkedDocId: "doc-assembly-impeachment",
          },
        ],
      },
      {
        id: "p2",
        order: 2,
        label: "서울대 로스쿨생 「양심에 따라 독립하여」 성명",
        excerpt:
          "헌법 제103조의 ‘양심에 따라 독립하여’라는 문구는 법관의 특권이 아니라 정치권력으로부터 국민을 지키는 마지막 방파제다. 재판에 대한 불만이 대법원장 탄핵으로 귀결되는 선례를 결코 용납해서는 안 된다.",
        highlightSpan: "재판에 대한 불만이 대법원장 탄핵으로 귀결되는 선례를 결코 용납해서는 안 된다",
        validStartingPoint:
          "헌법 제103조의 재판 독립이 법관 개인의 특권이 아닌 국민 기본권 보호 장치라는 헌법 해석은 법치주의의 핵심 원리입니다.",
        addressedIssues: ["I2", "I4"],
        fallacyIds: ["straw_man"],
        fallacyAnalysis:
          "소추안의 6개 사유 중 재판 관련 2개 사유만 부각해 탄핵 전체를 ‘재판에 대한 불만’으로 축소하면서, 계엄 당시 대응(I1)·국회 증언 거부(I5)·예산 집행(I6) 등 비(非)재판 사유를 생략했습니다.",
        principle1Omission: {
          missingArticles: ["헌법 제65조 (법관 탄핵 병렬 규정)", "국회증언감정법·예산법령"],
          explanation:
            "헌법은 제103조(재판 독립)와 제65조(법관 탄핵)를 함께 규정하고 있어, 재판 외 직무 위법 사유까지 제103조로 일괄 방어할 수는 없습니다.",
        },
        principle2Omission: {
          missingValues: ["가치 1 · 사법 신뢰 자성과 민주적 설명 책임"],
          explanation:
            "재판 독립을 지키기 위해서라도 사법부 스스로 비상계엄 침묵과 이례적 9일 파기환송에 대해 국민에게 충분히 설명해야 할 책무가 누락되었습니다.",
        },
        counterViewpoints: [
          {
            attribution: "350여 개 시민사회단체 연대 · 참여연대",
            summary:
              "사법 독립의 위기는 외부 압력뿐 아니라 사법부 스스로 공정성과 헌정 수호 신뢰를 무너뜨릴 때도 발생한다고 강조합니다.",
            linkedDocId: "doc-civic-350-coalition",
          },
        ],
      },
    ],
  },
];

export const DOC_MAP: Record<string, CuratedDocument> = Object.fromEntries(
  CURATED_DOCUMENTS.map((doc) => [doc.id, doc])
);
