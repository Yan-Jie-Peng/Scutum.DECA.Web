import { buildInspOrderColumns } from './inspOrderColumns'

/** FQC最终检验 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'FqcOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: true })
