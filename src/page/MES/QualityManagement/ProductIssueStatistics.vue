<template>
  <div v-dialogDrag>
    <div class="container chart-container product-issue-page">
      <SearchToolbar
        :title="$t('UI.产品问题统计')"
        :showQuick="false"
        :showQuery="false"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-date-picker
            style="width: 280px"
            v-model="searchData.DataRangeList"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
          <el-select
            v-model="searchData.AreaId"
            :placeholder="$t('UI.车间')"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in AreaList"
              :key="item.AreaId"
              :value="item.AreaId"
              :label="item.AreaName"
            />
          </el-select>
          <el-select
            v-model="searchData.Stage"
            :placeholder="$t('UI.阶段')"
            clearable
            style="width: 140px"
          >
            <el-option
              v-for="item in StageList"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
          <div class="t-search-out1 issue-inventory-select">
            <inventory-select
              v-model="searchData.InventoryId"
              v-model:keyword="searchData.InventoryCode"
              :filters="InventoryFilters"
              :placeholder="$t('UI.产品')"
            />
          </div>
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
        </template>
      </SearchToolbar>

      <div v-loading="loading" class="page-body">
        <div v-if="loadError" class="state-panel">
          <el-empty :description="loadError">
            <el-button type="primary" @click="refreshSearch">{{ $t('UI.查询') }}</el-button>
          </el-empty>
        </div>
        <div v-else-if="!loading && isEmpty" class="state-panel">
          <el-empty :description="$t('UI.暂无数据')" />
        </div>
        <template v-else>
          <div class="chart-card">
            <div id="issue-pareto-chart" class="pareto-chart"></div>
          </div>
          <div class="table-card">
            <div class="table-wrap">
              <el-table
                :data="tableData"
                border
                stripe
                height="100%"
                header-cell-class-name="table-header"
              >
                <el-table-column prop="Date" :label="$t('UI.日期')" align="center" min-width="110" />
                <el-table-column prop="AreaName" :label="$t('UI.车间')" align="center" min-width="120" show-overflow-tooltip />
                <el-table-column prop="StageName" :label="$t('UI.阶段')" align="center" min-width="90" />
                <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" align="center" min-width="130" show-overflow-tooltip />
                <el-table-column prop="ProductName" :label="$t('UI.产品名称')" align="center" min-width="140" show-overflow-tooltip />
                <el-table-column prop="DefectReason" :label="$t('UI.不良原因')" align="center" min-width="140" show-overflow-tooltip />
                <el-table-column prop="Qty" :label="$t('UI.数量')" align="center" min-width="80" />
                <el-table-column prop="Inspector" :label="$t('UI.检测员')" align="center" min-width="90" show-overflow-tooltip />
                <el-table-column prop="InspTime" :label="$t('UI.检测时间')" align="center" min-width="160" />
              </el-table>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')

const CHART_BAR = '#409eff'
const CHART_LINE = '#f5a623'
const INSP_TYPE_FIRST = 1000
const INSP_TYPE_PATROL = 1100
const INSP_TYPE_FULL = 1300
const STAGE_IPQC = 2000
const STAGE_FQC = 3000
/** 帕累托最多展示前 N 项原因，其余归入「其他」 */
const PARETO_TOP_N = 12
/** 接口无数据时用模拟 Collection，字段对齐后台返回 */
const USE_MOCK_WHEN_EMPTY = false

