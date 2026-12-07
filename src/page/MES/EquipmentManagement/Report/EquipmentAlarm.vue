<template>
  <div class="container ea-page">
    <SearchToolbar :title="$t('UI.设备报警记录')" :show-quick="false" :show-query="false" :show-refresh="false">
      <template #actions>
        <div style="margin-right:8px;width:260px">
          <el-date-picker
            style="width:100%"
            v-model="searchData.DataRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
        </div>
        <div class="t-search-out1" style="width:160px;margin-right:8px">
          <el-select
            v-model="searchData.WorkCenterId"
            :placeholder="$t('UI.生产中心')"
            filterable
            clearable
            style="width:100%"
          >
            <el-option
              v-for="item in areaWorkCenterList"
              :key="item.WorkCenterId"
              :value="item.WorkCenterId"
              :label="item.WorkCenterName"
            />
          </el-select>
        </div>
        <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
          {{ $t('UI.查询') }}
        </el-button>
      </template>
    </SearchToolbar>

    <el-tabs
      v-if="AreaList.length > 0"
      v-model="activeAreaId"
      class="area-tabs"
      @tab-change="onAreaTabChange"
    >
      <el-tab-pane
        v-for="area in AreaList"
        :key="getAreaId(area)"
        :label="area.AreaName"
        :name="String(getAreaId(area))"
      />
    </el-tabs>

    <div class="ea-content" v-loading="loading" :style="{ height: contentHeight + 'px' }">
      <div class="ea-main">
        <div class="ea-left">
          <div class="ea-card ea-trend-card">
            <div class="or-section-head">
              <div class="or-section-title">{{ $t('UI.报警趋势分析') }}</div>
            </div>
            <div class="ea-chart" id="ea_chart_trend"></div>
          </div>
          <div class="ea-bottom">
            <div class="ea-card ea-rank-card">
              <div class="or-section-head">
                <div class="or-section-title">{{ $t('UI.设备报警次数排行TOP10') }}</div>
              </div>
              <div class="ea-rank-list" v-if="rankList.length > 0">
                <div class="ea-rank-item" v-for="(item, index) in rankList" :key="item.EqId || index">
                  <div class="ea-rank-no" :style="rankNoStyle(index)">{{ index + 1 }}</div>
                  <div class="ea-rank-name" :title="item.name">{{ item.name }}</div>
                  <div class="ea-rank-bar">
                    <div
                      class="ea-rank-bar-inner"
                      :style="{ width: item.barWidth + '%', background: rankBarColor(index) }"
                    ></div>
                  </div>
                  <div class="ea-rank-count">{{ item.count }}</div>
                </div>
              </div>
              <div class="ea-empty" v-else>{{ $t('UI.没有数据') }}</div>
            </div>
            <div class="ea-card ea-type-card">
              <div class="or-section-head">
                <div class="or-section-title">{{ $t('UI.报警类型分布TOP8') }}</div>
              </div>
              <div class="ea-type-list" v-if="typeList.length > 0">
                <div class="ea-type-item" v-for="(item, index) in typeList" :key="item.name + index">
                  <div class="ea-type-top">
                    <div class="ea-type-name" :title="item.name">{{ item.name }}</div>
                    <div class="ea-type-meta">{{ item.count }}{{ $t('UI.次') }} · {{ item.percentText }}</div>
                  </div>
                  <div class="ea-type-bar">
                    <div class="ea-type-bar-inner" :style="{ width: item.percent + '%', background: item.color }"></div>
                  </div>
                </div>
              </div>
              <div class="ea-empty" v-else>{{ $t('UI.没有数据') }}</div>
            </div>
          </div>
        </div>

        <div class="ea-card ea-latest-card">
          <div class="or-section-head">
            <div class="or-section-title">{{ $t('UI.最新报警明细') }}</div>
          </div>
          <div class="ea-latest-table">
            <el-table
              :data="latestList"
              border
              size="small"
              v-loading="detailLoading"
              :height="latestTableHeight"
              header-cell-class-name="table-header"
              :empty-text="$t('UI.没有数据')"
            >
              <el-table-column prop="timeText" :label="$t('UI.报警时间')" min-width="160" />
              <el-table-column prop="EqCode" :label="$t('UI.设备编码')" min-width="100" show-overflow-tooltip />
              <el-table-column prop="ParamName" :label="$t('UI.报警内容')" min-width="160" show-overflow-tooltip />
            </el-table>
          </div>
          <div class="ea-pagination">
            <el-pagination
              small
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="searchData.PageIndex"
              :page-sizes="[20, 30, 40, 50]"
              :page-size="searchData.PageSize"
              layout="total, sizes, prev, pager, next"
              :total="TotalCount"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')

