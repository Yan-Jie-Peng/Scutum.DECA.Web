<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar :title="$t('UI.点位列表')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagName" :placeholder="$t('UI.点位名称')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagAddress" :placeholder="$t('UI.点位地址')" clearable />
        </div>
      </template>
    </SearchToolbar>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 48 + 'px' }">
      <el-table :height="$store.state.maxTableHeight + 48" :data="PointList2" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loadingTable">
        <el-table-column
          v-for="col in columns"
          :key="col.ColumnCode"
          :prop="col.ColumnCode"
          :label="col.ColumnDisplayName"
          :min-width="widthToMinPx(col.ColumnWidth)"
          :align="alignToEl(col.AlignMode)"
          header-align="center"
          :fixed="freezeToEl(col.FreezeMode) || undefined"
        >
          <template #default="{ row }">
            <span v-if="col.cellType === 'valueType'">{{ getValueType(row.ValueType) }}</span>
            <span v-else-if="col.cellType === 'tagType'">{{ getEnumDisplay(TagTypeList, row.TagType) }}</span>
            <span v-else-if="col.cellType === 'calcMethod'">{{ getEnumDisplay(CalcMethodList, row.CalcMethod) }}</span>
            <span v-else-if="col.cellType === 'rwType'">{{ getEnumDisplay(RwTypeList, row.RwType) }}</span>
            <span v-else-if="col.cellType === 'uploadMethod'">{{ getEnumDisplay(UploadMethodList, row.UploadMethod) }}</span>
            <span v-else-if="col.cellType === 'tagRealtimeValue'">{{ getRealtimeValue(row) }}</span>
            <span v-else-if="col.cellType === 'tagRealtimeTime'">{{ getRealtimeTime(row) }}</span>
            <span v-else-if="col.cellType === 'tagRealtimeStatus'">{{ getRealtimeStatus(row) }}</span>
            <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" align="center" header-align="center" width="100">
          <template #default="{row}">
            <div class="edit-row">
              <el-tooltip effect="dark" :content="$t('UI.趋势')" placement="top">
                <el-button circle class="itemBtn" icon="el-icon-data-line" @click="drawRow(row)"></el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!--点位 趋势图 -->
    <el-dialog draggable class="dialog-medium" :title="$t('UI.趋势')" v-model="editVisibleEchart" :append-to-body="true" :close-on-click-modal="false">
      <div style="display:flex;padding-left:50px">
        <div style="width:400px;margin-right:10px">
          <el-date-picker v-model="searchDataChart.DataRangeChart" value-format="YYYY-MM-DD HH:mm:ss" type="daterange" format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.起始时间')" :end-placeholder="$t('UI.结束时间')" :clearable="false">
          </el-date-picker>
        </div>
        <div>
          <el-button type="primary" @click="loadCharts">{{$t('UI.查询')}}</el-button>
        </div>
      </div>
      <div id="echarts_c1" v-show="chartData.length>0" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 300px" v-loading="loadingChart">
      </div>
      <div v-loading="loadingChart" v-show="chartData.length==0" style="position: relative;height: 300px;display: flex;justify-content: center;align-items: center;">{{$t('UI.暂无数据')}}</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisibleEchart = false" class="dialog-footer-cancel">{{$t('UI.取消')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>

