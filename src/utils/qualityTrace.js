/** 质量追溯：事件模型与 DTO → timeline event 映射（纯前端，无新接口） */

export const CATEGORY = {
  ALL: 'all',
  PROD: 'prod',
  QUALITY: 'quality',
  MATERIAL: 'material',
  EQUIP: 'equip'
}

export const CATEGORY_ORDER = [CATEGORY.PROD, CATEGORY.QUALITY, CATEGORY.MATERIAL, CATEGORY.EQUIP]

export const INSP_KINDS = {
  FIRST: 'firstArticle',
  PATROL: 'patrol',
  FQC: 'fqc'
}

function formatTime(val, momentFn) {
  if (!val) return ''
  if (!momentFn) return String(val).replace('T', ' ').substring(0, 19)
  const m = momentFn(val)
  return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : String(val).replace('T', ' ').substring(0, 19)
}

function eventBase(partial) {
  return {
    id: partial.id || '',
    time: partial.time || '',
    category: partial.category || CATEGORY.PROD,
    type: partial.type || '',
    title: partial.title || '',
    bizNo: partial.bizNo || '',
    resultText: partial.resultText || '',
    resultTone: partial.resultTone || 'neutral',
    ref: partial.ref || null
  }
}

export function sortTraceEvents(events) {
  const catRank = (c) => {
    const i = CATEGORY_ORDER.indexOf(c)
    return i < 0 ? 99 : i
  }
  return (events || []).slice().sort((a, b) => {
    const ta = a && a.time ? String(a.time) : ''
    const tb = b && b.time ? String(b.time) : ''
    if (ta !== tb) return ta < tb ? -1 : 1
    const ca = catRank(a && a.category)
    const cb = catRank(b && b.category)
    if (ca !== cb) return ca - cb
    return String((a && a.id) || '').localeCompare(String((b && b.id) || ''))
  })
}

export function pickMfgOrderFromList(list, keyword) {
  const rows = list || []
  if (!rows.length) return null
  const kw = String(keyword || '').trim()
  const exact = rows.find((r) => String(r.MfgOrderNo || '') === kw)
  return exact || rows[0]
}

export function inspResultTone(inspResult) {
  const n = Number(inspResult)
  if (n === 1) return 'ok'
  if (n === -1) return 'ng'
  return 'neutral'
}

export function resolveOrderTimeWindow(mfgOrder, workOrders, momentFn) {
  const m = momentFn
  let start = mfgOrder && mfgOrder.PlanStartAt ? m(mfgOrder.PlanStartAt) : null
  let end = mfgOrder && mfgOrder.PlanEndAt ? m(mfgOrder.PlanEndAt) : null
  if (mfgOrder && mfgOrder.CreatedAt) {
    const c = m(mfgOrder.CreatedAt)
    if (c.isValid() && (!start || c.isBefore(start))) start = c
  }
  ;(workOrders || []).forEach((wo) => {
    const s = wo.PlanStartAt || wo.WorkOrderDate || wo.CreatedAt
    const e = wo.PlanEndAt || wo.ActualEndAt || wo.ChangedAt || wo.CreatedAt
    if (s) {
      const ms = m(s)
      if (ms.isValid() && (!start || ms.isBefore(start))) start = ms
    }
    if (e) {
      const me = m(e)
      if (me.isValid() && (!end || me.isAfter(end))) end = me
    }
  })
  if (!start || !start.isValid()) start = m().add(-30, 'days')
  if (!end || !end.isValid()) end = m()
  if (end.isBefore(start)) end = start.clone().add(1, 'days')
  return {
    startDate: start.clone().add(-1, 'days').format('YYYY-MM-DD'),
    endDate: end.clone().add(1, 'days').format('YYYY-MM-DD')
  }
}

