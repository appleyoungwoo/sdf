(function () {
  'use strict';

  const STORAGE_KEY = 'nova-company-sim-v1';
  const GAME_VERSION = 2;
  const SHARE_COUNT = 3200000000;
  const TRADE_FEE_RATE = 0.0015;
  const DIVISION_KEYS = ['mobility', 'orbital', 'intelligence', 'signal'];
  const divisionNames = {
    mobility: '모빌리티',
    orbital: '오빗 랩',
    intelligence: '인텔리전스',
    signal: '시그널'
  };
  const marketSecurities = [
    { ticker: 'EVOL', name: '에코모션', sector: '배터리 · 전기차', division: 'mobility', initialPrice: 31200 },
    { ticker: 'ORBT', name: '오비탈웍스', sector: '재사용 발사체 · 위성', division: 'orbital', initialPrice: 45500 },
    { ticker: 'MIND', name: '마인드웨어', sector: 'AI · 로봇', division: 'intelligence', initialPrice: 27800 },
    { ticker: 'LINK', name: '링크스퀘어', sector: '소셜 · 클라우드', division: 'signal', initialPrice: 18900 }
  ];

  const eventDeck = [
    {
      sector: '모빌리티',
      division: 'mobility',
      title: '배터리 공장, 생산 일정이 밀리고 있습니다.',
      description: '실리콘 음극 셀의 초기 충·방전 수율이 예상보다 낮습니다. 출시 속도와 현장 팀의 부담 사이에서 우선순위를 정해야 합니다.',
      options: [
        { title: '공정 개선팀을 긴급 투입한다', note: '현장 인력을 보강하고 생산 라인을 다시 설계합니다.', effects: { cash: -1.2, valuation: 2.4, trust: 1, morale: 4, division: 9 } },
        { title: '출시 일정을 조정하고 품질을 지킨다', note: '속도는 늦추지만 검증과 팀의 회복 시간을 확보합니다.', effects: { cash: -0.3, valuation: 0.9, trust: 5, morale: 6, division: 4 } },
        { title: '현재 라인으로 생산량을 밀어붙인다', note: '단기 비용은 줄지만 품질 리스크가 커집니다.', effects: { cash: 0.6, valuation: 1.8, trust: -8, morale: -5, division: -3 } }
      ]
    },
    {
      sector: '오빗 랩',
      division: 'orbital',
      title: '첫 민간 화물선 계약이 도착했습니다.',
      description: '1단 엔진의 재점화 시험까지 통과하면 화물 발사 계약을 따낼 수 있습니다. 성공을 약속하려면 지금 투자해야 합니다.',
      options: [
        { title: '재사용 시험에 더 투자한다', note: '시험 발사를 늘려 장기적인 발사 비용을 낮춥니다.', effects: { cash: -1.6, valuation: 3.1, trust: 2, morale: 2, division: 10 } },
        { title: '검증된 일정으로 계약을 수락한다', note: '성장 폭은 작지만 현재 기술로 실행 가능한 범위를 약속합니다.', effects: { cash: -0.5, valuation: 1.6, trust: 4, morale: 1, division: 5 } },
        { title: '투자를 멈추고 현금 여력을 지킨다', note: '단기 유동성을 확보하는 대신 사업 확장이 늦어집니다.', effects: { cash: 0.8, valuation: -1.4, trust: -1, morale: -2, division: -5 } }
      ]
    },
    {
      sector: '인텔리전스',
      division: 'intelligence',
      title: '새 AI 기능의 데이터 사용 범위를 정해야 합니다.',
      description: '새 모델을 학습할 때 이용자 대화 로그를 어디까지 쓸지 정해야 합니다. 명시적 동의와 비식별 처리 기준도 함께 설계하세요.',
      options: [
        { title: '명확한 동의와 안전 검증을 먼저 만든다', note: '출시는 늦어지지만 데이터 사용 기준을 투명하게 공개합니다.', effects: { cash: -0.8, valuation: 1.2, trust: 7, morale: 4, division: 6 } },
        { title: '기능을 작은 그룹에 단계적으로 공개한다', note: '사용자 반응을 확인하며 범위를 조정합니다.', effects: { cash: -0.4, valuation: 2.1, trust: 3, morale: 2, division: 7 } },
        { title: '최대한 빠르게 전면 공개한다', note: '성장 속도는 높지만 충분한 설명과 검증이 부족할 수 있습니다.', effects: { cash: 0.4, valuation: 3.2, trust: -9, morale: -4, division: 2 } }
      ]
    },
    {
      sector: '시그널',
      division: 'signal',
      title: '커뮤니티 이용자가 빠르게 줄고 있습니다.',
      description: '불쾌한 콘텐츠 신고가 늘면서 대화량은 줄었습니다. 건강한 대화 환경과 체류 시간 중 무엇을 우선할까요?',
      options: [
        { title: '운영팀을 늘리고 신고 처리를 개선한다', note: '대화 품질을 회복하는 데 인력과 시간이 필요합니다.', effects: { cash: -0.9, valuation: 1.3, trust: 7, morale: 3, division: 8 } },
        { title: '이용자가 직접 피드를 조정하게 한다', note: '선택권을 넓히고 변경 결과를 쉽게 되돌릴 수 있게 합니다.', effects: { cash: -0.3, valuation: 2.2, trust: 4, morale: 2, division: 6 } },
        { title: '추천 알고리즘만 더 자극적으로 바꾼다', note: '단기 체류는 늘 수 있지만 부정적 반응도 커질 수 있습니다.', effects: { cash: 0.5, valuation: 2.8, trust: -10, morale: -6, division: 1 } }
      ]
    },
    {
      sector: '재무',
      division: 'mobility',
      title: '투자자들이 현금 흐름 계획을 요구합니다.',
      description: '여러 사업이 동시에 확장되며 비용이 커졌습니다. 이번 분기에는 성장 속도와 재무 여력의 균형이 중요합니다.',
      options: [
        { title: '효율화 설비에 투자해 반복 비용을 줄인다', note: '초기 비용을 감수하고 이후 운영 효율을 높입니다.', effects: { cash: -1.1, valuation: 2.3, trust: 2, morale: 1, division: 7 } },
        { title: '새 투자 속도를 낮추고 현금을 모은다', note: '유동성을 회복하고 다음 분기 선택지를 넓힙니다.', effects: { cash: 1.2, valuation: -0.4, trust: 1, morale: 2, division: -2 } },
        { title: '네 사업의 예산을 고르게 유지한다', note: '큰 도약은 없지만 팀의 계획을 바꾸지 않습니다.', effects: { cash: -0.4, valuation: 1.1, trust: 2, morale: 3, division: 3 } }
      ]
    },
    {
      sector: '조직',
      division: 'intelligence',
      title: '핵심 팀에서 피로가 쌓이고 있습니다.',
      description: '연속된 출시와 야간 대응으로 직원 사기가 내려갔습니다. 지금의 속도를 유지할지, 팀이 회복할 시간을 만들지 결정하세요.',
      options: [
        { title: '휴식 주간과 인력 보강을 승인한다', note: '단기 지출을 늘려 팀의 지속 가능한 속도를 확보합니다.', effects: { cash: -1.0, valuation: 0.7, trust: 2, morale: 12, division: 5 } },
        { title: '핵심 일정만 남기고 우선순위를 줄인다', note: '팀의 부담을 낮추면서 중요한 약속은 지킵니다.', effects: { cash: -0.2, valuation: 0.4, trust: 3, morale: 8, division: 2 } },
        { title: '보상 없이 일정을 더 앞당긴다', note: '이번 출시는 빨라질 수 있지만 이탈과 품질 저하 위험이 있습니다.', effects: { cash: 0.3, valuation: 1.6, trust: -3, morale: -12, division: -4 } }
      ]
    },
    {
      sector: '오빗 랩',
      division: 'orbital',
      title: '발사 시험에 예상 밖의 변수가 생겼습니다.',
      description: '센서 로그에서 작은 편차가 발견됐습니다. 시험을 계속하면 일정을 지킬 수 있지만, 원인을 찾는 데는 시간이 듭니다.',
      options: [
        { title: '원인을 찾을 때까지 시험을 멈춘다', note: '일정을 조정하고 분석팀이 문제를 재현하도록 합니다.', effects: { cash: -0.7, valuation: 0.6, trust: 6, morale: 4, division: 5 } },
        { title: '무인 지상 시험을 추가해 범위를 좁힌다', note: '비용과 일정 부담을 나누어 확인 가능한 근거를 모읍니다.', effects: { cash: -0.5, valuation: 1.8, trust: 4, morale: 2, division: 8 } },
        { title: '예정된 시험을 그대로 진행한다', note: '일정은 유지되지만 아직 확인되지 않은 위험을 안게 됩니다.', effects: { cash: 0.2, valuation: 2.1, trust: -8, morale: -3, division: -6 } }
      ]
    },
    {
      sector: '모빌리티',
      division: 'mobility',
      title: '새 에너지 저장 시스템의 수요가 커지고 있습니다.',
      description: '전력망 운영사들이 시범 설치를 문의했습니다. 생산 규모와 현장 지원을 어디까지 준비할지 선택하세요.',
      options: [
        { title: '생산 라인을 늘리고 서비스 팀을 만든다', note: '새 수요에 대응할 수 있도록 생산과 유지 보수를 함께 확장합니다.', effects: { cash: -1.4, valuation: 3.0, trust: 3, morale: 3, division: 9 } },
        { title: '지역 한 곳에서 성능을 먼저 검증한다', note: '범위를 제한해 설치 후 운영 데이터를 모읍니다.', effects: { cash: -0.6, valuation: 1.8, trust: 5, morale: 2, division: 6 } },
        { title: '현재 설비로만 시범 사업을 받는다', note: '재무 리스크는 낮추지만 요청이 더 커지면 대응이 어렵습니다.', effects: { cash: 0.2, valuation: 0.7, trust: 1, morale: 1, division: 2 } }
      ]
    }
  ];

  const milestones = [
    { name: '현금 흐름 안정', detail: '가용 현금 ₩20조를 확보한다.', isComplete: function (state) { return state.cash >= 20; } },
    { name: '사람이 만드는 속도', detail: '직원 사기 80점을 달성한다.', isComplete: function (state) { return state.morale >= 80; } },
    { name: '신뢰 기반 성장', detail: '대중 신뢰 80점을 달성한다.', isComplete: function (state) { return state.trust >= 80; } },
    { name: '사업 엔진 확장', detail: '세 사업의 실행력을 70점 이상으로 높인다.', isComplete: function (state) { return Object.values(state.divisions).filter(function (value) { return value >= 70; }).length >= 3; } }
  ];

  const elements = {
    companyNameLabel: document.getElementById('companyNameLabel'),
    ceoNameLabel: document.getElementById('ceoNameLabel'),
    companyNameInput: document.getElementById('companyNameInput'),
    ceoNameInput: document.getElementById('ceoNameInput'),
    tickerInput: document.getElementById('tickerInput'),
    issuerName: document.getElementById('issuerName'),
    issuerTicker: document.getElementById('issuerTicker'),
    issuerPrice: document.getElementById('issuerPrice'),
    issuerChange: document.getElementById('issuerChange'),
    issuerValuation: document.getElementById('issuerValuation'),
    investmentCash: document.getElementById('investmentCash'),
    investmentValue: document.getElementById('investmentValue'),
    investmentReturn: document.getElementById('investmentReturn'),
    marketStatus: document.getElementById('marketStatus'),
    securityList: document.getElementById('securityList'),
    quarterLabel: document.getElementById('quarterLabel'),
    decisionQuarter: document.getElementById('decisionQuarter'),
    operatingFlow: document.getElementById('operatingFlow'),
    cashValue: document.getElementById('cashValue'),
    valuationValue: document.getElementById('valuationValue'),
    trustValue: document.getElementById('trustValue'),
    moraleValue: document.getElementById('moraleValue'),
    trustBar: document.getElementById('trustBar'),
    moraleBar: document.getElementById('moraleBar'),
    trustTrack: document.getElementById('trustBar').parentElement,
    moraleTrack: document.getElementById('moraleBar').parentElement,
    healthSignal: document.getElementById('healthSignal'),
    valuationPath: document.getElementById('valuationPath'),
    valuationPoint: document.getElementById('valuationPoint'),
    chartCaption: document.getElementById('chartCaption'),
    sectorLabel: document.getElementById('sectorLabel'),
    decisionTitle: document.getElementById('decisionTitle'),
    decisionDescription: document.getElementById('decisionDescription'),
    decisionOptions: document.getElementById('decisionOptions'),
    decisionResult: document.getElementById('decisionResult'),
    divisionList: document.getElementById('divisionList'),
    decisionLog: document.getElementById('decisionLog'),
    logCount: document.getElementById('logCount'),
    milestoneList: document.getElementById('milestoneList'),
    milestoneCount: document.getElementById('milestoneCount'),
    saveStatus: document.getElementById('saveStatus')
  };

  function makeInitialState() {
    return {
      version: GAME_VERSION,
      companyName: 'NOVA SYSTEMS',
      ceoName: '이도현',
      ticker: 'NOVA',
      turn: 0,
      cash: 18.4,
      valuation: 86.2,
      trust: 65,
      morale: 68,
      issuerChange: 0,
      divisions: { mobility: 61, orbital: 55, intelligence: 58, signal: 52 },
      history: [86.2],
      log: [],
      lastResult: '',
      investmentCash: 5000000000,
      stockPrices: marketSecurities.reduce(function (prices, security) {
        prices[security.ticker] = security.initialPrice;
        return prices;
      }, {}),
      stockChanges: marketSecurities.reduce(function (changes, security) {
        changes[security.ticker] = 0;
        return changes;
      }, {}),
      holdings: marketSecurities.reduce(function (positions, security) {
        positions[security.ticker] = 0;
        return positions;
      }, {}),
      costBasis: marketSecurities.reduce(function (basis, security) {
        basis[security.ticker] = 0;
        return basis;
      }, {}),
      realizedPnl: 0,
      marketSeed: 381729
    };
  }

  function isValidState(value) {
    return Boolean(
      value &&
      value.version === GAME_VERSION &&
      typeof value.companyName === 'string' && value.companyName.trim().length > 0 && value.companyName.length <= 36 &&
      typeof value.ceoName === 'string' && value.ceoName.trim().length > 0 && value.ceoName.length <= 24 &&
      typeof value.ticker === 'string' && /^[A-Z0-9]{2,5}$/.test(value.ticker) &&
      Number.isInteger(value.turn) && value.turn >= 0 &&
      Number.isFinite(value.cash) &&
      Number.isFinite(value.valuation) && value.valuation >= 1 &&
      Number.isFinite(value.trust) && value.trust >= 0 && value.trust <= 100 &&
      Number.isFinite(value.morale) && value.morale >= 0 && value.morale <= 100 &&
      (value.issuerChange === undefined || Number.isFinite(value.issuerChange)) &&
      value.divisions && DIVISION_KEYS.every(function (key) {
        return Number.isFinite(value.divisions[key]) && value.divisions[key] >= 0 && value.divisions[key] <= 100;
      }) &&
      Array.isArray(value.history) && value.history.length > 0 && value.history.length <= 36 &&
      value.history.every(Number.isFinite) &&
      Array.isArray(value.log) && value.log.length <= 8 &&
      value.log.every(function (entry) {
        return entry && typeof entry.quarter === 'string' && typeof entry.event === 'string' &&
          typeof entry.choice === 'string' && typeof entry.result === 'string';
      }) &&
      typeof value.lastResult === 'string' &&
      Number.isFinite(value.investmentCash) && value.investmentCash >= 0 &&
      value.stockPrices && marketSecurities.every(function (security) {
        return Number.isFinite(value.stockPrices[security.ticker]) && value.stockPrices[security.ticker] > 0;
      }) &&
      value.stockChanges && marketSecurities.every(function (security) {
        return Number.isFinite(value.stockChanges[security.ticker]);
      }) &&
      value.holdings && marketSecurities.every(function (security) {
        return Number.isSafeInteger(value.holdings[security.ticker]) && value.holdings[security.ticker] >= 0;
      }) &&
      value.costBasis && marketSecurities.every(function (security) {
        return Number.isFinite(value.costBasis[security.ticker]) && value.costBasis[security.ticker] >= 0;
      }) &&
      Number.isFinite(value.realizedPnl) &&
      Number.isInteger(value.marketSeed) && value.marketSeed >= 0 && value.marketSeed <= 4294967295
    );
  }

  function isValidLegacyState(value) {
    return Boolean(
      value &&
      value.version === 1 &&
      Number.isInteger(value.turn) && value.turn >= 0 &&
      Number.isFinite(value.cash) &&
      Number.isFinite(value.valuation) && value.valuation >= 1 &&
      Number.isFinite(value.trust) && value.trust >= 0 && value.trust <= 100 &&
      Number.isFinite(value.morale) && value.morale >= 0 && value.morale <= 100 &&
      value.divisions && DIVISION_KEYS.every(function (key) {
        return Number.isFinite(value.divisions[key]) && value.divisions[key] >= 0 && value.divisions[key] <= 100;
      }) &&
      Array.isArray(value.history) && value.history.length > 0 &&
      value.history.length <= 36 && value.history.every(Number.isFinite) &&
      Array.isArray(value.log) && value.log.length <= 8 &&
      value.log.every(function (entry) {
        return entry && typeof entry.quarter === 'string' && typeof entry.event === 'string' &&
          typeof entry.choice === 'string' && typeof entry.result === 'string';
      }) &&
      typeof value.lastResult === 'string'
    );
  }

  function readSavedState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return makeInitialState();

      const parsed = JSON.parse(saved);
      if (isValidLegacyState(parsed)) {
        return Object.assign(makeInitialState(), {
          turn: parsed.turn,
          cash: parsed.cash,
          valuation: parsed.valuation,
          trust: parsed.trust,
          morale: parsed.morale,
          divisions: parsed.divisions,
          history: parsed.history,
          log: parsed.log,
          lastResult: parsed.lastResult
        });
      }
      if (!isValidState(parsed)) {
        elements.saveStatus.textContent = '저장 자료가 올바르지 않아 새 회사를 시작했습니다. 첫 선택 후 새 기록으로 저장됩니다.';
        return makeInitialState();
      }

      if (parsed.issuerChange === undefined) parsed.issuerChange = 0;
      return parsed;
    } catch (error) {
      console.error('회사 게임 저장 자료를 불러오지 못했습니다.', error);
      elements.saveStatus.textContent = '저장 자료를 읽을 수 없습니다. 브라우저 저장 공간을 확인해 주세요.';
      return makeInitialState();
    }
  }

  let state = readSavedState();

  function roundToTenth(value) {
    return Math.round((value + Number.EPSILON) * 10) / 10;
  }

  function clampScore(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function formatMoney(value) {
    const sign = value < 0 ? '−' : '';
    return sign + '₩' + Math.abs(value).toFixed(1) + '조';
  }

  function formatWon(value) {
    const sign = value < 0 ? '−' : '';
    const amount = Math.abs(value);
    if (amount >= 1000000000000) return sign + '₩' + (amount / 1000000000000).toFixed(1) + '조';
    if (amount >= 100000000) return sign + '₩' + (amount / 100000000).toFixed(1) + '억';
    return sign + '₩' + Math.round(amount).toLocaleString('ko-KR');
  }

  function formatSignedMoney(value) {
    return (value > 0 ? '+' : '') + formatMoney(value);
  }

  function formatSignedScore(value) {
    return (value > 0 ? '+' : '') + value + '점';
  }

  function formatQuarter(turn) {
    const year = 2027 + Math.floor(turn / 4);
    const quarter = turn % 4 + 1;
    return year + '년 ' + quarter + '분기';
  }

  function formatShortQuarter(turn) {
    const year = 2027 + Math.floor(turn / 4);
    const quarter = turn % 4 + 1;
    return year + ' · Q' + quarter;
  }

  function averageDivisionStrength() {
    const total = DIVISION_KEYS.reduce(function (sum, key) {
      return sum + state.divisions[key];
    }, 0);
    return total / DIVISION_KEYS.length;
  }

  function operatingFlow() {
    const baseFlow = 0.25 + averageDivisionStrength() / 100 * 0.75;
    return roundToTenth(state.cash < 0 ? baseFlow - 0.6 : baseFlow);
  }

  function currentEvent() {
    return eventDeck[state.turn % eventDeck.length];
  }

  function currentIssuerSharePrice() {
    return Math.max(100, Math.round(state.valuation * 1000000000000 / SHARE_COUNT));
  }

  function renderProfile() {
    elements.companyNameLabel.textContent = state.companyName;
    elements.ceoNameLabel.textContent = state.ceoName;
    elements.issuerName.textContent = state.companyName;
    elements.issuerTicker.textContent = state.ticker;
    elements.issuerPrice.textContent = formatWon(currentIssuerSharePrice());
    elements.issuerChange.textContent = (state.issuerChange > 0 ? '▲ +' : state.issuerChange < 0 ? '▼ ' : '— ') +
      Math.abs(state.issuerChange).toFixed(1) + '%';
    elements.issuerChange.dataset.direction = state.issuerChange > 0 ? 'up' : state.issuerChange < 0 ? 'down' : 'flat';
    elements.issuerValuation.textContent = formatMoney(state.valuation);
  }

  function renderMarket() {
    const currentValue = marketSecurities.reduce(function (total, security) {
      return total + state.stockPrices[security.ticker] * state.holdings[security.ticker];
    }, 0);
    const totalCost = marketSecurities.reduce(function (total, security) {
      return total + state.costBasis[security.ticker];
    }, 0);
    const unrealizedPnl = currentValue - totalCost;
    const totalPnl = state.realizedPnl + unrealizedPnl;

    elements.investmentCash.textContent = formatWon(state.investmentCash);
    elements.investmentValue.textContent = formatWon(currentValue);
    elements.investmentReturn.textContent = formatWon(totalPnl);
    elements.investmentReturn.dataset.direction = totalPnl > 0 ? 'up' : totalPnl < 0 ? 'down' : 'flat';
    elements.securityList.replaceChildren();

    marketSecurities.forEach(function (security) {
      const ticker = security.ticker;
      const change = state.stockChanges[ticker];
      const row = document.createElement('li');
      row.className = 'security-row';
      row.dataset.ticker = ticker;

      const identity = document.createElement('span');
      identity.className = 'security-ident';
      appendText(identity, 'b', 'security-ticker', ticker);
      const name = document.createElement('span');
      name.className = 'security-name';
      appendText(name, 'strong', '', security.name);
      appendText(name, 'span', '', security.sector);
      identity.appendChild(name);
      row.appendChild(identity);

      appendText(row, 'strong', 'security-quote', formatWon(state.stockPrices[ticker]));
      const changeNode = appendText(row, 'span', 'security-change', (change > 0 ? '▲ +' : change < 0 ? '▼ ' : '— ') + Math.abs(change).toFixed(1) + '%');
      changeNode.dataset.direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
      const position = document.createElement('span');
      position.className = 'security-position';
      position.appendChild(document.createTextNode('보유 수량'));
      appendText(position, 'strong', '', state.holdings[ticker].toLocaleString('ko-KR') + '주');
      row.appendChild(position);

      const tradeControls = document.createElement('span');
      tradeControls.className = 'trade-controls';
      const quantityLabel = document.createElement('label');
      quantityLabel.appendChild(document.createTextNode('주문'));
      const quantity = document.createElement('input');
      quantity.type = 'number';
      quantity.min = '1';
      quantity.max = '1000000';
      quantity.step = '1';
      quantity.value = '1000';
      quantity.inputMode = 'numeric';
      quantity.setAttribute('aria-label', security.name + ' 주문 수량');
      quantityLabel.appendChild(quantity);
      tradeControls.appendChild(quantityLabel);

      const buyButton = document.createElement('button');
      buyButton.type = 'button';
      buyButton.className = 'trade-button buy-button';
      buyButton.dataset.stockAction = 'buy';
      buyButton.textContent = '매수';
      tradeControls.appendChild(buyButton);

      const sellButton = document.createElement('button');
      sellButton.type = 'button';
      sellButton.className = 'trade-button';
      sellButton.dataset.stockAction = 'sell';
      sellButton.textContent = '매도';
      tradeControls.appendChild(sellButton);
      row.appendChild(tradeControls);
      elements.securityList.appendChild(row);
    });
  }

  function populateProfileForm() {
    elements.companyNameInput.value = state.companyName;
    elements.ceoNameInput.value = state.ceoName;
    elements.tickerInput.value = state.ticker;
  }

  function appendText(parent, tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function renderChoices(eventData) {
    elements.decisionOptions.replaceChildren();

    eventData.options.forEach(function (option, index) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-button';
      button.dataset.optionIndex = String(index);
      button.setAttribute('aria-label', (index + 1) + '번: ' + option.title + '. ' + option.note);

      appendText(button, 'span', 'choice-number', String(index + 1));
      const copy = document.createElement('span');
      copy.className = 'choice-copy';
      appendText(copy, 'strong', '', option.title);
      appendText(copy, 'small', '', option.note);
      appendText(
        copy,
        'small',
        'choice-effects',
        '분기 후 현금 ' + formatSignedMoney(roundToTenth(option.effects.cash + operatingFlow())) +
        ' · 시총 ' + formatSignedMoney(option.effects.valuation) +
        ' · 신뢰 ' + formatSignedScore(option.effects.trust) +
        ' · 사기 ' + formatSignedScore(option.effects.morale) +
        ' · 사업 실행력 ' + formatSignedScore(option.effects.division)
      );
      button.appendChild(copy);
      appendText(button, 'span', 'choice-arrow', '›');
      elements.decisionOptions.appendChild(button);
    });
  }

  function renderDivisions() {
    DIVISION_KEYS.forEach(function (key) {
      const row = elements.divisionList.querySelector('[data-division="' + key + '"]');
      const value = state.divisions[key];
      row.querySelector('.division-score').textContent = String(value);
      const track = row.querySelector('[role="progressbar"]');
      track.setAttribute('aria-valuenow', String(value));
      track.querySelector('span').style.setProperty('--fill', String(value / 100));
    });
  }

  function renderTrajectory() {
    const values = state.history.slice(-12);
    const minValue = Math.min.apply(null, values);
    const maxValue = Math.max.apply(null, values);
    const range = Math.max(1, maxValue - minValue);
    const points = values.map(function (value, index) {
      const x = values.length === 1 ? 232 : 8 + (224 * index / (values.length - 1));
      const y = 72 - ((value - minValue) / range) * 54;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    });
    const path = points.map(function (point, index) {
      return (index === 0 ? 'M' : 'L') + point.x + ' ' + point.y;
    }).join(' ');
    const lastPoint = points[points.length - 1];

    elements.valuationPath.setAttribute('d', path);
    elements.valuationPoint.setAttribute('cx', String(lastPoint.x));
    elements.valuationPoint.setAttribute('cy', String(lastPoint.y));
    elements.chartCaption.textContent = state.turn === 0
      ? '첫 분기 기록을 기다리는 중'
      : '최근 ' + values.length + '개 구간 · 총 ' + state.turn + '분기';
    document.getElementById('chartDescription').textContent =
      '최근 ' + values.length + '개 구간에서 기업 가치가 ' + formatMoney(values[0]) + '에서 ' + formatMoney(state.valuation) + '로 변했습니다.';
  }

  function renderLog() {
    elements.decisionLog.replaceChildren();
    elements.logCount.textContent = state.turn + '분기';

    if (state.log.length === 0) {
      appendText(elements.decisionLog, 'li', 'empty-log', '첫 분기 결정을 내리면 이곳에 기록됩니다.');
      return;
    }

    state.log.forEach(function (entry) {
      const item = document.createElement('li');
      appendText(item, 'span', 'log-quarter', entry.quarter);
      const detail = document.createElement('span');
      detail.className = 'log-detail';
      appendText(detail, 'strong', '', entry.choice);
      appendText(detail, 'span', '', entry.event + ' · ' + entry.result);
      item.appendChild(detail);
      elements.decisionLog.appendChild(item);
    });
  }

  function renderMilestones() {
    elements.milestoneList.replaceChildren();
    let completed = 0;

    milestones.forEach(function (milestone) {
      const done = milestone.isComplete(state);
      if (done) completed += 1;

      const item = document.createElement('li');
      if (done) item.className = 'complete';
      appendText(item, 'span', 'milestone-check', done ? '✓' : '·');
      const copy = document.createElement('span');
      copy.className = 'milestone-copy';
      appendText(copy, 'strong', '', milestone.name);
      appendText(copy, 'span', '', milestone.detail);
      item.appendChild(copy);
      elements.milestoneList.appendChild(item);
    });

    elements.milestoneCount.textContent = completed + ' / ' + milestones.length + ' 달성';
  }

  function renderHealthSignal() {
    if (state.cash < 0) {
      elements.healthSignal.textContent = '현금이 마이너스입니다. 수익성 있는 선택으로 유동성을 회복하세요.';
      elements.healthSignal.dataset.tone = 'warning';
    } else if (state.trust < 35 || state.morale < 35) {
      elements.healthSignal.textContent = '운영 신호에 주의가 필요합니다. 신뢰와 팀 회복을 함께 살펴보세요.';
      elements.healthSignal.dataset.tone = 'warning';
    } else {
      elements.healthSignal.textContent = '안정적인 운영 기반을 유지하고 있습니다.';
      elements.healthSignal.dataset.tone = 'steady';
    }
  }

  function nextMarketRandom() {
    state.marketSeed = (Math.imul(state.marketSeed, 1664525) + 1013904223) >>> 0;
    return state.marketSeed / 4294967296;
  }

  function updateMarketPrices(eventData) {
    const changedTickers = [];

    marketSecurities.forEach(function (security) {
      const ticker = security.ticker;
      const previousPrice = state.stockPrices[ticker];
      const sectorStrength = state.divisions[security.division];
      const marketNoise = nextMarketRandom() * 7 - 3.5;
      const sectorTrend = (sectorStrength - 50) * 0.035;
      const trustTrend = (state.trust - 50) * 0.018;
      const eventSignal = security.division === eventData.division ? 1.4 : 0;
      const changePercent = Math.max(-9, Math.min(9, marketNoise + sectorTrend + trustTrend + eventSignal));
      const nextPrice = Math.max(100, Math.round(previousPrice * (1 + changePercent / 100)));

      state.stockPrices[ticker] = nextPrice;
      state.stockChanges[ticker] = roundToTenth((nextPrice - previousPrice) / previousPrice * 100);
      changedTickers.push(ticker);
    });

    elements.marketStatus.textContent = '분기 마감: ' + changedTickers.length +
      '개 가상 기술주 시세를 갱신했습니다. 체결 가격은 회사 실적과 시장 변동에 따라 달라집니다.';
    elements.marketStatus.dataset.tone = 'normal';
  }

  function tradeStock(ticker, action, quantity) {
    const security = marketSecurities.find(function (item) { return item.ticker === ticker; });
    if (!security) {
      elements.marketStatus.textContent = '종목 정보를 찾을 수 없습니다. 화면을 새로고침한 뒤 다시 시도하세요.';
      elements.marketStatus.dataset.tone = 'warning';
      return;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) {
      elements.marketStatus.textContent = '주문 수량은 1주 이상 1,000,000주 이하의 정수로 입력하세요.';
      elements.marketStatus.dataset.tone = 'warning';
      return;
    }

    const heldShares = state.holdings[ticker];
    const price = state.stockPrices[ticker];
    const gross = price * quantity;
    const fee = Math.max(1, Math.round(gross * TRADE_FEE_RATE));

    if (action === 'buy') {
      const requiredCash = gross + fee;
      if (requiredCash > state.investmentCash) {
        elements.marketStatus.textContent = '투자 계정 현금이 부족합니다. 주문 수량을 줄이거나 보유 주식을 매도하세요.';
        elements.marketStatus.dataset.tone = 'warning';
        return;
      }

      state.investmentCash -= requiredCash;
      state.holdings[ticker] += quantity;
      state.costBasis[ticker] += requiredCash;
      elements.marketStatus.textContent = security.name + ' ' + quantity.toLocaleString('ko-KR') +
        '주 매수 체결 · 수수료 ' + formatWon(fee) + ' · 분기별 시세 변동에 유의하세요.';
    } else {
      if (heldShares < quantity) {
        elements.marketStatus.textContent = '보유 수량보다 많이 매도할 수 없습니다. 현재 ' +
          heldShares.toLocaleString('ko-KR') + '주를 보유하고 있습니다.';
        elements.marketStatus.dataset.tone = 'warning';
        return;
      }

      const proceeds = gross - fee;
      const allocatedCost = state.costBasis[ticker] * (quantity / heldShares);
      state.investmentCash += proceeds;
      state.holdings[ticker] -= quantity;
      state.costBasis[ticker] = state.holdings[ticker] === 0
        ? 0
        : Math.max(0, state.costBasis[ticker] - allocatedCost);
      state.realizedPnl += proceeds - allocatedCost;
      elements.marketStatus.textContent = security.name + ' ' + quantity.toLocaleString('ko-KR') +
        '주 매도 체결 · 수수료 ' + formatWon(fee) + ' · 실현 손익 ' + formatWon(proceeds - allocatedCost) + '.';
    }

    elements.marketStatus.dataset.tone = 'normal';
    renderMarket();
    saveState();
  }

  function render() {
    const eventData = currentEvent();
    renderProfile();
    elements.quarterLabel.textContent = formatQuarter(state.turn);
    elements.decisionQuarter.textContent = formatShortQuarter(state.turn);
    elements.operatingFlow.textContent = formatSignedMoney(operatingFlow());
    elements.cashValue.textContent = formatMoney(state.cash);
    elements.valuationValue.textContent = formatMoney(state.valuation);
    elements.trustValue.textContent = state.trust + ' / 100';
    elements.moraleValue.textContent = state.morale + ' / 100';
    elements.trustBar.style.setProperty('--fill', String(state.trust / 100));
    elements.moraleBar.style.setProperty('--fill', String(state.morale / 100));
    elements.trustTrack.setAttribute('aria-valuenow', String(state.trust));
    elements.moraleTrack.setAttribute('aria-valuenow', String(state.morale));
    elements.sectorLabel.textContent = '시장 신호 · ' + eventData.sector;
    elements.decisionTitle.textContent = eventData.title;
    elements.decisionDescription.textContent = eventData.description;
    elements.decisionResult.textContent = state.lastResult || '첫 결정을 내리면 회사의 변화가 여기에 기록됩니다.';
    renderChoices(eventData);
    renderDivisions();
    renderMarket();
    renderTrajectory();
    renderLog();
    renderMilestones();
    renderHealthSignal();
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      elements.saveStatus.textContent = '이 기기에 자동 저장됨';
      return true;
    } catch (error) {
      console.error('회사 게임 상태를 저장하지 못했습니다.', error);
      elements.saveStatus.textContent = '자동 저장에 실패했습니다. 브라우저 저장 공간을 확인해 주세요.';
      return false;
    }
  }

  function commitDecision(optionIndex) {
    const eventData = currentEvent();
    const option = eventData.options[optionIndex];
    if (!option) return;

    const decisionQuarter = formatQuarter(state.turn);
    const averageStrength = averageDivisionStrength();
    const cashFlow = operatingFlow();
    const previousValuation = state.valuation;
    const valuationGrowth = 0.35 + (averageStrength - 50) * 0.018 + (state.trust < 35 ? -0.4 : 0.2);
    const effects = option.effects;

    state.cash = roundToTenth(state.cash + cashFlow + effects.cash);
    state.valuation = Math.max(1, roundToTenth(state.valuation + valuationGrowth + effects.valuation));
    state.issuerChange = roundToTenth((state.valuation - previousValuation) / previousValuation * 100);
    state.trust = clampScore(state.trust + effects.trust);
    state.morale = clampScore(state.morale + effects.morale);
    state.divisions[eventData.division] = clampScore(state.divisions[eventData.division] + effects.division);
    updateMarketPrices(eventData);
    state.history.push(state.valuation);
    state.turn += 1;

    const result = '현금 ' + formatSignedMoney(roundToTenth(cashFlow + effects.cash)) +
      ' · 기업 가치 ' + formatSignedMoney(roundToTenth(valuationGrowth + effects.valuation)) +
      ' · ' + divisionNames[eventData.division] + ' 실행력 ' + formatSignedScore(effects.division);
    state.lastResult = decisionQuarter + ' 결정 반영 — ' + result;
    state.log.unshift({
      quarter: decisionQuarter,
      event: eventData.sector + ' 브리핑',
      choice: option.title,
      result: '현금 ' + formatSignedMoney(roundToTenth(cashFlow + effects.cash)) + ', 신뢰 ' +
        formatSignedScore(effects.trust) + ', 직원 사기 ' + formatSignedScore(effects.morale)
    });
    state.log = state.log.slice(0, 8);
    state.history = state.history.slice(-36);

    render();
    saveState();
  }

  document.getElementById('companyIdentityForm').addEventListener('submit', function (event) {
    event.preventDefault();
    const companyName = elements.companyNameInput.value.trim();
    const ceoName = elements.ceoNameInput.value.trim();
    const ticker = elements.tickerInput.value.trim().toUpperCase();
    elements.companyNameInput.setCustomValidity(companyName ? '' : '회사 이름을 입력해 주세요.');
    elements.ceoNameInput.setCustomValidity(ceoName ? '' : '대표 이름을 입력해 주세요.');
    elements.tickerInput.value = ticker;
    if (!document.getElementById('companyIdentityForm').reportValidity()) return;

    state.companyName = companyName;
    state.ceoName = ceoName;
    state.ticker = ticker;
    renderProfile();
    elements.marketStatus.textContent = '회사 프로필을 저장했습니다. 상장 주가와 종목 표시에 새 정보가 반영됩니다.';
    elements.marketStatus.dataset.tone = 'normal';
    saveState();
  });

  document.getElementById('decisionOptions').addEventListener('click', function (event) {
    const button = event.target.closest('button[data-option-index]');
    if (!button || !elements.decisionOptions.contains(button)) return;
    commitDecision(Number(button.dataset.optionIndex));
  });

  elements.securityList.addEventListener('click', function (event) {
    const button = event.target.closest('button[data-stock-action]');
    if (!button || !elements.securityList.contains(button)) return;
    const row = button.closest('[data-ticker]');
    const quantityInput = row.querySelector('input[type="number"]');
    tradeStock(row.dataset.ticker, button.dataset.stockAction, Number(quantityInput.value));
  });

  document.getElementById('saveButton').addEventListener('click', function () {
    if (saveState()) {
      elements.saveStatus.textContent = '현재 회사 상태를 이 기기에 저장했습니다.';
    }
  });

  document.getElementById('resetButton').addEventListener('click', function () {
    const confirmed = window.confirm('현재 회사 기록을 지우고 새 회사로 시작할까요?');
    if (!confirmed) return;
    state = makeInitialState();
    populateProfileForm();
    elements.marketStatus.textContent = '분기마다 모의 시세가 바뀝니다. 주문 수량을 입력해 매수하거나 매도하세요.';
    elements.marketStatus.dataset.tone = 'normal';
    render();
    if (saveState()) elements.saveStatus.textContent = '새 회사가 준비되었습니다. 첫 분기부터 시작하세요.';
  });

  document.addEventListener('keydown', function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.target instanceof HTMLElement && (event.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName))) return;
    if (!/^[1-3]$/.test(event.key)) return;
    commitDecision(Number(event.key) - 1);
  });

  populateProfileForm();
  render();
  if (!elements.saveStatus.textContent.includes('저장 자료') && !elements.saveStatus.textContent.includes('저장 공간')) {
    elements.saveStatus.textContent = state.turn > 0 ? '이 기기에 저장된 회사를 불러왔습니다.' : '첫 결정부터 자동으로 저장됩니다.';
  }
})();
