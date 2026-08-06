import { buildInspOrderColumns } from './inspOrderColumns'

/** IPQC过程检验 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IpqcOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: true })
