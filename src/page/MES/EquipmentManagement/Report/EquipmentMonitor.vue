<template>
  <div class="container monitor-page">
    <div class="monitor-toolbar">
      <div class="area-filter">
        <el-select
          v-model="activeAreaId"
          class="area-select"
          size="small"
          :disabled="!AreaList.length"
          :placeholder="AreaList.length ? $t('UI.请选择') : $t('UI.暂无数据')"
          @change="onAreaChange"
        >
          <el-option
            v-for="area in AreaList"
            :key="area.AreaId"
            :value="String(area.AreaId)"
            :label="area.AreaName"
          />
        </el-select>
      </div>
      <div class="panel-head-divider"></div>
      <div class="status-legend">
        <span class="legend-item legend-all" :class="{ active: WorkCenterStatus === '' }" @click="changeState('')">
          <i class="dot dot-all"></i>{{ $t('UI.全部') }} {{ AllNum }}
        </span>
        <span class="legend-item legend-run" :class="{ active: WorkCenterStatus === 'run' }" @click="changeState('run')">
          <i class="dot dot-run"></i>{{ $t('UI.生产') }} {{ RunningNum }}
        </span>
        <span class="legend-item legend-idle" :class="{ active: WorkCenterStatus === 'idle' }" @click="changeState('idle')">
          <i class="dot dot-idle"></i>{{ $t('UI.空闲') }} {{ FreeNum }}
        </span>
        <span class="legend-item legend-fail" :class="{ active: WorkCenterStatus === 'fail' }" @click="changeState('fail')">
          <i class="dot dot-fail"></i>{{ $t('UI.故障') }} {{ FailNum }}
        </span>
        <span class="legend-item legend-nonsched" :class="{ active: WorkCenterStatus === 'nonsched' }" @click="changeState('nonsched')">
          <i class="dot dot-nonsched"></i>{{ $t('UI.计划外停机') }} {{ NonschedNum }}
        </span>
        <span class="legend-item legend-eng" :class="{ active: WorkCenterStatus === 'eng' }" @click="changeState('eng')">
          <i class="dot dot-eng"></i>{{ $t('UI.调试') }} {{ EngNum }}
        </span>
        <span class="legend-item legend-sched" :class="{ active: WorkCenterStatus === 'sched' }" @click="changeState('sched')">
          <i class="dot dot-sched"></i>{{ $t('UI.计划内停机') }} {{ SchedNum }}
        </span>
        <span class="legend-item legend-unlink" :class="{ active: WorkCenterStatus === 'unlink' }" @click="changeState('unlink')">
          <i class="dot dot-unlink"></i>{{ $t('UI.未联网') }} {{ UnlinkNum }}
        </span>
      </div>
    </div>
    <div class="table-main monitor-board-wrap">
      <div class="eq-board" v-loading="loading">
        <div
          class="eq-card"
          v-for="(item, index) in DataList"
          :key="item.WorkCenterId || index"
          :status="String(item.WorkCenterStatus || '')"
          @click="openEquipmentDetail(item)"
        >
          <div class="eq-card-main">
            <div class="eq-card-info">
              <div class="eq-card-head">
                <span class="eq-status-dot" :status="String(item.WorkCenterStatus || '')"></span>
                <span class="eq-name">
                  {{ item.WorkCenterName }}
                  <template v-if="item.WorkCenterSpec">【{{ item.WorkCenterSpec }}】</template>
                </span>
              </div>
              <div class="eq-row">
                <span class="eq-label">{{ $t('UI.运行状态') }}</span>
                <span class="eq-value">
                  <el-tag
                    v-if="getStatusLabel(item.WorkCenterStatus) !== '-'"
                    size="small"
                    effect="light"
                    class="eq-status-tag"
                    :style="getStatusTagStyle(item.WorkCenterStatus)"
                  >{{ getStatusLabel(item.WorkCenterStatus) }}</el-tag>
                  <template v-else>-</template>
                </span>
              </div>
              <div class="eq-row">
                <span class="eq-label">{{ $t('UI.生产周期') }}(s)</span>
                <span class="eq-value" :style="{ color: isCtOutOfRange(item) ? '#f5222d' : '' }">{{ item.Ct }}</span>
              </div>
              <div class="eq-row eq-row-stats eq-row-oee">
                <span class="eq-label">{{ $t('UI.开动率') }}</span>
                <span class="eq-value">{{ item.Oee }}%</span>
              </div>
              <div class="eq-row">
                <span class="eq-label">{{ $t('UI.产品') }}</span>
                <span class="eq-value">{{ item.ProductName || '-' }}</span>
              </div>
              <div class="eq-row eq-row-output">
                <span class="eq-label">{{ $t('UI.产量') }}</span>
                <span class="eq-value eq-output-value">
                  <span class="eq-progress-bar">
                    <span class="eq-progress-fill" :style="{ width: getOutputProgress(item) + '%' }"></span>
                  </span>
                  <span class="eq-progress-text">{{ formatOutputPercent(item) }}</span>
                </span>
              </div>
            </div>
            <div class="eq-card-media">
              <div v-if="getAlarmBannerText(item)" class="eq-alarm-banner">
                <span class="eq-alarm-banner-text">{{ getAlarmBannerText(item) }}</span>
              </div>
              <img v-if="getImg(item)" class="eq-card-img" :src="getImg(item)" alt="" />
              <div v-else class="eq-card-media-empty">{{ $t('UI.暂无照片') }}</div>
            </div>
          </div>
        </div>
        <div v-show="!loading && DataList.length === 0" class="board-empty">
          {{ NoText || $t('UI.暂无数据') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getRunningStatusLabel,
  getRunningStatusTagStyle,
  matchRunningStatusGroup,
  countRunningStatus,
} from '@/utils/equipmentRunningStatus'

let analysisStatus

export default {
  name: 'EquipmentMonitor',
  data() {
    return {
      AllNum: 0,
      FreeNum: 0,
      RunningNum: 0,
      FailNum: 0,
      NonschedNum: 0,
      EngNum: 0,
      SchedNum: 0,
      UnlinkNum: 0,
      DataList: [],
      WorkCenterListAll: [],
      NoText: '',
      loading: false,
      AreaList: [],
      activeAreaId: '',
      currentAreaId: '',
      WorkCenterStatus: '',
      alarmTick: 0,
      alarmTimer: null,
    }
  },
  async mounted() {
    this.loading = true
    await this.getArea()
    if (this.AreaList.length == 0) {
      this.activeAreaId = ''
      this.currentAreaId = ''
      this.DataList = []
      this.WorkCenterListAll = []
      this.updateStatusCounts([])
      this.loading = false
      this.NoText = this.$t('UI.暂无数据')
      return
    }
    const firstId = this.getAreaId(this.AreaList[0])
    this.activeAreaId = String(firstId)
    this.currentAreaId = firstId
    this.loadWorkCenterSummary(true)
  },
  beforeUnmount() {
    this.stopAlarmTimer()
    if (analysisStatus) {
      clearTimeout(analysisStatus)
      analysisStatus = null
    }
  },
  beforeRouteLeave(to, from, next) {
    this.stopAlarmTimer()
    if (analysisStatus) {
      clearTimeout(analysisStatus)
      analysisStatus = null
    }
    next()
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    stopAlarmTimer() {
      if (this.alarmTimer) {
        clearInterval(this.alarmTimer)
        this.alarmTimer = null
      }
    },
    ensureAlarmTimer() {
      const hasMulti = (this.DataList || []).some(
        item => Array.isArray(item.ActiveAlarms) && item.ActiveAlarms.length > 1
      )
      if (!hasMulti) {
        this.stopAlarmTimer()
        return
      }
      if (this.alarmTimer) return
      this.alarmTimer = setInterval(() => {
        this.alarmTick += 1
      }, 5000)
    },
    getAlarmBannerText(item) {
      const list = (item && item.ActiveAlarms) || []
      if (!list.length) return ''
      const alarm = list[this.alarmTick % list.length] || list[0]
      return (alarm && (alarm.ParamName || alarm.ParamCode)) || ''
    },
    getArea() {
      return new Promise(resolve => {
        this.$http
          .post(
            '/api/FactoryModel/GetAreaList',
            JSON.stringify({
              filterConditions: [
                { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
              ],
              sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
            })
          )
          .then(res => {
            if (res.status == 200) {
              this.AreaList = res.data.Collection || res.data || []
            } else {
              this.$message.error(this.resMessage(res))
            }
            resolve()
          })
          .catch(() => resolve())
      })
    },
    onAreaChange() {
      this.currentAreaId = this.activeAreaId
      this.WorkCenterStatus = ''
      if (!this.activeAreaId) {
        this.DataList = []
        this.WorkCenterListAll = []
        this.updateStatusCounts([])
        this.NoText = this.$t('UI.暂无数据')
        return
      }
      this.loadWorkCenterSummary(true)
    },
    openEquipmentDetail() {
      // 详情弹窗后续再接 DigitalEntity 参数页
    },
    parseSummaryList(res) {
      let body = res && res.data !== undefined ? res.data : res
      if (
        body &&
        typeof body === 'object' &&
        !Array.isArray(body) &&
        (body.status !== undefined || body.Status !== undefined)
      ) {
        body = body.data !== undefined ? body.data : body.Data
      }
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body)
        } catch (e) {
          body = []
        }
      }
      return Array.isArray(body) ? body : []
    },
    toPercent(val) {
      const n = Number(val)
      if (isNaN(n)) return 0
      // IndicatorCube 多为 0~1；若已是百分数则不再乘
      return n > 0 && n <= 1 ? n * 100 : n
    },
    processItemData(item) {
      const ct = Number(item.CycleTime != null ? item.CycleTime : item.Ct)
      const calcQty = Number(item.CpltQty != null ? item.CpltQty : item.CalcQty)
      const qty = Number(item.Qty)
      const stdCt = Number(item.StandardTime != null ? item.StandardTime : item.StandardCycleTime)
      const oeePct = this.toPercent(item.Oee)
      const activeAlarms = Array.isArray(item.ActiveAlarms) ? item.ActiveAlarms : []
      const status = item.EqStatus != null ? item.EqStatus : item.WorkCenterStatus
      return {
        ...item,
        WorkCenterStatus: status,
        WorkCenterSpec: item.EqSpec || item.WorkCenterSpec || '',
        ActiveAlarms: activeAlarms,
        ProductName: item.ProductName || '',
        WorkOrderNo: item.WorkOrderNo || '',
        StandardCycleTime: parseFloat((isNaN(stdCt) ? 0 : stdCt).toFixed(2)),
        Ct: parseFloat((isNaN(ct) ? 0 : ct).toFixed(2)),
        CalcQty: parseFloat((isNaN(calcQty) ? 0 : calcQty).toFixed(2)),
        Qty: parseFloat((isNaN(qty) ? 0 : qty).toFixed(2)),
        Oee: parseFloat(oeePct.toFixed(2)),
        WorkCenterImageVisible: item.WorkCenterImage
          ? this.$getPathByServerPath(item.WorkCenterImage)
          : '',
      }
    },
    getOutputProgress(item) {
      if (!item) return 0
      const qty = Number(item.Qty)
      const calcQty = Number(item.CalcQty)
      if (!qty || isNaN(qty) || qty <= 0 || isNaN(calcQty)) return 0
      const pct = (calcQty / qty) * 100
      if (pct < 0) return 0
      if (pct > 100) return 100
      return parseFloat(pct.toFixed(2))
    },
    formatOutputPercent(item) {
      const pct = Math.round(this.getOutputProgress(item) * 10) / 10
      return (Number.isInteger(pct) ? String(pct) : pct.toFixed(1)) + '%'
    },
    isCtOutOfRange(item) {
      if (!item) return false
      const ct = Number(item.Ct)
      const std = Number(item.StandardCycleTime)
      if (!std || isNaN(std) || std <= 0 || isNaN(ct)) return false
      return ct < std * 0.95 || ct > std * 1.05
    },
    getStatusLabel(status) {
      return getRunningStatusLabel(status, this.$t.bind(this))
    },
    getStatusTagStyle(status) {
      return getRunningStatusTagStyle(status)
    },
    updateStatusCounts(list) {
      const counts = countRunningStatus(list)
      this.AllNum = counts.all
      this.FreeNum = counts.idle
      this.RunningNum = counts.run
      this.FailNum = counts.fail
      this.NonschedNum = counts.nonsched
      this.EngNum = counts.eng
      this.SchedNum = counts.sched
      this.UnlinkNum = counts.unlink
    },
    filterWorkCenterList() {
      if (!this.WorkCenterStatus) {
        this.DataList = this.WorkCenterListAll
      } else {
        this.DataList = this.WorkCenterListAll.filter(a =>
          matchRunningStatusGroup(a.WorkCenterStatus, this.WorkCenterStatus)
        )
      }
      this.NoText = this.DataList.length == 0 ? this.$t('UI.暂无数据') : ''
      this.ensureAlarmTimer()
    },
    loadWorkCenterSummary(showLoading) {
      if (!this.currentAreaId) {
        this.loading = false
        return
      }
      const areaId = this.currentAreaId
      if (showLoading) this.loading = true
      if (analysisStatus) clearTimeout(analysisStatus)
      this.$http
        .post('/api/DataViz/GetAreaWorkCenterOverview?areaIds=' + areaId)
        .then(res => {
          this.loading = false
          if (String(this.currentAreaId) != String(areaId)) return
          if (res.status == 200) {
            const result = this.parseSummaryList(res)
            result.sort((a, b) =>
              String(a.WorkCenterName || '')
                .toLowerCase()
                .localeCompare(String(b.WorkCenterName || '').toLowerCase())
            )
            this.WorkCenterListAll = result.map(item => this.processItemData(item))
            this.updateStatusCounts(this.WorkCenterListAll)
            this.filterWorkCenterList()
          } else {
            this.$message.error(this.resMessage(res))
            this.WorkCenterListAll = []
            this.DataList = []
            this.updateStatusCounts([])
            this.NoText = this.$t('UI.暂无数据')
            this.ensureAlarmTimer()
          }
          analysisStatus = setTimeout(() => {
            this.loadWorkCenterSummary(false)
          }, 5000)
        })
        .catch(() => {
          this.loading = false
          analysisStatus = setTimeout(() => {
            this.loadWorkCenterSummary(false)
          }, 5000)
        })
    },
    getImg(item) {
      if (item.WorkCenterImageVisible) return item.WorkCenterImageVisible
      if (item.WorkCenterImage) return this.$getPathByServerPath(item.WorkCenterImage)
      return ''
    },
    changeState(type) {
      this.WorkCenterStatus = type
      this.filterWorkCenterList()
    },
  },
}
</script>

