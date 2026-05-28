<template>
  <div class="container" v-loading="loading">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn " style="display:flex;justify-content: space-between;">
        <div></div>
        <el-row class="t-search-container" style="flex-wrap:nowrap">
          <div style="margin-right:8px;width:342px">
            <el-date-picker style="width" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>
          <div class="t-search-out2">
            <!-- <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput> -->
            <!-- <newOption v-model="searchData.EqId"  placeholder="设备" :optionData="EquipmentList" value="EqId" label="EqName"></newOption> -->
            <el-select v-model="searchData.EqId" filterable :placeholder="$t('UI.设备')" clearable>
              <el-option v-for="(item,index) in EquipmentList" :key="item.EqId" :value="item.EqId" :label="item.EqName">
              </el-option>
            </el-select>
          </div>

          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>
    <el-container :style="{height: $store.state.maxTableHeight+52+'px' ,'margin-top':'10px'}">
      <el-main v-loading="loadingCurrent" style="padding-right:0;padding-left:0;display:flex;justify-content:space-between">
        <div class="report-container">
          <div class="report-title">{{ $t('UI.设备日能耗趋势') }}</div>
          <div id="echarts_c0" style="width:100%;height:calc(100% - 20px)"></div>
        </div>
        <div class="report-container">
          <div class="report-title">{{ $t('UI.设备产品能耗趋势') }}</div>
          <div id="echarts_c1" style="width:100%;height:calc(100% - 20px)"></div>
        </div>
      </el-main>
      <el-footer height="50%" style="box-sizing:border-box;padding-right:0;padding-left:0;">
        <div style="overflow:auto" v-show="!loading">
          <div class="table-main" :style="{ height: $store.state.maxTableHeight/2 +'px' ,'margin-top':0,'border-bottom':'1px solid #e5e8ed'}">
            <el-table :data="tableData" border :empty-text="$t('UI.没有数据')" :height=" $store.state.maxTableHeight/2" :highlight-current-row="true">
              <el-table-column prop="Date" :label="$t('UI.日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="EqName" :label="$t('UI.设备名称')">
              </el-table-column>
              <el-table-column prop="CycleCount" :label="$t('UI.产量（模数）')">
              </el-table-column>
              <el-table-column prop="EnergyConsume" :label="$t('UI.总能耗（KWH）')">
              </el-table-column>
              <el-table-column prop="AvgEnergyConsume" label="平均能耗（KWH/模）">
              </el-table-column>
              <el-table-column :label="$t('UI.操作')" width="100px">
                <template #default="{row}">
                  <div class="edit-row">
                    <div @click="drawRow(row)" class="el-button el-button--primary el-button--small">{{ $t('UI.查看') }}</div>
                    <!-- <el-button circle class="itemBtn" icon="el-icon-data-line" @click="drawRow(row)"></el-button> -->
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <!-- <div class="pagination">
  <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
</div> -->
      </el-footer>
    </el-container>
    <!-- 趋势图 -->
    <el-dialog draggable class="dialog-medium" :title="$t('UI.24小时能耗趋势')" v-model="editVisibleEchart" :append-to-body="true" :close-on-click-modal="false">
      <div class="charts" style="height:300px" v-loading="loadingChart">
        <div id="echarts_c2" v-show="chartData.length>0" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 300px">
        </div>
        <div v-show="chartData.length==0&&!loadingChart" style="position: relative;height: 300px;display: flex;justify-content: center;align-items: center;">{{$t('UI.暂无数据')}}</div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisibleEchart = false" class="dialog-footer-cancel">{{$t('UI.取消')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