export function buildOrderLifecycleEvents(mfgOrder, labels, momentFn) {
  if (!mfgOrder) return []
  const list = []
  const id = mfgOrder.MfgOrderId
  if (mfgOrder.CreatedAt) {
    list.push(eventBase({
      id: `mfgCreated-${id}`,
      time: formatTime(mfgOrder.CreatedAt, momentFn),
      category: CATEGORY.PROD,
      type: 'mfgCreated',
      title: labels.mfgCreated,
      bizNo: mfgOrder.MfgOrderNo || '',
      resultTone: 'neutral'
    }))
  }
  if (mfgOrder.ReviewedAt) {
    list.push(eventBase({
      id: `mfgReviewed-${id}`,
      time: formatTime(mfgOrder.ReviewedAt, momentFn),
      category: CATEGORY.PROD,
      type: 'mfgReviewed',
      title: labels.mfgReviewed,
      bizNo: mfgOrder.MfgOrderNo || '',
      resultTone: 'ok'
    }))
  }
  if (mfgOrder.ClosedAt) {
    list.push(eventBase({
      id: `mfgClosed-${id}`,
      time: formatTime(mfgOrder.ClosedAt, momentFn),
      category: CATEGORY.PROD,
      type: 'mfgClosed',
      title: labels.mfgClosed,
      bizNo: mfgOrder.MfgOrderNo || '',
      resultTone: 'neutral'
    }))
  }
  return list
}

export function mapWorkOrderEvent(wo, labels, momentFn) {
  if (!wo) return null
  const time = wo.PlanStartAt || wo.WorkOrderDate || wo.CreatedAt
  return eventBase({
    id: `workOrder-${wo.WorkOrderId}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.PROD,
    type: 'workOrder',
    title: labels.workOrder,
    bizNo: wo.WorkOrderNo || '',
    resultText: wo.WorkCenterCode || wo.WorkCenterName || '',
    resultTone: 'neutral',
    ref: null
  })
}

/** 生产订单完工（ProdCpltOrder）：图上定位优先 CreatedAt（有时分），过滤用 OrderDate */
export function mapProdCpltEvent(row, labels, momentFn) {
  if (!row || row.ProdCpltOrderId == null) return null
  const time = row.CreatedAt || row.OrderDate || row.ProdCpltOrderDate
  const qty = row.Qty != null ? String(row.Qty) : ''
  return eventBase({
    id: `prodCplt-${row.ProdCpltOrderId}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.PROD,
    type: 'prodCplt',
    title: labels.prodCplt,
    bizNo: row.OrderNo || row.ProdCpltOrderNo || String(row.ProdCpltOrderId || ''),
    resultText: qty ? `${labels.qty || 'Qty'} ${qty}` : '',
    resultTone: 'neutral',
    ref: null
  })
}

/** 工单报工（WorkCpltOrder）：图上定位优先 CreatedAt */
export function mapWorkCpltEvent(row, labels, momentFn) {
  if (!row || row.WorkCpltOrderId == null) return null
  const time = row.CreatedAt || row.WorkCpltOrderDate
  const qty = row.Qty != null ? String(row.Qty) : ''
  const bad = row.BadQty != null ? String(row.BadQty) : ''
  const qtyParts = []
  if (qty) qtyParts.push(`${labels.qty || 'Qty'} ${qty}`)
  if (bad) qtyParts.push(`${labels.badQty || 'NG'} ${bad}`)
  return eventBase({
    id: `workCplt-${row.WorkCpltOrderId}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.PROD,
    type: 'workCplt',
    title: labels.workCplt,
    bizNo: row.WorkCpltOrderNo || row.WorkOrderNo || String(row.WorkCpltOrderId || ''),
    resultText: qtyParts.join(' · ') || (row.WorkCenterName || row.WorkCenterCode || ''),
    resultTone: 'neutral',
    ref: null
  })
}

/** 工单操作记录（WorkOrderOpRcd） */
export function mapWorkOrderOpRcdEvent(row, labels, momentFn) {
  if (!row) return null
  const id = row.WorkOrderOpRcdId != null ? row.WorkOrderOpRcdId : row.Id
  if (id == null) return null
  const time = row.CreatedAt || row.OpAt || row.OperateAt || row.ChangedAt
  const opName = row.OpName || row.OpTypeName || row.OperationName || row.OpType || ''
  return eventBase({
    id: `woOpRcd-${id}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.PROD,
    type: 'workOrderOpRcd',
    title: labels.workOrderOpRcd,
    bizNo: opName || row.WorkOrderNo || String(id),
    resultText: row.CreatedByName || row.OperatorName || row.Memo || '',
    resultTone: 'neutral',
    ref: null
  })
}