const TYPE_COLORS = ['#2f6bff', '#4472c4', '#fa8c16', '#32ce7b', '#f5222d', '#8892a6']

export default {
  name: 'EquipmentAlarm',
  data() {
    const end = this.$moment().format('YYYY-MM-DD')
    const begin = this.$moment().subtract(6, 'days').format('YYYY-MM-DD')
    return {
      loading: false,
      detailLoading: false,
      AreaList: [],
      activeAreaId: '',
      WorkCenterList: [],
      searchData: {
        DataRange: [begin, end],
        WorkCenterId: '',
        PageIndex: 1,
        PageSize: 20,
      },
      TotalCount: 0,
      trendDays: [],
      trendCounts: [],
      typeList: [],
      rankList: [],
      latestList: [],
      trendChart: null,
    }
  },
  computed: {
    contentHeight() {
      // 与运行时长统计 / 参数变更等一致：有车间 Tab 扣 54
      const tabOffset = this.AreaList.length > 0 ? 54 : 0
      return (this.$store.state.maxTableHeight || 500) - tabOffset
    },
    latestTableHeight() {
      // 内容区 - 卡片标题/内边距 - 分页条
      const h = this.contentHeight - 56 - 44
      return h > 200 ? h : 200
    },
    areaWorkCenterList() {
      const areaId = this.activeAreaId
      if (!areaId) return this.WorkCenterList || []
      return (this.WorkCenterList || []).filter(item => {
        const id = item.AreaId != null ? item.AreaId : item.areaId
        return String(id) === String(areaId)
      })
    },
  },
  async mounted() {
    await this.getWorkCenterList()
    this.getAreaList()
    window.addEventListener('resize', this.resizeCharts)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeCharts)
    this.disposeCharts()
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    getAreaList() {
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
            if (this.AreaList.length > 0) {
              this.activeAreaId = String(this.getAreaId(this.AreaList[0]))
              this.getData()
            } else {
              this.getData()
            }
          } else {
            this.$message.error(this.resMessage(res))
            this.getData()
          }
        })
        .catch(() => this.getData())
    },
    getWorkCenterList() {
      return new Promise(resolve => {
        this.$http
          .post('/api/FactoryModel/GetWorkCenterList', JSON.stringify({}))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = res.data.Collection || []
            } else {
              this.$message.error(this.resMessage(res))
            }
            resolve()
          })
          .catch(() => resolve())
      })
    },
    onAreaTabChange() {
      this.searchData.WorkCenterId = ''
      this.searchData.PageIndex = 1
      this.$nextTick(() => this.getData())
    },
    buildFilterConditions() {
      const range = this.searchData.DataRange
      const begin = this.$moment(range[0]).format('YYYY-MM-DD 00:00:00')
      const end = this.$moment(range[1]).format('YYYY-MM-DD 23:59:59')
      const filters = [
        { FieldName: 'BeginDateTime', FieldValues: [begin] },
        { FieldName: 'EndDateTime', FieldValues: [end] },
      ]
      if (this.activeAreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [String(this.activeAreaId)],
        })
      }
      if (this.searchData.WorkCenterId) {
        filters.push({
          FieldName: 'WorkCenterId',
          FieldValues: [String(this.searchData.WorkCenterId)],
        })
      }
      return filters
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getDetailList()
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.getDetailList()
    },
    getData() {
      const range = this.searchData.DataRange
      if (!range || range.length !== 2 || !range[0] || !range[1]) {
        this.$message.warning(this.$t('UI.请选择日期'))
        return
      }
      this.loading = true
      Promise.all([this.fetchAnalysis(), this.fetchDetailList()])
        .then(() => {
          this.loading = false
          this.$nextTick(() => this.renderTrend())
        })
        .catch(() => {
          this.loading = false
        })
    },
    getDetailList() {
      const range = this.searchData.DataRange
      if (!range || range.length !== 2 || !range[0] || !range[1]) {
        this.$message.warning(this.$t('UI.请选择日期'))
        return
      }
      this.detailLoading = true
      this.fetchDetailList()
        .then(() => {
          this.detailLoading = false
        })
        .catch(() => {
          this.detailLoading = false
        })
    },
    fetchAnalysis() {
      return this.$http
        .post(
          '/api/FactoryModel/GetEqAlarmAnalysis',
          JSON.stringify({
            filterConditions: this.buildFilterConditions(),
          })
        )
        .then(res => {
          if (res.status == 200) {
            const data = res.data || {}
            this.applyAnalysis(data)
          } else {
            this.applyAnalysis({})
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.applyAnalysis({})
        })
    },
    fetchDetailList() {
      return this.$http
        .post(
          '/api/FactoryModel/GetEqAlarmDetailList',
          JSON.stringify({
            filterConditions: this.buildFilterConditions(),
            pageCondition: {
              PageIndex: this.searchData.PageIndex,
              PageSize: this.searchData.PageSize,
            },
          })
        )
        .then(res => {
          if (res.status == 200) {
            const result = res.data || {}
            this.TotalCount = result.TotalCount || 0
            const rows = result.Collection || result.Data || []
            this.latestList = (rows || []).map(item => ({
              EqCode: item.EqCode || item.EqName || '-',
              ParamName: item.ParamName || '-',
              timeText: item.Timestamp
                ? this.$moment(item.Timestamp).format('YYYY-MM-DD HH:mm:ss')
                : '-',
            }))
          } else {
            this.TotalCount = 0
            this.latestList = []
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.TotalCount = 0
          this.latestList = []
        })
    },
    applyAnalysis(data) {
      const trend = data.Trend || data.trend || []
      this.trendDays = trend.map(t => t.Label || t.label || '')
      this.trendCounts = trend.map(t => t.Count != null ? t.Count : (t.count || 0))

      const ranks = data.EqRankTop10 || data.eqRankTop10 || []
      const max = ranks.length > 0 ? (ranks[0].Count != null ? ranks[0].Count : ranks[0].count) : 1
      this.rankList = ranks.map(item => {
        const count = item.Count != null ? item.Count : (item.count || 0)
        return {
          EqId: item.EqId != null ? item.EqId : item.eqId,
          name: item.EqCode || item.eqCode || item.EqName || item.eqName || '-',
          count,
          barWidth: Math.max(8, Math.round((count / (max || 1)) * 100)),
        }
      })

      const types = data.TypeTop8 || data.typeTop8 || []
      this.typeList = types.map((item, i) => {
        const count = item.Count != null ? item.Count : (item.count || 0)
        const percent = item.Percent != null ? Number(item.Percent) : Number(item.percent || 0)
        return {
          name: item.ParamName || item.paramName || this.$t('UI.未知'),
          count,
          percent,
          percentText: percent.toFixed(1) + '%',
          color: TYPE_COLORS[i % TYPE_COLORS.length],
        }
      })
    },
    rankNoStyle(index) {
      if (index === 0) return { background: 'rgba(245, 34, 45, 0.15)', color: '#f5222d' }
      if (index <= 2) return { background: 'rgba(250, 140, 22, 0.15)', color: '#fa8c16' }
      return { background: 'rgba(47, 107, 255, 0.15)', color: '#2f6bff' }
    },
    rankBarColor(index) {
      if (index === 0) return 'linear-gradient(90deg, #ff7875, #f5222d)'
      if (index <= 2) return 'linear-gradient(90deg, #ffc069, #fa8c16)'
      return 'linear-gradient(90deg, #5b8cff, #2f6bff)'
    },
    hexToRgba(hex, alpha) {
      const h = String(hex || '').replace('#', '')
      if (h.length !== 6) return `rgba(64,158,255,${alpha})`
      const r = parseInt(h.slice(0, 2), 16)
      const g = parseInt(h.slice(2, 4), 16)
      const b = parseInt(h.slice(4, 6), 16)
      return `rgba(${r},${g},${b},${alpha})`
    },
    buildLineOption(xData, yData, unit, color = '#409eff', seriesName = '') {
      const formatVal = val => {
        if (val == null || val === '') return '-'
        return String(val)
      }
      return {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: { backgroundColor: '#6a7985' },
          },
          formatter(params) {
            const list = Array.isArray(params) ? params : [params]
            const item = list[0]
            if (!item) return ''
            return (
              (item.axisValueLabel || item.axisValue || '') +
              '<br/>' +
              item.marker +
              (item.seriesName || seriesName) +
              '：' +
              formatVal(item.value)
            )
          },
        },
        grid: { left: 40, right: 28, top: 32, bottom: 24 },
        xAxis: {
          type: 'category',
          data: xData || [],
          boundaryGap: false,
          axisLabel: { fontSize: 11 },
          axisPointer: { label: { show: true } },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { type: 'dashed' } },
          axisLabel: { fontSize: 11 },
          axisPointer: { label: { show: false } },
        },
        series: [
          {
            name: seriesName,
            type: 'line',
            data: yData || [],
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            showSymbol: true,
            triggerLineEvent: true,
            lineStyle: { width: 2, color },
            itemStyle: { color },
            label: {
              show: true,
              position: 'top',
              fontSize: 11,
              color: '#666',
              formatter: params => formatVal(params.value),
            },
            emphasis: {
              scale: true,
              focus: 'series',
              itemStyle: {
                color,
                borderColor: '#fff',
                borderWidth: 2,
                shadowBlur: 6,
              },
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: this.hexToRgba(color, 0.45) },
                { offset: 1, color: this.hexToRgba(color, 0.02) },
              ]),
            },
          },
        ],
      }
    },
    initChart(domId) {
      const el = document.getElementById(domId)
      if (!el) return null
      const old = echarts.getInstanceByDom(el)
      if (old) old.dispose()
      return echarts.init(el)
    },
    renderTrend(retry) {
      const el = document.getElementById('ea_chart_trend')
      if (!el) {
        if (!retry) this.$nextTick(() => this.renderTrend(true))
        return
      }
      if (!el.clientHeight || !el.clientWidth) {
        if (!retry) {
          this.$nextTick(() => {
            setTimeout(() => this.renderTrend(true), 100)
          })
        }
        return
      }
      const chart = this.initChart('ea_chart_trend')
      if (!chart) return
      this.trendChart = chart
      chart.setOption(
        this.buildLineOption(this.trendDays, this.trendCounts, '', '#f5222d', this.$t('UI.报警次数'))
      )
      this.resizeCharts()
    },
    resizeCharts() {
      if (!this.trendChart) return
      try {
        this.trendChart.resize()
      } catch (_e) {
        // ignore
      }
    },
    disposeCharts() {
      const el = document.getElementById('ea_chart_trend')
      if (el) {
        const chart = echarts.getInstanceByDom(el)
        if (chart) chart.dispose()
      }
      this.trendChart = null
    },
  },
}
</script>

