<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <!-- <el-button type="primary" @click="ERPSync" v-loading.fullscreen="loadingERPSync" element-loading-custom-class="darkLoading" element-loading-background="rgba(0,0,0,0.7)" :element-loading-text="$store.state.ERPSyncLoading" v-has="suffix+'sync'"> {{$t("UI.Func_Sync_Title")}} </el-button> -->
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="WarehouseCode" :label="$t('UI.Ctl_Warehouse_Code_Title')">
          </el-table-column>
          <el-table-column prop="WarehouseName" :label="$t('UI.Ctl_Warehouse_Name_Title')">
          </el-table-column>
          <el-table-column prop="AreaName" :label="$t('UI.Ctl_Area_Name_Title')">
          </el-table-column>
          <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_HasPosition_Title')">
            <template #default="{row}">
              <el-tag v-if="row.HasPosition" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_AllowMinusStock_Title')">
            <template #default="{row}">
              <el-tag v-if="row.AllowMinusStock" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Area_ID_Title') + ':'" prop="AreaId">
              <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Warehouse_Code_Title') + ':'" prop="WarehouseCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.WarehouseCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Warehouse_Name_Title') + ':'" prop="WarehouseName">
              <el-input v-model="formData.WarehouseName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Warehouse_HasPosition_Title') + ':'" prop="HasPosition">
              <el-switch v-model="formData.HasPosition">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Warehouse_AllowMinusStock_Title') + ':'" prop="AllowMinusStock">
              <el-switch v-model="formData.AllowMinusStock">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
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
  name: "Warehouse",
  data() {
    return {
      suffix: 'BAS.Warehouse.',
      loadingERPSync: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "编码",
          value: "WarehouseCode"
        },
        {
          label: "名称",
          value: "WarehouseName"
        },
        {
          label: "生产中心",
          value: "WorkCenterName"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "仓库",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "WarehouseCode",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        AreaId: [
          { required: true, message: "请选择区域", trigger: "change" }
        ],
        WarehouseCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        WarehouseName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
      },
      editVisible: false,
      WorkCenterList: [],
      TotalCount: 0,
      formData: {},
      AreaList: []
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getAreaList()
    this.InitWorkCenterList();
    this.getData();
  },
  methods: {
    getAreaList() {
      this.$http
        .post("/api/FactoryModel/GetAreaList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.AreaList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/ERPSync/WarehouseSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.Msg_System_SyncSucess'))
            doc.getData()
          } else {
            doc.getData()
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getData()
        })
      })
    },
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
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
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "WarehouseCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.WarehouseName &&
        this.searchData.WarehouseName != ""
      ) {
        filters.push({
          FieldName: "WarehouseName",
          FieldValues: [this.searchData.WarehouseName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.WorkCenterName &&
        this.searchData.WorkCenterName != ""
      ) {
        filters.push({
          FieldName: "WorkCenterName",
          FieldValues: [this.searchData.WorkCenterName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.WarehouseCode &&
        this.searchData.WarehouseCode != ""
      ) {
        filters.push({
          FieldName: "WarehouseCode",
          FieldValues: [this.searchData.WarehouseCode],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/Warehouse/GetList", JSON.stringify(sortFilter))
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
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Warehouse/DeleteById";
        doc.$http.get(url, { id: row.WarehouseId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.WarehouseId
            ? "/api/Warehouse/Update"
            : "/api/Warehouse/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.WarehouseId) {
                doc.searchData.PageIndex = 1;
                doc.getData();
                // let id = JSON.parse(res.data)
                // this.$http.get("/api/Acl/SetScopePermission", { visitorType: "User", entryType: "Warehouse", visitorId: this.$store.state.UserId, entryId: id }).then(res => {
                //   if (res.status == 200) {
                //     doc.getData();
                //   } else {
                //     doc.$message.error(doc.resMessage(res));
                //   }
                // })
              } else {
                doc.getData();
              }
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          HasPosition: false,
          AllowMinusStock: false,
          Memo: ""
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
