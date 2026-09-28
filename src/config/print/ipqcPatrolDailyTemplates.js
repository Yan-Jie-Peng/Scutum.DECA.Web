/** IPQC 巡检日报表打印模板（前端写死；后续加模板在此追加） */

/** 临时：true 时导出弹窗用本地演示数据；看完版式后改回 false */
export const USE_DEMO_DATA = false

const DEFAULT_INSTRUCTIONS_TAIL = [
  '发现不良及时记录并通知作业员、FQC及生产负责人。',
  '不良率超过3%需开立异常报告。',
  '确认SOP及不良样品是否摆放。',
  '测试NG金样，确认机器自动分拣正常。',
  '确认作业员是否有自检工具并填写点检表。',
  '外观抽检10pcs确认符合标准。',
  '每日下班后QC将报表交主管审核。',
]

function buildInstructions(line1, tail = DEFAULT_INSTRUCTIONS_TAIL) {
  return [line1, ...tail]
}

/** 时段列由用户所选班次决定，不再用 shiftMode / showShiftBandLabel 驱动双行表头 */
export const IPQC_PATROL_DAILY_TEMPLATES = [
  {
    id: 'ipqc-black-auto',
    name: 'QR-0803-34 版次C版 黑端',
    companyName: '进联电子科技(上海)有限公司',
    reportTitle: 'IPQC黑端自动机检验日报表',
    docNo: 'QR-0803-34',
    version: 'C版',
    instructionLine1: '用于黑端系列IPQC自动机检验。',
    get instructions() {
      return buildInstructions(this.instructionLine1)
    },
  },
  {
    id: 'ipqc-green-auto',
    name: 'QR-0803-34 版次B版 绿端',
    companyName: '进联电子科技(上海)有限公司',
    reportTitle: 'IPQC绿端自动机检验日报表',
    docNo: 'QR-0803-34',
    version: 'B版',
    instructionLine1: '用于绿端系列IPQC自动机检验。',
    get instructions() {
      return buildInstructions(this.instructionLine1)
    },
  },
]

export function getIpqcPatrolDailyTemplate(id) {
  return IPQC_PATROL_DAILY_TEMPLATES.find((t) => t.id === id) || null
}
