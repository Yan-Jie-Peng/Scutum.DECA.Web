<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar title="点位列表" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagName" :placeholder="$t('UI.Ctl_DeviceTag_TagName_Title')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagAddress" :placeholder="$t('UI.Ctl_DeviceTag_TagAddress_Title')" clearable />
        </div>
      </template>
    </SearchToolbar>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 48 + 'px' }">
      <el-table :height="$store.state.maxTableHeight + 48" :data="PointList2" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loadingTable">
        <el-table-column :label="$t('UI.Ctl_NO_Title')" width="80" align="center">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="TagFullName" :label="$t('UI.Ctl_DeviceTag_TagName_Title')" width="400"> </el-table-column>
        <el-table-column prop="ValueType" :label="$t('UI.Ctl_DeviceTag_ValueType_Title')">
          <template #default="{row}">
            {{ getValueType(row.ValueType) }}
          </template>
        </el-table-column>
        <el-table-column prop="TagValue" :label="$t('UI.Ctl_DeviceTag_TagValue_Title')">
          <template #default="{row}">
            <div>
              {{  $store.state.allTagValueGoodObj[row.TagFullName]|| $store.state.allTagValueGoodObj[row.TagFullName]==0? $store.state.allTagValueGoodObj[row.TagFullName]:'-' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="" :label="$t('UI.Ctl_DeviceTag_Time_Title')">
          <template #default="{row}">
            {{ $store.state.allTagTimeGoodObj[row.TagFullName]&&  $store.state.allTagTimeGoodObj[row.TagFullName]!='-'?$moment( $store.state.allTagTimeGoodObj[row.TagFullName]).format("YYYY-MM-DD HH:mm:ss"):'-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Status" :label="$t('UI.Ctl_DeviceTag_Quality_Title')">
          <template #default="{row}">
            {{  $store.state.allTagStatusGoodObj[row.TagFullName]|| $store.state.allTagStatusGoodObj[row.TagFullName]==0? $store.state.allTagStatusGoodObj[row.TagFullName]:'-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
        </el-table-column>
        <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" align="center" width="100">
          <template #default="{row}">
            <div class="edit-row">
              <el-tooltip effect="dark" :content="$t('UI.Ctl_DeviceTag_Trend_Title')" placement="top">
                <el-button circle class="itemBtn" icon="el-icon-data-line" @click="drawRow(row)"></el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!--点位 趋势图 -->
    <el-dialog draggable class="dialog-medium" :title="$t('UI.Ctl_DeviceTag_Trend_Title')" v-model="editVisibleEchart" :append-to-body="true" :close-on-click-modal="false">
      <div style="display:flex;padding-left:50px">
        <div style="width:400px;margin-right:10px">
          <el-date-picker v-model="searchDataChart.DataRangeChart" value-format="YYYY-MM-DD HH:mm:ss" type="daterange" format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('UI.Ctl_DeviceTag_To_Title')" :start-placeholder="$t('UI.Ctl_DeviceTag_StartDate_Title')" :end-placeholder="$t('UI.Ctl_DeviceTag_EndDate_Title')" :clearable="false">
          </el-date-picker>
        </div>
        <div>
          <el-button type="primary" @click="loadCharts">{{$t('UI.Func_Search_Title')}}</el-button>
        </div>
      </div>
      <div id="echarts_c1" v-show="chartData.length>0" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 300px" v-loading="loadingChart">
      </div>
      <div v-loading="loadingChart" v-show="chartData.length==0" style="position: relative;height: 300px;display: flex;justify-content: center;align-items: center;">{{$t('UI.Ctl_NoData_Title')}}</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisibleEchart = false" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
let echarts = require('echarts')
import bus from "@/assets/js/bus"
export default {
  name: "",
  data() {
    return {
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
    };
  },
  props: {
    DeviceId: {},
    DeviceTagType: {},
    // allTagValueGoodObj: {
    //   type: Object,
    //   default: function () {
    //     return {}
    //   }
    // },
    // allTagStatusGoodObj: {
    //   type: Object,
    //   default: function () {
    //     return {}
    //   }
    // },
    // allTagTimeGoodObj: {
    //   type: Object,
    //   default: function () {
    //     return {}
    //   }
    // },
    ValueTypeList: {
      type: Array,
      default: function () {
        return []
      }
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {},
  methods: {
    getValueType(id) {
      let obj = this.ValueTypeList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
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
            let result = JSON.parse(res.data).Collection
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
          let result = JSON.parse(res.data)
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
                  name: this.$t('UI.Ctl_DeviceTag_TagValue_Title'),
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
            // 使用刚指定的配置项和数据显示图表。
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
