<template>
  <div v-dialogDrag>
    <div class="container chart-container product-issue-page">
      <div class="page-toolbar">
        <div class="page-title">{{ $t('UI.产品问题统计') }}</div>
        <div class="page-filters">
          <el-date-picker
            v-model="searchData.StartDate"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="$t('UI.开始日期')"
            :clearable="false"
            style="width: 150px"
          />
          <el-date-picker
            v-model="searchData.EndDate"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="$t('UI.结束日期')"
            :clearable="false"
            style="width: 150px"
          />
          <el-select
            v-model="searchData.WorkCenterId"
            :placeholder="$t('UI.车间')"
            clearable
            filterable
            style="width: 140px"
          >
            <el-option
              v-for="item in WorkCenterList"
              :key="item.WorkCenterId"
              :value="item.WorkCenterId"
              :label="item.WorkCenterName"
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
          <el-select
            v-model="searchData.InventoryId"
            :placeholder="$t('UI.产品')"
            clearable
            filterable
            style="width: 140px"
          >
            <el-option
              v-for="item in InventoryList"
              :key="item.InventoryId"
              :value="item.InventoryId"
              :label="item.InventoryName"
            />
          </el-select>
          <el-button type="primary" @click="refreshSearch">{{ $t('UI.查询') }}</el-button>
        </div>
      </div>

      <div v-loading="loading" class="page-body">
        <div class="chart-wrap">
          <div id="issue-pareto-chart" class="pareto-chart"></div>
        </div>
        <div class="table-wrap">
          <el-table
            :data="tableData"
            border
            stripe
            height="100%"
            header-cell-class-name="issue-table-header"
            :header-cell-style="headerCellStyle"
            :row-style="rowStyle"
          >
            <el-table-column prop="Date" :label="$t('UI.日期')" align="center" min-width="110" />
            <el-table-column prop="WorkCenterName" :label="$t('UI.车间')" align="center" min-width="100" />
            <el-table-column prop="StageName" :label="$t('UI.阶段')" align="center" min-width="90" />
            <el-table-column prop="ProductName" :label="$t('UI.产品')" align="center" min-width="110" />
            <el-table-column prop="DefectReason" :label="$t('UI.不良原因')" align="center" min-width="120" />
            <el-table-column prop="Qty" :label="$t('UI.数量')" align="center" min-width="80" />
            <el-table-column prop="Inspector" :label="$t('UI.检测员')" align="center" min-width="90" />
            <el-table-column prop="InspTime" :label="$t('UI.检测时间')" align="center" min-width="150" />
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')

const BAR_COLORS = ['#9b8cff', '#8b3a4a', '#f5e6a3', '#9fe7ef', '#5c4b8a']

