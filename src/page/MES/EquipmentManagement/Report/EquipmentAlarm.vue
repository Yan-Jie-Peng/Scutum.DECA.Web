<template>
  <div class="container" v-loading="loading">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn " style="display:flex;justify-content: space-between;">
        <el-button @click="exportExcel">{{ $t('UI.导出') }}</el-button>
        <el-row class="t-search-container" style="flex-wrap:nowrap">
          <!-- <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.WorkCenterId" placeholder="生产中心" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName"></newOption>
          </div> -->

          <div style="margin-right:8px;width:342px">
            <el-date-picker style="width" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EqId" :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EqId" label="EqName"></newOption>
          </div>
          <!-- <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
          </div> -->

          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>
    <!-- <el-container :style="{height: $store.state.maxTableHeight+52+'px' ,'margin-top':'10px'}">
      <el-aside width="100%" style="box-sizing:border-box"> -->

    <!-- <div style="overflow:auto" v-show="!loading"> -->
    <div class="table-main" :style="{ height: $store.state.maxTableHeight+30 + 'px' }">
      <el-table :data="tableData" border :empty-text="$t('UI.没有数据')" :height=" $store.state.maxTableHeight+ 30" :highlight-current-row="true">
        <el-table-column :label="$t('UI.序号')">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <!-- <el-table-column prop="WorkCenterName" label="生产中心">
              </el-table-column> -->
        <el-table-column prop="EqCode" :label="$t('UI.设备编码')">
        </el-table-column>
        <el-table-column prop="EqName" :label="$t('UI.设备名称')">
        </el-table-column>
        <el-table-column prop="AlarmMsg" :label="$t('UI.报警信息')">
        </el-table-column>
        <el-table-column prop="StartTime" :label="$t('UI.开始时间')" :formatter="DateTimeFormatHMS" width="180">
        </el-table-column>
        <el-table-column prop="EndTime" :label="$t('UI.结束时间')" :formatter="DateTimeFormatHMS" width="180">
        </el-table-column>
      </el-table>
    </div>
    <!-- </div> -->
    <!-- <div class="pagination">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
        </div> -->
    <!-- </el-aside> -->
    <!-- <el-main v-loading="loadingCurrent" style="padding-right:0">
        <div class="report-container" style="margin-bottom:10px">
          <div id="echarts_c0" style="width:100%;height:100%"></div>
        </div>
        <div class="report-container">
          <div id="echarts_c1" style="width:100%;height:100%"></div>
        </div>
      </el-main> -->
    <!-- </el-container> -->
  </div>
</template>

