<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EquipmentFailureCode" :label="$t('UI.Ctl_EquipmentFailureCode_Title')">
          </el-table-column>
          <el-table-column prop="EquipmentFailureName" :label="$t('UI.Ctl_EquipmentFailureName_Title')">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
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
      <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm">
        <el-form-item :label="$t('UI.Ctl_EquipmentFailureCode_Title')" prop="EquipmentFailureCode">
          <el-input v-model="formData.EquipmentFailureCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_EquipmentFailureName_Title')" prop='EquipmentFailureName'>
          <el-input v-model="formData.EquipmentFailureName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')">
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Memo_Title')">
          <el-input type="textarea" :autosize='{minRows: 3}' v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
        </el-form-item>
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
  name: "EquipmentFailure",
  data() {
    return {
      suffix: 'EQP.EquipmentFailure.',
      SystemSettingTypeList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "故障编码",
          value: "EquipmentFailureCode"
        },
        {
          label: "故障名称",
          value: "EquipmentFailureName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "故障档案",
      importVisible: false, //数据导入
      searchData: {
        optionValue: "EquipmentFailureCode",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        EquipmentFailureCode: [
          { required: true, message: "请输入故障编码", trigger: "change" }
        ],
        EquipmentFailureName: [
          { required: true, message: "请输入故障名称", trigger: "change" }
        ],

      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.getData();
  },
  methods: {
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
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.EquipmentFailureCode && this.searchData.EquipmentFailureCode != "") {
        filters.push({
          FieldName: "EquipmentFailureCode",
          FieldValues: [this.searchData.EquipmentFailureCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.EquipmentFailureName &&
        this.searchData.EquipmentFailureName != ""
      ) {
        filters.push({
          FieldName: "EquipmentFailureName",
          FieldValues: [this.searchData.EquipmentFailureName],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentFailure/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/EquipmentFailure/DeleteById";
        doc.$http.get(url, { id: row.EquipmentFailureId }).then(res => {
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
      this.editVisible = true;
      doc.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.EquipmentFailureId
            ? "/api/EquipmentFailure/Update"
            : "/api/EquipmentFailure/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentFailureId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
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
      this.$forceUpdate();
      this.formData = {
        Memo: ""
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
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
