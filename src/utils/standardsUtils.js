import defaultStandards from '../data/standards.json';

export const STORAGE_KEYS = {
  STANDARDS: 'tw94_military_standards_v2',
  CHECKLIST: 'tw94_military_checklist_v1',
};

export const GRADE_META = {
  regular: {
    key: 'regular',
    label: '常備役體位',
    shortLabel: '常備役',
    duration: '1 年常備兵現役',
    summary: '8 週入伍訓練＋44 週部隊訓練；可折抵軍訓課程役期。',
    priority: 1,
  },
  altA: {
    key: 'altA',
    label: '替代役體位 A 級',
    shortLabel: '替代役 A 級',
    duration: '1 年替代役',
    summary: '體能相對較佳，依分發單位性質安排服勤。',
    priority: 2,
  },
  altB: {
    key: 'altB',
    label: '替代役體位 B 級',
    shortLabel: '替代役 B 級',
    duration: '1 年替代役',
    summary: '依體能差異與 A 級區隔訓練與勤務。',
    priority: 3,
  },
  exempt: {
    key: 'exempt',
    label: '免役體位',
    shortLabel: '免役',
    duration: '免服兵役',
    summary: '須符合門檻（或依各條項次持有身心障礙證明／重大傷病證明）。',
    priority: 4,
  },
  pending: {
    key: 'pending',
    label: '體位未定',
    shortLabel: '體位未定',
    duration: '暫緩判定，日後補行複檢',
    summary: '觀察期為 1 年，期滿再判體位。',
    priority: 5,
  },
};

export const TRANSFER_CHANNELS = [
  {
    id: 'family',
    title: '家庭因素替代役',
    duration: '役期 1 年',
    description:
      '符合家屬均屬 65 歲以上、未滿 15 歲、身心障礙或重大傷病、15 至未滿 18 歲在學中，或役男育有子女／配偶懷孕、家屬中度以上身心障礙、家庭列低收入戶（單獨本人或 18 歲以上兄弟姊妹列冊不適用）、父母配偶兄弟姊妹服役撫卹等法定條件之一。',
  },
  {
    id: 'religion',
    title: '宗教因素替代役',
    duration: '役期 1 年 2 個月',
    description:
      '信仰經政府登記立案之宗教達 2 年以上且心理狀態不適服常備兵役，須經內政部審議委員會審查通過（若為替代役體位申請家因或宗教因素，役期均為 1 年）。',
  },
];

export const CODE_LABELS = {
  P: 'P｜體格／內科',
  E: 'E｜視力及視器',
  H: 'H｜聽力及聽器',
  S: 'S｜精神與神經',
  L: 'L｜下肢與脊椎',
  U: 'U｜上肢與頭頸',
  UL: 'UL｜上下肢／關節',
};

export const OFFICIAL_BODY_PARTS_ORDER = [
  '一般',
  '皮膚',
  '頭部',
  '鼻喉',
  '口腔',
  '胸部',
  '心臟血管',
  '腹部',
  '新陳代謝',
  '血液',
  '新陳代謝及腎臟',
  '泌尿生殖器',
  '性病',
  '四肢及軀幹',
  '聽力及聽器',
  '視力及視器',
  '神經系統',
  '精神系統',
];

export const POPULAR_SEARCHES = [
  '扁平足',
  '視力',
  '視網膜剝離',
  '高血壓',
  '心律不整',
  '二尖瓣',
  '氣喘',
  '氣胸',
  '前十字韌帶',
  '脊椎側彎',
  '椎間盤突出',
  '睡眠呼吸中止症',
  '癲癇',
  '憂鬱症',
  '糖尿病',
];

export const CONDITION_CHIPS = [
  { id: 'all', label: '全部條件' },
  { id: 'exempt', label: '含免役條件' },
  { id: 'altB', label: '含替代役 B 級' },
  { id: 'altA', label: '含替代役 A 級' },
  { id: 'pending', label: '含體位未定（觀察期）' },
];

