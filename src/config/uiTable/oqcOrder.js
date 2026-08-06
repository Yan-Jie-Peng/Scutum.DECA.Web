import { buildInspOrderColumns } from './inspOrderColumns'

/** OQC出货检验 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'OqcOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: false })
