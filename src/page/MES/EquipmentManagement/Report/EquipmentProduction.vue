<template>
  <div class="container">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn " style="display:flex;justify-content: space-between;">
        <el-button @click="exportExcel">{{ $t('UI.导出') }}</el-button>
        <el-row class="t-search-container" style="flex-wrap:nowrap">
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.DigitalEntityTypeId" :placeholder="$t('UI.设备类型')" :optionData="DigitalEntityTypeList" value="DigitalEntityTypeId" label="DigitalEntityTypeName" :isClear="false"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false"></newOption>
          </div>
          <div style="margin-right:8px;width:342px">
            <el-date-picker style="width" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>
          <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
          </div>

          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>
    <el-container :style="{height: $store.state.maxTableHeight+52+'px' ,'margin-top':'10px'}">
      <el-aside width="50%" style="box-sizing:border-box">

        <div>
          <div class="table-main" :style="{ height: $store.state.maxTableHeight-30 +'px' ,'margin-top':0,'border-bottom':'1px solid #e5e8ed'}">
            <el-table :data="tableData" border :empty-text="$t('UI.没有数据')" :height=" $store.state.maxTableHeight-30" :row-style="rowStyle" @row-click="ClickItem" v-loading="loading">
              <el-table-column :label="$t('UI.序号')">
                <template #default="{$index}">{{ $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')">
              </el-table-column>
              <el-table-column prop="EqName" :label="$t('UI.设备名称')">
              </el-table-column>
              <el-table-column prop="EqCode" :label="$t('UI.设备编码')">
              </el-table-column>
              <!-- <el-table-column prop="RequestTime" label="日期" :formatter="DateTimeFormatHMS" width="180">
              </el-table-column> -->
              <!-- <el-table-column prop="RequestType" label="合模次数">
              </el-table-column> -->
            </el-table>
          </div>
        </div>
        <div class="pagination">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
        </div>
      </el-aside>
      <el-main v-loading="loadingCurrent" style="margin-bottom:10px;padding-right:0">
        <div class="report-container" style="margin-bottom:10px">
          <div id="echarts_c0" style="width:100%;height:100%"></div>
        </div>
        <div class="report-container">
          <div style="width:100%;height:100%">
            <div class="table-main" :style="{ height: $store.state.maxTableHeight/2-20 +'px' ,'margin-top':0}">
              <el-table :data="rightData" border :empty-text="$t('UI.没有数据')" :height=" $store.state.maxTableHeight/2-20" show-summary :summary-method="getSum">
                <el-table-column :label="$t('UI.序号')">
                  <template #default="{$index}">{{ $index + 1 }}</template>
                </el-table-column>
                <el-table-column prop="Day" :label="$t('UI.日期')" :formatter="DateTimeFormat">
                </el-table-column>
                <el-table-column prop="Qty" :label="$t('UI.数量')">
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-main>
    </el-container>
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
          value: "EqCode"
        },
        {
          label: this.$t('UI.设备名称'),
          value: "EqName"
        }
      ],
      rightData: [],
      TotalCount: 0,
      loading: false,
      loadingCurrent: false,
      searchData: {
        optionValue: "EqCode",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],
      EquipmentList: [],
      WorkCenterList: [],
      AreaList: [],
      DigitalEntityTypeList: [],
      EqId: "",
    }
  },
  created() { },
  computed: {},

  async mounted() {
    await this.getDigitalEntityTypes()
    await this.getArea()
    let data0 = this.$moment()
      .add(-30, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment().format("YYYY-MM-DD");
    this.searchData.DataRange = [data0, data1];
    if (this.DigitalEntityTypeList.length == 0 || this.WorkCenterList.length == 0) {
      return
    }
    this.getData()

  },
  methods: {

    getSum(params) {
      var data = params.data;
      var sums = [];
      var QuantitySum = 0;
      sums[0] = this.$t('UI.合计');
      for (var i = 0; i < data.length; i++) {
        QuantitySum += parseFloat(data[i].Qty);
      }
      sums[2] = parseFloat(QuantitySum.toFixed(2));
      return sums;
    },
    rowStyle(row, rowIndex) {
      if (this.EqId == row.row.EqId) {
        return 'background:rgb(122 116 172 / 30%) !important;cursor:pointer'
      } else {
        return 'cursor:pointer'
      }
    },
    ClickItem(item) {
      if (item.EqId != this.EqId) {
        this.EqId = item.EqId;
        this.getRight()
      }
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //设备类型
    getDigitalEntityTypes() {
      return new Promise(resolve => {
        let filter = {
          filterConditions: [{ "FieldName": "DigitalEntityBizType", "FieldValues": [1], "Operator": "Equals" }]
        }
        this.$http.post("/api/DigitalEntity/GetDigitalEntityTypeList", JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.DigitalEntityTypeList = result;
            if (result.length > 0) {
              this.searchData.DigitalEntityTypeId = this.DigitalEntityTypeList[0].DigitalEntityTypeId
            }
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },


    getArea() {
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'SiteId',
          FieldValues: [this.$store.state.defaultSiteId],
          Operator: 'equals'
        }],
        SortConditions: [{
          FieldName: 'AreaId',
          Operator: 'ASC'
        }]
      }
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetAreaList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.AreaList = JSON.parse(res.data).Collection;
            if (doc.AreaList.length > 0) {
              this.getWorkcenter().then(res => {
                resolve()
              })
            } else {
              resolve()
            }
          }
        });
      })
    },
    getWorkcenter() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        let AreaIDs = this.AreaList.map(a => {
          return a.AreaId
        })
        let sortFilter1 = {
          FilterConditions: [{
            FieldName: 'AreaId',
            FieldValues: AreaIDs,
            Operator: 'equals'
          }]
        }
        this.$http.post(url, JSON.stringify(sortFilter1)).then(res => {
          if (res.status == 200) {
            doc.WorkCenterList = JSON.parse(res.data).Collection;
            if (doc.WorkCenterList.length > 0) {
              this.searchData.WorkCenterId = this.WorkCenterList[0].WorkCenterId
            }
            resolve()
          }
        });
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
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      this.inputSearch = this.$refs.newOptionInput1.inputSearch;
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];

      filters.push({
        FieldName: "DigitalEntityTypeId",
        FieldValues: [this.searchData.DigitalEntityTypeId],
        Operator: "Equals"
      });
      if (
        this.searchData.WorkCenterId &&
        this.searchData.WorkCenterId != ""
      ) {
        filters.push({
          FieldName: "WorkCenterId",
          FieldValues: [this.searchData.WorkCenterId],
          Operator: "Equals"
        });
      }
      if (
        this.searchData.EqCode &&
        this.searchData.EqCode != ""
      ) {
        filters.push({
          FieldName: "EqCode",
          FieldValues: [this.searchData.EqCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.EqName &&
        this.searchData.EqName != ""
      ) {
        filters.push({
          FieldName: "EqName",
          FieldValues: [this.searchData.EqName],
          Operator: "Contains"
        });
      }
      // if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
      //   filters.push({ FieldName: 'RequestDateTime', FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
      //   filters.push({ FieldName: 'RequestDateTime', FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      // }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/FactoryModel/GetEqList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection
            if (this.tableData.length > 0) {
              this.EqId = this.tableData[0].EqId
            } else {
              this.EqId = ""
            }
            this.getRight()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    getRight() {
      if (!this.EqId) {
        return
      }
      this.loadingCurrent = true
      let url = "/api/orderPerformance/EqProductionOutPut?EqId=" + this.EqId + "&startDateTime=" + this.searchData.DataRange[0] + "&endDateTime=" + this.searchData.DataRange[1]
      this.$http.post(url).then(res => {
        this.loadingCurrent = false
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          if (result == null) {
            result = []
          }
          this.rightData = result.sort(function (a, b) {
            let dateA = new Date(a.Day)
            let dateB = new Date(b.Day)
            return dateB - dateA
          })
          this.setChart1()

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
      this.setChart1()

    },
    //生成随机颜色
    generateRandomColor() {
      const hexValues = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];
      let color = '#';
      for (let i = 0; i < 6; i++) {
        color += hexValues[Math.floor(Math.random() * hexValues.length)];
      }
      return color;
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
        let obj = this.rightData.find(b => {
          return this.$moment(b.Day).format("YYYY/MM/DD") == a
        })
        if (obj) {
          arrY.push(parseFloat(obj.Day))
        } else {
          arrY.push(0)
        }
      })
      echarts.init(document.getElementById("echarts_c0")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_c0'));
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
    handleSizeChange(val) {
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },

    //导出
    exportExcel() {
      var doc = this;
      var result = this.rightData
      let obj = this.tableData.find(a => {
        return a.EqId == this.EqId
      })
      if (!obj) {
        return
      }
      if (this.rightData.length == 0) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      let arr0 = ["WorkCenterName", "EqName", "EqCode", "Day", "Qty"]
      var aoa = [
        [this.$t('UI.生产中心'), this.$t('UI.设备名称'), this.$t('UI.设备编码'), this.$t('UI.日期'), this.$t('UI.数量')],
      ];
      for (var i = 0; i < result.length; i++) {
        let arr = []
        for (let j = 0; j < arr0.length; j++) {
          if (arr0[j] == "Date") {
            result[i][arr0[j]] = this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD")
          }
          if (arr0[j] == "WorkCenterName") {
            result[i][arr0[j]] = obj.WorkCenterName
          }
          if (arr0[j] == "EqName") {
            result[i][arr0[j]] = obj.EqName
          }
          if (arr0[j] == "EqCode") {
            result[i][arr0[j]] = obj.EqCode
          }
          arr.push(result[i][arr0[j]])
        }
        aoa.push(arr)
      }
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelNmae = this.$t('UI.设备生产统计') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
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
