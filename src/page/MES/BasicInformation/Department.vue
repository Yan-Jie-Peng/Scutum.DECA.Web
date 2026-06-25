<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.部门')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.DeptCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.DeptName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="DeptCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="DeptName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
            <el-form-item :label="$t('UI.上级部门') + ':'" prop="ParentId">
              <el-select v-model="formData.ParentId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in DepartmentList" :key="index" :value="item.DeptId" :label="item.DeptName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="DeptCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.DeptCode">
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="DeptName">
              <el-input v-model="formData.DeptName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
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
  </div>
</template>
<script>
export default {
  name: "Department",
  data() {
    return {
      suffix: 'BAS.Department.',
      loadingERPSync: false,
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.部门'),
      searchData: {
        QuickKeyword: "",
        DeptCode: "",
        DeptName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        DeptCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        DeptName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ]
      },
      editVisible: false,
      DepartmentList: [],
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.InitDepartmentList();
    this.getData();
  },
  methods: {
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.DeptCode = "";
      this.searchData.DeptName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.DeptCode = "";
      this.searchData.DeptName = "";
      this.refreshSearch();
    },
    InitDepartmentList: function () {
      var doc = this;
      var url = "/api/MasterData/GetDepartmentList";
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.DepartmentList = res.data.Collection;
        }
      });
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "DeptCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        // QuickKeyword 由 SearchToolbar 组件处理，此处不做额外查询
      } else {
        if (
          this.searchData.DeptName &&
          this.searchData.DeptName != ""
        ) {
          filters.push({
            FieldName: "DeptName",
            FieldValues: [this.searchData.DeptName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.DeptCode &&
          this.searchData.DeptCode != ""
        ) {
          filters.push({
            FieldName: "DeptCode",
            FieldValues: [this.searchData.DeptCode],
            Operator: "Contains"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/MasterData/GetDepartmentList", JSON.stringify(sortFilter))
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
          .catch(() => {
            this.loading = false;
          });
      }
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MasterData/DeleteDepartmentById";
        doc.$http.get(url, { id: row.DeptId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.getDepartment(row.DeptId).then(res => {
          if (res.status == 200) {
            let result = res.data;
            doc.formData = result;
            if (doc.formData.ParentId === 0 || doc.formData.ParentId === "0") {
              doc.formData.ParentId = "";
            }
          }
        })
      });
    },
    //获取该部门详情
    getDepartment(deptId) {
      let doc = this
      return new Promise(function (resolve) {
        doc.$http
          .get("/api/MasterData/GetDepartmentById", {
            id: deptId
          })
          .then(res => {
            if (res.status == 200) {
              resolve(res)
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          })
          .catch(() => { /* ignore */ });
      })

    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (
            doc.formData.DeptId &&
            doc.formData.ParentId == doc.formData.DeptId
          ) {
            return doc.$message.error(this.$t('UI.上级部门不能选择本部门'));
          }
          if (doc.formData.ParentId == "") {
            doc.formData.ParentId = 0;
          }
          let url1 = doc.formData.DeptId
            ? "/api/MasterData/UpdateDepartment"
            : "/api/MasterData/CreateDepartment";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitDepartmentList();
              if (!doc.formData.DeptId) {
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
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增');

      this.$nextTick(function () {
        this.formData = {
          Memo: ""
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
