<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-3-btn ">
          <el-button @click="exportExcel">{{ $t('UI.导出') }}</el-button>
          <el-row class="t-search-container">
            <!-- <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.DigitalEntityTypeId" placeholder="设备类型" :optionData="DigitalEntityTypeList" value="DigitalEntityTypeId" label="DigitalEntityTypeName" :isClear="false" @changeSelect="changeSelect"></newOption>
            </div> -->
            <!-- <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.WorkCenterId" placeholder="生产中心" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false" @changeSelect="changeSelect"></newOption>
            </div> -->
            <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.EqId" :placeholder="$t('UI.设备')" @changeSelect="getParamItem" :optionData="filterEquipmentList" value="EqId" label="EqName"></newOption>
            </div>
            <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.ParamId" :placeholder="$t('UI.参数')" :optionData="ParamList" value="ParamId" label="ParamName"></newOption>
            </div>
            <div class="t-search-out2" style="width:250px">
              <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
              </el-date-picker>
            </div>
            <!-- <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div> -->

            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight+52 + 'px' }">
        <el-table :height="$store.state.maxTableHeight+52" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <!-- <el-table-column prop="WorkCenterName" label="生产中心">
          </el-table-column> -->
          <el-table-column prop="EqName" :label="$t('UI.设备名称')">
          </el-table-column>
          <el-table-column prop="EqCode" :label="$t('UI.设备编码')">
          </el-table-column>
          <el-table-column prop="ParamName" :label="$t('UI.参数名称')">
          </el-table-column>
          <el-table-column prop="PValue" :label="$t('UI.变更前')">
          </el-table-column>
          <el-table-column prop="TagValue" :label="$t('UI.变更后')">
          </el-table-column>
          <el-table-column prop="LastUpdateTime" :label="$t('UI.变更时间')" :formatter="DateTimeFormatHM">
          </el-table-column>

        </el-table>
      </div>

    </div>

  </div>
