<template>
  <div v-dialogDrag>
    <div>
      <div class="t-search-box" v-if="listVisible">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <!-- <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')" type="primary">{{$t('UI.Func_Create_Title')}}</el-button> -->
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
      <div class="table-main" :style="{ 'max-height': $store.state.maxTableHeight-200 + 'px' }">
        <el-table :height="$store.state.maxTableHeight-200" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" v-if="editVisible&&listVisible">
          <el-table-column :label="$t('UI.Ctl_NO_Title')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="RequestTypeName" :label="$t('UI.Ctl_RequestPolicy_RequestType_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #header>
              <el-tooltip :content="$t('UI.Ctl_RequestType_Add_Title')" placement="right">
                <el-button circle icon="el-icon-plus" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
              </el-tooltip>
            </template>
            <template #default="scope">
              <el-tooltip :content="$t('UI.Ctl_Edit_Title')" placement="right">
                <el-button circle v-show="!scope.row.isEdit" icon="el-icon-edit-outline" class="itemBtn" :disabled="DisabledBtn(suffix+'Edit')" @click="handleEdit(scope.$index, scope.row)"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.Ctl_Delete_Title')" placement="right">
                <el-button circle v-show="!scope.row.isEdit" class="itemBtn" icon="el-icon-delete" :disabled="DisabledBtn(suffix+'Delete')" @click="deleteRow(scope.$index, scope.row)"></el-button>
              </el-tooltip>

            </template>
          </el-table-column>
        </el-table>
        <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="!listVisible">
          <el-row :gutter="10">
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_RequestPolicy_RequestType_Title') + ':'" prop="RequestTypeName">
                <el-input v-model="formData.RequestTypeName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <div class="pagination" v-if="listVisible">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
      <div v-if="!listVisible" style="padding-top:20px;text-align: center;">
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="listVisible = true" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </div>

    </div>

    <!-- 编辑弹出框 -->
    <!-- <el-dialog custom-class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_RequestPolicy_RequestType_Title') + ':'" prop="RequestTypeName">
              <el-input v-model="formData.RequestTypeName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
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
    </el-dialog> -->
  </div>
</template>
<script>
export default {
  name: "RequestType",
  data() {
    return {
      listVisible: true,
      suffix: 'ADN.AndonPolicy.',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.Ctl_RequestPolicy_RequestType_Title'),
          value: "RequestTypeName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "RequestTypeName",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        RequestTypeName: [
          { required: true, message: this.$t('UI.Msg_RequestPolicy_RequestType1'), trigger: "change" }
        ],

      },
      editVisible: true,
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
      if (
        this.searchData.RequestTypeName &&
        this.searchData.RequestTypeName != ""
      ) {
        filters.push({
          FieldName: "RequestTypeName",
          FieldValues: [this.searchData.RequestTypeName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/AndonRequestType/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/AndonRequestType/DeleteById?id=" + row.RequestTypeId;
        doc.$http.post(url, "").then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.$emit("refreshRequestType")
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
      this.listVisible = false;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.RequestTypeId
            ? "/api/AndonRequestType/Update"
            : "/api/AndonRequestType/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              this.listVisible = true
              this.$nextTick(function () {
                this.$emit("refreshRequestType")
                if (!doc.formData.RequestTypeId) {//新增
                  doc.searchData.PageIndex = 1;
                  doc.getData();
                } else {
                  doc.getData();
                }
              })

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
        };
        this.$refs.formData.resetFields();
      });
    },
    addDetail() {
      this.listVisible = false;
      this.edit_loading = false
      this.editVisible = true;
      this.TypeEdit = true;
      this.$nextTick(function () {
        this.formData = {

        }
        this.$refs.formData.resetFields();
      });

    },
  }
};
</script>
<style scoped>
</style>
