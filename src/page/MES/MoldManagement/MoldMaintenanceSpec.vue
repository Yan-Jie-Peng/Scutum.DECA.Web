<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.Func_Create_Title')}}</el-button>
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
          <el-table-column prop="MoldMaintenanceName" label="名称">
          </el-table-column>
          <el-table-column prop="MoldInspectionName" label="保养类型">
            <template #default="{row,$index}">
              {{getMoldMaintenanceType(row.MoldMaintenanceType)}}
            </template>
          </el-table-column>
          <el-table-column prop="IsDefault" label="是否默认">
            <template #default="{row,$index}">
              <el-switch v-model="row.IsDefault" disabled></el-switch>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="70" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.Func_ViewDetails_Title')}}</el-button>
                  <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="80px" :rules="ruleForm" v-loading="dialogLoading">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="名称" prop="MoldMaintenanceName">
              <el-input v-model="formData.MoldMaintenanceName" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保养类型" prop="MoldMaintenanceType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.MoldMaintenanceType" clearable :disabled="!canEdit">
                <el-option v-for="(item) in MoldMaintenanceTypeList" :key="item.key" :value="item.key" :label="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否默认" prop="IsDefault">
              <el-switch v-model="formData.IsDefault" :disabled="!canEdit"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeNameDtl">
        <!-- 工单详情 -->
        <el-tab-pane label="保养项目" name="detail">
          <el-table :data="formData.MoldMaintenanceSpecDetail" ref="demoTable" :empty-text="$t('UI.Nav_System_NoRecord')">
            <el-table-column prop="MoldMaintenanceItemId" label="保养项目" align="center">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span @click="InitMaintenanceItemList">保养项目 <i class="el-icon-refresh" style="cursor: pointer"></i></span>
              </template>
              <template #default="scope">
                <newOptionList :ref="'listSelect'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.MoldMaintenanceItemId" placeholder="" :filterable="true" :optionData="MaintenanceItemList" value="MoldMaintenanceItemId" :inputArray="MaintenanceItemInputList" :labelArray="MaintenanceItemLabelList" listPosition="right" :loading="loadingMaintenanceItem" @changeSelect="MoldMaintenanceItemId=>changeMaintenanceItem(MoldMaintenanceItemId,scope.row)"></newOptionList>
              </template>
            </el-table-column>
            <el-table-column prop="IsRequired" label="是否必填" width="100px">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>是否必填
              </template>
              <template #default="scope">
                <el-switch v-model="scope.row.IsRequired" :disabled="!canEdit"></el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" label="备注" width="180px">
              <template #default="scope">
                <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                </el-input>
              </template>
            </el-table-column>
            <el-table-column align="center" width="100" fixed="right" v-if="canEdit">
              <template #header>
                <el-tooltip content="添加" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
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
  name: "MoldMaintenanceSpec",
  data() {
    return {
      suffix: 'MLD.MoldMaintenanceSpec.',
      dialogLoading: false,
      MoldMaintenanceTypeList: [

      ],
      MaintenanceItemLabelList: ["MaintenanceItemCode", " [ ", "MaintenanceItemName", " ] "],
      MaintenanceItemInputList: ["MaintenanceItemCode", " [ ", "MaintenanceItemName", " ] "],
      loadingMaintenanceItem: false,
      canEdit: false, //是否可编辑
      loading: false,
      MaintenanceItemList: [],
      optionData0: [
        {
          label: "名称",
          value: "MoldMaintenanceName"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MoldMaintenanceName",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        MoldMaintenanceName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        MoldMaintenanceType: [
          { required: true, message: "请输入保养类型", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      activeNameDtl: "detail",
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.InitMaintenanceItemList()
    this.InitDictionary()
  },
  methods: {
    getMoldMaintenanceType(type) {
      let obj = this.MoldMaintenanceTypeList.find(a => {
        return a.key == type
      })
      if (obj) {
        return obj.value
      }
    },
    InitDictionary: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "MoldMaintenanceType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.MoldMaintenanceTypeList = result
        }
      });
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MoldMaintenanceSpecDetail.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        Memo: ""
      }
      this.formData.MoldMaintenanceSpecDetail.push(d)
    },
    InitMaintenanceItemList() {
      var doc = this;
      var url = "/api/MoldMaintenanceItem/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MaintenanceItemList = JSON.parse(res.data).Collection;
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
    changeMaintenanceItem(MoldMaintenanceItemId, row) {
      row.MoldMaintenanceItemId = MoldMaintenanceItemId
      let obj = this.MaintenanceItemList.find(a => {
        return a.MoldMaintenanceItemId == MoldMaintenanceItemId
      })
      if (obj) {
        row.MaintenanceItemCode = obj.MaintenanceItemCode
        row.MaintenanceItemName = obj.MaintenanceItemName
        row.ValueType = obj.ValueType
      } else {
        row.MaintenanceItemCode = ""
        row.MaintenanceItemName = ""
        row.ValueType = 0
      }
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
        sortConditions: [{ FieldName: "MoldMaintenanceName", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.MoldMaintenanceName &&
        this.searchData.MoldMaintenanceName != ""
      ) {
        filters.push({
          FieldName: "MoldMaintenanceName",
          FieldValues: [this.searchData.MoldMaintenanceName],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MoldMaintenanceSpec/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/MoldMaintenanceSpec/DeleteById";
        doc.$http.get(url, { id: row.MoldMaintenanceSpecId }).then(res => {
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

    handleShow(index, row) {
      var doc = this;
      this.canEdit = false;
      this.activeName = "first";
      this.dialogName = "查看"
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
        this.dialogLoading = true
      });
      this.$http.get("/api/MoldMaintenanceSpec/getById?id=" + row.MoldMaintenanceSpecId).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result
          doc.formData.MoldMaintenanceSpecDetail = result.MoldMaintenanceSpecDetail
          doc.formData.MoldMaintenanceType = doc.formData.MoldMaintenanceType.toString()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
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
        this.$refs.formData.resetFields();
        this.dialogLoading = true
      });
      this.$http.get("/api/MoldMaintenanceSpec/getById?id=" + row.MoldMaintenanceSpecId).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result
          doc.formData.MoldMaintenanceSpecDetail = result.MoldMaintenanceSpecDetail
          doc.formData.MoldMaintenanceType = doc.formData.MoldMaintenanceType.toString()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.MoldMaintenanceSpecDetail.length == 0) {
            doc.$message.warning("请添加保养项目");
            return
          }
          for (let i = 0; i < this.formData.MoldMaintenanceSpecDetail.length; i++) {
            if (!this.formData.MoldMaintenanceSpecDetail[i].MoldMaintenanceItemId) {
              doc.$message.warning("第" + (i + 1) + "行保养项目不能为空");
              return
            }
          }
          let url1 = doc.formData.MoldMaintenanceSpecId
            ? "/api/MoldMaintenanceSpec/Update"
            : "/api/MoldMaintenanceSpec/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.MoldMaintenanceSpecId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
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
          Memo: "",
          MoldMaintenanceSpecDetail: []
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
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
