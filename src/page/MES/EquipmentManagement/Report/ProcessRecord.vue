<template>
  <div class="container" v-loading="loading">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn " style="display:flex;justify-content: space-between;">
        <el-row>
          <el-button @click="exportExcel">{{ $t('UI.导出') }}</el-button>
          <el-button @click="changeShow">{{ $t('UI.切换') }}</el-button>
        </el-row>
        <el-row class="t-search-container" style="flex-wrap:nowrap">
          <div style="margin-right:8px;width:400px">
            <el-date-picker style="width" v-model="searchData.DataRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EquipmentId" :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EquipmentId" label="EquipmentName"></newOption>
          </div>

          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>

    <div style="overflow:auto">
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table v-if="shows&&showType==1" :data="ProcessDatas" border :empty-text="$t('UI.没有数据')" :show-header="ProcessDatas.length>0?true:false" :max-height=" $store.state.maxTableHeight" :highlight-current-row="true">
          <el-table-column label="" prop="" width="190px" align="center" class-name="class1">
            <template #default="scope">
              <div style="font-size: 14px;font-weight:normal;line-height:25px;height:25px;"> {{$moment(scope.row.CycleDateTime).format("YYYY/MM/DD HH:mm:ss")}}</div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.合模计数')" prop="" align="center" min-width="112px">
            <template #default="scope">
              <div> {{scope.row.CycleCount}}</div>
            </template>
          </el-table-column>
          <el-table-column :label="index+1+''" v-for="(item,index) in tableData" :key="index" align="center" min-width="112px">
            <template #header>
              <div style="line-height:40px"> {{item.EquipmentParamName}}</div>
            </template>
            <template #default="{row}">{{getValue1(row,item) }}</template>
          </el-table-column>

        </el-table>
        <el-table v-if="shows&&showType==2" :data="tableData" border :empty-text="$t('UI.没有数据')" :show-header="tableData.length>0?true:false" :max-height=" $store.state.maxTableHeight" :highlight-current-row="true">
          <el-table-column label="" prop="EquipmentParamName" min-width="110px" align="center">
          </el-table-column>

          <el-table-column :label="index+1+''" v-for="(item,index) in ProcessDatas" :key="index" align="center" min-width="112px">
            <template #header>
              <div class="header2"> {{$moment(item.CycleDateTime).format("YYYY/MM/DD")}}</div>
              <div class="header1" style="padding-bottom:2px"> {{$moment(item.CycleDateTime).format("HH:mm:ss")}}</div>
              <div class="header2"> {{item.CycleCount}}</div>
            </template>
            <template #default="{row}">{{getValue2(row,item) }}</template>
          </el-table-column>

        </el-table>
      </div>
    </div>
    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>

  </div>
</template>

