import http from '@/api/index.js'
import store from '@/store'

const SYS_CLIENT = 'Web'

function getUserId() {
  return (store && store.state && store.state.UserId) || 0
}

/**
 * 获取指定列表的列配置（当前用户或公共配置）
 * POST /api/UiSetting/GetUiSetting  body: { tableCode, userId, sysClient }
 */
export function getUiTableColumns(uiTableCode) {
  return http.post('/api/UiSetting/GetUiSetting', JSON.stringify({
    tableCode: uiTableCode,
    userId: getUserId(),
    sysClient: SYS_CLIENT,
  }))
}

/**
 * 从 GetUiSetting 响应中提取列数组
 * 返回 UiColumnDto[] (ColumnCode, ColumnSn, ColumnWidth, ColumnDisplayName, FormatString, AlignMode, IsVisible, FreezeMode)
 */
export function extractColumnsFromResponse(res) {
  if (!res || !res.data) return []
  const data = res.data
  // ExecResult 包装：data.Data 为实际内容
  const payload = data.Data !== undefined ? data.Data : data
  if (!payload) return []
  // 后端返回结构：可能直接是 UiSettingDto，UiTables 里找对应 table
  if (Array.isArray(payload.UiTables)) {
    for (const table of payload.UiTables) {
      if (Array.isArray(table.UiColumns) && table.UiColumns.length > 0) {
        return table.UiColumns
      }
    }
  }
  // 兼容：直接返回列数组
  if (Array.isArray(payload)) {
    return payload
  }
  return []
}

/**
 * 保存列配置
 * POST /api/UiSetting/SaveUiSetting  body: UiSettingDto
 * @param {string}  uiTableCode
 * @param {boolean} isPublic   是否公共配置
 * @param {Array}   columns    toSaveColumns() 产出的列数组
 */
export function saveUiTableColumns({ UiTableCode, IsPublic, Columns }) {
  const entity = {
    IsPublic: !!IsPublic,
    SystemClient: SYS_CLIENT,
    UiTables: [
      {
        UiTableCode,
        UiColumns: Columns || [],
      },
    ],
  }
  return http.post('/api/UiSetting/SaveUiSetting', JSON.stringify(entity))
}

/**
 * 删除配置（恢复默认）
 * GET /api/UiSetting/DeleteUiSetting?tableCode=&userId=&sysClient=
 */
export function resetUiTableColumns(uiTableCode, isPublic) {
  return http.get('/api/UiSetting/DeleteUiSetting', {
    params: {
      tableCode: uiTableCode,
      userId: getUserId(),
      sysClient: SYS_CLIENT,
    },
  })
}