export default {
  name: 'ProductIssueStatistics',
  data() {
    return {
      loading: false,
      loadError: '',
      InventoryFilters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      searchData: {
        DataRangeList: [
          this.$moment().add(-29, 'days').format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
        AreaId: null,
        Stage: null,
        InventoryId: null,
        InventoryCode: '',
      },
      AreaList: [],
      tableData: [],
      paretoData: [],
      chart: null,
      onResizeHandler: null,
    }
  },
  computed: {
    StageList() {
      return [
        { value: 'first', label: this.$t('UI.首件检'), inspType: INSP_TYPE_FIRST, controlPlanStage: STAGE_IPQC },
        { value: 'patrol', label: this.$t('UI.巡检'), inspType: INSP_TYPE_PATROL, controlPlanStage: STAGE_IPQC },
        { value: 'fqc', label: this.$t('UI.FQC'), inspType: INSP_TYPE_FULL, controlPlanStage: STAGE_FQC },
      ]
    },
    isEmpty() {
      return (!this.paretoData || !this.paretoData.length) && (!this.tableData || !this.tableData.length)
    },
  },
  mounted() {
    this.loadAreas()
    this.getData()
    this.onResizeHandler = () => {
      if (this.chart) this.chart.resize()
    }
    window.addEventListener('resize', this.onResizeHandler)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResizeHandler)
    this.disposeChart()
  },
  methods: {
    disposeChart() {
      if (this.chart) {
        this.chart.dispose()
        this.chart = null
      }
    },
    refreshSearch() {
      this.getData()
    },
    loadAreas() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
      }
      this.$http
        .post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter))
        .then((res) => {
          if (res.status === 200) {
            this.AreaList = (res.data && res.data.Collection) || []
          }
        })
        .catch(() => {
          this.AreaList = []
        })
    },
    pick(row, ...keys) {
      if (!row) return null
      for (let i = 0; i < keys.length; i++) {
        const v = row[keys[i]]
        if (v != null && v !== '') return v
      }
      return null
    },
    resolveStageMeta(row) {
      const inspType = Number(this.pick(row, 'InspType'))
      const stage = Number(this.pick(row, 'ControlPlanStage', 'SipType'))
      const found = this.StageList.find(
        (s) => s.inspType === inspType || (s.value === 'fqc' && stage === STAGE_FQC)
      )
      if (found) return found
      if (inspType === INSP_TYPE_FIRST) return this.StageList[0]
      if (inspType === INSP_TYPE_PATROL) return this.StageList[1]
      if (inspType === INSP_TYPE_FULL || stage === STAGE_FQC) return this.StageList[2]
      return null
    },
    formatDefectReason(row) {
      const name = this.pick(row, 'DefectName', 'DefectReason', 'InspDefectName')
      const code = this.pick(row, 'DefectCode')
      const cls = this.pick(row, 'DefectClass')
      const parts = [cls, code, name].filter(Boolean)
      if (parts.length) return parts.join(' / ')
      const id = this.pick(row, 'DefectId')
      return id != null ? String(id) : '-'
    },
    formatDefectShortName(row) {
      return this.pick(row, 'DefectName', 'DefectReason', 'InspDefectName')
        || this.pick(row, 'DefectCode')
        || this.formatDefectReason(row)
    },
    normalizeRow(raw) {
      const dateVal = this.pick(raw, 'InspOrderDate', 'OrderDate', 'Date', 'CreateAt', 'CreatedAt')
      const inspTimeVal = this.pick(raw, 'CreateAt', 'CreatedAt', 'InspTime', 'InspOrderDate')
      const stageMeta = this.resolveStageMeta(raw)
      const qty = Number(this.pick(raw, 'Quantity', 'Qty', 'InspDefectQty', 'DefectQty'))
      const shortName = this.formatDefectShortName(raw)
      return {
        Date: dateVal ? this.$moment(dateVal).format('YYYY-MM-DD') : '-',
        AreaName: this.pick(raw, 'AreaName', 'AreaCode') || '-',
        StageName: (stageMeta && stageMeta.label) || this.pick(raw, 'InspTypeName', 'StageName') || '-',
        ProductCode: this.pick(raw, 'InventoryCode', 'ProductCode') || '-',
        ProductName: this.pick(raw, 'InventoryName', 'ProductName') || '-',
        DefectReason: this.formatDefectReason(raw),
        DefectShortName: shortName,
        Qty: Number.isFinite(qty) ? qty : 0,
        Inspector: this.pick(raw, 'CreateByName', 'CreatedByName') || '-',
        InspTime: inspTimeVal ? this.$moment(inspTimeVal).format('YYYY-MM-DD HH:mm:ss') : '-',
        _defectKey:
          this.pick(raw, 'DefectId', 'DefectCode', 'DefectName', 'DefectReason') || shortName,
      }
    },
    buildPareto(rows) {
      const map = new Map()
        ; (rows || []).forEach((row) => {
          const key = row._defectKey || row.DefectShortName || row.DefectReason || '-'
          const qty = Number(row.Qty) || 0
          if (!map.has(key)) {
            map.set(key, { name: row.DefectShortName || row.DefectReason || key, qty: 0 })
          }
          map.get(key).qty += qty
        })
      let list = Array.from(map.values()).sort((a, b) => b.qty - a.qty)
      if (list.length > PARETO_TOP_N) {
        const top = list.slice(0, PARETO_TOP_N)
        const otherQty = list.slice(PARETO_TOP_N).reduce((s, i) => s + i.qty, 0)
        if (otherQty > 0) top.push({ name: this.$t('UI.其他'), qty: otherQty })
        list = top
      }
      const total = list.reduce((s, i) => s + i.qty, 0) || 1
      let acc = 0
      return list.map((item) => {
        acc += item.qty
        return {
          name: item.name,
          qty: item.qty,
          rate: Number(((acc / total) * 100).toFixed(1)),
        }
      })
    },
    buildFilterConditions() {
      const filters = []
      const range = this.searchData.DataRangeList || []
      if (range[0] && range[1]) {
        filters.push({
          FieldName: 'InspOrderDate',
          FieldValues: [this.$moment(range[0]).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'InspOrderDate',
          FieldValues: [this.$moment(range[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      if (this.searchData.AreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [this.searchData.AreaId],
          Operator: 'Equals',
        })
      }
      if (this.searchData.InventoryId) {
        filters.push({
          FieldName: 'InventoryId',
          FieldValues: [this.searchData.InventoryId],
          Operator: 'Equals',
        })
      }
      if (this.searchData.Stage) {
        const stage = this.StageList.find((s) => s.value === this.searchData.Stage)
        if (stage) {
          filters.push({
            FieldName: 'InspType',
            FieldValues: [stage.inspType],
            Operator: 'Equals',
          })
        }
      }
      return filters
    },
    /** 模拟后台 GetInspOrderDefectDetails 的 Collection 结构 */
    buildMockCollection() {
      const range = this.searchData.DataRangeList || []
      const end = this.$moment(range[1] || undefined)
      const areaList = this.AreaList.length
        ? this.AreaList
        : [
          { AreaId: 1, AreaName: '冲压(Metal Stamping)' },
          { AreaId: 2, AreaName: '装配车间' },
          { AreaId: 3, AreaName: '包装车间' },
        ]
      const defects = [
        { DefectId: 101, DefectCode: 'D01', DefectName: '外观不良', DefectClass: 'A', weight: 28 },
        { DefectId: 102, DefectCode: 'D02', DefectName: '尺寸超差', DefectClass: 'A', weight: 22 },
        { DefectId: 103, DefectCode: 'D03', DefectName: '功能失效', DefectClass: 'B', weight: 18 },
        { DefectId: 104, DefectCode: 'D04', DefectName: '装配缺失', DefectClass: 'B', weight: 15 },
        { DefectId: 105, DefectCode: 'D05', DefectName: '标签错误', DefectClass: 'C', weight: 12 },
        { DefectId: 106, DefectCode: 'D06', DefectName: '色差超标', DefectClass: 'A', weight: 10 },
        { DefectId: 107, DefectCode: 'D07', DefectName: '毛刺飞边', DefectClass: 'B', weight: 9 },
        { DefectId: 108, DefectCode: 'D08', DefectName: '焊点虚焊', DefectClass: 'A', weight: 8 },
        { DefectId: 109, DefectCode: 'D09', DefectName: '螺丝松动', DefectClass: 'C', weight: 6 },
        { DefectId: 110, DefectCode: 'D10', DefectName: '包装破损', DefectClass: 'C', weight: 5 },
        { DefectId: 111, DefectCode: 'D11', DefectName: '异物混入', DefectClass: 'B', weight: 4 },
        { DefectId: 112, DefectCode: 'D12', DefectName: '文档缺失', DefectClass: 'C', weight: 3 },
      ]
      const products = [
        { InventoryId: 11, InventoryCode: 'P-A100', InventoryName: '产品A' },
        { InventoryId: 12, InventoryCode: 'P-B200', InventoryName: '产品B' },
        { InventoryId: 13, InventoryCode: 'P-C300', InventoryName: '产品C' },
      ]
      const stages = [
        { InspType: INSP_TYPE_FIRST, ControlPlanStage: STAGE_IPQC },
        { InspType: INSP_TYPE_PATROL, ControlPlanStage: STAGE_IPQC },
        { InspType: INSP_TYPE_FULL, ControlPlanStage: STAGE_FQC },
      ]
      const inspectors = ['张三', '李四', '王五', '赵六']
      const list = []
      for (let i = 0; i < 36; i++) {
        const day = end.clone().subtract(i % 20, 'days')
        const defect = defects[i % defects.length]
        const product = products[i % products.length]
        const stage = stages[i % stages.length]
        const area = areaList[i % areaList.length]
        if (this.searchData.AreaId && area.AreaId !== this.searchData.AreaId) continue
        if (this.searchData.InventoryId && product.InventoryId !== this.searchData.InventoryId) continue
        if (this.searchData.Stage) {
          const sel = this.StageList.find((s) => s.value === this.searchData.Stage)
          if (sel && sel.inspType !== stage.InspType) continue
        }
        list.push({
          InspOrderDefectDetailId: 1000 + i,
          InspOrderId: 2000 + i,
          InspOrderNo: 'IQC' + day.format('YYYYMMDD') + String(i).padStart(3, '0'),
          InspOrderDate: day.format('YYYY-MM-DD'),
          AreaId: area.AreaId,
          AreaName: area.AreaName,
          InventoryId: product.InventoryId,
          InventoryCode: product.InventoryCode,
          InventoryName: product.InventoryName,
          InspType: stage.InspType,
          ControlPlanStage: stage.ControlPlanStage,
          DefectId: defect.DefectId,
          DefectCode: defect.DefectCode,
          DefectName: defect.DefectName,
          DefectClass: defect.DefectClass,
          Quantity: Math.max(1, Math.round(defect.weight / 3) + (i % 3)),
          CreateByName: inspectors[i % inspectors.length],
          CreateAt: day.format('YYYY-MM-DD') + ' ' + String(8 + (i % 9)).padStart(2, '0') + ':30:00',
        })
      }
      return list
    },
    parseCollection(resData) {
      if (Array.isArray(resData)) return resData
      if (!resData) return []
      return resData.Collection || resData.Items || resData.List || []
    },
    fetchIssueData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspOrderDate', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 9999 },
        filterConditions: this.buildFilterConditions(),
      }
      return this.$http
        .post('/api/QualityMgmt/GetInspOrderDefectDetails', JSON.stringify(sortFilter))
        .then((res) => {
          if (res.status !== 200) {
            throw new Error(this.resMessage(res) || this.$t('UI.加载失败'))
          }
          let rawList = this.parseCollection(res.data)
          if ((!rawList || !rawList.length) && USE_MOCK_WHEN_EMPTY) {
            rawList = this.buildMockCollection()
          }
          const rows = (rawList || []).map((item) => this.normalizeRow(item))
          return {
            rows,
            pareto: this.buildPareto(rows),
          }
        })
        .catch((err) => {
          if (USE_MOCK_WHEN_EMPTY) {
            const rows = this.buildMockCollection().map((item) => this.normalizeRow(item))
            return { rows, pareto: this.buildPareto(rows) }
          }
          throw err
        })
    },
    async getData() {
      this.loading = true
      this.loadError = ''
      try {
        const result = await this.fetchIssueData()
        this.paretoData = result.pareto || []
        this.tableData = result.rows || []
        await this.$nextTick()
        if (this.isEmpty) {
          this.disposeChart()
          return
        }
        this.renderPareto(this.paretoData)
        this.$nextTick(() => {
          if (this.chart) this.chart.resize()
        })
      } catch (e) {
        this.paretoData = []
        this.tableData = []
        this.disposeChart()
        this.loadError = (e && e.message) || this.$t('UI.加载失败')
      } finally {
        this.loading = false
      }
    },
    renderPareto(pareto) {
      const el = document.getElementById('issue-pareto-chart')
      if (!el) return
      this.disposeChart()
      this.chart = echarts.init(el)
      if (!pareto || !pareto.length) {
        this.chart.setOption({
          title: {
            text: this.$t('UI.暂无数据'),
            left: 'center',
            top: 'middle',
            textStyle: { color: '#909399', fontSize: 13, fontWeight: 'normal' },
          },
        })
        return
      }
      const names = pareto.map((p) => p.name)
      const qtys = pareto.map((p) => p.qty)
      const rates = pareto.map((p) => p.rate)
      const barMax = Math.max(...qtys, 1)
      const barCount = Math.max(names.length, 1)
      const barMaxWidth = Math.round(Math.max(28, Math.min(96, 680 / barCount)))
      const barWidth = barCount <= 4 ? '72%' : barCount <= 8 ? '58%' : '46%'
      this.chart.setOption({
        color: [CHART_BAR, CHART_LINE],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: '#e4e7ed',
          borderWidth: 1,
          textStyle: { color: '#303133', fontSize: 12 },
          formatter: (params) => {
            if (!params || !params.length) return ''
            const name = params[0].axisValueLabel || params[0].name
            const lines = [`<div style="font-weight:600;margin-bottom:4px">${name}</div>`]
            params.forEach((p) => {
              const val = p.seriesType === 'line' ? `${p.value}%` : p.value
              lines.push(`${p.marker}${p.seriesName}：<b>${val}</b>`)
            })
            return lines.join('<br/>')
          },
        },
        legend: {
          top: 6,
          left: 'center',
          itemWidth: 12,
          itemHeight: 8,
          textStyle: { color: '#606266', fontSize: 12 },
          data: [this.$t('UI.频次'), this.$t('UI.累计率')],
        },
        grid: { left: 48, right: 52, top: 48, bottom: names.length > 8 ? 52 : 36 },
        xAxis: {
          type: 'category',
          data: names,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#dcdfe6' } },
          axisLabel: {
            color: '#606266',
            fontSize: 11,
            interval: 0,
            rotate: names.length > 8 ? 28 : 0,
            formatter: (v) => (v && v.length > 6 ? `${v.slice(0, 6)}…` : v),
          },
        },
        yAxis: [
          {
            type: 'value',
            min: 0,
            max: Math.ceil(barMax * 1.28) || 1,
            splitNumber: 4,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#909399', fontSize: 11 },
            splitLine: { lineStyle: { color: '#eef1f6', type: 'dashed' } },
          },
          {
            type: 'value',
            min: 0,
            max: 100,
            splitNumber: 5,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
              color: '#909399',
              fontSize: 11,
              formatter: (v) => `${v}%`,
            },
            splitLine: { show: false },
          },
        ],
        series: [
          {
            name: this.$t('UI.频次'),
            type: 'bar',
            barMaxWidth,
            barWidth,
            z: 1,
            label: {
              show: true,
              position: 'top',
              distance: 4,
              formatter: '{c}',
              color: '#303133',
              fontSize: 11,
              fontWeight: 600,
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#5cadff' },
                { offset: 1, color: CHART_BAR },
              ]),
              borderRadius: [4, 4, 0, 0],
            },
            emphasis: {
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: '#79bbff' },
                  { offset: 1, color: '#337ecc' },
                ]),
              },
            },
            data: qtys,
          },
          {
            name: this.$t('UI.累计率'),
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            symbol: 'circle',
            symbolSize: 7,
            z: 3,
            data: rates,
            label: {
              show: true,
              position: 'top',
              distance: 18,
              formatter: '{c}%',
              color: '#303133',
              fontSize: 11,
              fontWeight: 600,
              backgroundColor: 'rgba(255,255,255,0.9)',
              padding: [2, 4],
              borderRadius: 3,
            },
            lineStyle: { width: 2.5, color: CHART_LINE },
            itemStyle: {
              color: '#fff',
              borderColor: CHART_LINE,
              borderWidth: 2,
            },
          },
        ],
      })
    },
  },
}
</script>

