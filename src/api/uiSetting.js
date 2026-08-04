import http from '@/api/index'
import store from '@/store'
const SYSTEM_CLIENT = 'Web'

/**
 * 按 UiTableCode 获取列配置
 * POST /api/UiSetting/GetUiSetting  query: tableCode, userId, sysClient
 */
export function getUiTableColumns(uiTableCode) {
  const { services } = require('@/utils/request')
  const axios = services()
  return axios.post('/api/UiSetting/GetUiSetting', null, {
    params: {
      tableCode: uiTableCode,
      sysClient: SYSTEM_CLIENT,
      userId: store.state.UserId,
    },
  })
}

/**
 * 保存列配置
 * POST /api/UiSetting/SaveUiSetting
 */
export function saveUiTableColumns(payload) {
  return http.post('/api/UiSetting/SaveUiSetting', {
    UiSettingId: payload.UiSettingId || 0,
    UserId: store.state.UserId || 0,
    UserName: store.state.UserName || '',
    SystemClient: SYSTEM_CLIENT,
    IsPublic: !!payload.IsPublic,
    UiTables: [
      {
        UiTableId: payload.UiTableId || 0,
        UiTableCode: payload.UiTableCode,
        UiColumns: payload.Columns || [],
      },
    ],
  })
}

/**
 * 删除当前用户对该表的配置（恢复默认）
 * GET /api/UiSetting/DeleteUiSetting  query: tableCode, userId, sysClient
 */
export function resetUiTableColumns(uiTableCode) {
  return http.get('/api/UiSetting/DeleteUiSetting', {
    tableCode: uiTableCode,
    sysClient: SYSTEM_CLIENT,
    userId: store.state.UserId,
  })
}

/**
 * 解析 GetUiSetting 响应
 * Data: { UserId, UiSettingId, IsPublic, UiTables: [{ UiTableCode, UiTableId, UiColumns }] }
 * @returns {{ columns: Array, canReset: boolean, uiSettingId: number, uiTableId: number }}
 */
export function parseUiSettingResponse(res, uiTableCode) {
  const empty = { columns: [], canReset: false, uiSettingId: 0, uiTableId: 0 }
  if (!res || res.status !== 200 || !res.data) return empty

  const data = res.data
  let columns = []
  let uiTableId = 0

  if (Array.isArray(data.UiTables) && data.UiTables.length) {
    const table = uiTableCode
      ? (data.UiTables.find(t => t && t.UiTableCode === uiTableCode) || data.UiTables[0])
      : data.UiTables[0]
    if (table) {
      columns = Array.isArray(table.UiColumns) ? table.UiColumns : []
      uiTableId = table.UiTableId || 0
    }
  } else if (Array.isArray(data.UiColumns)) {
    // 兼容旧结构：列直接挂在 Data 上
    columns = data.UiColumns
  }

  const settingUserId = data.UserId != null && data.UserId !== '' ? Number(data.UserId) : null
  const currentUserId = store.state.UserId != null && store.state.UserId !== ''
    ? Number(store.state.UserId)
    : null
  const canReset = !!(
    columns.length
    && settingUserId != null
    && !Number.isNaN(settingUserId)
    && currentUserId != null
    && !Number.isNaN(currentUserId)
    && settingUserId === currentUserId
  )

  return {
    columns,
    canReset,
    uiSettingId: data.UiSettingId || 0,
    uiTableId,
  }
}

/** 仅取列数组 */
export function extractColumnsFromResponse(res, uiTableCode) {
  return parseUiSettingResponse(res, uiTableCode).columns
}