<style scoped>
.ea-page {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.area-tabs {
  flex-shrink: 0;
}
/* 与 EqRuntimeStats 等页一致：Tab 与内容区间距约 10px */
.area-tabs :deep(.el-tabs__header) {
  margin-bottom: 10px;
}
.area-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}
/* 仅作车间筛选条，隐藏空 pane，避免再撑出大块空白 */
.area-tabs :deep(.el-tabs__content) {
  display: none;
}
.ea-content {
  flex: 1;
  margin-top: 0;
  min-height: 0;
  overflow: hidden;
}

.ea-main {
  display: flex;
  align-items: stretch;
  gap: 12px;
  height: 100%;
  min-height: 0;
}

.ea-left {
  flex: 1.35;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.ea-bottom {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 12px;
}

.ea-card {
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #f0f0f0;
}

.ea-trend-card {
  flex: 0 0 auto;
  overflow: visible;
}

.ea-latest-card {
  flex: 1;
  min-width: 320px;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ea-latest-table {
  flex: 1;
  min-height: 0;
}

.ea-latest-table :deep(.el-table) {
  height: 100%;
}

.ea-pagination {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}

.ea-rank-card,
.ea-type-card {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

.or-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.or-section-title {
  position: relative;
  padding-left: 10px;
  font-size: 14px;
  font-weight: 700;
  color: #333;
}

.or-section-title:before {
  content: '';
  position: absolute;
  left: 0;
  top: 3px;
  bottom: 3px;
  width: 3px;
  border-radius: 2px;
  background: #2f6bff;
}

.ea-chart {
  width: 100%;
  height: 220px;
  min-width: 200px;
  box-sizing: border-box;
}

.ea-rank-list,
.ea-type-list {
  padding-top: 4px;
}

.ea-rank-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.ea-rank-item:last-child {
  border-bottom: none;
}

.ea-rank-no {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ea-rank-name {
  width: 140px;
  margin-left: 10px;
  flex-shrink: 0;
  font-size: 13px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ea-rank-bar {
  flex: 1;
  height: 8px;
  margin: 0 12px;
  background: #eef2fb;
  border-radius: 4px;
  overflow: hidden;
}

.ea-rank-bar-inner {
  height: 100%;
  border-radius: 4px;
}

.ea-rank-count {
  width: 48px;
  flex-shrink: 0;
  text-align: right;
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.ea-type-item {
  margin-bottom: 14px;
}

.ea-type-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.ea-type-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 10px;
}

.ea-type-meta {
  flex-shrink: 0;
  font-size: 12px;
  color: #8892a6;
}

.ea-type-bar {
  height: 8px;
  background: #eef2fb;
  border-radius: 4px;
  overflow: hidden;
}

.ea-type-bar-inner {
  height: 100%;
  border-radius: 4px;
}

.ea-empty {
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 13px;
}
</style>
