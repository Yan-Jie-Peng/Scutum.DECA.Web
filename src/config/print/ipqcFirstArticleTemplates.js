/** IPQC 首检报表打印模板（前端写死；后续加模板在此追加） */

/** 射出/冲压 D版：6 列，每列上下两个时段 */
const INJECTION_STAMP_D_TIME_SLOTS = [
  { day: '8:00-10:00', night: '20:30-22:30', dayRange: [8, 0, 10, 0], nightRange: [20, 30, 22, 30] },
  { day: '10:00-12:00', night: '22:30-0:30', dayRange: [10, 0, 12, 0], nightRange: [22, 30, 0, 30] },
  { day: '13:00-15:00', night: '0:30-02:30', dayRange: [13, 0, 15, 0], nightRange: [0, 30, 2, 30] },
  { day: '15:00-17:00', night: '02:30-04:30', dayRange: [15, 0, 17, 0], nightRange: [2, 30, 4, 30] },
  { day: '17:00-19:00', night: '04:30-06:30', dayRange: [17, 0, 19, 0], nightRange: [4, 30, 6, 30] },
  { day: '19:00-20:30', night: '06:30-08:00', dayRange: [19, 0, 20, 30], nightRange: [6, 30, 8, 0] },
]

/**
 * 射出/冲压 C版：单行 6 时段。
 * 空隙（12:00–13:30、17:30–18:30 等）内的数据落到下一时段格（slotGapToNext）。
 */
const INJECTION_STAMP_C_TIME_SLOTS = [
  { label: '8:00-10:00', range: [8, 0, 10, 0] },
  { label: '10:00-12:00', range: [10, 0, 12, 0] },
  { label: '13:30-15:30', range: [13, 30, 15, 30] },
  { label: '15:30-17:30', range: [15, 30, 17, 30] },
  { label: '18:30-20:30', range: [18, 30, 20, 30] },
  { label: '20:30-22:30', range: [20, 30, 22, 30] },
]

