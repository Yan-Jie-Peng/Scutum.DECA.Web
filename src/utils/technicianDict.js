/**
 * 技术员字典（按区域分开）：
 * 字典分类 DictionaryIndex 里，每个区域各有一个技术员分类，编码形如
 *   MS_Technician=冲压技术员、MP_Technician=五金加工技术员、PI_Technician=注塑技术员、
 *   AP_Technician=自动组装技术员、ML_Technician=手工线技术员、SA_Technician=开关技术员、
 *   TB_Technician=轨道端子技术员
 * 技术员人名在 Dictionary 表里，需先用该区域的 DictionaryIndexCode 找到配置，再取明细。
 * InspOrder.Technician 存的是对应区域字典里的 DictionaryCode，导出时换成 DictionaryName。
 */
import { loadDictionaryIndexList, loadDictionaryItems } from './dictLookup'
import { IPQC_AREA_CODE } from '@/config/print/ipqcTemplateArea'

/** 区域 AreaCode → 该区域技术员字典分类编码 DictionaryIndexCode */
export const AREA_TECHNICIAN_INDEX_CODE = {
  [IPQC_AREA_CODE.STAMP]: 'MS_Technician',
  [IPQC_AREA_CODE.HARDWARE]: 'MP_Technician',
  [IPQC_AREA_CODE.INJECTION]: 'PI_Technician',
  [IPQC_AREA_CODE.AUTO_ASM]: 'AP_Technician',
  [IPQC_AREA_CODE.MANUAL_LINE]: 'ML_Technician',
  [IPQC_AREA_CODE.SWITCH]: 'SA_Technician',
  [IPQC_AREA_CODE.RAIL_TERMINAL]: 'TB_Technician',
}

/** 技术员字典分类编码统一以 Technician 结尾 */
const TECH_INDEX_RE = /technician$/i

export function isTechnicianIndex(index) {
  const code = index && index.DictionaryIndexCode != null ? String(index.DictionaryIndexCode).trim() : ''
  return !!code && TECH_INDEX_RE.test(code)
}

function normCode(v) {
  return v == null ? '' : String(v).trim().toUpperCase()
}

/** 区域名称归一：去掉车间/区/部/组/中心等后缀，便于与「冲压技术员」这类分类名比对 */
function normAreaName(name) {
  return String(name == null ? '' : name)
    .replace(/\s+/g, '')
    .replace(/(车间|区|部|组|中心|线体)$/g, '')
}

function indexBaseName(index) {
  return String((index && index.DictionaryIndexName) || '')
    .replace(/\s+/g, '')
    .replace(/(技术员|技術員)$/g, '')
}

/**
 * 在字典分类里找出该区域对应的技术员分类。
 * 优先用区域编码的固定对应关系，其次用区域名称比对（“冲压” ↔ “冲压技术员”）。
 * @param {Array} indexes GetDictionaryIndexList 结果
 * @param {{areaCode?: string, areaName?: string}} area
 */
export function findTechnicianIndex(indexes, area) {
  const list = (Array.isArray(indexes) ? indexes : []).filter(isTechnicianIndex)
  if (!list.length) return null
  const areaCode = area && area.areaCode != null ? String(area.areaCode).trim() : ''
  const mapped = areaCode ? AREA_TECHNICIAN_INDEX_CODE[areaCode] : ''
  if (mapped) {
    const hit = list.find((it) => normCode(it.DictionaryIndexCode) === normCode(mapped))
    if (hit) return hit
  }
  const areaName = normAreaName(area && area.areaName)
  if (areaName) {
    const hit = list.find((it) => {
      const base = indexBaseName(it)
      return base && (base === areaName || base.startsWith(areaName) || areaName.startsWith(base))
    })
    if (hit) return hit
  }
  // 只有一个技术员分类时不用再猜区域
  return list.length === 1 ? list[0] : null
}

function emptyDict() {
  return { options: [], nameMap: {}, indexCode: '', indexName: '' }
}

const areaCache = {}
const areaPromises = {}

/**
 * 加载指定区域的技术员字典。
 * @param {object} http $http
 * @param {{areaCode?: string, areaName?: string, force?: boolean}} area
 * @returns {Promise<{options: Array<{code:string,name:string}>, nameMap: object, indexCode: string, indexName: string}>}
 */
export function loadAreaTechnicianDict(http, area) {
  const opts = area || {}
  const areaCode = opts.areaCode != null ? String(opts.areaCode).trim() : ''
  const areaName = opts.areaName != null ? String(opts.areaName).trim() : ''
  const force = !!opts.force
  if (!http) return Promise.resolve(emptyDict())
  const key = `${areaCode}|${areaName}`
  if (!force && areaCache[key]) return Promise.resolve(areaCache[key])
  if (!force && areaPromises[key]) return areaPromises[key]

  areaPromises[key] = loadDictionaryIndexList(http, { force })
    .then((indexes) => {
      const index = findTechnicianIndex(indexes, { areaCode, areaName })
      if (!index || index.DictionaryIndexId == null) return emptyDict()
      return loadDictionaryItems(http, { indexId: index.DictionaryIndexId, force }).then((items) => {
        const dict = emptyDict()
        dict.indexCode = String(index.DictionaryIndexCode || '').trim()
        dict.indexName = String(index.DictionaryIndexName || '').trim()
        ;(items || []).forEach((it) => {
          const code = it && it.DictionaryCode != null ? String(it.DictionaryCode).trim() : ''
          if (!code) return
          dict.nameMap[code] = String(it.DictionaryName || '').trim() || code
          dict.options.push({ code, name: dict.nameMap[code] })
        })
        return dict
      })
    })
    .then((dict) => {
      areaCache[key] = dict
      delete areaPromises[key]
      return dict
    })
    .catch(() => {
      delete areaPromises[key]
      return emptyDict()
    })
  return areaPromises[key]
}

/**
 * 技术员编码 → 显示名。字典里查不到时回退显示原编码。
 * @param {string} code DictionaryCode
 * @param {{nameMap: object}} dict loadAreaTechnicianDict 的返回值
 */
export function resolveTechnicianName(code, dict) {
  const value = code == null ? '' : String(code).trim()
  if (!value) return ''
  const map = (dict && dict.nameMap) || {}
  return map[value] || map[value.toUpperCase()] || value
}