let echarts = require('echarts')
export default {
  name: 'EquipmentEnergyRecord',
  data() {
    return {
      editVisibleEchart: false,
      loadingChart: false,
      drawTagName: "",
      searchDataChart: {
        DataRangeChart: []
      },
      chartData: [],
      optionData0: [
        {
          label: this.$t('UI.设备编码'),
          value: "EquipmentCode"
        },
        {
          label: this.$t('UI.设备名称'),
          value: "EqName"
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
      optionLine: {
        grid: {
          top: 20,
          left: 10,
          right: 40,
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
          data: [],//arrX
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
            data: [],//arrY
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
      }
    }
  },
  created() { },
  computed: {},
  mounted() {
    let data0 = this.$moment()
      .add(-6, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment().format("YYYY-MM-DD");
    this.searchData.DataRange = [data0, data1];
    this.getData()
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
      let url = "/api/EquipmentReport/GetEnergyStatisticList?startDate=" + this.searchData.DataRange[0] + "&endDate=" + this.searchData.DataRange[1]
      if (this.searchData.EqId) {
        url = url + "&EqId=" + this.searchData.EqId
      }

      this.$http
        .get(url)
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // result[0].CycleCount = 10
            // result[0].EnergyConsume = 20

            // result[1].CycleCount = 30
            // result[1].EnergyConsume = 50

            this.tableData = result
            this.setChart1()
            this.setChart2()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    //两个日期之间的所有日期
    enumerateDaysBetweenDates(startDate, endDate) { // 假定你已经保证了startDate 小于endDate，且二者不相等
      let daysList = [];
      let SDate = this.$moment(startDate);
      let EDate = this.$moment(endDate);
      let xt;
      daysList.push(SDate.format("YYYY/MM/DD"));
      while (SDate.add(1, "days").isBefore(EDate)) {  // 注意这里add方法处理后SDate对象已经改变。      
        daysList.push(SDate.format("YYYY/MM/DD"));
      }
      daysList.push(EDate.format("YYYY/MM/DD"));
      return daysList;
    },
    setChart1() {
      let arrX = this.enumerateDaysBetweenDates(this.searchData.DataRange[0], this.searchData.DataRange[1])
      let arrY = []
      arrX.forEach(a => {
        let arr = this.tableData.filter(b => {
          return this.$moment(b.Date).format("YYYY/MM/DD") == a
        })
        let num = 0
        arr.forEach(a => {
          num = num + a.EnergyConsume
        })
        arrY.push(num)
      })
      echarts.init(document.getElementById("echarts_c0")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_c0'));
      let option = JSON.parse(JSON.stringify(this.optionLine))
      option.xAxis.data = arrX
      option.series[0].data = arrY
      myChart.setOption(option);
      window.addEventListener("resize", function () {
        myChart.resize();
      });
    },
    setChart2() {

      let arrX = this.enumerateDaysBetweenDates(this.searchData.DataRange[0], this.searchData.DataRange[1])
      let arrY = []
      arrX.forEach(a => {
        let arr = this.tableData.filter(b => {
          return this.$moment(b.Date).format("YYYY/MM/DD") == a
        })
        let num0 = 0//总产量（模数
        let num1 = 0//总能耗
        arr.forEach(a => {
          if (a.CycleCount > 0) {
            num0 = num0 + a.CycleCount
            num1 = num1 + a.EnergyConsume
          }
        })
        let avg = num0 == 0 ? 0 : parseFloat((num1 / num0).toFixed(2))
        arrY.push(avg)
      })
      echarts.init(document.getElementById("echarts_c1")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_c1'));
      let option = JSON.parse(JSON.stringify(this.optionLine))
      option.xAxis.data = arrX
      option.series[0].data = arrY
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
      let arr0 = ["WorkCenterName", "EqName", "EqName", "RequestType", "RequestTime"]//////
      var aoa = [
        [this.$t('UI.生产中心'), this.$t('UI.设备名称'), this.$t('UI.设备编码'), this.$t('UI.报警类型'), this.$t('UI.报警时间')],
      ];
      for (var i = 0; i < result.length; i++) {
        let arr = []
        for (let j = 0; j < arr0.length; j++) {
          if (arr0[j] == "RequestTime") {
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

    // 画趋势图
    drawRow(row) {
      this.drawTagName = row.EqName
      this.searchDataChart = {
        EqId: row.EqId,
        Date: row.Date
      }
      this.editVisibleEchart = true
      this.loadCharts()
    },
    loadCharts() {
      this.loadingChart = true
      this.$http.get('/api/EquipmentReport/GetEnergyStatisticDetail?EqId=' + this.searchDataChart.EqId + "&startDate=" + this.searchDataChart.Date + "&endDate=" + this.searchDataChart.Date).then(res => {
        this.loadingChart = false
        // this.$emit('startS')
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          // result = [{
          //   Date: '2025-04-10 01:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 02:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 03:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 04:00:00',
          //   EnergyConsume: 0,
          // }, {
          //   Date: '2025-04-10 05:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 01:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 02:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 03:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 04:00:00',
          //   EnergyConsume: 0,
          // }, {
          //   Date: '2025-04-10 05:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 01:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 02:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 03:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 04:00:00',
          //   EnergyConsume: 0,
          // }, {
          //   Date: '2025-04-10 05:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 01:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 02:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 03:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 04:00:00',
          //   EnergyConsume: 0,
          // }, {
          //   Date: '2025-04-10 05:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 01:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 02:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 03:00:00',
          //   EnergyConsume: 10,
          // }, {
          //   Date: '2025-04-10 04:00:00',
          //   EnergyConsume: 0,
          // }]
          this.chartData = result
          // console.log(this.chartData)
          if (result.length == 0) {
            return
          }
          var xData = [];
          var qty = [];
          result.forEach(a => {
            xData.push(this.$moment(a.Date).format('HH'))
            qty.push(a.EnergyConsume)
          })
          let all1 = 0
          qty.forEach(a => {
            all1 = all1 + a
          })
          let Average1 = xData.length == 0 ? 0 : parseFloat((all1 / xData.length).toFixed(1))

          this.$nextTick(function () {
            echarts.init(document.getElementById("echarts_c2")).dispose();
            let myChart = echarts.init(document.getElementById('echarts_c2'));
            let option = {
              color: ['#3398DB'],
              tooltip: {
                trigger: 'item',
                axisPointer: {            // 坐标轴指示器，坐标轴触发有效
                  type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
                },
              },
              grid: {
                left: 20,
                right: 20,
                bottom: 10,
                top: 10,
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
              // dataZoom: [
              //   {
              //     type: 'slider',
              //     xAxisIndex: 0,
              //     filterMode: 'none'
              //   },
              // ],
              series: [
                {
                  type: 'bar',
                  itemStyle: {  /*颜色*/
                    normal: {
                      color: 'rgba(87,178,240,0.5)'
                    }
                  },
                  data: qty,
                  markLine: {
                    symbol: [], //箭头
                    silent: true,
                    lineStyle: {
                      type: 'solid'
                    },
                    data: [{
                      yAxis: [Average1],
                      lineStyle: {
                        width: 1.656,
                        color: 'rgba(58,77,233,0.6)'
                      },
                      label: {
                        show: true,
                        color: 'rgba(58,77,233,0.6)',
                        fontSize: '11',
                      }
                    }]
                  },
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
  height: 100%;
  width: calc((100% - 10px) / 2);
  padding: 20px 0 20px 16px;
  box-sizing: border-box;
  border: 1px solid #e5e8ed;
}
.report-title {
  font-size: 14px;
  line-height: 20px;
}
</style>