</template>
<script>
export default {
  name: "Request",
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
      canEdit: false, //是否可编辑
      loading: false,
      srcList: [],
      srcList1: [],
      EquipmentList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "EqCode",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],

      editVisible: false,
      TotalCount: 0,
      formData: {},
      WorkCenterList: [],
      AreaList: [],
      DigitalEntityTypeList: [],
      ParamList: []
    };
  },
  created() {
  },
  computed: {
    filterEquipmentList() {
      let arr = this.EquipmentList
      if (this.searchData.DigitalEntityTypeId) {
        arr = arr.filter(a => {
          return a.DigitalEntityTypeId == this.searchData.DigitalEntityTypeId
        })
      }
      if (this.searchData.WorkCenterId) {
        arr = arr.filter(a => {
          return a.WorkCenterId == this.searchData.WorkCenterId
        })
      }
      return arr
    }
  },
  components: {},
  async mounted() {

    // await this.getEquipmentTypes()
    await this.getArea()
    this.getEquipmentList()

    this.searchData.DataRange = [this.$moment().format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
    // if (!this.searchData.DigitalEntityTypeId) {
    //   return
    // }
    // if (!this.searchData.WorkCenterId) {
    //   return
    // }
    this.getData();
  },
  methods: {
    changeSelect() {
      this.searchData.EqId = ""
    },
    toSearch(v1, v2) {
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //设备类型
    getEquipmentTypes() {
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
            // if (doc.WorkCenterList.length > 0) {
            //   this.searchData.WorkCenterId = this.WorkCenterList[0].WorkCenterId
            // }
            resolve()
          }
        });
      })
    },
    getParamItem() {
      this.searchData.ParamId = ""
      let url;
      if (this.searchData.EqId) {
        let obj = this.EquipmentList.find(a => {
          return a.EqId == this.searchData.EqId
        })
        url = "/api/DigitalEntity/GetDigitalEntityParamItemByDigitalEntity?DigitalEntityId=" + obj.DigitalEntityId
      } else {
        this.ParamList = []
        return
      }
      let sortFilter1 = {
        SortConditions: [
          {
            FieldName: "ParamId",
            Operator: "ASC"
          }
        ]
      }
      this.$http.post(url, JSON.stringify(sortFilter1)).then(res => {
        if (res.status == 200) {
          this.ParamList = JSON.parse(res.data)
        }
      });
    },
    getEquipmentList() {
      let doc = this
      var filters = {};
      let WorkCenterIDs = this.WorkCenterList.map(a => {
        return a.WorkCenterId
      })
      let sortFilter1 = {
        // FilterConditions: [{
        //   FieldName: 'WorkCenterId',
        //   FieldValues: WorkCenterIDs,
        //   Operator: 'equals'
        // }]
      }
      return new Promise(resolve => {
        doc.$http.post("/api/FactoryModel/GetEqList", JSON.stringify(sortFilter1)).then(res => {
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
    //搜索
    refreshSearch() {
      // if (!this.searchData.DigitalEntityTypeId) {
      //   this.$message.warning(this.$t('UI.请选择设备类型'));
      //   return
      // }
      // if (!this.searchData.WorkCenterId) {
      //   this.$message.warning(this.$t('UI.请选择生产中心'));
      //   return
      // }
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
      let doc = this
      let startDateTime = this.searchData.DataRange[0] + " 00:00:00"
      let endDateTime = this.searchData.DataRange[1] + " 23:59:59"
      let url = "/api/EqReport/getChangedData?startDateTime=" + startDateTime + "&endDateTime=" + endDateTime


      // if (this.searchData.EqId) {
      //   url = url + "&EqId=" + this.searchData.EqId
      // }
      this.loading = true;
      this.$http
        .post(url)
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result0 = JSON.parse(res.data);
            if (this.searchData.EqId) {
              result0 = result0.filter(a => {
                return a.EqId == this.searchData.EqId
              })
            }
            //去重，相同的值取最前的一条
            result0.forEach(result => {
              if (this.searchData.ParamId) {
                result.ChangedEqParamItem = result.ChangedEqParamItem.filter(a => {
                  return a.ParamId == this.searchData.ParamId
                })
              }

              //去重，相同的值取最前的一条
              result.ChangedEqParamItem.forEach((item, index) => {
                item.ChangedEqParamTag = item.ChangedEqParamTag.sort(function (a, b) {
                  return this.$moment(a.LastUpdateTime) - this.$moment(b.LastUpdateTime)
                });
                let arr = []
                let json = []
                item.ChangedEqParamTag.forEach((item0, index0) => {
                  if (arr.length > 0 && item0.TagValue == arr[arr.length - 1]) {

                  } else {
                    arr.push(item0.TagValue)
                    json.push(item0)
                  }
                })
                item.ChangedEqParamTag = json.sort(function (a, b) {
                  return this.$moment(b.LastUpdateTime) - this.$moment(a.LastUpdateTime)
                });
                item.ChangeCount = item.ChangedEqParamTag.length
              })

              // result.ChangedEqParamItem = result.ChangedEqParamItem.filter(a => { //只显示变更次数大于1次的
              // 	return a.ChangedEqParamTag.length > 1
              // })
              result.ChangedEqParamItem.forEach((item, index) => {
                item.Expanded = false
                item.ChangedEqParamTag.forEach((item0, index0) => {
                  if (item.ChangedEqParamTag.length > 1) {
                    if (index0 < item.ChangedEqParamTag.length - 1) {
                      item0.PValue = item.ChangedEqParamTag[index0 + 1].TagValue
                    } else {
                      item0.PValue = "-"
                    }
                  } else {
                    item0.PValue = "-"
                  }
                })
              })
            })

            let newArr = []
            result0.forEach((item, index) => {
              item.ChangedEqParamItem.forEach((item0, index0) => {
                item0.ChangedEqParamTag.forEach((item1, index1) => {
                  let obj = item1
                  // obj.WorkCenterName = item0.WorkCenterName
                  obj.ParamName = item0.ParamName
                  obj.EqName = item.EqName
                  obj.EqCode = item.EqCode
                  if (obj.PValue != null) {
                    newArr.push(obj)

                  }
                })

              })
            })
            this.tableData = newArr;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },

    //导出
    exportExcel() {
      var doc = this;
      var result = this.tableData
      let arr0 = ["EqName", "EqCode", "ParamName", "PValue", "TagValue"]
      var aoa = [
        [this.$t('UI.设备名称'), this.$t('UI.设备编码'), this.$t('UI.参数名称'), this.$t('UI.变更前'), this.$t('UI.变更后')],
      ];
      for (var i = 0; i < result.length; i++) {
        let arr = []
        for (let j = 0; j < arr0.length; j++) {
          arr.push(result[i][arr0[j]])
        }
        aoa.push(arr)
      }
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelNmae = this.$t('UI.参数变更记录') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
      this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
      this.$message.success(this.$t('UI.导出成功'))

    },

  }
};
</script>
<style scoped>
</style>
