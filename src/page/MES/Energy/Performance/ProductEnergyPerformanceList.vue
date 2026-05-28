<template>
  <div v-dialogDrag>
    <div :class="EnergyId?'':'container'">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.维护') }}</el-button>
          <el-button @click="showInventory" type="primary" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.产品') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" :shortcuts="shortcuts">
              </el-date-picker>
            </div>
            <!-- <div class="t-search-out2">
              <el-select placeholder="能源" clearable v-model="searchData.EnergyId">
                <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
            <el-button style="margin-left:10px" @click="resetSearch">{{ $t('UI.重置') }}</el-button>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: (EnergyId?$store.state.maxTableHeight+58-55:$store.state.maxTableHeight+58) + 'px' }">
        <el-table :height="(EnergyId?$store.state.maxTableHeight+58-55:$store.state.maxTableHeight+58)" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" default-expand-all row-key="id" :tree-props="{children: 'children', hasChildren: 'hasChildren'}" :indent="29" v-loading="loading">
          <el-table-column prop="ProductName" :label="$t('UI.产品')" min-width="180px" fixed="left">
          </el-table-column>
          <el-table-column prop="" :label="$t('UI.工厂模型')" min-width="180px" fixed="left">
            <template #default="{row}">
              <i class="s-iconfont s-icon-gongchang" v-if="row.PhysicalModelType==1000" />
              <i class="s-iconfont s-icon-quyu" v-if="row.PhysicalModelType==1001" />
              <i class="s-iconfont s-icon-zhongxin" v-if="row.PhysicalModelType==1002" />
              <i class="s-iconfont s-icon-danyuan" v-if="row.PhysicalModelType==1003" />
              {{getPhysicalModelName(row)}}
            </template>
          </el-table-column>
          <el-table-column prop="" :label="item" v-for="item,index in datesInRange" :key="index">
            <template #header>
              <div style="display: flex;justify-content: space-between;align-items: center;">
                {{item}}
                <!-- <i class="el-icon el-icon-edit-outline" @click="handleEdit(item)"></i> -->
              </div>
            </template>
            <el-table-column :label="$t('UI.产量')" min-width="120">
              <template #default="{row}">
                {{getQty(row,item)}}
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.能耗')" min-width="120">
              <template #default="{row}">
                {{getValue(row,item)}}
              </template>
            </el-table-column>
          </el-table-column>
          <!-- <el-table-column prop="Date" label="日期" min-width="120" type="">
          </el-table-column>
          <el-table-column prop="EnergyName" label="能源" min-width="120px">
          </el-table-column>
          <el-table-column prop="UnitName" label="单位" min-width="120px">
          </el-table-column>
          <el-table-column prop="StatsValue" label="数值" min-width="120px">
          </el-table-column>
          <el-table-column prop="DataCategory" label="数据类型" min-width="120px">
          </el-table-column>
          <el-table-column prop="OpUserId" label="记录人" min-width="120px">
          </el-table-column>
          <el-table-column prop="OpDateTime" label="记录时间" min-width="160px" :formatter="DateTimeFormatHMS">
          </el-table-column> -->
        </el-table>
      </div>

    </div>

    <!-- 编辑弹出框 -->
    <el-dialog :class="operation!='edit'?'dialog-large':'dialog-mini'" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="90px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="4" v-if="operation!='edit'">
            <el-form-item :label="$t('UI.计量日期') + ':'" prop="Month">
              <el-date-picker v-model="formData.Month" value-format="YYYY-MM" format="YYYY-MM" type="month" :placeholder="$t('UI.选择月')" @change="changeMonth" :disabled="operation=='edit'">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="operation!='edit'?4:12">
            <el-form-item :label="$t('UI.能源') + ':'" prop="EnergyId">
              <el-select placeholder="" v-model="formData.EnergyId" @change="changeEnergy" :disabled="operation=='edit'">
                <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="operation!='edit'?4:12">
            <el-form-item :label="$t('UI.单位') + ':'" prop="UnitId">
              <el-select placeholder="" clearable v-model="formData.UnitId" disabled>
                <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="operation!='edit'?4:12">
            <el-form-item :label="$t('UI.归属') + ':'" prop="PhysicalModelType">
              <el-select v-model="formData.PhysicalModelType" filterable clearable :placeholder="$t('UI.请选择')" @change="selectPhysicalModelType">
                <el-option v-for="item in PhysicalModelTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="operation!='edit'?4:12">
            <el-form-item :label="PhysicalModelIDLabel+':'" prop="PhysicalModelId" v-if="formData.PhysicalModelType">
              <el-select v-if="formData.PhysicalModelType==1003" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')" @change="changePhysicalModel">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1002" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')" @change="changePhysicalModel">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1001" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')" @change="changePhysicalModel">
                <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1000" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')" @change="changePhysicalModel">
                <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
              <el-select v-else v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table :max-height="400" :data="formData.InventoryList" border ref="multipleTable1" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column prop="InventoryName" :label="$t('UI.产品')" min-width="180px" fixed="left">
          </el-table-column>
          <el-table-column prop="" :label="item" v-for="item,index in formDateRange" :key="index">
            <el-table-column :label="$t('UI.产量')" min-width="120">
              <template #default="{row}">
                <el-input-number v-model="row['ProdQty'+index]" :controls="false" placeholder=""></el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.能耗')" min-width="120">
              <template #default="{row}">
                <el-input-number v-model="row['StatsValue'+index]" :controls="false" placeholder=""></el-input-number>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.产品')" v-model="inventoryVisible" top="5vh" :close-on-click-modal="false">
      <Inventory type="inside"></Inventory>
    </el-dialog>
  </div>