export function mapInspOrderEvent(row, kind, labels, resultTextFn, momentFn) {
  if (!row || !row.InspOrderId) return null
  // 质检钉点：送样/送检时间 GeneratedAt；缺省再回退单据日期等
  const time = row.GeneratedAt || row.InspOrderDate || row.CreatedAt || row.JudgedAt
  const tone = inspResultTone(row.InspResult)
  const resultText = typeof resultTextFn === 'function'
    ? (resultTextFn(row.InspResult) || '')
    : ''
  return eventBase({
    id: `${kind}-${row.InspOrderId}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.QUALITY,
    type: kind,
    title: labels[kind] || kind,
    bizNo: row.InspOrderNo || '',
    resultText,
    resultTone: tone,
    ref: { kind, id: row.InspOrderId }
  })
}

/** 物料操作时间：与原料管理页「操作时间」列一致 */
function materialOperateAt(row, materialType) {
  if (!row) return null
  if (materialType === 'materialReq') return row.RequestAt || row.CreatedAt
  if (materialType === 'materialRecive') return row.ReceivedAt || row.ReciveAt || row.CreatedAt
  if (materialType === 'materialConsume') return row.ConsumedAt || row.CreatedAt
  if (materialType === 'materialReturn') return row.ReturnAt || row.CreatedAt
  return row.CreatedAt || row.ChangedAt
}

export function mapMaterialEvent(row, materialType, labels, momentFn) {
  if (!row || row.Id == null) return null
  const time = materialOperateAt(row, materialType)
  const qtyMap = {
    materialReq: row.RequestQty,
    materialRecive: row.ReceivedQty,
    materialConsume: row.ConsumedQty,
    materialReturn: row.ReturnQty
  }
  const qty = qtyMap[materialType]
  const unit = row.InventoryUnitName || ''
  const code = row.InventoryCode || ''
  const name = row.InventoryName || ''
  const qtyText = qty != null && qty !== '' ? `${qty}${unit}` : ''
  return eventBase({
    id: `${materialType}-${row.Id}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.MATERIAL,
    type: materialType,
    title: labels[materialType] || materialType,
    bizNo: row.BatchNo || String(row.Id),
    resultText: [code, name, qtyText].filter(Boolean).join(' '),
    resultTone: 'neutral',
    ref: null
  })
}

