/**
 * 设备分类扁平列表 → 树，配合 el-cascader（默认仅可选末级，父级不灰显）
 */

function normalizeParentId(item) {
  const pid = item && (item.ParentId != null ? item.ParentId : item.EqClassParentId)
  if (pid == null || pid === '' || pid === 0 || pid === '0') return 0
  return pid
}

/**
 * @param {Array} list GetEqClassList 返回集合
 * @param {number|string} parentId
 */
export function buildEqClassTree(list, parentId = 0) {
  const data = Array.isArray(list) ? list : []
  const isRoot = parentId === 0 || parentId === '' || parentId == null
  const children = data.filter((a) => {
    const pid = normalizeParentId(a)
    return pid == parentId || (isRoot && pid === 0)
  })

  return children.map((item) => {
    const kids = buildEqClassTree(data, item.EqClassId)
    const hasChildren = kids.length > 0
    const name = item.EqClassName || ''
    return {
      EqClassId: item.EqClassId,
      EqClassCode: item.EqClassCode,
      EqClassName: hasChildren ? `${name}（${kids.length}）` : name,
      ParentId: normalizeParentId(item),
      Memo: item.Memo,
      children: hasChildren ? kids : undefined,
      hasChildren,
    }
  })
}

/** el-cascader props：emitPath=false 时 v-model 为末级 EqClassId */
export const EQ_CLASS_TREE_PROPS = {
  value: 'EqClassId',
  label: 'EqClassName',
  children: 'children',
  emitPath: false,
  checkStrictly: false,
}

/**
 * 收集某分类及其全部子孙分类 Id（多级）
 * @param {Array} list 扁平分类列表
 * @param {number|string} rootId
 * @returns {Array<number|string>}
 */
export function collectEqClassIdsWithDescendants(list, rootId) {
  if (rootId == null || rootId === '' || rootId === 0 || rootId === '0') return []
  const data = Array.isArray(list) ? list : []
  const result = []
  const walk = (pid) => {
    result.push(pid)
    data.forEach((item) => {
      if (item == null || item.EqClassId == null) return
      if (normalizeParentId(item) == pid) walk(item.EqClassId)
    })
  }
  walk(rootId)
  return result
}