<script>
let echarts = require('echarts')
let testData = require("./ProcessData.json")
let testData2 = require("./ProcessData2.json")
export default {
  name: 'ProcessRecord',
  data() {
    return {
      showType: 1,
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
      ProcessDatas: [],
      EquipmentList: [],
      shows: true,
    }
  },
  created() { },
  computed: {},
  async mounted() {
    if (localStorage.getItem('ProcessRecordShowType')) {
      this.showType = localStorage.getItem('ProcessRecordShowType')
    }
    let data0 = this.$moment().format("YYYY-MM-DD 00:00:00");
    let data1 = this.$moment().format("YYYY-MM-DD 23:59:59");
    this.searchData.DataRange = [data0, data1];
    await this.getEquipmentList()
    this.getData()

  },
  methods: {
    getValue1(row, item) {
      if (!row.ParamValues) {
        return
      }
      let obj = row.ParamValues.find(a => {
        return a.ParamCode == item.EquipmentParamCode
      })
      if (obj) {
        return obj.ParamValue
      }
    },
    getValue2(row, item) {
      if (!item.ParamValues) {
        return
      }
      let obj = item.ParamValues.find(a => {
        return a.ParamCode == row.EquipmentParamCode
      })
      if (obj) {
        return obj.ParamValue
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
    getEquipmentList() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/Equipment/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.EquipmentList = result
            if (result.length > 0) {
              this.searchData.EquipmentId = result[0].EquipmentId
            }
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
      if (!this.searchData.EquipmentId) {
        this.$message.warning(this.$t('UI.请选择查询设备'))
        return
      }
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
    changeShow() {
      this.showType = this.showType == 1 ? 2 : 1
      localStorage.setItem('ProcessRecordShowType', this.showType)
    },
    getData() {
      if (!this.searchData.EquipmentId) {
        return
      }
      // this.inputSearch = this.$refs.newOptionInput1.inputSearch;
      // //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      this.loading = true;
      let url = "/api/Equipment/GetProcessPagination?startDateTime=" + this.searchData.DataRange[0] + "&endDateTime=" + this.searchData.DataRange[1] + "&pageIndex=" + this.searchData.PageIndex + "&pageSize=" + this.searchData.PageSize

      if (this.searchData.EquipmentId) {
        url = url + "&EquipmentId=" + this.searchData.EquipmentId
      }
      this.$http
        .post(url)
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // if (this.searchData.EquipmentId == 28) {
            // result = testData/////
            // }
            // if (this.searchData.EquipmentId == 32) {
            //   result = testData2/////
            // }
            this.TotalCount = result.TotalCount;
            this.tableData = result.ProcessParams && result.ProcessParams.length > 0 && result.ProcessDatas && result.ProcessDatas.length > 0 ? result.ProcessParams : []
            this.ProcessDatas = result.ProcessDatas
            this.shows = false
            this.$nextTick(function () {
              this.shows = true
            })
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
      this.getData();
    },

    //导出
    exportExcel() {
      var doc = this;
      if (!this.searchData.EquipmentId) {
        return
      }
      let url = "/api/Equipment/GetProcessPagination?startDateTime=" + this.searchData.DataRange[0] + "&endDateTime=" + this.searchData.DataRange[1] + "&pageIndex=" + this.searchData.PageIndex + "&pageSize=" + this.searchData.PageSize

      if (this.searchData.EquipmentId) {
        url = url + "&EquipmentId=" + this.searchData.EquipmentId
      }
      this.$http
        .post(url)
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // result = testData/////
            if (this.showType == 1) {
              this.toDownPdf1(result)
            } else {
              this.toDownPdf2(result)
            }

          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        })
    },
    toDownPdf1(result) {
      let tableData = result.ProcessParams && result.ProcessParams.length > 0 && result.ProcessDatas && result.ProcessDatas.length > 0 ? result.ProcessParams : []
      if (tableData.length == 0) {
        this.$message.warning(this.$t('UI.没有数据可导出'))
        return
      }

      let ProcessDatas = result.ProcessDatas
      let header1 = ["", this.$t('UI.合模计数')]
      tableData.forEach(item => {
        header1.push(item.EquipmentParamName)
      })
      var aoa = [header1]
      ProcessDatas.forEach(item1 => {
        let arr1 = [this.$moment(item1.CycleDateTime).format("YYYY/MM/DD HH:mm:ss")]
        arr1.push(item1.CycleCount)
        tableData.forEach(item2 => {
          let obj = item1.ParamValues.find(a => {
            return a.ParamCode == item2.EquipmentParamCode
          })
          if (obj) {
            arr1.push(obj.ParamValue)
          } else {
            arr1.push("")
          }
        })
        aoa.push(arr1)
      })
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelNmae = this.$t('UI.成品工艺记录') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
      this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
      this.$message.success(this.$t('UI.导出成功'))
    },
    toDownPdf2(result) {
      let tableData = result.ProcessParams && result.ProcessParams.length > 0 && result.ProcessDatas && result.ProcessDatas.length > 0 ? result.ProcessParams : []
      if (tableData.length == 0) {
        this.$message.warning(this.$t('UI.没有数据可导出'))
        return
      }
      let ProcessDatas = result.ProcessDatas
      let HeaderArr1 = [""]
      let HeaderArr2 = [""]
      ProcessDatas.forEach(item => {
        HeaderArr1.push(item.CycleCount)
        HeaderArr2.push(this.$moment(item.CycleDateTime).format("YYYY/MM/DD HH:mm:ss"))
      })
      var aoa = [HeaderArr2, HeaderArr1];
      tableData.forEach(item => {
        let datas = []
        datas.push(item.EquipmentParamName)
        ProcessDatas.forEach(a => {
          let obj = a.ParamValues.find(b => {
            return b.ParamCode == item.EquipmentParamCode
          })
          if (obj) {
            datas.push(obj.ParamValue)
          } else {
            datas.push("")
          }
        })
        aoa.push(datas)
      })
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelNmae = this.$t('UI.成品工艺记录') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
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
.header1,
.header2 {
  position: relative;
}
.header1:before {
  position: absolute;
  left: -10px;
  right: -10px;
  bottom: 0;
  content: "";
  height: 1px;
  background-color: #e2e3e4;
}
>>> .class1 {
  /* background-color: #f2f5fc;
  color: #5d6271; */
}
>>> .class1,
>>> .class1 .cell {
  padding-top: 0;
  padding-bottom: 0;
  padding-right: 0;
  padding-left: 0;
}
</style>
