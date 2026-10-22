/**
 * IPQC 导出模板按区域 AreaCode 过滤（写死）。
 * 对照业务汇总表：注塑 / 冲压·五金 / 手工线·自动组装 / 开关·轨道端子
 */

export const IPQC_AREA_CODE = {
  STAMP: '35110100', // 冲压
  HARDWARE: '35110300', // 五金加工
  INJECTION: '35110200', // 注塑
  AUTO_ASM: '35110001', // 自动组装
  MANUAL_LINE: '35110000', // 手工线
  SWITCH: '35110002', // 开关
  RAIL_TERMINAL: '35110004', // 轨道端子
  // 35000000 仓库：无 IPQC 导出模板
}

const STAMP_GROUP = [IPQC_AREA_CODE.STAMP, IPQC_AREA_CODE.HARDWARE]
const AUTO_MANUAL_GROUP = [IPQC_AREA_CODE.MANUAL_LINE, IPQC_AREA_CODE.AUTO_ASM]
const SWITCH_RAIL_GROUP = [IPQC_AREA_CODE.SWITCH, IPQC_AREA_CODE.RAIL_TERMINAL]

/** 首检模板 id → 可见 AreaCode */
export const IPQC_FA_TEMPLATE_AREA_CODES = {
  'ipqc-fa-injection-stamp-c': [IPQC_AREA_CODE.INJECTION],
  'ipqc-fa-injection-stamp-d': STAMP_GROUP.slice(),
  'ipqc-fa-auto-manual-line': AUTO_MANUAL_GROUP.slice(),
  'ipqc-fa-switch-rail': SWITCH_RAIL_GROUP.slice(),
  'ipqc-fa-rail-terminal': SWITCH_RAIL_GROUP.slice(),
  'ipqc-fa-rail-terminal-b': SWITCH_RAIL_GROUP.slice(),
}

/** 巡检模板 id → 可见 AreaCode */
export const IPQC_PATROL_TEMPLATE_AREA_CODES = {
  'ipqc-injection-patrol-a': [IPQC_AREA_CODE.INJECTION],
  'ipqc-stamp-patrol-c': STAMP_GROUP.slice(),
  'ipqc-stamp-dasi-tie-45-a': STAMP_GROUP.slice(),
  'ipqc-manual-line-patrol-d': AUTO_MANUAL_GROUP.slice(),
  'ipqc-manual-line-patrol-e': AUTO_MANUAL_GROUP.slice(),
  'ipqc-auto-patrol-44-a': AUTO_MANUAL_GROUP.slice(),
  'ipqc-auto-patrol-03-d': AUTO_MANUAL_GROUP.slice(),
  'ipqc-auto-patrol-34-a': AUTO_MANUAL_GROUP.slice(),
  'ipqc-green-auto-b': AUTO_MANUAL_GROUP.slice(),
  'ipqc-black-auto': AUTO_MANUAL_GROUP.slice(),
  'ipqc-green-auto': AUTO_MANUAL_GROUP.slice(),
  'ipqc-switch-rail-patrol': SWITCH_RAIL_GROUP.slice(),
  'ipqc-switch-rail-patrol-d': SWITCH_RAIL_GROUP.slice(),
  'ipqc-switch-rail-patrol-e': SWITCH_RAIL_GROUP.slice(),
  'ipqc-switch-rail-patrol-omron-c': SWITCH_RAIL_GROUP.slice(),
}

/**
 * @param {Array<{ id: string }>} templates
 * @param {string|null|undefined} areaCode
 * @param {Record<string, string[]>} areaMap
 * @returns {Array}
 */
export function filterIpqcTemplatesByAreaCode(templates, areaCode, areaMap) {
  const list = Array.isArray(templates) ? templates : []
  const code = areaCode != null ? String(areaCode).trim() : ''
  if (!code) return list.slice()
  const map = areaMap || {}
  return list.filter((t) => {
    const codes = t && t.id != null ? map[t.id] : null
    return Array.isArray(codes) && codes.indexOf(code) >= 0
  })
}