</template>
<script>
import Inventory from "./../../BasicInformation/Inventory/InventoryIMS.vue"
let echarts = require('echarts')
export default {
  name: "ProductEnergyPerformance",
  data() {
    return {
      suffix: 'ENM.ProductEnergyPerformance.',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.维护'),
      operation: "",
      importVisible: false, //数据导入
      activeName: "0",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [this.$moment().startOf("month").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      tableData: [],
      editVisible: false,
      currentTab: "7d",
      tableDate: [],
      shortcuts: [],
      treeData: [],
      PhysicalModelTypeList: [],
      formData: {},
      ruleForm: {
        EnergyId: [
          { required: true, message: this.$t('UI.请选择能源'), trigger: "change" }
        ],
        UnitId: [
          { required: true, message: this.$t('UI.请选择单位'), trigger: "change" }
        ],
        PhysicalModelType: [
          { required: true, message: this.$t('UI.请选择归属'), trigger: "change" }
        ],
        PhysicalModelId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ]
      },
      datesInRange: [],
      EnergyPdConsRecord: [],
      formDateRange: [],
      inventoryVisible: false,
      InventoryList: [],
      PhysicalModelIDLabel: "",
      UnitList: [],
      SiteList: [],
      AreaList: [],
      WorkCenterList: [],
      WorkUnitList: []
    };
  },
  props: ["EnergyId", "EnergyList"],
  created() { },
  components: { Inventory },
  async mounted() {
    this.getData();
    this.getPhysicalModelType()
    this.getUnit()
    this.getInventory()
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
    getPhysicalModelName(row) {
      if (row.PhysicalModelType == 1000) {
        let arr = this.SiteList.filter(a => { return a.SiteId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].SiteName
        }
      }
      if (row.PhysicalModelType == 1001) {
        let arr = this.AreaList.filter(a => { return a.AreaId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].AreaName
        }
      }
      if (row.PhysicalModelType == 1002) {
        let arr = this.WorkCenterList.filter(a => { return a.WorkCenterId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].WorkCenterName
        }
      }
      if (row.PhysicalModelType == 1003) {
        let arr = this.WorkUnitList.filter(a => { return a.WorkUnitId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].WorkUnitName
        }
      }
    },
    changePhysicalModel() {
      this.formData.InventoryList = JSON.parse(JSON.stringify(this.InventoryList))
      this.getFormRecord()
    },
    selectPhysicalModelType() {
      this.formData.PhysicalModelId = ""
      let obj = this.PhysicalModelTypeList.find(a => {
        return a.Key == this.formData.PhysicalModelType
      })
      this.PhysicalModelIDLabel = obj.Description
      this.formData.InventoryList = JSON.parse(JSON.stringify(this.InventoryList))
      this.getFormRecord()
    },
    showInventory() {
      this.inventoryVisible = true
    },
    getQty(row, date) {
      let arr = this.EnergyPdConsRecord.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM-DD') == date && a.PhysicalModelType == row.PhysicalModelType && a.PhysicalModelId == row.PhysicalModelId })
      if (arr.length > 0) {
        return arr[0].ProdQty
      }
    },
    getValue(row, date) {
      let arr = this.EnergyPdConsRecord.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM-DD') == date && a.PhysicalModelType == row.PhysicalModelType && a.PhysicalModelId == row.PhysicalModelId })
      if (arr.length > 0) {
        return arr[0].StatsValue
      }
    },
    changeMonth() {
      this.formDateRange = this.getDatesInRange(this.$moment(this.formData.Month).startOf("month"), this.$moment(this.formData.Month).endOf("month"))
      this.formData.InventoryList = JSON.parse(JSON.stringify(this.InventoryList))
      this.getFormRecord()
    },
    changeEnergy() {
      let arr = this.EnergyList.filter(a => { return a.EnergyId == this.formData.EnergyId })
      if (arr.length > 0) {
        this.formData.UnitId = arr[0].EnergyUnitId
      }
      this.formData.InventoryList = JSON.parse(JSON.stringify(this.InventoryList))
      this.getFormRecord()
    },
    handleEdit(item) {
      var sortFilter = {};
      var filters = [];
      if (item) {
        filters.push({
          FieldName: "StatsDate",
          FieldValues: [item],
          Operator: "Equals"
        });
      }
      if (this.EnergyId) {
        filters.push({
          FieldName: "EnergyId",
          FieldValues: [this.EnergyId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.formData.EnergyPdConsRecords = result
            if (result.length == 0) {
              this.$message.warning(this.$t('UI.当天没有能耗记录，不可编辑'))
              return
            }
            this.canEdit = true;
            this.editVisible = true;
            this.edit_loading = false
            this.operation = "edit";
            this.formData.treeData = JSON.parse(JSON.stringify(this.treeData))
            if (result.length > 0) {
              this.formData.EnergyId = result[0].EnergyId
              // this.formData.Month = this.$moment(result[0].StatsDate).format('YYYY-MM')
              // this.changeMonth()
              this.formDateRange = [item]
              this.formData.UnitId = result[0].UnitId
              this.formDateRange.forEach((date, dateIndex) => {
                this.formData.treeData.forEach(item => {
                  let arr = result.filter(a => { return a.PhysicalModelType == 1000 && a.PhysicalModelId == item.SiteId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date })
                  if (arr.length > 0) {
                    item['StatsValue' + dateIndex] = arr[0].StatsValue
                  } else {
                    item['StatsValue' + dateIndex] = ""
                  }
                  item.children.forEach(item1 => {
                    let arr = result.filter(a => { return a.PhysicalModelType == 1001 && a.PhysicalModelId == item1.AreaId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date })
                    if (arr.length > 0) {
                      item1['StatsValue' + dateIndex] = arr[0].StatsValue
                    } else {
                      item1['StatsValue' + dateIndex] = ""
                    }
                    item1.children.forEach(item2 => {
                      let arr = result.filter(a => { return a.PhysicalModelType == 1002 && a.PhysicalModelId == item2.WorkCenterId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date })
                      if (arr.length > 0) {
                        item2['StatsValue' + dateIndex] = arr[0].StatsValue
                      } else {
                        item2['StatsValue' + dateIndex] = ""
                      }
                      item2.children.forEach(item3 => {
                        let arr = result.filter(a => { return a.PhysicalModelType == 1003 && a.PhysicalModelId == item3.WorkUnitId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date })
                        if (arr.length > 0) {
                          item3['StatsValue' + dateIndex] = arr[0].StatsValue
                        } else {
                          item3['StatsValue' + dateIndex] = ""
                        }
                      })
                    })
                  })
                })
              })
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = "/api/EnergyMgmt/CreateEnergyPdConsRecords"
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let json = []
          this.formDateRange.forEach((date, dateIndex) => {
            this.formData.InventoryList.forEach(item => {
              //存在记录但是修改了值，值清空置0；不存在记录，值不为""添加记录
              let arr = this.formData.EnergyPdConsRecords.filter(a => { return a.EnergyId == this.formData.EnergyId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date && item.InventoryId == a.InventoryId })
              if ((arr.length > 0 && (arr[0].StatsValue != item['StatsValue' + dateIndex] || arr[0].ProdQty != item['ProdQty' + dateIndex])) || (arr.length == 0 && (item['StatsValue' + dateIndex] !== "" && item['StatsValue' + dateIndex] !== null && item['StatsValue' + dateIndex] !== undefined) || (item['ProdQty' + dateIndex] !== "" && item['ProdQty' + dateIndex] !== null && item['ProdQty' + dateIndex] !== undefined))) {
                let obj = {
                  EnergyId: this.formData.EnergyId,
                  PhysicalModelType: this.formData.PhysicalModelType,
                  PhysicalModelId: this.formData.PhysicalModelId,
                  StatsDate: date,
                  UnitId: this.formData.UnitId,
                  ProductId: item.InventoryId,
                  ProdQty: item['ProdQty' + dateIndex] ? item['ProdQty' + dateIndex] : 0,
                  StatsValue: item['StatsValue' + dateIndex] ? item['StatsValue' + dateIndex] : 0,
                  DataCategory: 1,//手动
                  DataSource: "",
                  OpUserId: this.$store.state.UserId,
                  OpDateTime: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
                  Memo: ""
                }
                json.push(obj)
              }
            })
          })
          if (json.length == 0) {
            doc.$message.warning(this.$t('UI.没有要保存的记录'));
            return
          }
          this.$http.post(url1, JSON.stringify(json)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getEnergyPdConsRecord()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    getUnit: function () {
      var doc = this;
      var url = "/api/MasterData/GetUnitList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.UnitList = JSON.parse(res.data).Collection;
        }
      })
    },
    getInventory: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.InventoryList = JSON.parse(res.data).Collection;
        }
      })
    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "PhysicalModelType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            this.PhysicalModelTypeList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            resolve()
          }
        });
      })
    },
    resetSearch() {
      this.searchData = {
        DataRangeList: [this.$moment().startOf("month").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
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
      Promise.all([this.getSite(), this.getArea(), this.getWorkCenter(), this.getWorkUnit(), this.getEnergyPdConsRecord()]).then(([r2, r3, r4, r5, r6]) => {
        this.loading = false
        r2.forEach(item2 => {
          item2.id = "Site" + item2.SiteId
          item2.name = item2.SiteName
          // let record2 = r6.filter(a => { return a.PhysicalModelType == 1000 && a.PhysicalModelId == item2.SiteId })
          // if (record2.length > 0) {
          //   item2 = { ...item2, ...record2 }
          // }
          let arr3 = r3.filter(a3 => { return a3.SiteId == item2.SiteId })
          arr3.forEach(item3 => {
            item3.id = "Area" + item3.AreaId
            item3.name = item3.AreaName
            // let record3 = r6.filter(a => { return a.PhysicalModelType == 1001 && a.PhysicalModelId == item3.AreaId })
            // if (record3.length > 0) {
            //   item3 = { ...item3, ...record3 }
            // }
            let arr4 = r4.filter(a4 => { return a4.AreaId == item3.AreaId })
            arr4.forEach(item4 => {
              item4.id = "WorkCenter" + item4.WorkCenterId
              item4.name = item4.WorkCenterName
              // let record4 = r6.filter(a => { return a.PhysicalModelType == 1002 && a.PhysicalModelId == item4.WorkCenterId })
              // if (record4.length > 0) {
              //   item4 = { ...item4, ...record4 }
              // }
              let arr5 = r5.filter(a5 => { return a5.WorkCenterId == item4.WorkCenterId })
              arr5.forEach(item5 => {
                item5.id = "WorkUnit" + item5.WorkUnitId
                item5.name = item5.WorkUnitName
                // let record5 = r6.filter(a => { return a.PhysicalModelType == 1003 && a.PhysicalModelId == item5.WorkUnitId })
                // if (record5.length > 0) {
                //   item5 = { ...item5, ...record5 }
                // }
              })
              item4.children = arr5
            })
            item3.children = arr4
          });
          item2.children = arr3
        })
        this.treeData = JSON.parse(JSON.stringify(r2))
        // this.tableData = JSON.parse(JSON.stringify(r2))
      })
    },

    getSite() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SiteCode", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {
        sortConditions: [{ FieldName: "AreaCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkCenter() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(this.WorkUnitList)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getEnergyPdConsRecord() {
      let doc = this
      var sortFilter = {};
      var filters = [];
      if (this.EnergyId) {
        filters.push({
          FieldName: "EnergyId",
          FieldValues: [this.EnergyId],
          Operator: "Equals"
        });
      }
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.EnergyPdConsRecord = JSON.parse(res.data).Collection
              let datesInRange = this.getDatesInRange(this.$moment(this.searchData.DataRangeList[0]), this.$moment(this.searchData.DataRangeList[1]))
              this.datesInRange = datesInRange.filter(a => { return this.EnergyPdConsRecord.filter(a1 => { return this.$moment(a1.StatsDate).format('YYYY-MM-DD') == a }).length > 0 })
              let product = []
              let json = []
              this.EnergyPdConsRecord.forEach(item => {
                if (!product.includes(item.ProductId)) {
                  product.push(item.ProductId)
                  let arr = this.EnergyPdConsRecord.filter(a => {
                    return a.ProductId == item.ProductId
                  })
                  let physical = []
                  arr.forEach(item1 => {
                    if (!physical.includes(item1.PhysicalModelType + '-' + item1.PhysicalModelId)) {
                      physical.push(item1.PhysicalModelType + '-' + item1.PhysicalModelId)
                      let arr1 = arr.filter(a => { return a.PhysicalModelType == item1.PhysicalModelType && a.PhysicalModelId == item1.PhysicalModelId })
                      let obj = {
                        ProductId: item.ProductId,
                        ProductCode: item.ProductCode,
                        ProductName: item.ProductName,
                        PhysicalModelType: item1.PhysicalModelType,
                        PhysicalModelId: item1.PhysicalModelId
                      }
                      json.push(obj)
                    }
                  })
                }
              })
              this.tableData = json
              console.log(this.tableData)
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.operation = "add";
      this.$forceUpdate();

      this.$nextTick(function () {
        let arr = this.EnergyList.filter(a => {
          return a.EnergyId == this.EnergyId
        })
        let unit = ""
        if (arr.length > 0) {
          unit = arr[0].EnergyUnitId
        }
        this.formData = {
          Month: this.$moment().format('YYYY-MM'),
          EnergyId: this.EnergyId,
          UnitId: unit,
          InventoryList: JSON.parse(JSON.stringify(this.InventoryList)),
          EnergyPdConsRecords: []
        };
        let datesInRange = this.getDatesInRange(this.$moment(this.formData.Month).startOf("month"), this.$moment(this.formData.Month).endOf("month"))
        this.formDateRange = datesInRange
        this.$refs.formData.resetFields();
        this.getFormRecord()
      });
    },
    getFormRecord() {
      let doc = this
      var sortFilter = {};
      var filters = [];
      if (this.formData.Month) {
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.formData.Month).startOf("month").format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.formData.Month).endOf("month").format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      } else {
        return
      }
      if (this.formData.EnergyId) {
        filters.push({
          FieldName: "EnergyId",
          FieldValues: [this.formData.EnergyId],
          Operator: "Equals"
        });
      } else {
        return
      }
      if (this.formData.PhysicalModelType) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.formData.PhysicalModelType],
          Operator: "Equals"
        });
      } else {
        return
      }
      if (this.formData.PhysicalModelId) {
        filters.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.formData.PhysicalModelId],
          Operator: "Equals"
        });
      } else {
        return
      }
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.formData.EnergyPdConsRecords = result
            if (result.length > 0) {
              this.formDateRange.forEach((date, dateIndex) => {
                this.formData.InventoryList.forEach(item => {
                  let arr = result.filter(a => { return a.PhysicalModelType == this.formData.PhysicalModelType && a.PhysicalModelId == this.formData.PhysicalModelId && this.$moment(a.StatsDate).format('YYYY-MM-DD') == date && a.ProductId == item.InventoryId })
                  if (arr.length > 0) {
                    item['StatsValue' + dateIndex] = arr[0].StatsValue
                    item['ProdQty' + dateIndex] = arr[0].ProdQty
                  } else {
                    item['StatsValue' + dateIndex] = ""
                    item['ProdQty' + dateIndex] = ""
                  }
                })
              })
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
    }
  }
};
</script>
<style scoped>
/* >>> .el-table__placeholder {
  width: 34px;
} */
</style>