<script>
let echarts = require('echarts')
export default {
  name: 'EquipmentAlarm',
  data() {
    return {
      optionData0: [
        {
          label: this.$t('UI.设备编码'),
          value: "EquipmentCode"
        },
        {
          label: this.$t('UI.设备名称'),
          value: "EquipmentName"
        }
      ],
      TotalCount: 0,
      loading: false,
      loadingCurrent: false,
      searchData: {
        optionValue: "EquipmentCode",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],
      EquipmentList: [],
      WorkCenterList: []
    }
  },
  created() { },
  computed: {},
  mounted() {
    let data0 = this.$moment()
      .add(-7, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment().format("YYYY-MM-DD");
    this.searchData.DataRange = [data0, data1];
    this.getData()
    // this.getWorkcenter()
    this.getEquipmentList()

  },
  methods: {
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getWorkcenter() {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
    },
    getEquipmentList() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/FactoryModel/GetEqList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.EquipmentList = result
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
    },
    changeSelect0() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      // this.inputSearch = this.$refs.newOptionInput1.inputSearch;
      // //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      this.loading = true;
      let url = "/api/EqReport/getEqAlarmInfo?startDateTime=" + this.searchData.DataRange[0] + "&endDateTime=" + this.searchData.DataRange[1]

      if (this.searchData.EqId) {
        url = url + "&EqId=" + this.searchData.EqId
      }
      this.$http
        .post(url)
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // console.log(result)
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection

          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    setChart1() {
      echarts.init(document.getElementById("echarts_c0")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_c0'));
      let option = {
        tooltip: {
          trigger: 'item',
        },
        grid: {
          top: 20,
          left: 10,
          right: 10,
          bottom: 5,
          containLabel: true
        },
        legend: {
          orient: 'vertical',
          right: '5%',
          top: 'center'
        },
        series: [
          {
            type: 'pie',
            radius: '70%',
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center'
            },
            data: [{
              value: 30, name: this.$t('UI.设备')
            }, {
              value: 20, name: this.$t('UI.质量')
            }, {
              value: 10, name: this.$t('UI.物料')
            }, {
              value: 2, name: this.$t('UI.工艺')
            }, {
              value: 10, name: this.$t('UI.人员')
            }]
          }
        ]
      };
      myChart.setOption(option);
      window.addEventListener("resize", function () {
        myChart.resize();
      });
    },
    setChart2() {
      let arrX = ["2024/12/01", "2024/12/02", "2024/12/03", "2024/12/04", "2024/12/05", "2024/12/06"]
      let arrY = [2, 4, 3, 4, 2, 5, 4,]
      echarts.init(document.getElementById("echarts_c1")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_c1'));
      let option = {
        grid: {
          top: 20,
          left: 10,
          right: 10,
          bottom: 5,
          containLabel: true
        },

        legend: {},
        tooltip: {
          trigger: 'axis',
        },

        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: arrX,
          splitLine: {
            show: true, // 显示网格线
            lineStyle: {
              // 网格线的样式
              color: 'rgba(0,0,0,0.1)', // 颜色
              // type: 'dashed' // 线型
            }
          }
        },
        yAxis: {
          type: 'value',

          splitLine: {
            show: true, // 显示网格线
            lineStyle: {
              // 网格线的样式
              color: 'rgba(0,0,0,0.1)', // 颜色
              // type: 'dashed' // 线型
            }
          }
        },
        series: [
          {
            data: arrY,
            type: 'line',
            symbol: 'none',
            smooth: true,
            lineStyle: {
              color: "rgba(218,71,103,1)"
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {
                    offset: 0,
                    color: 'rgba(218,71,103,1)', // 0% 处的颜色
                  },
                  {
                    offset: 1,
                    color: 'rgba(218,71,103,0.3)', // 100% 处的颜色
                  },
                ],
                false)
            }
          }
        ]
      };
      myChart.setOption(option);
      window.addEventListener("resize", function () {
        myChart.resize();
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },

    //导出
    exportExcel() {
      var doc = this;
      var result = this.tableData
      let arr0 = ["EqName", "EqCode", "AlarmMsg", "StartTime", "EndTime"]//////
      var aoa = [
        [this.$t('UI.设备名称'), this.$t('UI.设备编码'), this.$t('UI.报警信息'), this.$t('UI.报警时间')],
      ];
      for (var i = 0; i < result.length; i++) {
        let arr = []
        for (let j = 0; j < arr0.length; j++) {
          if (arr0[j] == "StartTime" || arr0[j] == "EndTime") {
            result[i][arr0[j]] = this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD HH:mm:ss")
          }
          arr.push(result[i][arr0[j]])
        }
        aoa.push(arr)
      }
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelNmae = this.$t('UI.设备报警记录') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
      this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
      this.$message.success(this.$t('UI.导出成功'))
    },
  },
}
</script>
<style scoped>
>>> .el-divider__text {
  color: #333333;
}
>>> .el-main {
  padding-top: 0;
}
.report-container {
  position: relative;
  width: 100%;
  height: calc((100% - 10px) / 2);
  padding: 20px 16px;
  box-sizing: border-box;
  border: 1px solid #e5e8ed;
}
</style>
