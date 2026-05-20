<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="班次" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkShiftCode" placeholder="编码" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkShiftName" placeholder="名称" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.Func_Create_Title")
          }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="WorkShiftCode" :label="$t('UI.Ctl_WorkShift_Code_Title')">
          </el-table-column>
          <el-table-column prop="WorkShiftName" :label="$t('UI.Ctl_WorkShift_Name_Title')">
          </el-table-column>
          <el-table-column prop="StartTime" :label="$t('UI.Ctl_WorkShift_StartTime_Title')">
          </el-table-column>
          <el-table-column prop="EndTime" :label="$t('UI.Ctl_WorkShift_EndTime_Title')">
          </el-table-column>
          <el-table-column prop="IsCrossDay" :label="$t('UI.Ctl_WorkShift_IsCrossDay_Title')">
            <template #default="{row}">
              <el-tag v-if="row.IsCrossDay" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkShift_Code_Title') + ':'" prop="WorkShiftCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.WorkShiftCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkShift_Name_Title') + ':'" prop="WorkShiftName">
              <el-input v-model="formData.WorkShiftName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkShift_StartTime_Title') + ':'" prop="StartTime">
              <el-time-picker :placeholder="$t('UI.Ctl_WorkShift_StartTime_Title')" v-model="formData.StartTime" format="HH:mm:ss" value-format="HH:mm:ss">
              </el-time-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkShift_EndTime_Title') + ':'" prop="EndTime">
              <el-time-picker :placeholder="$t('UI.Ctl_WorkShift_EndTime_Title')" v-model="formData.EndTime" format="HH:mm:ss" value-format="HH:mm:ss">
              </el-time-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_WorkShift_IsCrossDay_Title') + ':'" prop="IsCrossDay">
              <el-switch v-model="formData.IsCrossDay">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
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
  name: "WorkShift",
  data() {
    return {
      suffix: 'BAS.WorkShift.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "货位",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        WorkShiftCode: "",
        WorkShiftName: "",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        WorkShiftCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        WorkShiftName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        StartTime: [
          { required: true, message: "请选择开始时间", trigger: "change" }
        ],
        EndTime: [
          { required: true, message: "请选择结束时间", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  components: {},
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.WorkShiftCode = "";
      this.searchData.WorkShiftName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkShiftCode = "";
      this.searchData.WorkShiftName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkShiftCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.WorkShiftName &&
          this.searchData.WorkShiftName != ""
        ) {
          filters.push({
            FieldName: "WorkShiftName",
            FieldValues: [this.searchData.WorkShiftName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.WorkShiftCode &&
          this.searchData.WorkShiftCode != ""
        ) {
          filters.push({
            FieldName: "WorkShiftCode",
            FieldValues: [this.searchData.WorkShiftCode],
            Operator: "Contains"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/MasterData/GetWorkShiftList", JSON.stringify(sortFilter))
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
        var url = "/api/MasterData/DeleteWorkShiftById";
        doc.$http.get(url, { id: row.WorkShiftId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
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
        // doc.formData.StartTime = new Date(
        //   2019,
        //   5,
        //   1,
        //   row.StartTime.substr(0, 2),
        //   row.StartTime.substr(3, 2),
        //   row.StartTime.substr(6, 2)
        // );
        // doc.formData.EndTime = new Date(
        //   2019,
        //   5,
        //   1,
        //   row.EndTime.substr(0, 2),
        //   row.EndTime.substr(3, 2),
        //   row.EndTime.substr(6, 2)
        // );
        doc.formData.IsCrossDay = doc.formData.IsCrossDay == 1 ? true : false;
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          // doc.formData.StartTime = doc
          //   .$moment(doc.formData.StartTime)
          //   .format("HH:mm:ss");
          // doc.formData.EndTime = doc
          //   .$moment(doc.formData.EndTime)
          //   .format("HH:mm:ss");
          let url1 = doc.formData.WorkShiftId
            ? "/api/MasterData/UpdateWorkShift"
            : "/api/MasterData/CreateWorkShift";
          doc.formData.IsCrossDay = doc.formData.IsCrossDay ? 1 : 0;
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.WorkShiftId) {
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
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          IsCrossDay: 0,
          Description: "",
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
</style>