export const CHECKLIST_ITEMS = [
  {
    id: 'surgery-record',
    label: '手術紀錄',
    hint: '曾動手術者請向原就醫醫院申請完整手術紀錄單與出院病歷摘要。',
  },
  {
    id: 'diagnosis-cert',
    label: '專科診斷證明書（註明初診與追蹤日期）',
    hint: '請主治專科醫師清楚載明診斷病名、初診時間、治療經過與持續追蹤日期。',
  },
  {
    id: 'vision-report',
    label: '最佳矯正視力檢查報告（散瞳後驗光度數）',
    hint: '度數與視差皆須採散瞳後驗光數值，並註明兩眼最佳矯正視力。',
  },
  {
    id: 'visual-field-report',
    label: '自動視野計檢查報告（如有視野缺損疑慮）',
    hint: '包含中心 30 度程式平均缺損（MD）與視野度數紀錄，以利項次 173 判定。',
  },
  {
    id: 'continuous-records',
    label: '定期就醫病歷紀錄（證明連續治療滿 1 年以上）',
    hint: '高血壓、糖尿病、氣喘、視網膜、精神心理、椎間盤突出等皆採 1 年觀察期。',
  },
  {
    id: 'disability-catastrophic',
    label: '身心障礙證明／重大傷病證明（如有持有）',
    hint: '多數骨科、內科與精神科項次均以此區隔替代役與免役體位。',
  },
  {
    id: 'township-office',
    label: '向戶籍地鄉（鎮、市、區）公所兵役單位確認體檢與複檢程序細節',
    hint: '確認公費／自費複檢申請時程、指定複檢醫院名單及應攜帶文件。',
  },
];

/**
 * Truncate a non-negative number to `decimals` decimal places without rounding.
 * Handles IEEE-754 precision issues safely (e.g. 65.4 stays 65.4, 65.49 becomes 65.4).
 */
export function truncateNumber(value, decimals = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return NaN;
  }
  const factor = Math.pow(10, decimals);
  const scaled = Math.floor(Number((value * factor).toPrecision(12)));
  return scaled / factor;
}

/**
 * Evaluate height & BMI strictly under the post-ROC-94 regulation (effective 115/10/30).
 */