export function mapDowntimeEvent(row, labels, momentFn) {
  if (!row || row.Id == null) return null
  const time = row.BeginAt || row.CreatedAt
  return eventBase({
    id: `downtime-${row.Id}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.EQUIP,
    type: 'downtime',
    title: labels.downtime,
    bizNo: row.WorkCenterCode || row.WorkCenterName || String(row.Id),
    resultText: row.DowntimeReason || '',
    resultTone: 'ng',
    ref: null
  })
}

export function mapEqInspEvent(row, labels, momentFn) {
  if (!row || row.EqInspOrderId == null) return null
  const time = row.CreatedAt || row.StartAt
  return eventBase({
    id: `eqInsp-${row.EqInspOrderId}`,
    time: formatTime(time, momentFn),
    category: CATEGORY.EQUIP,
    type: 'eqInsp',
    title: labels.eqInsp,
    bizNo: row.OrderNO || row.OrderNo || String(row.EqInspOrderId),
    resultText: row.EqCode || row.EqName || '',
    resultTone: 'neutral',
    ref: null
  })
}

export function isInspRefKind(kind) {
  return kind === INSP_KINDS.FIRST || kind === INSP_KINDS.PATROL || kind === INSP_KINDS.FQC
}

export function filterInspByWorkOrders(list, workOrderIds) {
  const set = new Set((workOrderIds || []).map((id) => Number(id)))
  return (list || []).filter((row) => set.has(Number(row.SourceId)))
}

export function filterFqcByOrder(list, mfgOrder, prodCpltIds) {
  const no = String((mfgOrder && mfgOrder.MfgOrderNo) || '')
  const idSet = new Set((prodCpltIds || []).map((id) => Number(id)))
  return (list || []).filter((row) => {
    if (row.MfgOrderNo && no && String(row.MfgOrderNo) === no) return true
    if (idSet.has(Number(row.SourceId))) return true
    return false
  })
}

export function inTimeWindow(timeVal, window, momentFn) {
  if (!timeVal || !window) return true
  const m = momentFn(timeVal)
  if (!m.isValid()) return true
  const day = m.format('YYYY-MM-DD')
  return day >= window.startDate && day <= window.endDate
}

/** 订单横条起止：计划期优先，缺则 CreatedAt～ClosedAt/今天 */
export function resolveOrderSpan(mfgOrder, momentFn) {
  const m = momentFn
  if (!mfgOrder) {
    const now = m()
    return { start: now.clone(), end: now.clone().add(1, 'day') }
  }
  let start = mfgOrder.PlanStartAt ? m(mfgOrder.PlanStartAt) : null
  let end = mfgOrder.PlanEndAt ? m(mfgOrder.PlanEndAt) : null
  if ((!start || !start.isValid()) && mfgOrder.CreatedAt) start = m(mfgOrder.CreatedAt)
  if ((!start || !start.isValid()) && mfgOrder.MfgOrderDate) start = m(mfgOrder.MfgOrderDate)
  if ((!end || !end.isValid()) && mfgOrder.ClosedAt) end = m(mfgOrder.ClosedAt)
  if (!start || !start.isValid()) start = m()
  if (!end || !end.isValid()) end = start.clone().add(1, 'day')
  if (!end.isAfter(start)) end = start.clone().add(1, 'day')
  return { start, end }
}

/** 轴上百分比位置 0～100 */
export function axisPercent(timeVal, axisStart, axisEnd, momentFn) {
  const t = momentFn(timeVal)
  if (!t.isValid() || !axisStart || !axisEnd) return 0
  const total = axisEnd.valueOf() - axisStart.valueOf()
  if (total <= 0) return 0
  const p = ((t.valueOf() - axisStart.valueOf()) / total) * 100
  return Math.max(0, Math.min(100, p))
}

export function barStyleFromSpan(span, axisStart, axisEnd, momentFn) {
  if (!span || !span.start || !span.end) return { left: '0%', width: '0%' }
  const left = axisPercent(span.start, axisStart, axisEnd, momentFn)
  const right = axisPercent(span.end, axisStart, axisEnd, momentFn)
  const width = Math.max(0.8, right - left)
  return {
    left: left + '%',
    width: width + '%'
  }
}

/** 生成日刻度（过多时隔天） */
export function buildDayTicks(axisStart, axisEnd, momentFn, maxTicks = 16) {
  const ticks = []
  if (!axisStart || !axisEnd) return ticks
  const cur = axisStart.clone().startOf('day')
  const end = axisEnd.clone().startOf('day')
  const days = Math.max(1, end.diff(cur, 'days') + 1)
  const step = days > maxTicks ? Math.ceil(days / maxTicks) : 1
  let i = 0
  const walk = cur.clone()
  while (walk.isSameOrBefore(end, 'day')) {
    if (i % step === 0) {
      ticks.push({
        key: walk.format('YYYY-MM-DD'),
        label: walk.format('M/D'),
        left: axisPercent(walk, axisStart, axisEnd, momentFn)
      })
    }
    walk.add(1, 'day')
    i += 1
    if (i > 400) break
  }
  return ticks
}

/** 小时刻度；跨天时 0 点显示日期 */
export function buildHourTicks(axisStart, axisEnd, momentFn) {
  const ticks = []
  if (!axisStart || !axisEnd) return ticks
  const walk = axisStart.clone().startOf('hour')
  const end = axisEnd.clone()
  let guard = 0
  while (walk.isSameOrBefore(end, 'hour') && guard < 24 * 31) {
    const isMidnight = walk.hour() === 0
    const isDayStart = walk.isSame(axisStart, 'hour')
    ticks.push({
      key: walk.format('YYYY-MM-DD-HH'),
      label: isMidnight || isDayStart ? walk.format('M/D HH:mm') : walk.format('HH:mm'),
      hour: walk.hour(),
      isMajor: isMidnight || walk.hour() % 6 === 0
    })
    walk.add(1, 'hour')
    guard += 1
  }
  return ticks
}

/**
 * 由若干时间点自动撑开竖轴：最早向下取整点，最晚向上取整点；至少 1 小时。
 * times: 可解析时间值数组（或事件 .time）
 */
export function resolveAxisFromTimes(times, momentFn) {
  const m = momentFn
  let min = null
  let max = null
  ;(times || []).forEach((val) => {
    if (!val) return
    const t = m(val)
    if (!t.isValid()) return
    if (!min || t.isBefore(min)) min = t.clone()
    if (!max || t.isAfter(max)) max = t.clone()
  })
  if (!min || !max) return null
  const axisStart = min.clone().startOf('hour')
  let axisEnd = max.clone()
  if (axisEnd.minute() > 0 || axisEnd.second() > 0 || axisEnd.millisecond() > 0) {
    axisEnd = axisEnd.clone().add(1, 'hour').startOf('hour')
  } else {
    axisEnd = axisEnd.clone().startOf('hour')
  }
  if (!axisEnd.isAfter(axisStart)) axisEnd = axisStart.clone().add(1, 'hour')
  return { axisStart, axisEnd }
}

/** @deprecated 用 resolveAxisFromTimes；保留兼容 */
export function resolveAxisFromEvents(events, momentFn) {
  return resolveAxisFromTimes((events || []).map((ev) => ev && ev.time), momentFn)
}

/**
 * 1 小时一格竖轴；连续空档超过 emptyCompressAfter 格（默认 3）时压成 1 格。
 * anchors: 有内容的时间点（事件/工单起止），用于判定某小时格是否为空。
 * 返回 { heightPx, toTopPx(time), ticks, gaps, grids, axisStart, axisEnd }
 */
export function buildCompressedAxis(anchors, momentFn, opts) {
  const m = momentFn
  const pxPerHour = (opts && opts.pxPerHour) || 48
  // 连续空格数 > 该值才压缩（>3 即至少 4 格空）
  const emptyCompressAfter = (opts && opts.emptyCompressAfter) != null ? opts.emptyCompressAfter : 3
  const padPx = (opts && opts.padPx) != null ? opts.padPx : 20

  const times = []
  ;(anchors || []).forEach((val) => {
    const t = m(val)
    if (t.isValid()) times.push(t.clone())
  })
  if (!times.length) return null
  times.sort((a, b) => a.valueOf() - b.valueOf())

  const axisStart = times[0].clone().startOf('hour')
  let axisEnd = times[times.length - 1].clone()
  if (axisEnd.minute() > 0 || axisEnd.second() > 0 || axisEnd.millisecond() > 0) {
    axisEnd = axisEnd.clone().add(1, 'hour').startOf('hour')
  } else {
    axisEnd = axisEnd.clone().startOf('hour')
  }
  if (!axisEnd.isAfter(axisStart)) axisEnd = axisStart.clone().add(1, 'hour')

  // 有内容的小时格（整点 key）
  const busy = new Set()
  times.forEach((t) => {
    busy.add(t.clone().startOf('hour').valueOf())
  })

  // 枚举每一格小时
  const hourStarts = []
  const walk = axisStart.clone()
  let guard = 0
  while (walk.isBefore(axisEnd) && guard < 24 * 400) {
    hourStarts.push(walk.clone())
    walk.add(1, 'hour')
    guard += 1
  }
  if (!hourStarts.length) return null

  // 合并：连续空格 > emptyCompressAfter → 压成 1 格显示
  const blocks = []
  let i = 0
  while (i < hourStarts.length) {
    const hs = hourStarts[i]
    const isBusy = busy.has(hs.valueOf())
    if (isBusy) {
      blocks.push({
        from: hs.clone(),
        to: hs.clone().add(1, 'hour'),
        realHours: 1,
        displayHours: 1,
        compressed: false,
        busy: true
      })
      i += 1
      continue
    }
    let j = i
    while (j < hourStarts.length && !busy.has(hourStarts[j].valueOf())) j += 1
    const emptyCount = j - i
    if (emptyCount > emptyCompressAfter) {
      blocks.push({
        from: hourStarts[i].clone(),
        to: hourStarts[j - 1].clone().add(1, 'hour'),
        realHours: emptyCount,
        displayHours: 1,
        compressed: true,
        busy: false
      })
    } else {
      for (let k = i; k < j; k++) {
        blocks.push({
          from: hourStarts[k].clone(),
          to: hourStarts[k].clone().add(1, 'hour'),
          realHours: 1,
          displayHours: 1,
          compressed: false,
          busy: false
        })
      }
    }
    i = j
  }

  let displayHoursTotal = 0
  const segments = blocks.map((b) => {
    const displayStart = displayHoursTotal
    displayHoursTotal += b.displayHours
    return {
      from: b.from,
      to: b.to,
      realMs: b.realHours * 3600000,
      displayMs: b.displayHours * 3600000,
      displayStart: displayStart * 3600000,
      compressed: b.compressed,
      busy: b.busy
    }
  })

  const contentH = displayHoursTotal * pxPerHour
  const heightPx = Math.ceil(contentH + padPx * 2)

  const mapRealToDisplayMs = (timeVal) => {
    const t = m(timeVal)
    if (!t.isValid() || !segments.length) return 0
    const tv = t.valueOf()
    if (tv <= segments[0].from.valueOf()) return 0
    const last = segments[segments.length - 1]
    if (tv >= last.to.valueOf()) {
      return last.displayStart + last.displayMs
    }
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s]
      const a = seg.from.valueOf()
      const b = seg.to.valueOf()
      if (tv >= a && tv < b) {
        const ratio = seg.realMs <= 0 ? 0 : (tv - a) / seg.realMs
        return seg.displayStart + ratio * seg.displayMs
      }
    }
    return last.displayStart + last.displayMs
  }

  const toTopPx = (timeVal) => {
    const d = mapRealToDisplayMs(timeVal)
    const totalDisplayMs = displayHoursTotal * 3600000
    const y = padPx + (totalDisplayMs <= 0 ? 0 : (d / totalDisplayMs) * contentH)
    return Math.max(0, Math.min(heightPx, y))
  }

  const ticks = []
  const gaps = []
  const grids = []
  segments.forEach((seg, idx) => {
    const top = toTopPx(seg.from)
    const height = Math.max(1, (seg.displayMs / 3600000) * pxPerHour)
    grids.push({
      key: 'grid-' + idx,
      top,
      height,
      compressed: seg.compressed,
      busy: seg.busy
    })
    if (seg.compressed) {
      gaps.push({
        key: 'gap-' + idx,
        top: top + height / 2,
        height,
        label: `空 ${seg.realMs / 3600000} 小时`,
        fromText: seg.from.format('MM-DD HH:mm'),
        toText: seg.to.format('MM-DD HH:mm')
      })
    } else {
      // 左侧刻度一律带日期，跨天/压缩空档后仍能看清是哪一天
      ticks.push({
        key: 'tick-' + idx,
        top,
        label: seg.from.format('M/D HH:mm'),
        isMajor: seg.from.hour() === 0 || idx === 0 || seg.from.hour() % 6 === 0,
        compressed: false
      })
    }
  })
  ticks.push({
    key: 'tick-end',
    top: toTopPx(axisEnd),
    label: axisEnd.format('M/D HH:mm'),
    isMajor: true,
    compressed: false
  })

  return {
    axisStart,
    axisEnd,
    heightPx,
    pxPerHour,
    toTopPx,
    ticks,
    gaps,
    grids,
    segments
  }
}

/** 工单区间重叠时分配泳道 index（0..n） */
export function assignSpanLanes(spans) {
  const items = (spans || []).map((s, i) => ({
    i,
    start: s.span && s.span.start ? s.span.start.valueOf() : 0,
    end: s.span && s.span.end ? s.span.end.valueOf() : 0
  })).sort((a, b) => a.start - b.start || a.end - b.end)
  const laneEnds = []
  const laneOf = {}
  items.forEach((it) => {
    let lane = laneEnds.findIndex((end) => end <= it.start)
    if (lane < 0) {
      lane = laneEnds.length
      laneEnds.push(it.end)
    } else {
      laneEnds[lane] = it.end
    }
    laneOf[it.i] = lane
  })
  return (spans || []).map((s, idx) => ({ ...s, lane: laneOf[idx] || 0, laneCount: laneEnds.length || 1 }))
}

/**
 * 近距离聚簇：按时间排序后，相邻事件间隔 ≤ windowMinutes（默认 60）则并入同一簇。
 * 单条保持原样；多条在轴上只占一个点，明细进浮动框。
 */
export function clusterEventsByProximity(events, momentFn, windowMinutes) {
  const winMin = windowMinutes != null ? windowMinutes : 60
  const winMs = winMin * 60 * 1000
  const sorted = (events || [])
    .filter((ev) => ev && ev.time && momentFn(ev.time).isValid())
    .slice()
    .sort((a, b) => momentFn(a.time).valueOf() - momentFn(b.time).valueOf())

  const groups = []
  sorted.forEach((ev) => {
    const t = momentFn(ev.time).valueOf()
    const last = groups[groups.length - 1]
    if (!last) {
      groups.push({ items: [ev], lastTs: t })
      return
    }
    if (t - last.lastTs <= winMs) {
      last.items.push(ev)
      last.lastTs = t
      return
    }
    groups.push({ items: [ev], lastTs: t })
  })

  return groups.map((g, gi) => {
    const items = g.items
    const first = items[0]
    const types = [...new Set(items.map((x) => x.type).filter(Boolean))]
    const titles = [...new Set(items.map((x) => x.title).filter(Boolean))]
    const sameType = types.length <= 1
    let resultTone = 'neutral'
    items.forEach((x) => {
      if (x.resultTone === 'ng') resultTone = 'ng'
      else if (resultTone !== 'ng' && x.resultTone === 'ok') resultTone = 'ok'
    })
    const last = items[items.length - 1]
    const mid = items[Math.floor((items.length - 1) / 2)]
    return {
      id: 'cluster-' + gi + '-' + (first.id || gi),
      // 轴点取簇内中位时间，标签用起止
      time: (items.length > 1 && mid && mid.time) ? mid.time : first.time,
      timeStart: first.time,
      timeEnd: last.time,
      type: sameType ? (first.type || 'mixed') : 'mixed',
      category: first.category,
      title: sameType ? (first.title || '') : (titles.length <= 2 ? titles.join('/') : titles[0] + '等'),
      resultTone,
      cluster: items,
      clusterCount: items.length,
      bizNo: items.length === 1 ? first.bizNo : '',
      resultText: items.length === 1 ? first.resultText : '',
      ref: items.length === 1 ? first.ref : null
    }
  })
}

/** @deprecated 用 clusterEventsByProximity */
export function clusterEventsByMinute(events, momentFn) {
  return clusterEventsByProximity(events, momentFn, 0)
}

/** 竖轴区间条：top + height（线性轴，旧逻辑） */
export function spanToVerticalStyle(span, axisStart, axisEnd, heightPx, momentFn) {
  if (!span || !span.start || !span.end || !axisStart || !axisEnd) {
    return { top: '0px', height: '0px' }
  }
  const top = timeToTopPx(span.start, axisStart, axisEnd, heightPx, momentFn)
  const bottom = timeToTopPx(span.end, axisStart, axisEnd, heightPx, momentFn)
  return {
    top: top + 'px',
    height: Math.max(14, bottom - top) + 'px'
  }
}

/** 竖轴高度（px） */
export function axisHeightPx(axisStart, axisEnd, pxPerHour = 72) {
  const hours = axisTotalMs(axisStart, axisEnd) / 3600000
  return Math.max(pxPerHour, Math.ceil(hours * pxPerHour))
}

/** 事件在竖轴上的 top（px） */
export function timeToTopPx(timeVal, axisStart, axisEnd, heightPx, momentFn) {
  const t = momentFn(timeVal)
  if (!t.isValid()) return 0
  const p = (t.valueOf() - axisStart.valueOf()) / axisTotalMs(axisStart, axisEnd)
  return Math.max(0, Math.min(heightPx, p * heightPx))
}

export function axisTotalMs(axisStart, axisEnd) {
  if (!axisStart || !axisEnd) return 1
  return Math.max(1, axisEnd.valueOf() - axisStart.valueOf())
}

/** 固定小时宽度时轴总宽 */
export function axisWidthPx(axisStart, axisEnd, pxPerHour = 56) {
  const hours = axisTotalMs(axisStart, axisEnd) / 3600000
  return Math.max(pxPerHour * 8, Math.ceil(hours * pxPerHour))
}

export function timeToLeftPx(timeVal, axisStart, axisEnd, widthPx, momentFn) {
  const t = momentFn(timeVal)
  if (!t.isValid()) return 0
  const p = (t.valueOf() - axisStart.valueOf()) / axisTotalMs(axisStart, axisEnd)
  return Math.max(0, Math.min(widthPx, p * widthPx))
}

export function spanToStylePx(span, axisStart, axisEnd, widthPx, momentFn) {
  if (!span || !span.start || !span.end) return { left: '0px', width: '0px' }
  const left = timeToLeftPx(span.start, axisStart, axisEnd, widthPx, momentFn)
  const right = timeToLeftPx(span.end, axisStart, axisEnd, widthPx, momentFn)
  const width = Math.max(8, right - left)
  return { left: left + 'px', width: width + 'px' }
}

export function resolveWorkOrderSpan(wo, momentFn) {
  if (!wo) return null
  const m = momentFn
  let start = wo.PlanStartAt ? m(wo.PlanStartAt) : null
  if ((!start || !start.isValid()) && wo.WorkOrderDate) start = m(wo.WorkOrderDate)
  if ((!start || !start.isValid()) && wo.CreatedAt) start = m(wo.CreatedAt)
  let end = wo.PlanEndAt ? m(wo.PlanEndAt) : null
  if ((!end || !end.isValid()) && wo.ActualEndAt) end = m(wo.ActualEndAt)
  if ((!end || !end.isValid()) && wo.ChangedAt) end = m(wo.ChangedAt)
  if (!start || !start.isValid()) return null
  if (!end || !end.isValid() || !end.isAfter(start)) end = start.clone().add(2, 'hours')
  return { start, end }
}

export function resolveDowntimeSpan(row, momentFn) {
  if (!row) return null
  const m = momentFn
  const start = row.BeginAt ? m(row.BeginAt) : (row.CreatedAt ? m(row.CreatedAt) : null)
  if (!start || !start.isValid()) return null
  let end = row.EndAt ? m(row.EndAt) : null
  if (!end || !end.isValid() || !end.isAfter(start)) end = start.clone().add(30, 'minutes')
  return { start, end }
}

export function eventWithinSpan(ev, span, momentFn) {
  if (!ev || !ev.time || !span) return false
  const t = momentFn(ev.time)
  if (!t.isValid()) return false
  return !t.isBefore(span.start) && !t.isAfter(span.end)
}

/** 点事件类型（非区间条） */
export function isPointEventType(type) {
  return [
    'mfgCreated', 'mfgReviewed', 'mfgClosed',
    'workOrder', 'prodCplt',
    'firstArticle', 'patrol', 'fqc',
    'materialReq', 'materialRecive', 'materialConsume', 'materialReturn',
    'eqInsp'
  ].includes(type)
}