<style scoped>
.monitor-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
}
.monitor-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px 8px;
  flex-wrap: wrap;
  box-sizing: border-box;
  flex-shrink: 0;
}
.monitor-board-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  height: auto !important;
}
.area-filter {
  display: inline-flex;
  align-items: center;
  padding: 0 4px 0 10px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #e8eaed;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.area-filter:hover {
  border-color: #dcdfe6;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.area-select {
  width: 140px;
  min-width: 120px;
  max-width: 200px;
  flex-shrink: 0;
}
.area-select :deep(.el-select__wrapper) {
  min-height: 26px;
  padding: 0 8px;
  box-shadow: none !important;
  background: transparent;
  border: none;
}
.area-select :deep(.el-select__wrapper.is-focused) {
  box-shadow: none !important;
}
.area-select :deep(.el-select__placeholder),
.area-select :deep(.el-select__selected-item) {
  font-size: 12px;
  color: #333;
  font-weight: 500;
}
.area-select :deep(.el-select__caret) {
  color: #999;
  font-size: 12px;
}
.panel-head-divider {
  width: 1px;
  height: 18px;
  background: rgba(15, 35, 70, 0.1);
  flex-shrink: 0;
}
.status-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-start;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 14px;
  font-size: 12px;
  color: #666;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s, color 0.15s;
}
.legend-item:hover {
  background: rgba(15, 35, 70, 0.06);
  color: #333;
}
.legend-all.active {
  background: rgba(65, 70, 87, 0.1);
  color: #414657;
}
.legend-run.active {
  background: rgba(0, 180, 80, 0.14);
  color: #00b450;
}
.legend-idle.active {
  background: rgba(75, 123, 218, 0.14);
  color: #4b7bda;
}
.legend-fail.active {
  background: rgba(235, 30, 30, 0.12);
  color: #eb1e1e;
}
.legend-nonsched.active {
  background: rgba(230, 162, 60, 0.14);
  color: #e6a23c;
}
.legend-eng.active {
  background: rgba(139, 92, 246, 0.14);
  color: #8b5cf6;
}
.legend-sched.active {
  background: rgba(13, 148, 136, 0.14);
  color: #0d9488;
}
.legend-unlink.active {
  background: rgba(120, 113, 108, 0.16);
  color: #78716c;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot-all { background: #999; }
.dot-run { background: #00b450; }
.dot-idle { background: #4b7bda; }
.dot-fail { background: #eb1e1e; }
.dot-nonsched { background: #e6a23c; }
.dot-eng { background: #8b5cf6; }
.dot-sched { background: #0d9488; }
.dot-unlink { background: #78716c; }
.eq-board {
  position: relative;
  width: 100%;
  min-height: 100%;
  overflow-x: hidden;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-content: flex-start;
  padding: 0 0 10px;
  box-sizing: border-box;
}
.eq-card {
  position: relative;
  flex: 0 0 calc(25% - 8px);
  width: calc(25% - 8px);
  max-width: calc(25% - 8px);
  background: #fff;
  border-radius: 8px;
  padding: 0;
  box-sizing: border-box;
  box-shadow: 0 6px 16px rgba(15, 35, 70, 0.1);
  border: 1px solid rgba(15, 35, 70, 0.04);
  border-left: 3px solid #414657;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.15s;
}
.eq-card:hover {
  box-shadow: 0 6px 16px rgba(15, 35, 70, 0.1);
  transform: translateY(-1px);
}
.eq-card-main {
  display: flex;
  align-items: stretch;
  min-height: 180px;
}
.eq-card-info {
  flex: 1.4;
  min-width: 0;
  padding: 10px 12px;
  background: #FDFDFD;
  box-sizing: border-box;
}
.eq-card-media {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background: #fff;
  box-sizing: border-box;
  border-left: 1px solid rgba(15, 35, 70, 0.06);
  overflow: hidden;
}
.eq-alarm-banner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
  height: 30px;
  padding: 0 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(235, 30, 30, 0.92);
}
.eq-alarm-banner-text {
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
.eq-card-img {
  max-width: 100%;
  max-height: 160px;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}
.eq-card-media-empty {
  font-size: 12px;
  color: #bbb;
  text-align: center;
  padding: 8px;
}
.eq-card[status="20"], .eq-card[status="3020"] {
  border-left-color: #00b450;
}
.eq-card[status="10"], .eq-card[status="3010"] {
  border-left-color: #4b7bda;
}
.eq-card[status="30"], .eq-card[status="3030"] {
  border-left-color: #eb1e1e;
}
.eq-card[status="40"], .eq-card[status="3040"] {
  border-left-color: #e6a23c;
}
.eq-card[status="3050"] {
  border-left-color: #8b5cf6;
}
.eq-card[status="3060"] {
  border-left-color: #0d9488;
}
.eq-card[status="0"] {
  border-left-color: #78716c;
}
.eq-card-head {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 6px;
}
.eq-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background: #414657;
}
.eq-status-dot[status="20"], .eq-status-dot[status="3020"] {
  background: #00b450;
}
.eq-status-dot[status="10"], .eq-status-dot[status="3010"] {
  background: #4b7bda;
}
.eq-status-dot[status="30"], .eq-status-dot[status="3030"] {
  background: #eb1e1e;
}
.eq-status-dot[status="40"], .eq-status-dot[status="3040"] {
  background: #e6a23c;
}
.eq-status-dot[status="3050"] {
  background: #8b5cf6;
}
.eq-status-dot[status="3060"] {
  background: #0d9488;
}
.eq-status-dot[status="0"] {
  background: #78716c;
}
.eq-status-tag {
  border-width: 1px;
  border-style: solid;
  vertical-align: middle;
}
.eq-name {
  font-size: 14px;
  font-weight: bold;
  color: #000;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.eq-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  line-height: 1.55;
  min-width: 0;
  color: #000;
  padding: 2px 0;
}
.eq-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #909399;
  flex-shrink: 0;
  font-size: 13px;
}
.eq-value {
  color: #222;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
}
.eq-row-stats .eq-label,
.eq-row-stats .eq-value {
  overflow: visible;
  text-overflow: unset;
  white-space: normal;
}
.eq-row-output .eq-output-value {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  overflow: visible;
  white-space: normal;
  width: 70%;
  max-width: 70%;
  min-width: 0;
  box-sizing: border-box;
  gap: 8px;
}
.eq-progress-bar {
  flex: 1;
  min-width: 0;
  height: 8px;
  border-radius: 4px;
  background: #ebeef5;
  overflow: hidden;
}
.eq-progress-fill {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: #00b450;
}
.eq-progress-text {
  flex-shrink: 0;
  font-size: 12px;
  color: #222;
}
.board-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}
@media (max-width: 1400px) {
  .eq-card {
    flex: 0 0 calc(33.333% - 7px);
    width: calc(33.333% - 7px);
    max-width: calc(33.333% - 7px);
  }
}
@media (max-width: 1100px) {
  .eq-card {
    flex: 0 0 calc(50% - 5px);
    width: calc(50% - 5px);
    max-width: calc(50% - 5px);
  }
}
</style>
