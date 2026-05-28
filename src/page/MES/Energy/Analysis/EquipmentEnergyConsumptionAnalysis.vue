<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" :shortcuts="shortcuts">
              </el-date-picker>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.能效参数')" clearable v-model="searchData.ParamId">
                <el-option v-for="item in ParamList" :key="item.ParamId" :value="item.ParamId" :label="item.ParamName"></el-option>
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.设备')" multiple clearable v-model="searchData.EqIDs">
                <el-option v-for="item in EqList" :key="item.EqId" :value="item.EqId" :label="item.EqName"></el-option>
              </el-select>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
            <el-button style="margin-left:10px" @click="resetSearch">{{ $t('UI.重置') }}</el-button>
          </el-row>
        </div>
      </div>
      <div class="table-main" style="height:calc(100% - 30px)">
        <el-row style="height:calc(100% - 380px)">
          <el-col :span="12">
            <div id="chart_1" style="width:100%;height:100%">
            </div>
          </el-col>
          <el-col :span="12">
            <div id="chart_2" style="width:100%;height:100%">
            </div>
          </el-col>
        </el-row>
        <el-row style="height:380px">
          <el-table height="380" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" show-summary>
            <el-table-column prop="Date" :label="$t('UI.日期')" width="200" class-name="class-name1">
            </el-table-column>
            <el-table-column :label="item.EqName" class-name="class-name1" v-for="item,index in EqTableList" :key="index">
              <el-table-column :label="$t('UI.电气比')" min-width="80" class-name="class-name1">
                <template #default="{row}">{{row.EqList.find(a=>{return a.EqName==item.EqName}).value}}</template>
              </el-table-column>
              <el-table-column :label="$t('UI.投入')" min-width="80" class-name="class-name1">
                <template #default="{row}">{{row.EqList.find(a=>{return a.EqName==item.EqName}).value1}}</template>
              </el-table-column>
              <el-table-column :label="$t('UI.产出')" min-width="80" class-name="class-name1">
                <template #default="{row}">{{row.EqList.find(a=>{return a.EqName==item.EqName}).value2}}</template>
              </el-table-column>
            </el-table-column>
          </el-table>
        </el-row>
      </div>

    </div>

  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "EquipmentEqPerformance",
  data() {
    return {
      suffix: 'Eq:EquipmentEqPerformance:',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "0",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [this.$moment().add(-9, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      tableData: [{
        Date: "12.05", EqList: [{ EqName: "1#", value1: 1, value2: 11, value2: 111 }, { EqName: "2#", value1: 1, value2: 11, value2: 111 }]
      }, {
        Date: "12.06", EqList: [{ EqName: "1#", value1: 1, value2: 11, value2: 111 }, { EqName: "2#", value1: 1, value2: 11, value2: 111 }]
      }, {
        Date: "12.07", EqList: [{ EqName: "1#", value1: 1, value2: 11, value2: 111 }, { EqName: "2#", value1: 1, value2: 11, value2: 111 }]
      }, {
        Date: "12.08", EqList: [{ EqName: "1#", value1: 1, value2: 11, value2: 111 }, { EqName: "2#", value1: 1, value2: 11, value2: 111 }]
      }, {
        Date: "12.09", EqList: [{ EqName: "1#", value1: 1, value2: 11, value2: 111 }, { EqName: "2#", value1: 1, value2: 11, value2: 111 }]
      }],
      EqTableList: [{ EqName: "1#" }, { EqName: "2#" }],
      editVisible: false,
      EqList: [],
      ParamList: [],
      currentTab: "7d",
      tableDate: [],
      shortcuts: [],
    };
  },
  created() { },
  components: {},
  async mounted() {
    await this.InitEqList()
    if (this.EqList.length > 0) {
      this.getData();
    }
    let doc = this
    const quarter = Math.floor((doc.$moment().month() + 1) / 3)//当前季度
    const firstDayOfQuarter = doc.$moment().quarter(quarter).startOf('quarter');//本季度第一天
    const lastDayOfQuarter = doc.$moment().quarter(quarter).endOf('quarter');//本季度最后一天
    this.shortcuts = [
      {
        text: this.$t('UI.今日'),
        value: function () {
          return [doc.$moment().format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本周'),
        value: function () {
          return [doc.$moment().locale('zh-cn').startOf("week").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本月'),
        value: function () {
          return [doc.$moment().startOf("month").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.当季'),
        value: function () {
          return [firstDayOfQuarter, lastDayOfQuarter]
        }
      },
      {
        text: this.$t('UI.当年'),
        value: function () {
          return [doc.$moment().startOf("year").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
    ]
  },
  methods: {

    InitEqList: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetEqList";
        var sortFilter = {}
        var filter = [];
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.EqList = JSON.parse(res.data).Collection;
            if (doc.EqList.length > 0) {
              this.searchData.EqIDs = doc.EqList.map(a => { return a.EqId })
            } else {
              this.searchData.EqIDs = []
            }
            resolve()
          }
        });
      })
    },
    resetSearch() {
      this.searchData = {
        EqIDs: this.EqList.length > 0 ? this.EqList.map(a => { return a.EqId }) : [],
        ParamId: "",
        DataRangeList: [this.$moment().add(-9, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      }
    },
    //搜索
    refreshSearch() {
      this.getData();
    },
    toSearch(v1, v2) {
      this.getData();
    },
    getData() {
      if (this.EqList.length == 0) {
        this.$message.warning(this.$t('UI.没有设备'))
        return
      }
      this.$nextTick(() => {
        this.setChart1()
        this.setChart2()
      })
    },
    setChart1() {
      let date = this.tableData.map(a => { return a.Date })
      let series = []
      this.EqList.forEach((item, index) => {
        let obj = {
          name: item.EqName,
          data: [1, 1, 1, 1, 1],
          type: 'line',
          smooth: true
        }
        series.push(obj)
      })
      let option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['1#', '2#']
        },
        xAxis: {
          type: 'category',
          data: date
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          name: "1#",
          data: [1, 1, 1, 1, 1],
          type: 'line',
          smooth: true
        }, {
          name: "2#",
          data: [0.5, 0.5, 0.5, 0.5, 0.5],
          type: 'line',
          smooth: true
        }]
      };
      echarts.init(document.getElementById("chart_1")).dispose();
      let myChart = echarts.init(document.getElementById("chart_1"));
      myChart.setOption(option);
    },
    setChart2() {

      let date = this.tableData.map(a => { return a.Date })
      let option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: [this.$t('UI.总投入'), this.$t('UI.总产出')]
        },
        xAxis: [
          {
            type: 'category',
            axisTick: {
              show: false
            },
            data: date
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: this.$t('UI.总产出'),
            type: 'bar',
            stack: 'Total',
            label: {
              show: true, position: 'top'
            },
            emphasis: {
              focus: 'series'
            },
            data: [320, 302, 341, 374, 390]
          },
          {
            name: this.$t('UI.总投入'),
            type: 'bar',
            stack: 'Total',
            label: {
              show: true,
              position: 'bottom'
            },
            emphasis: {
              focus: 'series'
            },
            data: [-120, -132, -101, -134, -190]
          }
        ]
      };
      echarts.init(document.getElementById("chart_2")).dispose();
      let myChart = echarts.init(document.getElementById("chart_2"));
      myChart.setOption(option);
    },

    getValue0(value, num) {
      return parseFloat((value * num).toFixed(2))
    },
    getDatesInRange(start, end) {
      let dates = [];
      let currentDate = start.startOf('day');

      while (currentDate.isSameOrBefore(end)) {
        dates.push(this.$moment(currentDate.clone()).format("YYYY-MM-DD"));
        currentDate.add(1, 'days');
      }

      return dates;
    },
  }
};
</script>
<style scoped>
</style>