<style scoped>
.product-issue-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  box-sizing: border-box;
}
.product-issue-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
  align-items: center;
}
.product-issue-page :deep(.search-toolbar-actions .el-button),
.product-issue-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
}
.product-issue-page :deep(.search-toolbar-actions .el-select),
.product-issue-page :deep(.search-toolbar-actions .el-date-editor) {
  height: 28px;
}
.product-issue-page :deep(.search-toolbar-actions .el-select .el-input__wrapper),
.product-issue-page :deep(.search-toolbar-actions .el-date-editor .el-input__wrapper) {
  min-height: 28px;
  height: 28px;
}
.issue-inventory-select {
  width: 180px;
  margin-right: 0;
  float: none;
}
.issue-inventory-select :deep(.search-out) {
  height: 28px;
}
.page-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  background: #fff;
}
.state-panel {
  flex: 1;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.chart-card,
.table-card {
  background: #fff;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.chart-card {
  flex: 0 0 44%;
  min-height: 280px;
}
.table-card {
  flex: 1;
  min-height: 200px;
}
.pareto-chart {
  width: 100%;
  flex: 1;
  min-height: 260px;
}
.table-wrap {
  flex: 1;
  min-height: 160px;
  overflow: hidden;
}
.table-card :deep(.table-header) {
  color: #4b5563;
  font-weight: 600;
}
</style>
