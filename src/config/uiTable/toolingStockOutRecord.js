import { buildToolingStockRecordColumns } from './toolingStockRecordColumns'

/** 工具出库 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'ToolingStockOutRecord'

export const DEFAULT_COLUMNS = buildToolingStockRecordColumns()
