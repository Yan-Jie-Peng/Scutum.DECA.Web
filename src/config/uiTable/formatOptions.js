/**
 * 列格式化下拉选项（前端配置，按 formatType 分组）。
 * value 写入 UiColumn.FormatString；后续可继续扩展 number / percent 等。
 */
export const FORMAT_OPTIONS = {
  date: [
    { value: 'yyyy-MM-dd', labelKey: 'UI.年月日' },
    { value: 'yyyy-MM-dd HH:mm', labelKey: 'UI.年月日时分' },
    { value: 'yyyy-MM-dd HH:mm:ss', labelKey: 'UI.年月日时分秒' },
    { value: 'HH:mm:ss', labelKey: 'UI.时分秒' },
  ],
  number: [
    { value: '0', labelKey: 'UI.整数' },
    { value: '#,##0', labelKey: 'UI.整数千分位' },
    { value: '0.0', labelKey: 'UI.一位小数' },
    { value: '0.00', labelKey: 'UI.两位小数' },
    { value: '#,##0.00', labelKey: 'UI.两位小数千分位' },
    { value: '0.000', labelKey: 'UI.三位小数' },
  ],
}

export function getFormatOptions(formatType) {
  if (!formatType) return []
  return FORMAT_OPTIONS[formatType] || []
}

/** 是否支持格式化配置 */
export function canFormatColumn(col) {
  return !!(col && (col.formatType || col.allowFormat))
}