export const IPQC_FIRST_ARTICLE_TEMPLATES = [
  {
    id: 'ipqc-fa-injection-stamp-d',
    name: '射出冲压 QR-0803-02 版次D版',
    layout: 'injection-stamp-d',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '首末检/巡检报告表',
    docNo: 'QR-0803-02',
    version: 'D版',
    dimColumnsUpper: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    dimColumnsLower: ['M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
    sampleRowCount: 8,
    timeSlotColumns: INJECTION_STAMP_D_TIME_SLOTS,
    appearanceNotes: [
      '外观检验（射出首检：一次至少检3模，巡检一次至少检 5 模）',
      '（冲压首检：一次至少检30PCS，巡检一次至少检30PCS）',
    ],
    legend: [
      '高度规-H',
      '投影-P',
      '显微镜-MS',
      '硬度仪-HR',
      '分厘卡-M',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
  {
    id: 'ipqc-fa-injection-stamp-c',
    name: '射出冲压 QR-0803-02 版次C版',
    layout: 'injection-stamp-c',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '首末检/巡检报告表',
    docNo: 'QR-0803-02',
    version: 'C版',
    dimColumnsUpper: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'],
    dimColumnsLower: ['L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V'],
    sideColumnNames: ['试装', '备注/试装', '备注'],
    sideColumnLabel: '备注/试装',
    sampleRowCount: 10,
    timeSlotColumns: INJECTION_STAMP_C_TIME_SLOTS,
    /** 不在任一时段内时，写入「开始时间晚于当前」的下一格 */
    slotGapToNext: true,
    appearanceNotes: [
      '外观检验（射出首检：一次至少检3模，巡检一次至少检 5 模）',
      '（冲压首检：一次至少检30PCS，巡检一次至少检30PCS）',
    ],
    legend: [
      '高度规-H',
      '投影-P',
      '显微镜-MS',
      '硬度仪-HR',
      '分厘卡-M',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
  {
    id: 'ipqc-fa-switch-rail',
    name: '（开关） QR-0803-05 版次E版',
    layout: 'switch-rail',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '（开关）首件报表',
    docNo: 'QR-0803-05',
    version: 'E版',
    /** 左上角：线别；开关区填「开关线」，轨道区填「轨道线」 */
    machineLabel: '线别',
    lineValueMode: 'switch-rail',
    showCheckMemo: true,
    /** 上表项目：布尔 + 不在尺寸列（A-K/试装）中的数值型；备注填实测值+单位 */
    checkIncludeExtraNumeric: true,
    /** 尺寸区「试装」列实测值与检验结果固定填 OK */
    forceOkDimColumns: ['试装'],
    checkColSpans: { station: 2, sn: 1, item: 4, qty: 1, result: 2, memo: 4 },
    dimColumns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', '试装'],
    sampleRowCount: 10,
    legend: [
      '高度规-H',
      '投影仪-P',
      '显微镜-MS',
      '硬度计-HR',
      '分厘卡-MM',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
  {
    id: 'ipqc-fa-rail-terminal',
    name: '（轨道式端子） QR-0803-29 版次A版',
    layout: 'rail-terminal',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '（轨道式端子）首件报表',
    docNo: 'QR-0803-29',
    version: 'A版',
    machineLabel: '线别',
    lineValueMode: 'switch-rail',
    showCheckMemo: false,
    /** 上表并入不在尺寸列中的数值型（布局仍无备注列，与开关版不同） */
    checkIncludeExtraNumeric: true,
    forceOkDimColumns: ['试装'],
    checkColSpans: { station: 2, sn: 1, item: 5, qty: 2, result: 4 },
    dimColumns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', '试装'],
    sampleRowCount: 10,
    legend: [
      '高度规-H',
      '投影仪-P',
      '显微镜-MS',
      '硬度计-HR',
      '分厘卡-MM',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
  {
    id: 'ipqc-fa-rail-terminal-b',
    name: 'OMRON（轨道式端子） QR-0803-32 版次B版',
    layout: 'rail-terminal',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: 'OMRON（轨道式端子）首检报表',
    docNo: 'QR-0803-32',
    version: 'B版',
    machineLabel: '线别',
    lineValueMode: 'switch-rail',
    showCheckMemo: false,
    /** 上表并入不在尺寸列中的数值型（布局仍无备注列，与开关版不同） */
    checkIncludeExtraNumeric: true,
    forceOkDimColumns: ['试装'],
    checkColSpans: { station: 2, sn: 1, item: 5, qty: 2, result: 4 },
    dimColumns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', '试装'],
    sampleRowCount: 5,
    legend: [
      '高度规-H',
      '投影仪-P',
      '显微镜-MS',
      '硬度计-HR',
      '分厘卡-MM',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
  {
    id: 'ipqc-fa-auto-manual-line',
    name: '自动组手工线 QR-0803-05 版次E版',
    layout: 'switch-rail',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '首件报表',
    docNo: 'QR-0803-05',
    version: 'E版',
    /** 左上角：线别；自动组装填机台号，手工线填「手工线」 */
    machineLabel: '线别',
    lineValueMode: 'auto-manual',
    /** 非必检空值填 N/A（其它模板默认 NA） */
    optionalEmptyText: 'N/A',
    showCheckMemo: true,
    /**
     * 不在下表尺寸列（A–K/试装）中的数值型项目：不进上表检验行，
     * 按「项目名称：数值+单位 数值+单位…」写入备注列，从上表第一行起依次填。
     */
    extraDimInMemo: true,
    forceOkDimColumns: ['试装'],
    checkColSpans: { station: 2, sn: 1, item: 4, qty: 1, result: 2, memo: 4 },
    dimColumns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', '试装'],
    sampleRowCount: 10,
    legend: [
      '高度规-H',
      '投影仪-P',
      '显微镜-MS',
      '硬度计-HR',
      '分厘卡-MM',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
]

export function getIpqcFirstArticleTemplate(id) {
  return IPQC_FIRST_ARTICLE_TEMPLATES.find((t) => t.id === id) || null
}