export function evaluateHeightAndBmi(rawHeightStr, rawWeightStr) {
  const parsedHeight = parseFloat(rawHeightStr);
  const parsedWeight = parseFloat(rawWeightStr);

  const hasHeight =
    rawHeightStr !== '' && Number.isFinite(parsedHeight) && parsedHeight >= 100 && parsedHeight <= 250;
  const hasWeight =
    rawWeightStr !== '' && Number.isFinite(parsedWeight) && parsedWeight >= 10 && parsedWeight <= 300;

  let countedHeight = null;
  let heightGrade = null;
  let heightReason = '';

  if (hasHeight) {
    countedHeight = truncateNumber(parsedHeight, 0);
    if (countedHeight <= 144) {
      heightGrade = 'exempt';
      heightReason = '計入身高 144 cm 以下，符合免役體位標準。';
    } else if (countedHeight >= 145 && countedHeight <= 149) {
      heightGrade = 'altA';
      heightReason = '計入身高 145～149 cm，符合替代役體位 A 級標準。';
    } else {
      heightGrade = 'regular';
      heightReason = '計入身高 150 cm 以上，符合常備役身高標準（官方試算器未設高身高免役上限）。';
    }
  }

  let countedWeight = null;
  let bmi = null;
  let bmiGrade = null;
  let bmiReason = '';

  if (hasHeight && hasWeight) {
    countedWeight = truncateNumber(parsedWeight, 1);
    const heightM = countedHeight / 100;
    bmi = countedWeight / (heightM * heightM);

    if (bmi < 14) {
      bmiGrade = 'exempt';
      bmiReason = 'BMI 未滿 14，符合免役體位標準。';
    } else if (bmi > 45) {
      bmiGrade = 'exempt';
      bmiReason = 'BMI 逾 45，符合免役體位標準。';
    } else if (bmi >= 14 && bmi < 15) {
      bmiGrade = 'altB';
      bmiReason = 'BMI 落於 14 以上～未滿 15，符合替代役體位 B 級標準。';
    } else if (bmi > 37.5 && bmi <= 45) {
      bmiGrade = 'altB';
      bmiReason = 'BMI 落於逾 37.5～45 以下，符合替代役體位 B 級標準。';
    } else if (bmi >= 15 && bmi < 16.5) {
      bmiGrade = 'altA';
      bmiReason = 'BMI 落於 15 以上～未滿 16.5，符合替代役體位 A 級標準。';
    } else if (bmi > 32 && bmi <= 37.5) {
      bmiGrade = 'altA';
      bmiReason = 'BMI 落於逾 32～37.5 以下，符合替代役體位 A 級標準。';
    } else {
      bmiGrade = 'regular';
      bmiReason = 'BMI 落於 16.5 以上～32 以下，符合常備役體位標準。';
    }
  } else if (hasWeight) {
    countedWeight = truncateNumber(parsedWeight, 1);
  }

  let combinedGrade = null;
  let combinedNote = '';
  if (heightGrade && bmiGrade) {
    const hPrio = GRADE_META[heightGrade].priority;
    const bPrio = GRADE_META[bmiGrade].priority;
    combinedGrade = hPrio >= bPrio ? heightGrade : bmiGrade;
    if (heightGrade !== bmiGrade) {
      combinedNote = `身高（${GRADE_META[heightGrade].shortLabel}）與 BMI（${GRADE_META[bmiGrade].shortLabel}）落在不同等級，綜合建議依較寬鬆之減等條件（免役 > 替代役 B > 替代役 A > 常備役）判為「${GRADE_META[combinedGrade].label}」。`;
    } else {
      combinedNote = `身高與 BMI 兩項皆落於「${GRADE_META[combinedGrade].label}」。`;
    }
  } else if (heightGrade) {
    combinedGrade = heightGrade;
    combinedNote = '請輸入體重以同步計算 BMI 綜合體位判定。';
  }

  return {
    hasHeight,
    hasWeight,
    countedHeight,
    countedWeight,
    bmi,
    heightGrade,
    heightReason,
    bmiGrade,
    bmiReason,
    combinedGrade,
    combinedNote,
  };
}

/**
 * Determine whether a standard text field expresses an active rule (not empty / "無規範").
 */
export function hasActiveStandard(text) {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  const inactivePrefixes = [
    '—',
    '-',
    '無規範',
    '無體位規範',
    '待官方原文補齊',
    '本欄未提供條文',
  ];
  return !inactivePrefixes.some((prefix) => trimmed.startsWith(prefix));
}

/**
 * Build ordered two-level category tree from items + optional taxonomy definition.
 */
export function buildCategoryTree(items, taxonomy) {
  const catOrder = [];
  const subOrderMap = new Map();

  if (Array.isArray(taxonomy)) {
    for (const entry of taxonomy) {
      if (entry?.category) {
        catOrder.push(entry.category);
        subOrderMap.set(entry.category, Array.isArray(entry.subCategories) ? [...entry.subCategories] : []);
      }
    }
  }

  const catCounts = new Map();
  const subCounts = new Map();

  for (const item of items) {
    const cat = item.category || '其他';
    if (!catOrder.includes(cat)) {
      catOrder.push(cat);
      subOrderMap.set(cat, []);
    }
    catCounts.set(cat, (catCounts.get(cat) || 0) + 1);

    if (item.subCategory) {
      const subs = subOrderMap.get(cat);
      if (!subs.includes(item.subCategory)) {
        subs.push(item.subCategory);
      }
      const key = `${cat}::${item.subCategory}`;
      subCounts.set(key, (subCounts.get(key) || 0) + 1);
    }
  }

  return catOrder
    .filter((cat) => (catCounts.get(cat) || 0) > 0)
    .map((cat) => ({
      category: cat,
      count: catCounts.get(cat) || 0,
      subCategories: (subOrderMap.get(cat) || [])
        .map((sub) => ({
          name: sub,
          count: subCounts.get(`${cat}::${sub}`) || 0,
        }))
        .filter((s) => s.count > 0),
    }));
}

