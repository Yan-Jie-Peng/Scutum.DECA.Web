import { buildToolingStockRecordColumns } from './toolingStockRecordColumns'

/** 工具台账 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'ToolingStockRecord'

export const DEFAULT_COLUMNS = buildToolingStockRecordColumns({ includeBizType: true })
