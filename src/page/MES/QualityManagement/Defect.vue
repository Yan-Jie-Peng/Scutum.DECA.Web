<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspDefectCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspDefectName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height:  $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="DefectCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="DefectName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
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
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码')" prop="DefectCode">
              <el-input v-model="formData.DefectCode" autocomplete="off" :placeholder="$t('UI.编码')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="DefectName">
              <el-input v-model="formData.DefectName" autocomplete="off" :placeholder="$t('UI.名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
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
  </div>
</template>
<script>
export default {
  name: "InspDefect",
  data() {
    return {
      suffix: 'QCM.InspItem.',
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.检验缺陷'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        DefectCode: "",
        DefectName: "",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        DefectCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        DefectName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.DefectCode = "";
      this.searchData.DefectName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.DefectCode = "";
      this.searchData.DefectName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.DefectCode && this.searchData.DefectCode != "") {
          filters.push({
            FieldName: "DefectCode",
            FieldValues: [this.searchData.DefectCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.DefectName && this.searchData.DefectName != "") {
          filters.push({
            FieldName: "DefectName",
            FieldValues: [this.searchData.DefectName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetDefectList", JSON.stringify(sortFilter))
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
        var url = "/api/QualityMgmt/DeleteDefectById";
        doc.$http.get(url, { id: row.DefectId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit('updateList');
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
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      doc.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          let url = doc.formData.DefectId
            ? "/api/QualityMgmt/UpdateDefect"
            : "/api/QualityMgmt/CreateDefect";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.DefectId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
              doc.$emit('refresh');
            } else {
              this.edit_loading = false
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
      this.$forceUpdate();
      this.dialogName = this.$t("UI.新增");
      this.formData = {
        Memo: "",
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
