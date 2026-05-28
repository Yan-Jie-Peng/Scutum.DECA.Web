<template>
  <div class="container">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn " style="display:flex;justify-content: space-between;">
        <el-button @click="exportExcel" :loading="exportExcelLoading">{{ $t('UI.导出') }}</el-button>
        <el-row class="t-search-container" style="flex-wrap:nowrap">
          <div style="margin-right:12px;">
            <el-checkbox-group v-model="CheckList" @change="handleCheckedChange" style="display:inline-block" class="chart-check">
              <el-checkbox :label="$t('UI.显示能耗')">{{ $t('UI.显示能耗') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EquipmentTypeId" :placeholder="$t('UI.设备类型')" :optionData="EquipmentTypeList" value="EquipmentTypeId" label="EquipmentTypeName" :isClear="false"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EquipmentId" :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EquipmentId" label="EquipmentName"></newOption>
          </div>
          <div style="margin-right:8px;width:342px">
            <el-date-picker style="width" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>
          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight +'px' }">
      <el-table :data="tableData" border :empty-text="$t('UI.没有数据')" :height=" $store.state.maxTableHeight" v-loading="loading">
        <el-table-column prop="EquipmentnName" :label="$t('UI.设备')" align="center" min-width="120px" fixed="left">
        </el-table-column>
        <el-table-column :label="item" v-for="(item,index) in DateList" :key="index" align="center">
          <el-table-column :label="item1.WorkShiftName" align="center" v-for="(item1,index1) in WorkShiftList" :key="index1+'-'">
            <el-table-column label="产量(模)" align="center" min-width="100px">
              <template #default="{row}">
                {{ getCycleCount(row,item,item1.WorkShiftName) }}
              </template>
            </el-table-column>
            <el-table-column label="能耗(kwh)" align="center" min-width="100px" v-if="CheckList.length>0">
              <template #default="{row}">
                {{ getElectricEnergy(row,item,item1.WorkShiftName) }}
              </template>
            </el-table-column>
          </el-table-column>
          <!-- <el-table-column label="夜班" align="center">
            <el-table-column label="产量(模)" align="center" min-width="100px">
              <template #default="{row}">
                {{ getCycleCount(row,item,'夜班') }}
              </template>
            </el-table-column>
            <el-table-column label="能耗(kwh)" align="center" min-width="100px" v-if="CheckList.length>0">
              <template #default="{row}">
                {{ getElectricEnergy(row,item,'夜班') }}
              </template>
            </el-table-column>
          </el-table-column> -->
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EquipmentProductionAndEnergy',
  data() {
    return {
      exportExcelLoading: false,
      optionData0: [],
      rightData: [],
      TotalCount: 0,
      loading: false,
      loadingCurrent: false,
      searchData: {
        optionValue: "",
        IsEnergy: false,
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],
      EquipmentList: [],
      WorkShiftList: [],
      WorkCenterList: [],
      EquipmentTypeList: [],
      EquipmentId: "",
      CheckList: [],
      DateList: []
    }
  },
  created() { },
  computed: {},
  async mounted() {
    await this.getEquipmentTypes()
    await this.getWorkcenter()
    let data0 = this.$moment()
      .add(-7, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment().format("YYYY-MM-DD");
    this.searchData.DataRange = [data0, data1];
    this.CheckList = localStorage.getItem('IsEnergy') == "true" ? [this.$t('UI.显示能耗')] : []

    this.getEquipmentList()
    this.getWorkShift()
    if (this.EquipmentTypeList.length == 0 || this.WorkCenterList.length == 0) {
      return
    }
    this.getData()
  },
  methods: {
    getCycleCount(row, date, shift) {
      if (!row.WorkShiftProductionAndEnergyByDay) {
        return
      }
      let arr = row.WorkShiftProductionAndEnergyByDay.filter(a => { return a.Date == date })
      if (arr.length > 0) {
        let arr1 = arr[0].WorkShiftProductionAndEnergyByWorkShift.filter(a1 => { return a1.WorkShiftName == shift })
        if (arr1.length > 0) {
          return arr1[0].CycleCount.toFixed(0)
        }
      }
    },
    getElectricEnergy(row, date, shift) {
      if (!row.WorkShiftProductionAndEnergyByDay) {
        return
      }
      let arr = row.WorkShiftProductionAndEnergyByDay.filter(a => { return a.Date == date })
      if (arr.length > 0) {
        let arr1 = arr[0].WorkShiftProductionAndEnergyByWorkShift.filter(a1 => { return a1.WorkShiftName == shift })
        if (arr1.length > 0) {
          return arr1[0].ElectricEnergy.toFixed(2)
        }
      }
    },
    handleCheckedChange() {
      if (this.CheckList.length > 0) {
        localStorage.setItem("IsEnergy", true)
      } else {
        localStorage.setItem("IsEnergy", false)
      }
    },
    //设备类型
    getEquipmentTypes() {
      return new Promise(resolve => {
        this.$http.post("/api/EquipmentType/GetList", "{}").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.EquipmentTypeList = result;
            if (result.length > 0) {
              this.searchData.EquipmentTypeId = this.EquipmentTypeList[0].EquipmentTypeId
            }
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

    getWorkcenter() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        var filter = {};
        this.$http.post(url, JSON.stringify(filter)).then(res => {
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
    getEquipmentList() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/Equipment/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.EquipmentList = result
            // if (doc.EquipmentList.length > 0) {
            //   doc.searchData.EquipmentId = doc.EquipmentList[0].EquipmentId
            // }
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
    },
    getWorkShift() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/MasterData/GetWorkShiftList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.WorkShiftList = result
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
    getData() {
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      this.loading = true;
      let showEnergy = this.CheckList.length > 0 ? true : false
      this.$http
        .post("/api/EquipmentReport/GetWorkShiftProductionAndEnergyPagination?showEnergy=" + showEnergy + "&workCenterId=" + (this.searchData.WorkCenterId ? this.searchData.WorkCenterId : 0) + "&equipmentTypeId=" + (this.searchData.EquipmentTypeId ? this.searchData.EquipmentTypeId : 0) + "&equipmentId=" + (this.searchData.EquipmentId ? this.searchData.EquipmentId : 0) + "&startDate=" + this.searchData.DataRange[0] + "&endDate=" + this.searchData.DataRange[1] + "&pageIndex=" + this.searchData.PageIndex + "&pageSize=" + this.searchData.PageSize)
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Datas
            // this.tableData = [///////
            //   {
            //     "EquipmentId": 31,
            //     "EquipmentnName": "23#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 2937.0,
            //             "ElectricEnergy": 89.03999999999951
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 4086.0,
            //             "ElectricEnergy": 122.16000000000031
            //           }, {
            //             "WorkShiftName": this.$t('UI.中班'),
            //             "CycleCount": 3086.0,
            //             "ElectricEnergy": 322.16000000000031
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 3658.0,
            //             "ElectricEnergy": 109.32000000000062
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 1551.0,
            //             "ElectricEnergy": 46.11000000000104
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1110.0,
            //             "ElectricEnergy": 32.910000000000764
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   },
            //   {
            //     "EquipmentId": 32,
            //     "EquipmentnName": "22#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1790.0,
            //             "ElectricEnergy": 144.6899999999996
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 847.0,
            //             "ElectricEnergy": 72.74999999999909
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 623.0,
            //             "ElectricEnergy": 53.909999999998945
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 180.0,
            //             "ElectricEnergy": 21.389999999999418
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 180.0,
            //             "ElectricEnergy": 21.389999999999418
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   },
            //   {
            //     "EquipmentId": 33,
            //     "EquipmentnName": "20#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1666.0,
            //             "ElectricEnergy": 117.65999999999985
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 695.0,
            //             "ElectricEnergy": 66.23999999999796
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 477.0,
            //             "ElectricEnergy": 52.58999999999787
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 53.0,
            //             "ElectricEnergy": 12.359999999999218
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 53.0,
            //             "ElectricEnergy": 12.359999999999218
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   }
            // ]
            if (this.tableData.length > 0) {
              this.DateList = this.tableData[0].WorkShiftProductionAndEnergyByDay.map(a => { return a.Date })
            }
            this.DateList.sort(function (a, b) {
              return new Date(b) - new Date(a)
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
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
      }
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
      }
      let showEnergy = this.CheckList.length > 0 ? true : false
      this.exportExcelLoading = true
      this.$http
        .post("/api/EquipmentReport/GetWorkShiftProductionAndEnergyPagination?showEnergy=" + showEnergy + "&workCenterId=" + (this.searchData.WorkCenterId ? this.searchData.WorkCenterId : 0) + "&equipmentTypeId=" + (this.searchData.EquipmentTypeId ? this.searchData.EquipmentTypeId : 0) + "&equipmentId=" + (this.searchData.EquipmentId ? this.searchData.EquipmentId : 0) + "&startDate=" + this.searchData.DataRange[0] + "&endDate=" + this.searchData.DataRange[1] + "&pageIndex=" + this.searchData.PageIndex + "&pageSize=1000")
        .then(res => {
          this.exportExcelLoading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            let exportData = result.Datas
            // let exportData = [
            //   {
            //     "EquipmentId": 31,
            //     "EquipmentnName": "23#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 2937.0,
            //             "ElectricEnergy": 89.03999999999951
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 4086.0,
            //             "ElectricEnergy": 122.16000000000031
            //           }, {
            //             "WorkShiftName": this.$t('UI.中班'),
            //             "CycleCount": 3086.0,
            //             "ElectricEnergy": 322.16000000000031
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 3658.0,
            //             "ElectricEnergy": 109.32000000000062
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 1551.0,
            //             "ElectricEnergy": 46.11000000000104
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1110.0,
            //             "ElectricEnergy": 32.910000000000764
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   },
            //   {
            //     "EquipmentId": 32,
            //     "EquipmentnName": "22#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1790.0,
            //             "ElectricEnergy": 144.6899999999996
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 847.0,
            //             "ElectricEnergy": 72.74999999999909
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 623.0,
            //             "ElectricEnergy": 53.909999999998945
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 180.0,
            //             "ElectricEnergy": 21.389999999999418
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 180.0,
            //             "ElectricEnergy": 21.389999999999418
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   },
            //   {
            //     "EquipmentId": 33,
            //     "EquipmentnName": "20#机台",
            //     "WorkShiftProductionAndEnergyByDay": [
            //       {
            //         "Date": "2025-05-27",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 1666.0,
            //             "ElectricEnergy": 117.65999999999985
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 695.0,
            //             "ElectricEnergy": 66.23999999999796
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-28",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 477.0,
            //             "ElectricEnergy": 52.58999999999787
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 53.0,
            //             "ElectricEnergy": 12.359999999999218
            //           }
            //         ]
            //       },
            //       {
            //         "Date": "2025-05-29",
            //         "WorkShiftProductionAndEnergyByWorkShift": [
            //           {
            //             "WorkShiftName": this.$t('UI.白班'),
            //             "CycleCount": 53.0,
            //             "ElectricEnergy": 12.359999999999218
            //           },
            //           {
            //             "WorkShiftName": this.$t('UI.夜班'),
            //             "CycleCount": 0.0,
            //             "ElectricEnergy": 0.0
            //           }
            //         ]
            //       }
            //     ]
            //   }
            // ]
            if (exportData.length > 0) {
              let dateList = exportData[0].WorkShiftProductionAndEnergyByDay.map(a => { return a.Date })
              dateList.sort(function (a, b) {
                return new Date(b) - new Date(a)
              })
              var aoa = []
              let aoa1 = [this.$t('UI.设备')];
              dateList.forEach(item => {
                let date = []
                if (this.CheckList.length > 0) {
                  this.WorkShiftList.forEach(a => {
                    date.push(item)
                    date.push(item)
                  })
                } else {
                  this.WorkShiftList.forEach(a => {
                    date.push(item)
                  })
                }
                aoa1 = aoa1.concat(date)
              })
              aoa.push(aoa1)
              let aoa2 = [this.$t('UI.设备')];
              dateList.forEach(item => {
                let shift = []
                if (this.CheckList.length > 0) {
                  this.WorkShiftList.forEach(a => {
                    shift.push(a.WorkShiftName)
                    shift.push(a.WorkShiftName)

                  })
                  // shift = [this.$t('UI.白班'), this.$t('UI.白班'), this.$t('UI.夜班'), this.$t('UI.夜班')]
                } else {
                  this.WorkShiftList.forEach(a => {
                    shift.push(a.WorkShiftName)

                  })
                  // shift = [this.$t('UI.白班'), this.$t('UI.夜班')]
                }
                aoa2 = aoa2.concat(shift)
              })
              aoa.push(aoa2)
              let aoa3 = [this.$t('UI.设备')];
              dateList.forEach(item => {
                let datas = []
                if (this.CheckList.length > 0) {
                  this.WorkShiftList.forEach(a => {
                    datas.push("产量(模)")
                    datas.push("能耗(kwh)")
                    // datas = ["产量(模)", "能耗(kwh)", "产量(模)", "能耗(kwh)"]

                  })
                } else {
                  this.WorkShiftList.forEach(a => {
                    datas.push("产量(模)")
                  })
                  // datas = ["产量(模)", "产量(模)"]
                }
                aoa3 = aoa3.concat(datas)
              })
              aoa.push(aoa3)
              exportData.forEach(item => {
                let arr = [item.EquipmentnName]
                dateList.forEach(itemd => {
                  let json = item.WorkShiftProductionAndEnergyByDay.filter(a => { return a.Date == itemd })
                  if (json.length > 0) {
                    this.WorkShiftList.forEach(itemW => {
                      let json1 = json[0].WorkShiftProductionAndEnergyByWorkShift.filter(a1 => { return a1.WorkShiftName == itemW.WorkShiftName })
                      if (json1.length > 0) {
                        if (this.CheckList.length > 0) {
                          arr = arr.concat([json1[0].CycleCount.toFixed(0), json1[0].ElectricEnergy.toFixed(2)])
                        } else {
                          arr = arr.concat([json1[0].CycleCount.toFixed(0)])
                        }
                      } else {
                        if (this.CheckList.length > 0) {
                          arr = arr.concat([0, 0])
                        } else {
                          arr = arr.concat([0])
                        }
                      }
                    })
                    // let json1 = json[0].WorkShiftProductionAndEnergyByWorkShift.filter(a1 => { return a1.WorkShiftName == this.$t('UI.白班') })
                    // if (json1.length > 0) {
                    //   if (this.CheckList.length > 0) {
                    //     arr = arr.concat([json1[0].CycleCount.toFixed(2), json1[0].ElectricEnergy.toFixed(2)])
                    //   } else {
                    //     arr = arr.concat([json1[0].CycleCount.toFixed(2)])
                    //   }
                    // } else {
                    //   if (this.CheckList.length > 0) {
                    //     arr = arr.concat([0, 0])
                    //   } else {
                    //     arr = arr.concat([0])
                    //   }
                    // }
                    // let json2 = json[0].WorkShiftProductionAndEnergyByWorkShift.filter(a1 => { return a1.WorkShiftName == this.$t('UI.夜班') })
                    // if (json2.length > 0) {
                    //   if (this.CheckList.length > 0) {
                    //     arr = arr.concat([json2[0].CycleCount.toFixed(2), json2[0].ElectricEnergy.toFixed(2)])
                    //   } else {
                    //     arr = arr.concat([json2[0].CycleCount.toFixed(2)])
                    //   }
                    // } else {
                    //   if (this.CheckList.length > 0) {
                    //     arr = arr.concat([0, 0])
                    //   } else {
                    //     arr = arr.concat([0])
                    //   }
                    // }
                  }
                })
                aoa.push(arr)
              })
              var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
              let merges = [
                { s: { c: 0, r: 0 }, e: { c: 0, r: 2 } }
              ];
              dateList.forEach((item, index) => {
                let datemerge
                if (this.CheckList.length > 0) {
                  datemerge = [
                    // { s: { c: 1 + index * 4, r: 0 }, e: { c: 4 + index * 4, r: 0 } },
                    // { s: { c: 1 + index * 4, r: 1 }, e: { c: 2 + index * 4, r: 1 } },
                    // { s: { c: 3 + index * 4, r: 1 }, e: { c: 4 + index * 4, r: 1 } }]
                    { s: { c: 1 + index * 2 * this.WorkShiftList.length, r: 0 }, e: { c: 1 + index * 2 * this.WorkShiftList.length + 2 * this.WorkShiftList.length - 1, r: 0 } },
                  ]
                  this.WorkShiftList.forEach((item1, index1) => {
                    let obj = {
                      s: {
                        c: 1 + index * 2 * this.WorkShiftList.length + index1 * 2,
                        r: 1
                      },
                      e: {
                        c: 1 + index * 2 * this.WorkShiftList.length + index1 * 2 + 1,
                        r: 1
                      }
                    }
                    datemerge.push(obj)
                  })
                } else {
                  datemerge = [
                    { s: { c: 1 + index * 1 * this.WorkShiftList.length, r: 0 }, e: { c: 1 + index * 1 * this.WorkShiftList.length + 1 * this.WorkShiftList.length - 1, r: 0 } }]
                }
                merges = merges.concat(datemerge)
              })
              sheet['!merges'] = merges
              let excelNmae = this.$t('UI.产量能耗明细') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
              this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
              this.$message.success(this.$t('UI.导出成功'))
            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.exportExcelLoading = false
        });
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
