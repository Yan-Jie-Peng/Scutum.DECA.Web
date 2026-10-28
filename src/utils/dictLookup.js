/**
 * 系统字典通用读取：分类表 DictionaryIndex、明细表 Dictionary。
 * 结果按「分类 / 关键字」做进程级缓存，避免反复请求。
 */
export function pickDictList(res) {
  if (!res) return []
  if (Array.isArray(res)) return res
  const data = res.data
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.Collection)) return data.Collection
  return []
}

let indexCache = null
let indexPromise = null

/** 读取全部字典分类（DictionaryIndex） */
export function loadDictionaryIndexList(http, options) {
  const force = !!(options && options.force)
  if (!http) return Promise.resolve([])
  if (!force && indexCache) return Promise.resolve(indexCache)
  if (!force && indexPromise) return indexPromise
  indexPromise = Promise.resolve()
    .then(() => http.get('/api/SystemMgmt/GetDictionaryIndexList'))
    .then((res) => {
      indexCache = pickDictList(res)
      indexPromise = null
      return indexCache
    })
    .catch(() => {
      indexPromise = null
      return []
    })
  return indexPromise
}

const itemCache = {}
const itemPromises = {}

/**
 * 读取字典明细（Dictionary）
 * @param {object} http
 * @param {{ indexId?: number|string, codeContains?: string, force?: boolean }} options
 *   indexId：按分类过滤；codeContains：按 DictionaryCode 包含关键字过滤（二者可只传一个）
 */
export function loadDictionaryItems(http, options) {
  const opts = options || {}
  const indexId = opts.indexId
  const codeContains = opts.codeContains ? String(opts.codeContains) : ''
  const force = !!opts.force
  if (!http || (indexId == null && !codeContains)) return Promise.resolve([])
  const key = indexId != null ? `id:${indexId}` : `code:${codeContains}`
  if (!force && itemCache[key]) return Promise.resolve(itemCache[key])
  if (!force && itemPromises[key]) return itemPromises[key]

  const filterConditions = []
  if (indexId != null) {
    filterConditions.push({ FieldName: 'DictionaryIndexId', FieldValues: [indexId], Operator: 'Equals' })
  }
  if (codeContains) {
    filterConditions.push({ FieldName: 'DictionaryCode', FieldValues: [codeContains], Operator: 'Contains' })
  }
  // 字典项数量有限：不传 pageCondition，一次取全量
  itemPromises[key] = Promise.resolve()
    .then(() => http.post('/api/SystemMgmt/GetDictionaryList', JSON.stringify({
      sortConditions: [{ FieldName: 'DictionaryCode', Operator: 'ASC' }],
      filterConditions,
    })))
    .then((res) => {
      itemCache[key] = pickDictList(res)
      delete itemPromises[key]
      return itemCache[key]
    })
    .catch(() => {
      delete itemPromises[key]
      return []
    })
  return itemPromises[key]
}