/**
 * Validate imported JSON dataset and normalize optional fields safely.
 */
export function validateStandardsJson(rawData) {
  if (!rawData || typeof rawData !== 'object') {
    return { valid: false, error: 'JSON 根層級必須為物件格式（包含 meta 與 items）。' };
  }
  if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
    return { valid: false, error: '缺少有效的 items 陣列，或 items 陣列為空。' };
  }

  const normalizedItems = [];
  for (let i = 0; i < rawData.items.length; i++) {
    const item = rawData.items[i];
    if (!item || typeof item !== 'object') {
      return { valid: false, error: `items[${i}] 格式無效，必須為物件。` };
    }
    if (!item.name || typeof item.name !== 'string') {
      return { valid: false, error: `items[${i}] 缺少必要欄位 name（項目名稱）。` };
    }
    if (!item.category || typeof item.category !== 'string') {
      return { valid: false, error: `items[${i}]（「${item.name}」）缺少必要欄位 category（分類）。` };
    }
    if (!item.standards || typeof item.standards !== 'object') {
      return { valid: false, error: `items[${i}]（「${item.name}」）缺少必要欄位 standards 物件。` };
    }
    const status =
      item.status === 'pending_official_detail' ? 'pending_official_detail' : 'confirmed';
    if (
      item.status &&
      item.status !== 'confirmed' &&
      item.status !== 'pending_official_detail'
    ) {
      return {
        valid: false,
        error: `items[${i}]（「${item.name}」）的 status 必須為 "confirmed" 或 "pending_official_detail"。`,
      };
    }

    normalizedItems.push({
      id: String(item.id || item.itemNumber || `item-${i + 1}`),
      itemNumber: String(item.itemNumber ?? '—'),
      bodyPart: item.bodyPart ? String(item.bodyPart).trim() : item.category.trim(),
      code: item.code ? String(item.code).trim() : '',
      category: item.category.trim(),
      subCategory: item.subCategory ? String(item.subCategory).trim() : '',
      name: item.name.trim(),
      keywords: Array.isArray(item.keywords) ? item.keywords.map(String) : [],
      status,
      verifyNotice: item.verifyNotice ? String(item.verifyNotice) : undefined,
      standards: {
        regular: String(item.standards.regular ?? '無體位規範'),
        altA: String(item.standards.altA ?? '無體位規範'),
        altB: String(item.standards.altB ?? '無體位規範'),
        exempt: String(item.standards.exempt ?? '無體位規範'),
        pending: String(item.standards.pending ?? '無體位規範'),
      },
      notes: String(item.notes ?? ''),
    });
  }

  const mergedMeta = {
    ...defaultStandards.meta,
    ...(rawData.meta && typeof rawData.meta === 'object' ? rawData.meta : {}),
  };

  return {
    valid: true,
    data: {
      meta: mergedMeta,
      taxonomy: Array.isArray(rawData.taxonomy) ? rawData.taxonomy : undefined,
      items: normalizedItems,
    },
  };
}

export function loadStoredStandards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STANDARDS);
    if (!raw) return { data: defaultStandards, isCustom: false };
    const parsed = JSON.parse(raw);
    const result = validateStandardsJson(parsed);
    if (result.valid) {
      return { data: result.data, isCustom: true };
    }
    return { data: defaultStandards, isCustom: false };
  } catch {
    return { data: defaultStandards, isCustom: false };
  }
}

export function getDefaultStandards() {
  return defaultStandards;
}
