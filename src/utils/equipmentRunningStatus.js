/** 设备运行状态：对齐本项目 EqStatus（SEMI E10 3010~3060）+ 未联网 0；兼容短码 10/20/30/40 */

const STATUS_META = {
  0: { labelKey: 'UI.未联网', color: '#78716c', bg: 'rgba(120,113,108,0.16)', group: 'unlink' },
  10: { labelKey: 'UI.空闲', color: '#4b7bda', bg: 'rgba(68,114,196,0.2)', group: 'idle' },
  3010: { labelKey: 'UI.空闲', color: '#4b7bda', bg: 'rgba(68,114,196,0.2)', group: 'idle' },
  20: { labelKey: 'UI.生产', color: '#00b450', bg: 'rgba(50,206,123,0.1)', group: 'run' },
  3020: { labelKey: 'UI.生产', color: '#00b450', bg: 'rgba(50,206,123,0.1)', group: 'run' },
  30: { labelKey: 'UI.故障', color: '#eb1e1e', bg: 'rgba(240,0,26,0.1)', group: 'fail' },
  3030: { labelKey: 'UI.故障', color: '#eb1e1e', bg: 'rgba(240,0,26,0.1)', group: 'fail' },
  40: { labelKey: 'UI.计划外停机', color: '#e6a23c', bg: 'rgba(230,162,60,0.15)', group: 'nonsched' },
  3040: { labelKey: 'UI.计划外停机', color: '#e6a23c', bg: 'rgba(230,162,60,0.15)', group: 'nonsched' },
  3050: { labelKey: 'UI.调试', color: '#8b5cf6', bg: 'rgba(139,92,246,0.14)', group: 'eng' },
  3060: { labelKey: 'UI.计划内停机', color: '#0d9488', bg: 'rgba(13,148,136,0.14)', group: 'sched' },
}

export const STATUS_GROUPS = {
  unlink: ['0'],
  idle: ['10', '3010'],
  run: ['20', '3020'],
  fail: ['30', '3030'],
  nonsched: ['40', '3040'],
  eng: ['3050'],
  sched: ['3060'],
}

export function getRunningStatusMeta(status) {
  if (status === null || status === undefined || status === '') return null
  const key = Number(status)
  if (Number.isNaN(key)) return null
  return STATUS_META[key] || null
}

export function getRunningStatusLabel(status, t) {
  const meta = getRunningStatusMeta(status)
  if (!meta) return '-'
  return typeof t === 'function' ? t(meta.labelKey) : meta.labelKey
}

export function getRunningStatusTagStyle(status) {
  const meta = getRunningStatusMeta(status)
  if (!meta) return {}
  return {
    color: meta.color,
    background: meta.bg,
    borderColor: meta.color,
  }
}

export function getRunningStatusGroup(status) {
  const meta = getRunningStatusMeta(status)
  return meta ? meta.group : ''
}

export function matchRunningStatusGroup(status, group) {
  if (!group) return true
  const keys = STATUS_GROUPS[group]
  if (!keys) return String(status) === String(group)
  return keys.includes(String(status))
}

export function countRunningStatus(list) {
  const counts = {
    all: 0,
    unlink: 0,
    idle: 0,
    run: 0,
    fail: 0,
    nonsched: 0,
    eng: 0,
    sched: 0,
  }
  ;(list || []).forEach(item => {
    counts.all += 1
    const group = getRunningStatusGroup(
      item && (item.WorkCenterStatus != null ? item.WorkCenterStatus : item.EqStatus)
    )
    if (group && counts[group] !== undefined) counts[group] += 1
  })
  return counts
}
