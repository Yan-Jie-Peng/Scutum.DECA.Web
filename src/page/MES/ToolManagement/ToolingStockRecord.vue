<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="工具台账" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" placeholder="存储区" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" placeholder="存储单元" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" placeholder="存储单元格" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <tooling-select v-model="searchData.ToolingId" :filters="filters"></tooling-select>
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" @change="changeDate">
            </el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ToolingStockBizType" label="业务类型">
            <template #default="{row}">{{getToolingStockBizType(row)}}</template>
          </el-table-column>
          <el-table-column prop="StorageZoneName" label="存储区">
          </el-table-column>
          <el-table-column prop="StorageUnitName" label="存储单元">
          </el-table-column>
          <el-table-column prop="StorageCellName" label="存储单元格">
          </el-table-column>
          <el-table-column prop="ToolingName" label="工具">
          </el-table-column>
          <el-table-column prop="Qty" label="数量">
          </el-table-column>
          <el-table-column prop="Memo" label="备注">
          </el-table-column>
          <el-table-column prop="OpUserName" label="操作人">
          </el-table-column>
          <el-table-column prop="OpDateTime" label="操作时间" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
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
            <el-form-item label="业务类型" prop="ToolingStockBizType">
              <el-select v-model="formData.ToolingStockBizType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item, index) in ToolingStockBizTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="存储区:" prop="StorageZoneId">
              <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeStorageZone">
                <el-option v-for="(item, index) in StorageZoneList" :key="index" :value="item.StorageZoneId" :label="item.StorageZoneName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="存储单元:" prop="StorageUnitId">
              <el-select v-model="formData.StorageUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeStorageUnit">
                <el-option v-for="(item, index) in StorageUnitList" :key="index" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="存储单元格:" prop="StorageCellId">
              <el-select v-model="formData.StorageCellId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item, index) in StorageCellList" :key="index" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="工具:" prop="ToolingId">
              <tooling-select v-model="formData.ToolingId" :name="formData.ToolingName" :placeholder="$t('UI.Ctl_Select_Title')"></tooling-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="数量:" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="formData.Qty" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ToolingStockRecord',
  data() {
    return {
      suffix: 'TLM.ToolingStockRecord.',
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      searchData: {
        QuickKeyword: "",
        StorageZoneId: "",
        StorageUnitId: "",
        StorageCellId: "",
        ToolingId: "",
        DataRangeList: null,
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        ToolingStockBizType: [
          { required: true, message: "请选择业务类型", trigger: "change" }
        ],
        StorageZoneId: [
          { required: true, message: "请选择存储区", trigger: "change" }
        ],
        StorageUnitId: [
          { required: true, message: "请选择存储单元", trigger: "change" }
        ],
        StorageCellId: [
          { required: true, message: "请选择存储单元格", trigger: "change" }
        ],
        ToolingId: [
          { required: true, message: "请选择工具", trigger: "change" }
        ],
        BatchNo: [
          { required: true, message: "请填写批次号", trigger: "change" }
        ],
        Qty: [
          { required: true, message: "请填写数量", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      ToolingReqSelection: [],
      ToolingReqList: [],
      ToolingStockBizTypeList: [],
      ToolingList: [],
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
      filters: [],//{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }
      visibleTooling: false,
    }
  },
  created() { },
  computed: {},
  watch: {
  },
  async mounted() {
    this.getData()
    this.getToolingList()
    this.getStorageZoneList()
    this.getToolingStockBizTypeList()
  },
  methods: {
    getToolingStockBizType(row) {
      let arr = this.ToolingStockBizTypeList.filter(a => { return a.EnumValue == row.ToolingStockBizType })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    changeSStorageZone() {
      this.searchData.StorageUnitId = ""
      this.searchData.StorageCellId = ""
      this.SStorageUnitList = []
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = arr[0].StorageCell
        if (this.StorageCellList.length == 1) {
          this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
        }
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
      this.StorageUnitList = []
      this.StorageCellList = []
      this.formData.StorageUnitId = ""
      this.formData.StorageCellId = ""
      if (this.formData.StorageZoneId) {
        this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
          this.StorageUnitList = res
          if (this.StorageUnitList.length == 1) {
            this.formData.StorageUnitId = this.StorageUnitList[0].StorageUnitId
            let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
            if (arr.length > 0) {
              this.StorageCellList = arr[0].StorageCell
              if (this.StorageCellList.length == 1) {
                this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
              }
            }
          }
        })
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
            var result = JSON.parse(res.data).Collection;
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
          var result = JSON.parse(res.data).Collection;
          doc.StorageZoneList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getToolingList() {
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          doc.ToolingList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getToolingStockBizTypeList() {
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingStockBizTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ToolingStockBizTypeList = result
          this.ToolingStockBizTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
          this.ToolingStockBizTypeList = [{ EnumValue: 1010, DisplayName: "入库" }, { EnumValue: 1020, DisplayName: "出库" }]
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
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingStockRecordId", Operator: "ASC" }],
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
          this.searchData.ToolingId &&
          this.searchData.ToolingId != ""
        ) {
          filters.push({
            FieldName: "ToolingId",
            FieldValues: [this.searchData.ToolingId],
            Operator: "Equals"
          });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'OpDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'OpDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/ToolingMgmt/GetToolingStockRecordList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data);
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
        var url = "/api/ToolingMgmt/DeleteToolingStockRecordById";
        doc.$http.get(url, { id: row.ToolingStockRecordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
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
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.StorageUnitList = []
      this.StorageCellList = []
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
        };
        if (this.StorageZoneList.length == 1) {
          this.formData.StorageZoneId = this.StorageZoneList[0].StorageZoneId
          if (this.formData.StorageZoneId) {
            this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
              this.StorageUnitList = res
              if (this.StorageUnitList.length == 1) {
                this.formData.StorageUnitId = this.StorageUnitList[0].StorageUnitId
                let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
                if (arr.length > 0) {
                  this.StorageCellList = arr[0].StorageCell
                  if (this.StorageCellList.length == 1) {
                    this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
                  }
                }
              }
            })
          }
        }
        this.$refs.form.resetFields();
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first"
      this.edit_loading = false
      this.editVisible = true;
      this.dialogName = this.$t('UI.Func_Edit_Title');
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingStockRecordById";
      doc.$http.get(url, { id: row.ToolingStockRecordId }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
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
          let url = !doc.formData.ToolingStockRecordId ? "/api/ToolingMgmt/CreateToolingStockRecord" : "/api/ToolingMgmt/UpdateToolingStockRecord"
          doc.$http.post(url, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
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
