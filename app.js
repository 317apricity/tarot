(() => {
  'use strict';

  const STORAGE_KEY = 'arcana_studio_ai_settings_v1';

  const PROVIDER_PRESETS = {
    openai: {
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
    },
    gemini: {
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
      model: 'gemini-2.5-flash',
    },
    custom: {
      endpoint: '',
      model: 'gpt-4o-mini',
    },
  };

  // 명세 기반 기본 운세 분야·스프레드 스펙 (JSON 누락 시 생성·보완용)
  const DEFAULT_CATEGORIES_SPEC = {
    version: '1.0.0',
    one_card_spread: {
      id: 'one_card',
      name: '원카드 (핵심 조언)',
      count: 1,
      slots: [
        {
          index: 0,
          role: '핵심 조언',
          description: '지금 이 순간 가장 필요한 핵심 통찰과 행동 지침',
          context_prefix: '지금 당신의 질문에 대해 카드가 건네는 가장 중요한 핵심 조언은',
        },
      ],
    },
    categories: [
      {
        id: 'love',
        name: '연애 및 대인관계',
        badge: 'LOVE & RELATION',
        description: '상대의 속마음부터 관계의 흐름, 재회와 대인관계의 미묘한 결을 읽어냅니다.',
        subtopics: [
          { id: 'inner_feelings', name: '속마음 리딩', context_hint: '상대방의 숨겨진 진심과 감정선', sample_questions: ['요즘 그 사람은 나를 어떻게 생각하고 있을까요?'] },
          { id: 'compatibility', name: '궁합 및 관계 발전', context_hint: '두 사람의 호흡과 앞으로의 관계 발전', sample_questions: ['우리 관계는 앞으로 더 깊어질 수 있을까요?'] },
          { id: 'reunion', name: '재회운', context_hint: '헤어진 인연과의 재회 가능성과 타이밍', sample_questions: ['헤어진 그 사람과 다시 이어질 가능성이 있을까요?'] },
          { id: 'crush', name: '짝사랑·썸', context_hint: '호감의 신호와 관계 진전 계기', sample_questions: ['지금 썸 타고 있는 사람과 연인으로 발전할 수 있을까요?'] },
          { id: 'interpersonal', name: '대인관계', context_hint: '주변 인물과의 신뢰 및 갈등 조율', sample_questions: ['현재 겪고 있는 대인관계 갈등을 지혜롭게 푸는 방법이 궁금해요.'] },
        ],
        default_spread: {
          id: 'love_3card',
          name: '관계 3카드 스프레드',
          count: 3,
          slots: [
            { index: 0, role: '나의 상태·마음', description: '현재 내가 지닌 감정의 온도와 태도', context_prefix: '현재 당신 자신의 내면 상태와 관계를 바라보는 시선은' },
            { index: 1, role: '상대의 속마음·상황', description: '상대방이 품고 있는 감정과 처한 여건', context_prefix: '상대방의 속마음과 현재 놓여 있는 상황은' },
            { index: 2, role: '관계의 흐름·조언', description: '앞으로 펼쳐질 관계의 전개와 조언', context_prefix: '두 사람 사이 향후 흐름과 당신에게 필요한 조언은' },
          ],
        },
      },
      {
        id: 'career',
        name: '직업, 진로 및 학업운',
        badge: 'CAREER & STUDY',
        description: '커리어 전환, 적성과 성장, 시험 및 프로젝트의 성패와 전략을 살핍니다.',
        subtopics: [
          { id: 'job_change', name: '취업·이직운', context_hint: '합격 가능성과 이직 타이밍', sample_questions: ['이번에 지원한 곳에서 좋은 결과를 얻을 수 있을까요?'] },
          { id: 'aptitude', name: '진로·적성', context_hint: '강점과 장기적 커리어 방향성', sample_questions: ['지금 걷고 있는 길이 내 적성에 맞을까요?'] },
          { id: 'study_exam', name: '학업·시험', context_hint: '준비 완성도와 시험 성과', sample_questions: ['다가오는 시험에서 원하는 결과를 거둘 수 있을까요?'] },
          { id: 'business_project', name: '사업·프로젝트', context_hint: '실행력과 사업 성과 전망', sample_questions: ['새로 준비 중인 프로젝트가 순조롭게 성과를 낼 수 있을까요?'] },
        ],
        default_spread: {
          id: 'career_3card',
          name: '커리어·성장 3카드 스프레드',
          count: 3,
          slots: [
            { index: 0, role: '현재 위치·강점', description: '지금까지 쌓아온 기반과 핵심 역량', context_prefix: '현재 당신이 서 있는 위치와 발휘할 수 있는 강점은' },
            { index: 1, role: '핵심 변수·과제', description: '돌파해야 할 변수와 집중할 과제', context_prefix: '앞으로의 성패를 가르는 핵심 변수이자 해결해야 할 과제는' },
            { index: 2, role: '앞으로의 방향·결과', description: '향후 전개될 방향과 예상 결과', context_prefix: '향후 전개될 커리어·학업의 방향과 예상되는 결과는' },
          ],
        },
      },
      {
        id: 'money',
        name: '금전 및 재물운',
        badge: 'WEALTH & FINANCE',
        description: '수입과 지출의 균형, 투자와 계약의 리스크, 자산 관리 전략을 점칩니다.',
        subtopics: [
          { id: 'cash_flow', name: '금전 흐름', context_hint: '수입과 지출, 자금 순환', sample_questions: ['앞으로 몇 달간 전반적인 금전 흐름이 어떨까요?'] },
          { id: 'investment_contract', name: '투자·계약', context_hint: '투자 판단과 계약 리스크', sample_questions: ['고민 중인 투자나 계약을 지금 진행해도 괜찮을까요?'] },
          { id: 'asset_management', name: '소비·자산 관리', context_hint: '지출 통제와 자산 축적 전략', sample_questions: ['자산을 더 안정적으로 모으기 위해 어떤 태도가 필요할까요?'] },
        ],
        default_spread: {
          id: 'money_3card',
          name: '재물 3카드 스프레드',
          count: 3,
          slots: [
            { index: 0, role: '현재 재정·자원 상태', description: '현재 보유한 경제적 기반과 자금 흐름', context_prefix: '현재 당신의 재정적 기반과 자원의 흐름은' },
            { index: 1, role: '주의할 함정·변수', description: '경계해야 할 재무 리스크와 변수', context_prefix: '재정적으로 반드시 경계하고 점검해야 할 함정과 변수는' },
            { index: 2, role: '유리한 선택·결과', description: '재물운을 키우는 유리한 선택과 결과', context_prefix: '더 안정적이고 풍요로운 결과를 이끄는 유리한 선택은' },
          ],
        },
      },
      {
        id: 'period',
        name: '기간별 종합운',
        badge: 'TIME HORIZON',
        description: '오늘, 이번 주, 이번 달, 신년의 시간 축을 따라 전체 운의 흐름을 짚어냅니다.',
        subtopics: [
          { id: 'today', name: '오늘의 운세', context_hint: '오늘 하루의 핵심 기운과 포인트', sample_questions: ['오늘 하루를 잘 보내기 위해 기억해야 할 흐름은 무엇인가요?'] },
          { id: 'weekly', name: '주간 운세', context_hint: '이번 주의 전반적 리듬', sample_questions: ['이번 주 전반적인 운의 흐름과 핵심 포인트가 궁금합니다.'] },
          { id: 'monthly', name: '월간 운세', context_hint: '이번 달의 기승전결', sample_questions: ['이번 달 나에게 가장 크게 작용할 운의 변화는 무엇인가요?'] },
          { id: 'new_year', name: '신년운세', context_hint: '한 해의 큰 흐름과 전환점', sample_questions: ['올 한 해 전반적인 운세와 가장 빛날 영역은 어디인가요?'] },
        ],
        default_spread: {
          id: 'period_3card',
          name: '시간 흐름 3카드 스프레드',
          count: 3,
          slots: [
            { index: 0, role: '초반 흐름', description: '해당 기간의 시작을 여는 에너지', context_prefix: '이 시기의 출발점에서 느껴지는 초반 흐름은' },
            { index: 1, role: '중반 핵심', description: '가장 뚜렷하게 드러나는 핵심 전환점', context_prefix: '흐름의 한가운데서 마주하게 될 핵심 전환점과 중심 과제는' },
            { index: 2, role: '후반 결과·조언', description: '마무리 국면의 결실과 조언', context_prefix: '마무리 국면에서 얻게 될 결과와 전체 시기를 관통하는 조언은' },
          ],
        },
      },
      {
        id: 'choice_inner',
        name: '양자택일 및 내면·심리',
        badge: 'CHOICE & INNER SELF',
        description: '두 선택지의 과정과 결과를 비교하거나 깊은 무의식과 치유의 실마리를 탐색합니다.',
        subtopics: [
          { id: 'either_or', name: '양자택일 A vs B', context_hint: '두 선택지 각각의 과정과 결과 비교', sample_questions: ['현재 안(A)을 유지하는 것과 새로운 선택(B)을 하는 것 중 무엇이 나을까요?'] },
          { id: 'psychology', name: '심리·무의식 탐색', context_hint: '내면의 욕구와 숨겨진 감정 탐색', sample_questions: ['요즘 내 마음이 불안하거나 공허한 진짜 이유는 무엇일까요?'] },
          { id: 'healing', name: '스트레스·치유 조언', context_hint: '마음의 평온과 회복을 위한 조언', sample_questions: ['지금의 스트레스를 덜어내고 마음을 회복하려면 무엇이 필요할까요?'] },
        ],
        default_spread: {
          id: 'choice_5card',
          name: '양자택일·내면 5카드 스프레드',
          count: 5,
          slots: [
            { index: 0, role: '현재 기준점', description: '선택이나 탐색을 시작하는 현재 중심 상태', context_prefix: '모든 선택과 감정의 출발점이 되는 현재 기준점은' },
            { index: 1, role: '선택지 A 과정', description: '선택지 A를 택했을 때 전개되는 과정', context_prefix: '선택지 A의 흐름을 따를 때 마주하게 되는 과정은' },
            { index: 2, role: '선택지 A 결과', description: '선택지 A가 도달하게 되는 결말', context_prefix: '선택지 A가 최종적으로 가져올 결과와 여운은' },
            { index: 3, role: '선택지 B 과정', description: '선택지 B를 택했을 때 펼쳐지는 과정', context_prefix: '선택지 B의 흐름을 따를 때 펼쳐지는 과정은' },
            { index: 4, role: '선택지 B 결과', description: '선택지 B가 도달하게 되는 결말', context_prefix: '선택지 B가 최종적으로 이어지는 결과와 통찰은' },
          ],
        },
      },
    ],
  };

  // 78장 카드 파일명/메타데이터 보완용 명세 테이블
  const MAJOR_CARD_SPECS = [
    [0, '바보', 'The Fool', '0. 바보 카드.jpg', '공기'],
    [1, '마법사', 'The Magician', '1. 마법사 카드.jpg', '공기'],
    [2, '여사제', 'The High Priestess', '2. 여사제 카드.jpg', '물'],
    [3, '여황제', 'The Empress', '3. 여황제 카드.jpg', '흙'],
    [4, '황제', 'The Emperor', '4. 황제 카드.jpg', '불'],
    [5, '교황', 'The Hierophant', '5. 교황 카드.jpg', '흙'],
    [6, '연인', 'The Lovers', '6. 연인 카드.jpg', '공기'],
    [7, '전차', 'The Chariot', '7. 전차 카드.jpg', '물'],
    [8, '힘', 'Strength', '8. 힘 카드.jpg', '불'],
    [9, '은둔자', 'The Hermit', '9. 은둔자 카드.jpg', '흙'],
    [10, '운명의 수레바퀴', 'Wheel of Fortune', '10. 운명의 수레바퀴.jpg', '불'],
    [11, '정의', 'Justice', '11. 정의 카드.jpg', '공기'],
    [12, '행맨', 'The Hanged Man', '12. 행맨 카드.jpg', '물'],
    [13, '죽음', 'Death', '13. 죽음 카드.jpg', '물'],
    [14, '절제', 'Temperance', '14. 절제 카드.jpg', '불'],
    [15, '악마', 'The Devil', '15. 악마 카드.jpg', '흙'],
    [16, '타워', 'The Tower', '16. 타워 카드.jpg', '불'],
    [17, '별', 'The Star', '17. 별 카드.jpg', '공기'],
    [18, '달', 'The Moon', '18. 달 카드.jpg', '물'],
    [19, '태양', 'The Sun', '19. 태양 카드.jpg', '불'],
    [20, '심판', 'Judgement', '20. 심판 카드.jpg', '불'],
    [21, '세계', 'The World', '21. 세계 카드.jpg', '흙'],
  ];

  const SUIT_SPECS = [
    { suit: 'cup', ko: '컵', en: 'Cups', element: '물' },
    { suit: 'pentacle', ko: '펜타클', en: 'Pentacles', element: '흙' },
    { suit: 'sword', ko: '소드', en: 'Swords', element: '공기' },
    { suit: 'wand', ko: '완드', en: 'Wands', element: '불' },
  ];

  const MINOR_RANKS = [
    { num: 1, ko: '에이스', en: 'Ace', fileSuffix: ' 에이스.jpg' },
    { num: 2, ko: '2', en: 'Two', fileSuffix: '2.jpg' },
    { num: 3, ko: '3', en: 'Three', fileSuffix: '3.jpg' },
    { num: 4, ko: '4', en: 'Four', fileSuffix: '4.jpg' },
    { num: 5, ko: '5', en: 'Five', fileSuffix: '5.jpg' },
    { num: 6, ko: '6', en: 'Six', fileSuffix: '6.jpg' },
    { num: 7, ko: '7', en: 'Seven', fileSuffix: '7.jpg' },
    { num: 8, ko: '8', en: 'Eight', fileSuffix: '8.jpg' },
    { num: 9, ko: '9', en: 'Nine', fileSuffix: '9.jpg' },
    { num: 10, ko: '10', en: 'Ten', fileSuffix: '10.jpg' },
    { num: 11, ko: '페이지', en: 'Page', fileSuffix: ' 페이지.jpg' },
    { num: 12, ko: '나이트', en: 'Knight', fileSuffix: ' 나이트.jpg' },
    { num: 13, ko: '퀸', en: 'Queen', fileSuffix: ' 퀸.jpg' },
    { num: 14, ko: '킹', en: 'King', fileSuffix: ' 킹.jpg' },
  ];

  function buildCanonicalCardSkeletons() {
    const list = [];
    for (const [number, name_ko, name_en, fileName, element] of MAJOR_CARD_SPECS) {
      list.push({
        id: `major_${String(number).padStart(2, '0')}`,
        arcana: 'major',
        suit: 'main',
        number,
        name_ko,
        name_en,
        element,
        image_path: `resources/cards/main/${fileName}`,
        keywords_up: ['핵심 전환', '직관적 통찰', '성장의 계기'],
        keywords_rev: ['내면 점검', '흐름 지연', '관점 전환'],
        meaning_up: `${name_ko} 카드가 정방향으로 나타나 질문의 핵심 주제가 또렷하게 드러나고 있음을 알립니다.`,
        meaning_rev: `${name_ko} 카드가 역방향으로 나타나 내면의 망설임이나 숨은 변수를 차분히 점검할 필요가 있음을 시사합니다.`,
        advice: '드러난 흐름을 차분히 받아들이고 중심을 잡은 채 다음 행동을 선택하세요.',
      });
    }
    for (const s of SUIT_SPECS) {
      for (const r of MINOR_RANKS) {
        list.push({
          id: `${s.suit}_${String(r.num).padStart(2, '0')}`,
          arcana: 'minor',
          suit: s.suit,
          number: r.num,
          name_ko: `${s.ko} ${r.ko}`,
          name_en: `${r.en} of ${s.en}`,
          element: s.element,
          image_path: `resources/cards/${s.suit}/${s.ko}${r.fileSuffix}`,
          keywords_up: [`${s.element} 에너지`, '현실적 전개', '긍정적 조화'],
          keywords_rev: [`${s.element} 불균형`, '신중한 조율', '속도 조절'],
          meaning_up: `${s.ko} ${r.ko} 정방향은 ${s.element} 원소의 성질이 순조롭게 발현되며 상황이 앞으로 나아가고 있음을 보여줍니다.`,
          meaning_rev: `${s.ko} ${r.ko} 역방향은 ${s.element} 원소의 흐름이 잠시 막혀 있거나 과열되어 균형 잡기가 필요함을 뜻합니다.`,
          advice: `${s.ko} 카드가 가리키는 현실적인 신호를 살피며 균형 있게 대응하세요.`,
        });
      }
    }
    return list;
  }

  function mergeCategoriesWithSpec(loaded) {
    const spec = DEFAULT_CATEGORIES_SPEC;
    if (!loaded || typeof loaded !== 'object') return structuredClone(spec);

    const oneCard = loaded.one_card_spread && Array.isArray(loaded.one_card_spread.slots) && loaded.one_card_spread.slots.length === 1
      ? loaded.one_card_spread
      : structuredClone(spec.one_card_spread);

    const loadedCats = Array.isArray(loaded.categories) ? loaded.categories : [];
    const mergedCats = spec.categories.map((specCat) => {
      const match = loadedCats.find((c) => c.id === specCat.id || c.name === specCat.name);
      if (!match) return structuredClone(specCat);

      const loadedSubs = Array.isArray(match.subtopics) ? match.subtopics : [];
      const mergedSubs = specCat.subtopics.map((specSub) => {
        const subMatch = loadedSubs.find((s) => s.id === specSub.id || s.name === specSub.name);
        return subMatch
          ? {
              ...specSub,
              ...subMatch,
              sample_questions: Array.isArray(subMatch.sample_questions) && subMatch.sample_questions.length
                ? subMatch.sample_questions
                : specSub.sample_questions,
            }
          : structuredClone(specSub);
      });

      const spread = match.default_spread && Array.isArray(match.default_spread.slots) && match.default_spread.slots.length === specCat.default_spread.count
        ? {
            ...specCat.default_spread,
            ...match.default_spread,
            slots: match.default_spread.slots.map((slot, idx) => ({
              ...specCat.default_spread.slots[idx],
              ...slot,
            })),
          }
        : structuredClone(specCat.default_spread);

      return {
        ...specCat,
        ...match,
        subtopics: mergedSubs,
        default_spread: spread,
      };
    });

    return {
      version: loaded.version || spec.version,
      one_card_spread: oneCard,
      categories: mergedCats,
    };
  }

  function mergeCardsWithSpec(loadedCards) {
    const skeletons = buildCanonicalCardSkeletons();
    const list = Array.isArray(loadedCards) ? loadedCards : [];
    const byId = new Map();
    const byPath = new Map();
    for (const item of list) {
      if (item && item.id) byId.set(item.id, item);
      if (item && item.image_path) byPath.set(item.image_path, item);
    }

    return skeletons.map((base) => {
      const found = byId.get(base.id) || byPath.get(base.image_path);
      if (!found) return base;
      return {
        ...base,
        ...found,
        image_path: base.image_path,
        keywords_up: Array.isArray(found.keywords_up) && found.keywords_up.length ? found.keywords_up : base.keywords_up,
        keywords_rev: Array.isArray(found.keywords_rev) && found.keywords_rev.length ? found.keywords_rev : base.keywords_rev,
        meaning_up: found.meaning_up || base.meaning_up,
        meaning_rev: found.meaning_rev || base.meaning_rev,
        advice: found.advice || base.advice,
      };
    });
  }

  function encodeResourcePath(rawPath) {
    return String(rawPath)
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
  }

  // 무편향 난수 (Web Crypto rejection sampling)
  function cryptoRandomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
      let val = 0;
      do {
        window.crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function cryptoRandomBool50() {
    return cryptoRandomInt(2) === 1;
  }

  // Fisher-Yates 무편향 셔플 + 각 카드 50% 정/역방향 배정
  function shuffleDeckFisherYates(cards) {
    const deck = cards.map((card) => ({
      card,
      isReversed: cryptoRandomBool50(),
    }));
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = cryptoRandomInt(i + 1);
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    return deck;
  }

  function createCardBackSVG(sizeClass = '') {
    return `
      <svg class="card-back-svg ${sizeClass}" viewBox="0 0 120 204" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="3" width="114" height="198" rx="8" stroke="#D8B36A" stroke-opacity="0.7" stroke-width="1.2"/>
        <rect x="8" y="8" width="104" height="188" rx="5" stroke="#D8B36A" stroke-opacity="0.35" stroke-width="0.8" stroke-dasharray="3 2"/>
        <path d="M16 18 L24 18 M16 18 L16 26 M104 18 L96 18 M104 18 L104 26 M16 186 L24 186 M16 186 L16 178 M104 186 L96 186 M104 186 L104 178" stroke="#F2DA9E" stroke-opacity="0.65" stroke-width="1.1"/>
        <circle cx="60" cy="102" r="36" stroke="#D8B36A" stroke-opacity="0.48" stroke-width="0.9"/>
        <circle cx="60" cy="102" r="26" stroke="#F2DA9E" stroke-opacity="0.32" stroke-width="0.7" stroke-dasharray="2 3"/>
        <polygon points="60,54 68,94 108,102 68,110 60,150 52,110 12,102 52,94" stroke="#F2DA9E" stroke-opacity="0.8" stroke-width="1" fill="#D8B36A" fill-opacity="0.1"/>
        <polygon points="60,68 78,102 60,136 42,102" stroke="#D8B36A" stroke-opacity="0.55" stroke-width="0.8"/>
        <circle cx="60" cy="102" r="6" fill="#F2DA9E" fill-opacity="0.75"/>
        <path d="M53 32 A8 8 0 1 0 67 32 A6.5 6.5 0 1 1 53 32 Z" fill="#F2DA9E" fill-opacity="0.7"/>
        <path d="M53 172 A8 8 0 1 1 67 172 A6.5 6.5 0 1 0 53 172 Z" fill="#F2DA9E" fill-opacity="0.7"/>
        <circle cx="34" cy="48" r="1.4" fill="#F2DA9E" fill-opacity="0.65"/>
        <circle cx="86" cy="48" r="1.4" fill="#F2DA9E" fill-opacity="0.65"/>
        <circle cx="34" cy="156" r="1.4" fill="#F2DA9E" fill-opacity="0.65"/>
        <circle cx="86" cy="156" r="1.4" fill="#F2DA9E" fill-opacity="0.65"/>
      </svg>
    `;
  }

  // 상태 관리
  const state = {
    categoriesData: null,
    cards: [],
    selectedCategoryId: 'love',
    selectedSubtopicId: 'inner_feelings',
    spreadMode: 'default', // 'default' | 'one_card'
    question: '',
    shuffledDeck: [], // { card, isReversed }[]
    pickedIndices: new Set(), // shuffledDeck indices picked
    slotDraws: [], // { slot, card, isReversed, isFlipped, deckIndex } | null
    readingRequestId: 0,
    aiSettings: loadAiSettings(),
  };

  function loadAiSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          provider: parsed.provider || 'openai',
          apiKey: parsed.apiKey || '',
          endpoint: parsed.endpoint ?? PROVIDER_PRESETS[parsed.provider || 'openai'].endpoint,
          model: parsed.model || PROVIDER_PRESETS[parsed.provider || 'openai'].model,
          timeoutMs: Number(parsed.timeoutMs) >= 2000 ? Number(parsed.timeoutMs) : 8000,
        };
      }
    } catch (_) {
      // ignore storage error
    }
    return {
      provider: 'openai',
      apiKey: '',
      endpoint: PROVIDER_PRESETS.openai.endpoint,
      model: PROVIDER_PRESETS.openai.model,
      timeoutMs: 8000,
    };
  }

  function saveAiSettings(settings) {
    state.aiSettings = settings;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {
      // ignore
    }
    updateEngineModeIndicator();
  }

  function hasAiConfigured() {
    const cfg = state.aiSettings;
    if (!cfg) return false;
    if (cfg.provider === 'custom') {
      return Boolean(cfg.endpoint && cfg.endpoint.trim());
    }
    return Boolean(cfg.apiKey && cfg.apiKey.trim() && cfg.endpoint && cfg.endpoint.trim());
  }

  // DOM 참조
  const el = {
    engineModeIndicator: document.getElementById('engineModeIndicator'),
    engineModeLabel: document.getElementById('engineModeLabel'),
    openSettingsBtn: document.getElementById('openSettingsBtn'),
    headerResetBtn: document.getElementById('headerResetBtn'),

    categoryGrid: document.getElementById('categoryGrid'),
    subtopicChips: document.getElementById('subtopicChips'),
    subtopicHint: document.getElementById('subtopicHint'),
    spreadToggle: document.getElementById('spreadToggle'),
    defaultSpreadTitle: document.getElementById('defaultSpreadTitle'),
    defaultSpreadDesc: document.getElementById('defaultSpreadDesc'),
    slotPreviewList: document.getElementById('slotPreviewList'),
    questionInput: document.getElementById('questionInput'),
    sampleQuestions: document.getElementById('sampleQuestions'),
    startReadingBtn: document.getElementById('startReadingBtn'),

    tableSection: document.getElementById('tableSection'),
    activeContextSummary: document.getElementById('activeContextSummary'),
    drawProgressBadge: document.getElementById('drawProgressBadge'),
    reshuffleBtn: document.getElementById('reshuffleBtn'),
    autoPickBtn: document.getElementById('autoPickBtn'),
    revealAllBtn: document.getElementById('revealAllBtn'),
    tableResetBtn: document.getElementById('tableResetBtn'),
    spreadSlots: document.getElementById('spreadSlots'),
    cardDeckFan: document.getElementById('cardDeckFan'),
    deckHint: document.getElementById('deckHint'),

    resultSection: document.getElementById('resultSection'),
    readingSourceBadge: document.getElementById('readingSourceBadge'),
    fallbackNotice: document.getElementById('fallbackNotice'),
    regenerateBtn: document.getElementById('regenerateBtn'),
    resultResetBtn: document.getElementById('resultResetBtn'),
    readingLoading: document.getElementById('readingLoading'),
    readingLoadingText: document.getElementById('readingLoadingText'),
    readingContent: document.getElementById('readingContent'),

    settingsModal: document.getElementById('settingsModal'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
    clearSettingsBtn: document.getElementById('clearSettingsBtn'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    aiProviderSelect: document.getElementById('aiProviderSelect'),
    aiApiKeyInput: document.getElementById('aiApiKeyInput'),
    aiEndpointInput: document.getElementById('aiEndpointInput'),
    aiModelInput: document.getElementById('aiModelInput'),
    aiTimeoutInput: document.getElementById('aiTimeoutInput'),
  };

  function getCurrentCategory() {
    return (
      state.categoriesData.categories.find((c) => c.id === state.selectedCategoryId) ||
      state.categoriesData.categories[0]
    );
  }

  function getCurrentSubtopic() {
    const cat = getCurrentCategory();
    return cat.subtopics.find((s) => s.id === state.selectedSubtopicId) || cat.subtopics[0];
  }

  function getCurrentSpread() {
    const cat = getCurrentCategory();
    return state.spreadMode === 'one_card'
      ? state.categoriesData.one_card_spread
      : cat.default_spread;
  }

  function updateEngineModeIndicator() {
    if (hasAiConfigured()) {
      el.engineModeIndicator.classList.add('is-ai');
      el.engineModeLabel.textContent = `AI 우선 (${state.aiSettings.model || 'LLM'}) · 폴백 대기`;
    } else {
      el.engineModeIndicator.classList.remove('is-ai');
      el.engineModeLabel.textContent = '로컬 룰 엔진 활성';
    }
  }

  // UI 렌더링: Setup
  function renderCategories() {
    const categories = state.categoriesData.categories;
    el.categoryGrid.innerHTML = '';
    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-card ${cat.id === state.selectedCategoryId ? 'active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(cat.id === state.selectedCategoryId));
      btn.innerHTML = `
        <span class="category-badge">${escapeHtml(cat.badge || 'FORTUNE')}</span>
        <span class="category-name">${escapeHtml(cat.name)}</span>
        <span class="category-desc">${escapeHtml(cat.description)}</span>
      `;
      btn.addEventListener('click', () => {
        state.selectedCategoryId = cat.id;
        state.selectedSubtopicId = cat.subtopics[0].id;
        renderCategories();
        renderSubtopics();
        renderSpreadOptions();
      });
      el.categoryGrid.appendChild(btn);
    }
  }

  function renderSubtopics() {
    const cat = getCurrentCategory();
    const currentSub = getCurrentSubtopic();
    el.subtopicChips.innerHTML = '';

    for (const sub of cat.subtopics) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn ${sub.id === currentSub.id ? 'active' : ''}`;
      btn.textContent = sub.name;
      btn.addEventListener('click', () => {
        state.selectedSubtopicId = sub.id;
        renderSubtopics();
      });
      el.subtopicChips.appendChild(btn);
    }

    el.subtopicHint.textContent = currentSub.context_hint
      ? `초점: ${currentSub.context_hint}`
      : '';

    el.sampleQuestions.innerHTML = '';
    for (const q of currentSub.sample_questions || []) {
      const qBtn = document.createElement('button');
      qBtn.type = 'button';
      qBtn.className = 'sample-q-btn';
      qBtn.textContent = `“${q}”`;
      qBtn.addEventListener('click', () => {
        el.questionInput.value = q;
        state.question = q;
      });
      el.sampleQuestions.appendChild(qBtn);
    }
  }

  function renderSpreadOptions() {
    const cat = getCurrentCategory();
    const def = cat.default_spread;
    el.defaultSpreadTitle.textContent = `${def.name} (${def.count}장)`;
    el.defaultSpreadDesc.textContent =
      def.count === 5
        ? '기준점부터 두 선택지의 과정·결과까지 입체 비교'
        : '질문의 흐름을 3장의 입체 구도로 깊이 있게 리딩';

    const buttons = el.spreadToggle.querySelectorAll('.spread-option');
    buttons.forEach((btn) => {
      const mode = btn.dataset.mode;
      btn.classList.toggle('active', mode === state.spreadMode);
    });

    const activeSpread = getCurrentSpread();
    el.slotPreviewList.innerHTML = activeSpread.slots
      .map(
        (slot, idx) =>
          `<span class="slot-preview-pill"><strong>${idx + 1}.</strong>${escapeHtml(slot.role)}</span>`
      )
      .join('');
  }

  // 셔플 및 카드 테이블 시작
  function startNewSession({ scrollToTable = true } = {}) {
    state.readingRequestId += 1;
    state.question = el.questionInput.value.trim();

    const spread = getCurrentSpread();
    state.shuffledDeck = shuffleDeckFisherYates(state.cards);
    state.pickedIndices = new Set();
    state.slotDraws = spread.slots.map(() => null);

    el.tableSection.hidden = false;
    el.headerResetBtn.hidden = false;
    el.resultSection.hidden = true;
    el.readingContent.innerHTML = '';
    el.fallbackNotice.hidden = true;

    const cat = getCurrentCategory();
    const sub = getCurrentSubtopic();
    const qDisplay = state.question || `${sub.name}에 대한 흐름`;
    el.activeContextSummary.textContent = `${cat.name} · ${sub.name} · ${spread.name} — “${qDisplay}”`;

    renderSpreadSlots();
    renderDeckFan();
    updateTableControls();

    if (scrollToTable) {
      el.tableSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function reshuffleRemainingDeck() {
    const spread = getCurrentSpread();
    // 이미 뽑힌 카드는 보존하고, 뽑히지 않은 남은 카드만 Fisher-Yates로 재셔플
    const remainingEntries = [];
    state.shuffledDeck.forEach((entry, idx) => {
      if (!state.pickedIndices.has(idx)) {
        remainingEntries.push({
          card: entry.card,
          isReversed: cryptoRandomBool50(),
        });
      }
    });

    for (let i = remainingEntries.length - 1; i > 0; i -= 1) {
      const j = cryptoRandomInt(i + 1);
      const tmp = remainingEntries[i];
      remainingEntries[i] = remainingEntries[j];
      remainingEntries[j] = tmp;
    }

    // 뽑힌 인덱스 자리는 그대로 두고 미선택 슬롯만 새 셔플 결과로 채움
    let cursor = 0;
    const rebuilt = state.shuffledDeck.map((entry, idx) => {
      if (state.pickedIndices.has(idx)) return entry;
      const next = remainingEntries[cursor];
      cursor += 1;
      return next;
    });

    state.shuffledDeck = rebuilt;
    renderDeckFan();
    el.cardDeckFan.classList.remove('is-shuffling');
    void el.cardDeckFan.offsetWidth;
    el.cardDeckFan.classList.add('is-shuffling');

    const pickedCount = state.slotDraws.filter(Boolean).length;
    el.deckHint.textContent =
      pickedCount < spread.count
        ? '78장 덱을 무편향 Fisher-Yates 알고리즘으로 새롭게 섞었습니다. 끌리는 카드를 선택하세요.'
        : '모든 카드가 선택되었습니다. 위 슬롯의 카드를 클릭해 공개하세요.';
  }

  function pickCardFromDeck(deckIndex) {
    if (state.pickedIndices.has(deckIndex)) return;
    const nextEmptySlot = state.slotDraws.findIndex((item) => item === null);
    if (nextEmptySlot === -1) return;

    const spread = getCurrentSpread();
    const drawn = state.shuffledDeck[deckIndex];
    state.pickedIndices.add(deckIndex);
    state.slotDraws[nextEmptySlot] = {
      slot: spread.slots[nextEmptySlot],
      card: drawn.card,
      isReversed: drawn.isReversed,
      isFlipped: false,
      deckIndex,
    };

    renderSpreadSlots();
    renderDeckFan();
    updateTableControls();
  }

  function autoPickRemaining() {
    const emptyCount = state.slotDraws.filter((item) => item === null).length;
    if (emptyCount === 0) return;

    const availableIndices = [];
    for (let i = 0; i < state.shuffledDeck.length; i += 1) {
      if (!state.pickedIndices.has(i)) availableIndices.push(i);
    }

    for (let k = 0; k < emptyCount && availableIndices.length > 0; k += 1) {
      const randPos = cryptoRandomInt(availableIndices.length);
      const chosenDeckIdx = availableIndices.splice(randPos, 1)[0];
      pickCardFromDeck(chosenDeckIdx);
    }
  }

  function flipSlotCard(slotIdx) {
    const draw = state.slotDraws[slotIdx];
    if (!draw || draw.isFlipped) return;
    draw.isFlipped = true;

    const cardInner = el.spreadSlots.querySelector(`.slot-card-inner[data-slot="${slotIdx}"]`);
    if (cardInner) {
      cardInner.classList.add('is-flipped');
      const promptChip = cardInner.querySelector('.flip-prompt-chip');
      if (promptChip) promptChip.remove();
    }

    const metaEl = el.spreadSlots.querySelector(`.slot-meta[data-slot="${slotIdx}"]`);
    if (metaEl) {
      metaEl.innerHTML = renderFlippedMetaHtml(draw);
    }

    updateTableControls();
    checkAllRevealedAndGenerate();
  }

  function revealAllCards() {
    const unflippedIndices = state.slotDraws
      .map((draw, idx) => (draw && !draw.isFlipped ? idx : -1))
      .filter((idx) => idx !== -1);

    unflippedIndices.forEach((slotIdx, order) => {
      setTimeout(() => {
        flipSlotCard(slotIdx);
      }, order * 170);
    });
  }

  function checkAllRevealedAndGenerate() {
    const allFilled = state.slotDraws.length > 0 && state.slotDraws.every((d) => d !== null);
    const allFlipped = allFilled && state.slotDraws.every((d) => d.isFlipped);
    if (allFlipped) {
      generateReading();
    }
  }

  function renderFlippedMetaHtml(draw) {
    const orientClass = draw.isReversed ? 'reversed' : 'upright';
    const orientLabel = draw.isReversed ? '역방향 (Reversed)' : '정방향 (Upright)';
    return `
      <span class="orientation-badge ${orientClass}">${orientLabel}</span>
      <span class="slot-card-name">${escapeHtml(draw.card.name_ko)}</span>
    `;
  }

  function renderSpreadSlots() {
    const spread = getCurrentSpread();
    el.spreadSlots.className = `spread-slots count-${spread.count}`;
    el.spreadSlots.innerHTML = '';

    const nextEmptyIdx = state.slotDraws.findIndex((item) => item === null);

    spread.slots.forEach((slot, idx) => {
      const draw = state.slotDraws[idx];
      const slotCard = document.createElement('div');
      slotCard.className = `tarot-slot ${draw ? 'is-filled' : ''} ${idx === nextEmptyIdx ? 'is-next' : ''}`;

      let sceneContent = '';
      let metaContent = `<span class="slot-wait-label">${idx === nextEmptyIdx ? '다음 선택 대기 중' : '카드 대기'}</span>`;

      if (draw) {
        const encodedSrc = encodeResourcePath(draw.card.image_path);
        const reversedClass = draw.isReversed ? 'is-reversed' : '';
        const flippedClass = draw.isFlipped ? 'is-flipped' : '';
        const altLabel = `${draw.card.name_ko} (${draw.isReversed ? '역방향' : '정방향'})`;

        sceneContent = `
          <div
            class="slot-card-inner ${flippedClass}"
            data-slot="${idx}"
            role="button"
            tabindex="0"
            aria-label="${escapeHtml(slot.role)} 카드 ${draw.isFlipped ? '공개됨' : '클릭하여 앞면 공개'}"
          >
            <div class="card-face card-face-back">
              ${createCardBackSVG()}
              ${draw.isFlipped ? '' : '<span class="flip-prompt-chip">클릭해 공개</span>'}
            </div>
            <div class="card-face card-face-front">
              <div class="card-art-wrap ${reversedClass}">
                <img
                  src="${encodedSrc}"
                  alt="${escapeHtml(altLabel)}"
                  loading="eager"
                  data-raw-path="${escapeHtml(draw.card.image_path)}"
                />
              </div>
            </div>
          </div>
        `;

        if (draw.isFlipped) {
          metaContent = renderFlippedMetaHtml(draw);
        } else {
          metaContent = '<span class="slot-wait-label">카드를 눌러 앞면을 확인하세요</span>';
        }
      } else {
        sceneContent = `
          <div class="slot-placeholder">
            <span class="slot-placeholder-sigil">✦</span>
            <span>${idx + 1}번 자리<br/>${escapeHtml(slot.role)}</span>
          </div>
        `;
      }

      slotCard.innerHTML = `
        <div class="slot-header">
          <span class="slot-index">POSITION 0${idx + 1}</span>
          <h3 class="slot-role">${escapeHtml(slot.role)}</h3>
        </div>
        <div class="slot-card-scene">${sceneContent}</div>
        <div class="slot-meta" data-slot="${idx}">${metaContent}</div>
      `;

      const inner = slotCard.querySelector('.slot-card-inner');
      if (inner) {
        inner.addEventListener('click', () => flipSlotCard(idx));
        inner.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            flipSlotCard(idx);
          }
        });
      }

      const img = slotCard.querySelector('img');
      if (img) {
        img.addEventListener('error', () => {
          if (!img.dataset.retriedRaw && img.dataset.rawPath) {
            img.dataset.retriedRaw = '1';
            img.src = img.dataset.rawPath;
          }
        });
      }

      el.spreadSlots.appendChild(slotCard);
    });
  }

  function renderDeckFan() {
    const spread = getCurrentSpread();
    const allFilled = state.slotDraws.every((d) => d !== null);
    el.cardDeckFan.innerHTML = '';

    state.shuffledDeck.forEach((_, idx) => {
      const isPicked = state.pickedIndices.has(idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `deck-card-btn ${isPicked ? 'is-picked' : ''}`;
      btn.disabled = isPicked || allFilled;
      btn.setAttribute('aria-label', `셔플된 ${idx + 1}번째 카드 선택`);
      btn.innerHTML = createCardBackSVG('deck-svg');
      btn.addEventListener('click', () => pickCardFromDeck(idx));
      el.cardDeckFan.appendChild(btn);
    });

    if (allFilled) {
      el.deckHint.textContent = `${spread.count}장의 카드가 모두 배정되었습니다. 위 슬롯의 카드를 클릭해 공개해 주세요.`;
    } else {
      el.deckHint.textContent = '78장 중 끌리는 카드를 클릭하면 위 스프레드 슬롯에 순서대로 놓입니다.';
    }
  }

  function updateTableControls() {
    const spread = getCurrentSpread();
    const filledCount = state.slotDraws.filter(Boolean).length;
    const unflippedCount = state.slotDraws.filter((d) => d && !d.isFlipped).length;

    el.drawProgressBadge.textContent = `선택 ${filledCount} / ${spread.count}`;
    el.autoPickBtn.disabled = filledCount >= spread.count;
    el.revealAllBtn.hidden = !(filledCount === spread.count && unflippedCount > 0);
  }

  // ==========================================================
  // 해석 엔진 (1순위: AI API 방식 B -> 2순위: 로컬 룰 방식 A)
  // ==========================================================
  async function generateReading() {
    const requestId = ++state.readingRequestId;
    const cat = getCurrentCategory();
    const sub = getCurrentSubtopic();
    const spread = getCurrentSpread();
    const question = state.question || `${cat.name}(${sub.name})의 흐름과 조언`;

    el.resultSection.hidden = false;
    el.readingContent.innerHTML = '';
    el.fallbackNotice.hidden = true;

    const useAi = hasAiConfigured();

    if (useAi) {
      el.readingLoading.hidden = false;
      el.readingLoadingText.textContent = `${state.aiSettings.model || 'LLM'} 모델이 질문과 카드 맥락을 결합해 AI 심층 리딩을 생성 중입니다...`;
      el.readingSourceBadge.className = 'source-badge is-ai';
      el.readingSourceBadge.textContent = '✨ AI 심층 리딩 생성 중...';
      el.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

      try {
        const aiResult = await callAiReading({ cat, sub, spread, question, draws: state.slotDraws });
        if (requestId !== state.readingRequestId) return;
        el.readingLoading.hidden = true;
        renderReadingResult({
          mode: 'ai',
          fallbackReason: null,
          cat,
          sub,
          spread,
          question,
          reading: aiResult,
        });
        return;
      } catch (err) {
        if (requestId !== state.readingRequestId) return;
        el.readingLoading.hidden = true;
        const localResult = generateLocalRuleReading({ cat, sub, spread, question, draws: state.slotDraws });
        renderReadingResult({
          mode: 'fallback',
          fallbackReason: err.userReason || 'AI API 연결이 원활하지 않아 로컬 룰 엔진으로 자동 전환되었습니다.',
          cat,
          sub,
          spread,
          question,
          reading: localResult,
        });
        return;
      }
    }

    el.readingLoading.hidden = true;
    const localResult = generateLocalRuleReading({ cat, sub, spread, question, draws: state.slotDraws });
    renderReadingResult({
      mode: 'local',
      fallbackReason: null,
      cat,
      sub,
      spread,
      question,
      reading: localResult,
    });
    el.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function callAiReading({ cat, sub, spread, question, draws }) {
    const cfg = state.aiSettings;
    const timeoutMs = Number(cfg.timeoutMs) >= 2000 ? Number(cfg.timeoutMs) : 8000;

    const cardSummaries = draws.map((d, i) => ({
      slot_index: i,
      slot_role: d.slot.role,
      slot_description: d.slot.description,
      card_name: `${d.card.name_ko} (${d.card.name_en})`,
      orientation: d.isReversed ? '역방향' : '정방향',
      keywords: d.isReversed ? d.card.keywords_rev : d.card.keywords_up,
      base_meaning: d.isReversed ? d.card.meaning_rev : d.card.meaning_up,
      base_advice: d.card.advice,
    }));

    const systemPrompt =
      '당신은 통찰력 있고 따뜻한 한국어 타로 마스터입니다. 사용자의 질문, 운세 분야, 세부 주제, 스프레드 위치, 뽑힌 카드의 정·역방향 의미를 유기적으로 엮어 자연스럽고 구체적인 한국어 리딩을 작성하세요. 반드시 유효한 JSON 객체만 반환하세요.';

    const userPrompt = JSON.stringify(
      {
        fortune_category: cat.name,
        subtopic: sub.name,
        subtopic_focus: sub.context_hint,
        spread_name: spread.name,
        user_question: question,
        drawn_cards: cardSummaries,
        output_schema: {
          card_readings: [
            {
              slot_index: 0,
              interpretation: '해당 자리 맥락 + 카드 정/역방향 + 질문을 엮은 3~4문장의 자연스러운 해석',
              advice: '이 카드가 주는 구체적 행동 조언 1문장',
            },
          ],
          synthesis: '전체 카드 흐름을 관통하는 종합 리딩 4~6문장',
          final_advice: '지금 당장 실천할 수 있는 핵심 결론 조언 1~2문장',
        },
      },
      null,
      2
    );

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      let response;
      if (cfg.provider === 'gemini') {
        const model = encodeURIComponent((cfg.model || 'gemini-2.5-flash').trim());
        const baseUrl = (cfg.endpoint || PROVIDER_PRESETS.gemini.endpoint).replace('{model}', model);
        const separator = baseUrl.includes('?') ? '&' : '?';
        const url = `${baseUrl}${separator}key=${encodeURIComponent(cfg.apiKey.trim())}`;

        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.75,
              responseMimeType: 'application/json',
            },
          }),
        });
      } else {
        const headers = { 'Content-Type': 'application/json' };
        if (cfg.apiKey && cfg.apiKey.trim()) {
          headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
        }
        response = await fetch(cfg.endpoint.trim(), {
          method: 'POST',
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            model: (cfg.model || 'gpt-4o-mini').trim(),
            temperature: 0.75,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
        });
      }

      if (response.status === 429) {
        const err = new Error('Rate limit');
        err.userReason = 'AI API 호출 한도 초과(429)로 로컬 룰 엔진으로 자동 전환되었습니다.';
        throw err;
      }

      if (!response.ok) {
        const err = new Error(`HTTP ${response.status}`);
        err.userReason = `AI 서버 응답 오류(HTTP ${response.status})로 로컬 룰 엔진으로 자동 전환되었습니다.`;
        throw err;
      }

      const data = await response.json();
      let rawText = '';
      if (cfg.provider === 'gemini') {
        rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else {
        rawText = data?.choices?.[0]?.message?.content || '';
      }

      if (!rawText) {
        const err = new Error('Empty AI text');
        err.userReason = 'AI 응답 본문이 비어 있어 로컬 룰 엔진으로 자동 전환되었습니다.';
        throw err;
      }

      const parsed = parseAiJsonResponse(rawText, draws);
      return parsed;
    } catch (err) {
      if (err.name === 'AbortError') {
        const timeoutErr = new Error('Timeout');
        timeoutErr.userReason = `AI 응답 시간 초과(${Math.round(timeoutMs / 1000)}초)로 로컬 룰 엔진으로 자동 전환되었습니다.`;
        throw timeoutErr;
      }
      if (!err.userReason) {
        err.userReason = '네트워크 단절 또는 API 인증/CORS 오류로 로컬 룰 엔진으로 자동 전환되었습니다.';
      }
      throw err;
    } finally {
      clearTimeout(timerId);
    }
  }

  function parseAiJsonResponse(rawText, draws) {
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '');

    try {
      const obj = JSON.parse(cleaned);
      const cardReadings = draws.map((d, idx) => {
        const matched =
          (Array.isArray(obj.card_readings) &&
            (obj.card_readings.find((r) => Number(r.slot_index) === idx) || obj.card_readings[idx])) ||
          {};
        const baseMeaning = d.isReversed ? d.card.meaning_rev : d.card.meaning_up;
        return {
          slot_index: idx,
          interpretation: matched.interpretation || baseMeaning,
          advice: matched.advice || d.card.advice,
        };
      });

      return {
        card_readings: cardReadings,
        synthesis: obj.synthesis || rawText,
        final_advice: obj.final_advice || draws[draws.length - 1].card.advice,
      };
    } catch (_) {
      // JSON 파싱 실패 시에도 텍스트를 종합 리딩으로 수용
      return {
        card_readings: draws.map((d, idx) => ({
          slot_index: idx,
          interpretation: d.isReversed ? d.card.meaning_rev : d.card.meaning_up,
          advice: d.card.advice,
        })),
        synthesis: rawText.trim(),
        final_advice: draws[draws.length - 1].card.advice,
      };
    }
  }

  // 2순위: 로컬 JSON 룰 기반 자동 리딩 엔진
  function generateLocalRuleReading({ cat, sub, spread, question, draws }) {
    const categoryBridge = {
      love: '감정과 관계의 결을 살펴볼 때',
      career: '일과 성장의 전략 관점에서 보면',
      money: '재정 흐름과 실리적인 기준으로 짚어보면',
      period: '해당 기간의 에너지 변화를 따라가 보면',
      choice_inner: '선택과 내면 심리의 균형을 비춰보면',
    }[cat.id] || '질문의 흐름을 따라가 보면';

    const cardReadings = draws.map((d, idx) => {
      const orientText = d.isReversed ? '역방향' : '정방향';
      const keywords = d.isReversed ? d.card.keywords_rev : d.card.keywords_up;
      const baseMeaning = d.isReversed ? d.card.meaning_rev : d.card.meaning_up;
      const prefix = d.slot.context_prefix || `${d.slot.role} 자리의 핵심은`;

      const orientNuance = d.isReversed
        ? `특히 역방향으로 놓여 있으므로, 성급한 결론보다 내면의 망설임·숨은 변수·과부하 요소를 먼저 점검하는 신중함이 중요합니다.`
        : `정방향의 맑은 흐름을 타고 있어, 카드가 상징하는 ‘${keywords[0]}’ 에너지가 비교적 순조롭고 선명하게 작동하고 있습니다.`;

      const interpretation =
        `${prefix} ‘${d.card.name_ko}(${orientText})’ 카드가 핵심 신호를 비추고 있습니다. ` +
        `「${sub.name}」 맥락에서 ${categoryBridge}, 이 카드는 핵심 키워드인 ‘${keywords.slice(0, 3).join(' · ')}’의 기운을 드러냅니다.\n\n` +
        `${baseMeaning} ${orientNuance}`;

      const advice = `[${d.slot.role} 실천 지침] ${d.card.advice}`;
      return {
        slot_index: idx,
        interpretation,
        advice,
      };
    });

    // 종합 분석: 메이저 비중, 정/역방향 비율, 4원소 흐름, 5카드 양자택일 비교
    const majorCount = draws.filter((d) => d.card.arcana === 'major').length;
    const reversedCount = draws.filter((d) => d.isReversed).length;
    const uprightCount = draws.length - reversedCount;

    const elementCount = { 불: 0, 물: 0, 공기: 0, 흙: 0 };
    draws.forEach((d) => {
      if (elementCount[d.card.element] !== undefined) {
        elementCount[d.card.element] += 1;
      }
    });

    const topElement = Object.entries(elementCount).sort((a, b) => b[1] - a[1])[0];
    const elementToneMap = {
      불: '열정과 추진력(완드/불 기운)이 두드러져 직접 움직이고 돌파하는 능동적 태도가 유리합니다.',
      물: '감정과 직관(컵/물 기운)의 비중이 높아 내면의 진심과 공감, 관계의 온도를 세심히 살피는 것이 핵심입니다.',
      공기: '이성과 판단력(소드/공기 기운)이 강하게 작용하므로 감정보다 객관적 사실 확인과 명쾌한 기준 정리가 빛을 발합니다.',
      흙: '현실 감각과 안정성(펜타클/흙 기운)이 중심을 잡아 주어 실속 있는 계획과 꾸준한 실행이 결실로 이어집니다.',
    };

    const arcanaNote =
      majorCount === 0
        ? '이번 배열은 일상과 선택의 손길로 충분히 조율할 수 있는 마이너 아르카나 중심의 흐름입니다.'
        : majorCount >= Math.ceil(draws.length / 2)
          ? `메이저 아르카나가 ${majorCount}장 포함되어 있어, 단순한 해프닝이 아닌 삶의 중요한 전환점이나 깊은 가치관이 걸린 흐름으로 읽힙니다.`
          : `일상적인 선택(마이너)과 큰 흐름의 계기(메이저 ${majorCount}장)가 균형 있게 맞물려 있습니다.`;

    const balanceNote =
      reversedCount === 0
        ? '뽑힌 카드가 모두 정방향으로, 전반적인 에너지가 막힘 없이 밖으로 뻗어 나가는 순풍의 기조입니다.'
        : uprightCount === 0
          ? '카드가 모두 역방향으로 놓여, 당장 속도를 내기보다 멈춰 서서 내부 균열과 숨은 원인을 정비할 때 큰 손실을 막을 수 있습니다.'
          : `정방향(${uprightCount}장)과 역방향(${reversedCount}장)이 공존하므로, 열린 기회는 과감히 취하되 역방향이 지적한 주의 지점은 한 번 더 확인하며 나아가야 합니다.`;

    let flowNote = '';
    if (spread.count === 1) {
      const only = draws[0];
      const kw = (only.isReversed ? only.card.keywords_rev : only.card.keywords_up)[0];
      flowNote = `원카드 리딩에서는 ‘${only.card.name_ko}’가 전하는 ‘${kw}’ 메시지가 오늘 질문의 가장 순수하고 직관적인 답입니다.`;
    } else if (spread.count === 5) {
      const base = draws[0];
      const optA1 = draws[1];
      const optA2 = draws[2];
      const optB1 = draws[3];
      const optB2 = draws[4];
      const aUp = (!optA1.isReversed ? 1 : 0) + (!optA2.isReversed ? 1 : 0);
      const bUp = (!optB1.isReversed ? 1 : 0) + (!optB2.isReversed ? 1 : 0);
      const leanText =
        aUp > bUp
          ? '정방향 에너지의 순조로운 연결 면에서는 선택지 A 쪽이 비교적 안정적인 흐름을 보입니다.'
          : bUp > aUp
            ? '에너지의 막힘이 덜하고 확장성이 열리는 방향으로는 선택지 B 쪽이 더 유리한 흐름을 띱니다.'
            : '선택지 A와 B 모두 고유한 과제와 보상이 공존하므로, 결과 카드가 제시하는 가치가 내 기준과 맞는지 비교하는 것이 관건입니다.';

      flowNote =
        `현재 기준점인 ‘${base.card.name_ko}’ 위에서 보면, 선택지 A는 ‘${optA1.card.name_ko} → ${optA2.card.name_ko}’의 흐름을, ` +
        `선택지 B는 ‘${optB1.card.name_ko} → ${optB2.card.name_ko}’의 전개를 보입니다. ${leanText}`;
    } else {
      const first = draws[0];
      const mid = draws[1];
      const last = draws[2];
      flowNote =
        `초반의 ‘${first.card.name_ko}’ 에너지가 ‘${mid.card.name_ko}’이라는 핵심 분기점을 지나 결국 ‘${last.card.name_ko}’의 국면으로 이어집니다. ` +
        `특히 마지막 자리에 놓인 ‘${last.card.name_ko}(${last.isReversed ? '역방향' : '정방향'})’의 메시지가 최종 결실을 가늠하는 열쇠입니다.`;
    }

    const synthesis =
      `“${question}”에 대한 ${cat.name}(${sub.name}) 리딩을 종합하면 다음과 같습니다.\n\n` +
      `${flowNote} ${arcanaNote} ${balanceNote}` +
      (topElement && topElement[1] > 0 ? ` 또한 이번 배열에서는 ${elementToneMap[topElement[0]]}` : '');

    const anchorDraw = draws[draws.length - 1];
    const finalAdvice = `${anchorDraw.card.name_ko} 카드가 건네는 핵심 마무리 조언: “${anchorDraw.card.advice}”`;

    return {
      card_readings: cardReadings,
      synthesis,
      final_advice: finalAdvice,
    };
  }

  function renderReadingResult({ mode, fallbackReason, cat, sub, spread, question, reading }) {
    if (mode === 'ai') {
      el.readingSourceBadge.className = 'source-badge is-ai';
      el.readingSourceBadge.textContent = `✨ AI 심층 리딩 (${state.aiSettings.model || 'LLM'})`;
      el.fallbackNotice.hidden = true;
    } else if (mode === 'fallback') {
      el.readingSourceBadge.className = 'source-badge is-fallback';
      el.readingSourceBadge.textContent = '🔄 로컬 룰 리딩 (자동 전환)';
      el.fallbackNotice.textContent = fallbackReason;
      el.fallbackNotice.hidden = false;
    } else {
      el.readingSourceBadge.className = 'source-badge is-local';
      el.readingSourceBadge.textContent = '🔮 로컬 룰 리딩 (JSON 룰 엔진)';
      el.fallbackNotice.hidden = true;
    }

    const cardsHtml = state.slotDraws
      .map((draw, idx) => {
        const cardReading = reading.card_readings[idx] || {};
        const keywords = draw.isReversed ? draw.card.keywords_rev : draw.card.keywords_up;
        const orientClass = draw.isReversed ? 'reversed' : 'upright';
        const orientLabel = draw.isReversed ? '역방향' : '정방향';
        const encodedSrc = encodeResourcePath(draw.card.image_path);

        return `
          <article class="reading-card-item">
            <div class="reading-thumb-wrap ${draw.isReversed ? 'is-reversed' : ''}">
              <img src="${encodedSrc}" alt="${escapeHtml(draw.card.name_ko)} (${orientLabel})" />
            </div>
            <div>
              <div class="reading-card-head">
                <div>
                  <span class="reading-slot-label">0${idx + 1}. ${escapeHtml(draw.slot.role)}</span>
                  <h3 class="reading-card-title">
                    ${escapeHtml(draw.card.name_ko)}
                    <span class="reading-card-en">${escapeHtml(draw.card.name_en)}</span>
                  </h3>
                </div>
                <span class="orientation-badge ${orientClass}">${orientLabel}</span>
              </div>
              <div class="keyword-row">
                ${keywords.map((kw) => `<span class="keyword-pill">#${escapeHtml(kw)}</span>`).join('')}
              </div>
              <p class="reading-body-text">${escapeHtml(cardReading.interpretation || '')}</p>
              <p class="reading-advice-line">${escapeHtml(cardReading.advice || draw.card.advice)}</p>
            </div>
          </article>
        `;
      })
      .join('');

    el.readingContent.innerHTML = `
      <div class="reading-question-box">
        <div class="reading-question-meta">${escapeHtml(cat.name)} · ${escapeHtml(sub.name)} · ${escapeHtml(spread.name)}</div>
        <p class="reading-question-text">Q. ${escapeHtml(question)}</p>
      </div>
      <div class="reading-cards-list">${cardsHtml}</div>
      <div class="synthesis-box">
        <h3 class="synthesis-title">✦ 종합 타로 리딩 및 결론</h3>
        <p class="synthesis-text">${escapeHtml(reading.synthesis)}</p>
        <div class="synthesis-action">${escapeHtml(reading.final_advice)}</div>
      </div>
    `;
  }

  function resetAllToTop() {
    state.readingRequestId += 1;
    state.shuffledDeck = [];
    state.pickedIndices = new Set();
    state.slotDraws = [];
    el.tableSection.hidden = true;
    el.resultSection.hidden = true;
    el.headerResetBtn.hidden = true;
    el.readingContent.innerHTML = '';
    el.fallbackNotice.hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 설정 모달 제어
  function openSettingsModal() {
    const cfg = state.aiSettings;
    el.aiProviderSelect.value = cfg.provider || 'openai';
    el.aiApiKeyInput.value = cfg.apiKey || '';
    el.aiEndpointInput.value = cfg.endpoint || '';
    el.aiModelInput.value = cfg.model || '';
    el.aiTimeoutInput.value = cfg.timeoutMs || 8000;
    el.settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    el.settingsModal.hidden = true;
  }

  function bindEvents() {
    el.spreadToggle.querySelectorAll('.spread-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spreadMode = btn.dataset.mode === 'one_card' ? 'one_card' : 'default';
        renderSpreadOptions();
      });
    });

    el.startReadingBtn.addEventListener('click', () => startNewSession({ scrollToTable: true }));
    el.reshuffleBtn.addEventListener('click', reshuffleRemainingDeck);
    el.autoPickBtn.addEventListener('click', autoPickRemaining);
    el.revealAllBtn.addEventListener('click', revealAllCards);

    el.tableResetBtn.addEventListener('click', () => startNewSession({ scrollToTable: false }));
    el.resultResetBtn.addEventListener('click', () => startNewSession({ scrollToTable: true }));
    el.headerResetBtn.addEventListener('click', resetAllToTop);
    el.regenerateBtn.addEventListener('click', () => {
      const allFlipped = state.slotDraws.length > 0 && state.slotDraws.every((d) => d && d.isFlipped);
      if (allFlipped) generateReading();
    });

    el.openSettingsBtn.addEventListener('click', openSettingsModal);
    el.closeSettingsBtn.addEventListener('click', closeSettingsModal);
    el.cancelSettingsBtn.addEventListener('click', closeSettingsModal);
    el.settingsModal.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });

    el.aiProviderSelect.addEventListener('change', () => {
      const provider = el.aiProviderSelect.value;
      const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.openai;
      el.aiEndpointInput.value = preset.endpoint;
      el.aiModelInput.value = preset.model;
    });

    el.saveSettingsBtn.addEventListener('click', () => {
      const provider = el.aiProviderSelect.value;
      saveAiSettings({
        provider,
        apiKey: el.aiApiKeyInput.value.trim(),
        endpoint: el.aiEndpointInput.value.trim(),
        model: el.aiModelInput.value.trim() || PROVIDER_PRESETS[provider].model,
        timeoutMs: Math.max(2000, Math.min(30000, Number(el.aiTimeoutInput.value) || 8000)),
      });
      closeSettingsModal();
    });

    el.clearSettingsBtn.addEventListener('click', () => {
      el.aiProviderSelect.value = 'openai';
      el.aiApiKeyInput.value = '';
      el.aiEndpointInput.value = PROVIDER_PRESETS.openai.endpoint;
      el.aiModelInput.value = PROVIDER_PRESETS.openai.model;
      el.aiTimeoutInput.value = 8000;
      saveAiSettings({
        provider: 'openai',
        apiKey: '',
        endpoint: PROVIDER_PRESETS.openai.endpoint,
        model: PROVIDER_PRESETS.openai.model,
        timeoutMs: 8000,
      });
      closeSettingsModal();
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 초기화: resources/fortune_categories.json 및 resources/tarot_cards.json 우선 로드
  async function init() {
    let loadedCategories = null;
    let loadedCards = null;

    try {
      const [catRes, cardRes] = await Promise.allSettled([
        fetch('resources/fortune_categories.json', { cache: 'no-store' }),
        fetch('resources/tarot_cards.json', { cache: 'no-store' }),
      ]);

      if (catRes.status === 'fulfilled' && catRes.value.ok) {
        loadedCategories = await catRes.value.json();
      }
      if (cardRes.status === 'fulfilled' && cardRes.value.ok) {
        loadedCards = await cardRes.value.json();
      }
    } catch (_) {
      // fetch 실패 시 아래 명세 보완 데이터로 자동 전환
    }

    state.categoriesData = mergeCategoriesWithSpec(loadedCategories);
    state.cards = mergeCardsWithSpec(loadedCards);

    updateEngineModeIndicator();
    renderCategories();
    renderSubtopics();
    renderSpreadOptions();
    bindEvents();
  }

  init();
})();
