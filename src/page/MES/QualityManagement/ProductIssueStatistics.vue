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
          <div class="chart-wrap">
            <div id="issue-pareto-chart" class="pareto-chart"></div>
          </div>
          <div class="table-wrap">
            <el-table
              :data="tableData"
              border
              stripe
              height="100%"
              header-cell-class-name="table-header"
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
        </template>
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
      loadError: '',
      searchData: {
        DataRangeList: [
          this.$moment().add(-29, 'days').format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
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
      paretoData: [],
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
    isEmpty() {
      return (!this.paretoData || !this.paretoData.length) && (!this.tableData || !this.tableData.length)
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
    async getData() {
      // TODO: 后端接口待接；结构按 loading / 空数据 / 报错 统一。
      this.loading = true
      this.loadError = ''
      try {
        const mock = await this.fetchIssueData()
        this.paretoData = mock.pareto || []
        this.tableData = mock.rows || []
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
    /** 预留真实接口：替换此方法即可 */
    fetchIssueData() {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(this.buildMockData())
        }, 200)
      })
    },
    buildMockData() {
      const range = this.searchData.DataRangeList || []
      const end = this.$moment(range[1] || undefined)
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
        const day = end.clone().subtract(i, 'days')
        rows.push({
          Date: day.format('YYYY-MM-DD'),
          WorkCenterName: (wc && wc.WorkCenterName) || this.WorkCenterList[i % 3].WorkCenterName,
          StageName: (stage && stage.label) || this.StageList[i % 3].label,
          ProductName: (product && product.InventoryName) || this.InventoryList[i % 2].InventoryName,
          DefectReason: issue.name,
          Qty: Math.max(1, issue.qty - (i % 5)),
          Inspector: ['张三', '李四', '王五'][i % 3],
          InspTime: day.format('YYYY-MM-DD') + ' ' + String(8 + (i % 8)).padStart(2, '0') + ':30:00',
        })
      }
      return { pareto, rows }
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
  box-sizing: border-box;
}
.product-issue-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
}
.product-issue-page :deep(.search-toolbar-actions .el-button),
.product-issue-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
}
.page-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}
.state-panel {
  flex: 1;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chart-wrap {
  flex: 0 0 42%;
  min-height: 260px;
  background: #fff;
}
.pareto-chart {
  width: 100%;
  height: 100%;
  min-height: 260px;
}
.table-wrap {
  flex: 1;
  min-height: 180px;
  overflow: hidden;
}
</style>
