import { buildInspOrderColumns } from './inspOrderColumns'

/** IQC来料检验 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IqcOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: false })
