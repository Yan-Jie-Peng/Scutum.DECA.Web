<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button>{{ $t('UI.导出') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" :shortcuts="shortcuts">
              </el-date-picker>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.班次')" clearable v-model="searchData.WorkShiftId">
                <el-option v-for="item in WorkShiftList" :key="item.WorkShiftId" :value="item.WorkShiftId" :label="item.WorkShiftName"></el-option>
              </el-select>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight+58 + 'px' }">
        <el-table v-if="EnergyList.length>0&&WorkShiftList.length>0" :height="$store.state.maxTableHeight+58" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" :span-method="objectSpanMethod" show-summary>
          <el-table-column prop="Date" :label="$t('UI.日期')" width="200" class-name="class-name1">
          </el-table-column>
          <el-table-column prop="WorkShiftName" :label="$t('UI.班次')" width="200" class-name="class-name1">
          </el-table-column>
          <el-table-column :label="item.EnergyName" v-for="(item,index) in EnergyList" :key="index">
            <el-table-column :prop="item.EnergyCode" :label="'能耗('+item.EnergyUnitName+')'" min-width="80" class-name="class-name1">
            </el-table-column>
            <el-table-column label="成本(¥)" min-width="80" class-name="class-name1">
            </el-table-column>
            <el-table-column :prop="item.EnergyCode+'-2'" label="碳排放(m³)" min-width="80" class-name="class-name1">
            </el-table-column>
            <el-table-column :prop="item.EnergyCode+'-1'" label="标煤(t)" min-width="80" class-name="class-name1">
            </el-table-column>
          </el-table-column>

        </el-table>
        <div v-else style="font-size:14px;height:100%;display:flex;align-items:center;justify-content:center">{{ $t('UI.暂无数据') }}</div>
      </div>

    </div>

  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "AreaEnergyPerformance",
  data() {
    return {
      suffix: 'Energy:AreaEnergyPerformance:',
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
      tableData: [],
      editVisible: false,
      WorkShiftList: [],
      EnergyList: [],
      currentTab: "7d",
      tableDate: [],
      shortcuts: [],
    };
  },
  created() { },
  components: {},
  async mounted() {
    await this.InitEnergyList()
    await this.getWorkShift()
    if (this.EnergyList.length > 0) {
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

    InitEnergyList: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/EnergyMgmt/GetEnergyList";
        var sortFilter = {}
        var filter = [];
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.EnergyList = JSON.parse(res.data).Collection;
            if (doc.EnergyList.length > 0) {
              this.searchData.EnergyId = doc.EnergyList[0].EnergyId
            }
            resolve()
          }
        });
      })
    },
    getWorkShift() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/MasterData/GetWorkShiftList";
        var filter = {};
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            doc.WorkShiftList = JSON.parse(res.data).Collection;
          }
          resolve()
        });
      })

    },
    objectSpanMethod({
      row,
      column,
      rowIndex,
      columnIndex,
    }) {
      if (columnIndex === 0) {
        let Num;
        if (this.searchData.WorkShiftId) {
          Num = 1
        } else {
          Num = this.WorkShiftList.length
        }
        if (rowIndex % Num === 0) {
          return {
            rowspan: Num,
            colspan: 1,
          }
        } else {
          return {
            rowspan: 0,
            colspan: 0,
          }
        }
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
      if (this.EnergyList.length == 0) {
        this.$message.warning(this.$t('UI.没有能源介质'))
        return
      }
      const datesInRange = this.getDatesInRange(this.$moment(this.searchData.DataRangeList[0]), this.$moment(this.searchData.DataRangeList[1]));
      let tableData = []
      let arrWorkShift = []
      if (this.searchData.WorkShiftId) {
        arrWorkShift = this.WorkShiftList.filter(a => {
          return a.WorkShiftId == this.searchData.WorkShiftId
        })
      } else {
        arrWorkShift = this.WorkShiftList
      }
      datesInRange.forEach(item1 => {
        arrWorkShift.forEach(item2 => {
          let obj = {
            Date: item1,
            WorkShiftId: item2.WorkShiftId,
            WorkShiftName: item2.WorkShiftName,
          }
          this.EnergyList.forEach(item3 => {
            obj[item3.EnergyCode] = ""
          })
          tableData.push(obj)
        })
      })
      this.tableData = tableData.sort((a, b) => {
        return (new Date(b.Date)).getTime() - (new Date(a.Date)).getTime()
      })
      this.EnergyList.forEach(item => {
        let value1 = item.ThermalExchangeRate //标煤系数
        let value2 = item.Co2eqExchageRate //碳排放系数
        let url1 = "/api/EnergyReport/GetWorkShiftConsumption?energyId=" + item.EnergyId + "&startDate=" + this.searchData.DataRangeList[0] + "&endDate=" + this.searchData.DataRangeList[1]
        if (this.searchData.WorkShiftId) {
          url1 = url1 + "&workShiftId=" + this.searchData.WorkShiftId
        }
        // this.$http.post(url1, "").then(res => {
        //   if (res.status == 200) {
        // let result = JSON.parse(res.data)
        let result = [{ "Date": "2025-11-30", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 139 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 345 },] }, { "Date": "2025-12-01", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 184 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 455 },] }, { "Date": "2025-12-02", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 492 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 370 },] }, { "Date": "2025-12-03", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 295 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 108 },] }, { "Date": "2025-12-04", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 169 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 267 },] }, { "Date": "2025-12-05", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 201 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 223 },] }, { "Date": "2025-12-06", "workShiftConsumptions": [{ "WorkShiftId": 1, "WorkShiftName": this.$t('UI.白班'), "Consumption": 409 }, { "WorkShiftId": 4, "WorkShiftName": this.$t('UI.小夜班'), "Consumption": 331 },] }]
        this.tableData.forEach(item1 => {
          result.forEach(item2 => {
            if (item1.Date == item2.Date) {
              item2.workShiftConsumptions.forEach(item3 => {
                if (item1.WorkShiftId == item3.WorkShiftId) {
                  item1[item.EnergyCode] = item3.Consumption
                  item1[item.EnergyCode + '-1'] = this.getValue0(item3.Consumption, value1)//标煤
                  item1[item.EnergyCode + '-2'] = this.getValue0(item3.Consumption, value2)//碳排放
                }
              })
            }

          })
        })
        //   } else {
        //     let str = this.resMessage(res);
        //     this.$message.error(str);
        //   }
        // });

      })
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
.tab-out {
  display: flex;
}
.tab-item {
  padding: 0 10px;
  line-height: 26px;
  border: 1px solid #adb0b8;
  border-radius: 2px;
  margin-right: 10px;
  font-size: 12px;
  cursor: pointer;
}
.tab-item:last-child {
  margin-right: 0;
}
.current-tab {
  background: var(--color-theme2);
  border-color: var(--color-theme2);
  color: #ffffff;
}
</style>
