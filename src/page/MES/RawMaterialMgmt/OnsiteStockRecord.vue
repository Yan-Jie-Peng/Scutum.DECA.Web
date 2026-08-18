<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.领料')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" :placeholder="$t('UI.存储区')" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" :placeholder="$t('UI.存储单元')" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" :placeholder="$t('UI.存储单元格')" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.MaterialId" v-model:keyword="searchData.MaterialCode" :filters="InventoryFilters"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" @change="changeDate">
            </el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="OnsiteStockBizType" :label="$t('UI.业务类型')">
            <template #default="{row}">{{getOnsiteStockBizType(row)}}</template>
          </el-table-column>
          <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')">
          </el-table-column>
          <el-table-column prop="StorageUnitName" :label="$t('UI.存储单元')">
          </el-table-column>
          <el-table-column prop="StorageCellName" :label="$t('UI.存储单元格')">
          </el-table-column>
          <el-table-column prop="MaterialName" :label="$t('UI.物料')">
          </el-table-column>
          <el-table-column prop="BatchNo" :label="$t('UI.批次号')">
          </el-table-column>
          <el-table-column prop="Qty" :label="$t('UI.数量')">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column prop="OpUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="OpDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料需求')" prop="WorkOrderNo">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.WorkOrderNo" readonly>
                <template #append>
                  <el-button @click="showMaterialReq" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.业务类型')" prop="OnsiteStockBizType">
              <el-select v-model="formData.OnsiteStockBizType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in OnsiteStockBizTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储区') + ':'" prop="StorageZoneId">
              <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageZone">
                <el-option v-for="(item, index) in StorageZoneList" :key="index" :value="item.StorageZoneId" :label="item.StorageZoneName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元') + ':'" prop="StorageUnitId">
              <el-select v-model="formData.StorageUnitId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageUnit">
                <el-option v-for="(item, index) in StorageUnitList" :key="index" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元格') + ':'" prop="StorageCellId">
              <el-select v-model="formData.StorageCellId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in StorageCellList" :key="index" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="MaterialId">
              <inventory-select v-model="formData.MaterialId" :name="formData.MaterialName" :filters="InventoryFilters" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="formData.BatchNo" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="formData.Qty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 引入物料需求 -->
    <el-dialog v-model="dialogMOVisible" :close-on-click-modal="false" class="dialog-large" draggable :append-to-body="true" :title="$t('UI.物料需求')" top="5vh">
      <el-form :model="form" label-width="100px" v-loading="moLoading">
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table :data="MaterialReqList" :height="$store.state.maxTableHeight -100" row-key="MaterialReqDetailId" @selection-change="MaterialReqChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column :label="$t('UI.工单号')" prop="WorkOrderNo"> </el-table-column>
            <el-table-column :label="$t('UI.物料')" prop="MaterialName"> </el-table-column>
            <el-table-column :label="$t('UI.批次号')" prop="BatchNo"> </el-table-column>
            <el-table-column :label="$t('UI.数量')" prop="Qty"> </el-table-column>
          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="dialogMOVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'OnsiteStockRecord',
  data() {
    return {
      suffix: 'MTC.OnsiteStockRecord.',
      activeName: "first",
      loadingInventory: true,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.领料'),
      importVisible: false, //数据导入
      searchData: {
        QuickKeyword: "",
        StorageZoneId: "",
        StorageUnitId: "",
        StorageCellId: "",
        MaterialId: "",
        MaterialCode: "",
        DataRangeList: null,
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        OnsiteStockBizType: [
          { required: true, message: this.$t('UI.请选择业务类型'), trigger: "change" }
        ],
        StorageZoneId: [
          { required: true, message: this.$t('UI.请选择存储区'), trigger: "change" }
        ],
        StorageUnitId: [
          { required: true, message: this.$t('UI.请选择存储单元'), trigger: "change" }
        ],
        StorageCellId: [
          { required: true, message: this.$t('UI.请选择存储单元格'), trigger: "change" }
        ],
        MaterialId: [
          { required: true, message: this.$t('UI.请选择物料'), trigger: "change" }
        ],
        BatchNo: [
          { required: true, message: this.$t('UI.请填写批次号'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      MaterialReqSelection: [],
      MaterialReqList: [],
      OnsiteStockBizTypeList: [],
      MaterialList: [],
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
      InventoryFilters: [],//{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }
    }
  },
  created() { },
  computed: {},
  watch: {
  },
  async mounted() {
    this.getData()
    this.getMaterialList()
    this.getStorageZoneList()
    this.getOnsiteStockBizTypeList()
  },
  methods: {
    getOnsiteStockBizType(row) {
      let arr = this.OnsiteStockBizTypeList.filter(a => { return a.Key == row.OnsiteStockBizType })
      if (arr.length > 0) {
        return arr[0].Description
      }
    },
    showMaterialReq: function () {
      this.dialogMOVisible = true;
      this.moLoading = true;
      this.MaterialReqSelection = []
      this.$nextTick(function () {
        this.$refs.refTable.clearSelection()
      })
      this.InitMaterialReq();
    },

    InitMaterialReq: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/RawMaterialMgmt/GetMaterialReqDetailList";
        var sortFilter = {
          // sortConditions: [{ FieldName: "StartDateTime", Operator: "DESC" }],
        };
        var filters = [];
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.moLoading = false;
          if (res.status == 200) {
            let result = res.data.Collection
            doc.MaterialReqList = result;
            resolve()
          }
        });
      })
    },

    MaterialReqChange(val) {
      if (val.length > 1) {
        //单选
        this.MaterialReqSelection = [val[val.length - 1]];
        this.$refs.refTable.clearSelection();
        this.$refs.refTable.toggleRowSelection(val.pop());
      } else if (val.length == 1) {
        this.MaterialReqSelection = [val[0]];
      } else if (val.length == 0) {
        this.MaterialReqSelection = [];
      }
    },
    ReferenceSubmit() {
      var doc = this;
      if (doc.MaterialReqSelection.length > 1) {
        this.$message.warning(this.$t("UI.只能选择一条记录"));
        return;
      }
      if (doc.MaterialReqSelection.length == 0) {
        this.$message.warning(this.$t('UI.请选择物料需求'));
        return;
      }
      if (doc.MaterialReqSelection.length == 1) {
        doc.formData.MaterialReqDetailId = doc.MaterialReqSelection[0].MaterialReqDetailId ? doc.MaterialReqSelection[0].MaterialReqDetailId : null
        doc.formData.WorkOrderId = doc.MaterialReqSelection[0].WorkOrderId
        doc.formData.WorkOrderNo = doc.MaterialReqSelection[0].WorkOrderNo
        doc.formData.MaterialId = doc.MaterialReqSelection[0].MaterialId
        doc.formData.MaterialName = doc.MaterialReqSelection[0].MaterialName
        doc.formData.BatchNo = doc.MaterialReqSelection[0].BatchNo
        doc.formData.Qty = doc.MaterialReqSelection[0].Qty
        doc.dialogMOVisible = false;
      }
    },
    changeSStorageZone() {
      this.searchData.StorageUnitId = ""
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      } else {
        this.SStorageUnitList = []
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = arr[0].StorageCell
      }
    },
    changeStorageUnit() {
      this.formData.StorageCellId = ""
      this.StorageCellList = []
      let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
      if (arr.length > 0) {
        this.StorageCellList = arr[0].StorageCell
      }
    },
    changeStorageZone() {
      this.formData.StorageUnitId = ""
      if (this.formData.StorageZoneId) {
        this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
          this.StorageUnitList = res
        })
      } else {
        this.StorageUnitList = []
      }
    },
    getStorageUnitList(StorageZoneId) {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageUnitList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "StorageZoneId", FieldValues: [StorageZoneId], Operator: "Equals" })
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = res.data.Collection;
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res));
            reject()
          }
        });
      })
    },
    getStorageZoneList() {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageZoneList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.StorageZoneList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getMaterialList() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.MaterialList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getOnsiteStockBizTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "OnsiteStockBizType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = res.data;
          this.OnsiteStockBizTypeList = result
          this.OnsiteStockBizTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
          this.OnsiteStockBizTypeList = [{ Key: 1010, Description: this.$t('UI.测试') }]
        }
      });
    },
    //修改列表的查询时间
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "OnsiteStockRecordId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.StorageZoneId &&
          this.searchData.StorageZoneId != ""
        ) {
          filters.push({
            FieldName: "StorageZoneId",
            FieldValues: [this.searchData.StorageZoneId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageUnitId &&
          this.searchData.StorageUnitId != ""
        ) {
          filters.push({
            FieldName: "StorageUnitId",
            FieldValues: [this.searchData.StorageUnitId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageCellId &&
          this.searchData.StorageCellId != ""
        ) {
          filters.push({
            FieldName: "StorageCellId",
            FieldValues: [this.searchData.StorageCellId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.MaterialId &&
          this.searchData.MaterialId != ""
        ) {
          filters.push({
            FieldName: "MaterialId",
            FieldValues: [this.searchData.MaterialId],
            Operator: "Equals"
          });
        } else if (
          this.searchData.MaterialCode &&
          this.searchData.MaterialCode != ""
        ) {
          filters.push({
            FieldName: "MaterialCode",
            FieldValues: [this.searchData.MaterialCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'OpDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'OpDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/RawMaterialMgmt/GetOnsiteStockRecordList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/RawMaterialMgmt/DeleteOnsiteStockRecordById";
        doc.$http.get(url, { id: row.OnsiteStockRecordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.form.resetFields();
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first"
      this.edit_loading = false
      this.editVisible = true;
      var doc = this;
      var url = "/api/RawMaterialMgmt/GetOnsiteStockRecordById";
      doc.$http.get(url, { id: row.OnsiteStockRecordId }).then(res => {
        if (res.status == 200) {
          let result = res.data
          doc.formData = result;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          doc.formData.OpUserId = doc.$store.state.UserId
          doc.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          let url = !doc.formData.OnsiteStockRecordId ? "/api/RawMaterialMgmt/CreateOnsiteStockRecord" : "/api/RawMaterialMgmt/UpdateOnsiteStockRecord"
          doc.$http.post(url, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              this.getData();
              doc.editVisible = false;
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
  },
}
</script>

<style scoped>
</style>