export default {
  name: 'ProductIssueStatistics',
  data() {
    return {
      loading: false,
      searchData: {
        StartDate: this.$moment().add(-29, 'days').format('YYYY-MM-DD'),
        EndDate: this.$moment().format('YYYY-MM-DD'),
        WorkCenterId: null,
        Stage: null,
        InventoryId: null,
      },
      WorkCenterList: [
        { WorkCenterId: 1, WorkCenterName: '装配车间' },
        { WorkCenterId: 2, WorkCenterName: '测试车间' },
        { WorkCenterId: 3, WorkCenterName: '包装车间' },
      ],
      InventoryList: [
        { InventoryId: 1, InventoryName: '产品A' },
        { InventoryId: 2, InventoryName: '产品B' },
      ],
      tableData: [],
      chart: null,
      _onResize: null,
    }
  },
  computed: {
    StageList() {
      return [
        { value: 'first', label: this.$t('UI.首件检') },
        { value: 'patrol', label: this.$t('UI.巡检') },
        { value: 'fqc', label: this.$t('UI.FQC') },
      ]
    },
  },
  mounted() {
    this.getData()
    this._onResize = () => {
      if (this.chart) this.chart.resize()
    }
    window.addEventListener('resize', this._onResize)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this._onResize)
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    headerCellStyle() {
      return {
        background: '#2f5f9e',
        color: '#fff',
        fontWeight: 600,
        borderColor: '#fff',
      }
    },
    rowStyle({ rowIndex }) {
      return {
        background: rowIndex % 2 === 0 ? '#eaf3fb' : '#ffffff',
      }
    },
    refreshSearch() {
      this.getData()
    },
    getData() {
      // TODO: 后端接口待接，当前使用模拟数据。
      this.loading = true
      const mock = this.buildMockData()
      this.tableData = mock.rows
      this.$nextTick(() => {
        this.renderPareto(mock.pareto)
        this.loading = false
      })
    },
    buildMockData() {
      const issues = [
        { name: this.$t('UI.问题') + '1', qty: 32 },
        { name: this.$t('UI.问题') + '2', qty: 21 },
        { name: this.$t('UI.问题') + '3', qty: 18 },
        { name: this.$t('UI.问题') + '4', qty: 10 },
        { name: this.$t('UI.问题') + '5', qty: 8 },
      ]
      const total = issues.reduce((s, i) => s + i.qty, 0)
      let acc = 0
      const pareto = issues.map((item) => {
        acc += item.qty
        return {
          name: item.name,
          qty: item.qty,
          rate: Number(((acc / total) * 100).toFixed(2)),
        }
      })

      const wc = this.WorkCenterList.find((w) => w.WorkCenterId === this.searchData.WorkCenterId)
      const stage = this.StageList.find((s) => s.value === this.searchData.Stage)
      const product = this.InventoryList.find((p) => p.InventoryId === this.searchData.InventoryId)
      const rows = []
      for (let i = 0; i < 8; i++) {
        const issue = issues[i % issues.length]
        const day = this.$moment(this.searchData.EndDate).subtract(i, 'days')
        rows.push({
          Date: day.format('YYYY-MM-DD'),
          WorkCenterName: (wc && wc.WorkCenterName) || this.WorkCenterList[i % 3].WorkCenterName,
          StageName: (stage && stage.label) || this.StageList[i % 3].label,
          ProductName: (product && product.InventoryName) || this.InventoryList[i % 2].InventoryName,
          DefectReason: issue.name,
          Qty: issue.qty - (i % 5),
          Inspector: ['张三', '李四', '王五'][i % 3],
          InspTime: day.format('YYYY-MM-DD') + ' ' + String(8 + (i % 8)).padStart(2, '0') + ':30:00',
        })
      }
      return { pareto, rows }
    },
    renderPareto(pareto) {
      const el = document.getElementById('issue-pareto-chart')
      if (!el) return
      if (this.chart) this.chart.dispose()
      this.chart = echarts.init(el)
      const names = pareto.map((p) => p.name)
      const qtys = pareto.map((p) => p.qty)
      const rates = pareto.map((p) => p.rate)
      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
        },
        legend: {
          top: 8,
          data: [this.$t('UI.频次'), this.$t('UI.累计率')],
        },
        grid: { left: 50, right: 56, top: 48, bottom: 36 },
        xAxis: {
          type: 'category',
          data: names,
          axisTick: { alignWithLabel: true },
          axisLabel: { color: '#606266' },
        },
        yAxis: [
          {
            type: 'value',
            name: '',
            min: 0,
            splitNumber: 4,
            axisLabel: { color: '#606266' },
            splitLine: { lineStyle: { color: '#ebeef5' } },
          },
          {
            type: 'value',
            min: 0,
            max: 100,
            axisLabel: {
              color: '#606266',
              formatter: (v) => (v === 100 ? '100%' : (v / 100).toFixed(1)),
            },
            splitLine: { show: false },
          },
        ],
        series: [
          {
            name: this.$t('UI.频次'),
            type: 'bar',
            barWidth: '42%',
            data: qtys.map((v, i) => ({
              value: v,
              itemStyle: { color: BAR_COLORS[i % BAR_COLORS.length] },
            })),
          },
          {
            name: this.$t('UI.累计率'),
            type: 'line',
            yAxisIndex: 1,
            smooth: false,
            symbol: 'diamond',
            symbolSize: 10,
            data: rates,
            label: {
              show: true,
              formatter: '{c}%',
              color: '#303133',
              fontSize: 11,
            },
            lineStyle: { width: 2, color: '#409eff' },
            itemStyle: { color: '#409eff' },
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
  padding: 12px 16px;
  box-sizing: border-box;
}
.page-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2d3d;
}
.page-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.page-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.chart-wrap {
  flex: 0 0 48%;
  min-height: 280px;
  border: 1px solid #e5e8ed;
  border-radius: 2px;
}
.pareto-chart {
  width: 100%;
  height: 100%;
  min-height: 280px;
}
.table-wrap {
  flex: 1;
  min-height: 200px;
}
.table-wrap :deep(.el-table) {
  --el-table-border-color: #fff;
}
.table-wrap :deep(.el-table__body tr:hover > td) {
  background-color: #d9ebf8 !important;
}
</style>