<script>
let echarts = require('echarts')
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/tag'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: "",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'IOT.DataMonitor.',
      edit_loading: false,
      importVisible: false,
      searchData: {
        TagName: "",
        TagAddress: "",
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      loadingTable: false,
      PointList2: [],
      editVisibleEchart: false,
      loadingChart: false,
      drawTagName: "",
      searchDataChart: {
        DataRangeChart: []
      },
      chartData: [],
      RwTypeList: [],
      CalcMethodList: [],
      UploadMethodList: [],
    };
  },
  props: {
    DeviceId: {},
    DeviceTagType: {},
    ValueTypeList: {
      type: Array,
      default: function () {
        return []
      }
    },
    TagTypeList: {
      type: Array,
      default: function () {
        return []
      }
    },
  },
  created() { },
  computed: {},
  async mounted() {
    await this.loadColumns()
    this.loadEnumLists()
    this.InitData();
  },
  watch: {},
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    loadEnumLists() {
      this.$http.post('/api/SystemMgmt/GetRwTypeList').then(res => {
        if (res.status == 200) this.RwTypeList = res.data || []
      })
      this.$http.post('/api/Iot/GetCalcMethodList').then(res => {
        if (res.status == 200) this.CalcMethodList = res.data || []
      })
      this.$http.post('/api/Iot/GetUploadMethodList').then(res => {
        if (res.status == 200) this.UploadMethodList = res.data || []
      })
    },
    getEnumDisplay(list, id) {
      if (id === '' || id == null || !list || !list.length) return id ?? ''
      const obj = list.find(a => String(a.EnumValue) === String(id))
      return obj ? obj.DisplayName : id
    },
    getValueType(id) {
      return this.getEnumDisplay(this.ValueTypeList, id)
    },
    getRealtimeValue(row) {
      const v = this.$store.state.allTagValueGoodObj[row.TagFullName]
      return (v || v === 0) ? v : '-'
    },
    getRealtimeTime(row) {
      const t = this.$store.state.allTagTimeGoodObj[row.TagFullName]
      return (t && t !== '-') ? this.$moment(t).format('YYYY-MM-DD HH:mm:ss') : '-'
    },
    getRealtimeStatus(row) {
      const s = this.$store.state.allTagStatusGoodObj[row.TagFullName]
      return (s || s === 0) ? s : '-'
    },
    //搜索
    refreshSearch() {
      this.InitData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.TagName = "";
      this.searchData.TagAddress = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.TagName = "";
      this.searchData.TagAddress = "";
      this.refreshSearch();
    },
    InitData() {
      let doc = this
      this.PointList2 = []
      var sortFilter = {}
      let filters = []
      if (this.DeviceTagType) {
        filters.push({
          fieldName: 'TagType',
          operator: 'equals',
          FieldValues: [this.DeviceTagType]
        })
      }
      if (this.DeviceId) {
        filters.push({
          fieldName: 'DeviceId',
          operator: 'equals',
          FieldValues: [this.DeviceId]
        })
      }
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.TagName && this.searchData.TagName != "") {
          filters.push({
            FieldName: "TagName",
            FieldValues: [this.searchData.TagName],
            Operator: "Contains"
          });
        }
        if (this.searchData.TagAddress && this.searchData.TagAddress != "") {
          filters.push({
            FieldName: "TagAddress",
            FieldValues: [this.searchData.TagAddress],
            Operator: "Contains"
          });
        }
      }
      sortFilter.filterConditions = filters;
      let url = '/api/Iot/GetTagList'
      doc.loadingTable = true
      return new Promise(function (resolve, reject) {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.loadingTable = false
          if (res.status == 200) {
            let result = res.data.Collection
            doc.PointList2 = result
            resolve()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    // 画趋势图
    drawRow(row) {
      this.drawTagName = row.TagFullName
      this.searchDataChart.DataRangeChart = [this.$moment().add(-1, 'hours').format("YYYY-MM-DD HH:mm:ss"), this.$moment().format("YYYY-MM-DD HH:mm:ss")]
      this.editVisibleEchart = true
      this.loadCharts()
    },
    loadCharts() {
      // bus.$emit('offS')
      this.loadingChart = true
      this.$http.post('/api/Iot/GetHistoryByTagName?tagFullName=' + encodeURIComponent(this.drawTagName) + "&startDateTime=" + this.searchDataChart.DataRangeChart[0] + "&endDateTime=" + this.searchDataChart.DataRangeChart[1]).then(res => {
        this.loadingChart = false
        // this.$emit('startS')
        if (res.status == 200) {
          let result = res.data
          this.chartData = result
          if (result.length == 0) {
            return
          }
          var xData = [];
          var qty = [];
          result.forEach(a => {
            xData.push(this.$moment(a.time).format('YYYY/MM/DD HH:mm:ss'))
            qty.push(a.value)
          })
          this.$nextTick(function () {
            echarts.init(document.getElementById("echarts_c1")).dispose();
            let myChart = echarts.init(document.getElementById('echarts_c1'));
            let option = {
              color: ['#3398DB'],
              tooltip: {
                trigger: 'axis',
                axisPointer: {            // 坐标轴指示器，坐标轴触发有效
                  type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
                },
                formatter: function (params) {
                  var str = "<div><span>" + params[0].axisValue + "</span> <br>" + params[0].marker + "<span style='text-align:right'>" + params[0].seriesName + "：" + params[0].data + "</span></div>"
                  return str
                }
              },
              grid: {
                left: 40,
                right: 40,
                bottom: 50,
                top: 40,
                containLabel: true
              },
              xAxis: [
                {
                  type: 'category',
                  data: xData,
                  axisTick: {
                    alignWithLabel: true
                  }
                }
              ],
              yAxis: [
                {
                  type: 'value',
                  scale: true, // y轴起始值自适应
                }
              ],
              dataZoom: [
                {
                  type: 'slider',
                  xAxisIndex: 0,
                  filterMode: 'none'
                },



              ],
              series: [
                {
                  name: this.$t('UI.点位值'),
                  type: 'line',
                  itemStyle: {  /*设置折线颜色*/
                    normal: {
                      color: 'rgba(87,178,240,0.5)'
                    }
                  },
                  data: qty
                }
              ]
            };
            // 使用刚设置的配置项和数据显示图表。
            myChart.setOption(option);
            window.addEventListener("resize", function () {
              myChart.resize();
            });
          });
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
  }
};
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
</style>
