/**
 * 材质字典匹配：
 * 取字典分类 DictionaryIndexCode = MaterialType 下的字典项，
 * 用「名称包含 DictionaryCode」判定材质，同一名称命中多条时取编码最长的一条。
 * 多个备料名称时按顺序取第一个命中的材质。
 */
import { loadDictionaryIndexList, loadDictionaryItems } from './dictLookup'

export const MATERIAL_DICT_INDEX_CODE = 'MaterialType'

let cachedItems = null
let cachedPromise = null

/**
 * 按名称匹配材质名称。名称包含字典编码即命中，同一名称命中多条时取编码最长的一条。
 * @param {string} productName 产品名称
 * @param {Array} items 材质字典项（含 DictionaryCode / DictionaryName）
 * @returns {string} 命中的 DictionaryName，未命中返回空串
 */
export function matchMaterialDictName(productName, items) {
  const text = productName == null ? '' : String(productName)
  const upper = text.toUpperCase()
  if (!upper || !Array.isArray(items) || !items.length) return ''
  let best = null
  let bestLen = -1
  items.forEach((item) => {
    const code = item && item.DictionaryCode != null ? String(item.DictionaryCode).trim() : ''
    if (!code) return
    if (!upper.includes(code.toUpperCase())) return
    // 多条命中取编码更长的（编码越长越具体）
    if (code.length > bestLen) {
      best = item
      bestLen = code.length
    }
  })
  if (!best) return ''
  return String(best.DictionaryName || best.DictionaryCode || '')
}

/**
 * 按备料名称依次匹配材质。多个名称时返回第一个命中的材质。
 * @param {string|Array} names 备料名称，或多个备料名称（按单子顺序）
 * @param {Array} items 材质字典项
 * @returns {string}
 */
export function matchFirstMaterialDictName(names, items) {
  const list = Array.isArray(names) ? names : [names]
  for (let i = 0; i < list.length; i++) {
    const hit = matchMaterialDictName(list[i], items)
    if (hit) return hit
  }
  return ''
}

/**
 * 加载材质字典项：先找 DictionaryIndexCode=MaterialType 的分类，再取其字典明细。
 * 结果做进程级缓存，避免每次打开导出弹窗都请求。
 * @param {object} http vue 原型上的 $http
 * @param {{force?: boolean}} options
 * @returns {Promise<Array>}
 */
export function loadMaterialDictItems(http, options) {
  const force = !!(options && options.force)
  if (!http) return Promise.resolve([])
  if (!force && cachedItems) return Promise.resolve(cachedItems)
  if (!force && cachedPromise) return cachedPromise

  cachedPromise = loadDictionaryIndexList(http, { force })
    .then((indexes) => {
      const target = MATERIAL_DICT_INDEX_CODE.toLowerCase()
      const hit = (indexes || []).find((it) => String((it && it.DictionaryIndexCode) || '').trim().toLowerCase() === target)
      if (!hit || hit.DictionaryIndexId == null) return []
      return loadDictionaryItems(http, { indexId: hit.DictionaryIndexId, force })
    })
    .then((items) => {
      cachedItems = (items || []).filter((it) => it && String(it.DictionaryCode || '').trim())
      cachedPromise = null
      return cachedItems
    })
    .catch(() => {
      cachedPromise = null
      return []
    })
  return cachedPromise
}
