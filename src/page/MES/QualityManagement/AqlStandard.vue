<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.AQL标准')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.AqlStandardName" :placeholder="$t('UI.AQL标准名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="AqlStandardName" :label="$t('UI.AQL标准名称')" min-width="140">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
              <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 新增/编辑/查看弹窗 -->
    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.AQL标准名称')" prop="AqlStandardName">
              <el-input v-model="formData.AqlStandardName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs>
        <el-tab-pane :label="$t('UI.AQL明细')">
          <el-table :data="formData.Aql" border class="table" header-cell-class-name="table-header" :max-height="400">
            <el-table-column prop="InspLevel" :label="$t('UI.检验等级')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.InspLevel" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="SampleSizeCodeLetter" :label="$t('UI.样本量字码')">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.SampleSizeCodeLetter" maxlength="2"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="LotSizeMin" :label="$t('UI.批量下限')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.LotSizeMin" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="LotSizeMax" :label="$t('UI.批量上限')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.LotSizeMax" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="SampleSize" :label="$t('UI.样本量')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.SampleSize" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AqlValue" :label="$t('UI.AQL值')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AqlValue" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AcceptPoint" :label="$t('UI.接受限')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AcceptPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="RejectPoint" :label="$t('UI.拒收限')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.RejectPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="80" align="center" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加明细')" placement="right">
                  <el-button circle class="ItemBtn" icon="el-icon-plus" @click="addAqlRow()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.删除明细')" placement="right">
                  <el-button circle class="ItemBtn" icon="el-icon-delete" @click="removeAqlRow(scope.$index)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "AqlStandard",
  data() {
    return {
      suffix: 'QCM.AqlStandard.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: "",
      searchData: {
        QuickKeyword: "",
        AqlStandardName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      ruleForm: {
        AqlStandardName: [
          { required: true, message: this.$t('UI.请输入AQL标准名称'), trigger: "change" }
        ]
      },
      editVisible: false,
      InspLevelList: []
    };
  },
  mounted() {
    this.getData();
    this.getInspLevelList();
  },
  methods: {
    getInspLevelList() {
      this.$http.post("/api/QualityMgmt/GetInspLevelList").then(res => {
        if (res.status === 200) {
          this.InspLevelList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.AqlStandardName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.AqlStandardName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "AqlStandardId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.AqlStandardName && this.searchData.AqlStandardName !== "") {
          filters.push({
            FieldName: "AqlStandardName",
            FieldValues: [this.searchData.AqlStandardName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetAqlStandardList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status === 200) {
              const result = JSON.parse(res.data);
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
          .catch(() => {
            this.loading = false;
          });
      }
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t('UI.查看');
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.dialogName = this.$t('UI.新增AQL标准');
      this.formData = {
        AqlStandardName: "",
        Aql: []
      };
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑');
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetAqlStandardById", { id: row.AqlStandardId }).then(res => {
        if (res.status === 200) {
          const result = JSON.parse(res.data);
          doc.formData = result;
          doc.editVisible = true;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    addAqlRow() {
      if (!this.formData.Aql) {
        this.formData.Aql = [];
      }
      this.formData.Aql.push({});
    },
    removeAqlRow(index) {
      this.formData.Aql.splice(index, 1);
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate(valid => {
        if (!valid) return;
        if (this.edit_loading) return;
        const aqlList = doc.formData.Aql || [];
        for (let i = 0; i < aqlList.length; i++) {
          const row = aqlList[i];
          if (row.InspLevel === "" || row.InspLevel == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行检验等级不能为空'));
            return;
          }
          if (row.SampleSizeCodeLetter === "" || row.SampleSizeCodeLetter == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行样本量字码不能为空'));
            return;
          }
          if (row.LotSizeMin === "" || row.LotSizeMin == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行批量下限不能为空'));
            return;
          }
          if (row.LotSizeMax === "" || row.LotSizeMax == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行批量上限不能为空'));
            return;
          }
          if (row.SampleSize === "" || row.SampleSize == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行样本量不能为空'));
            return;
          }
          if (row.AqlValue === "" || row.AqlValue == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行AQL值不能为空'));
            return;
          }
          if (row.AcceptPoint === "" || row.AcceptPoint == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行接受限不能为空'));
            return;
          }
          if (row.RejectPoint === "" || row.RejectPoint == null) {
            doc.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行拒收限不能为空'));
            return;
          }
        }
        this.edit_loading = true;
        const url = doc.formData.AqlStandardId
          ? "/api/QualityMgmt/UpdateAqlStandard"
          : "/api/QualityMgmt/CreateAqlStandard";
        doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
          doc.edit_loading = false;
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            if (!doc.formData.AqlStandardId) {
              doc.searchData.PageIndex = 1;
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
      });
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/DeleteAqlStandardById", { id: row.AqlStandardId }).then(res => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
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
    }
  }
};
</script>

<style scoped>
</style>
