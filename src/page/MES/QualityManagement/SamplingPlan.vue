<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.抽样方案')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.设计') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
              <!-- <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox> -->
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SamplingPlanNo" :placeholder="$t('UI.抽样方案编号')" clearable />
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
          <el-table-column prop="SamplingPlanNo" :label="$t('UI.抽样方案编号')" min-width="140"></el-table-column>
          <el-table-column prop="SamplingPlanStatus" :label="$t('UI.状态')" width="90">
            <template #default="{row}">
              <div :class="getStatusTagClass(row.SamplingPlanStatus)" class="tag-status">{{ getSamplingPlanStatusText(row.SamplingPlanStatus) }}</div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Publish')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'Publish')">{{ $t('UI.撤销发布') }}</el-button> -->
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete($index, row)" :disabled="DisabledBtn(suffix+'Obsolete')">{{ $t('UI.废止') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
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

    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="130px" :rules="ruleForm" v-loading="loadingEdit">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.抽样方案编号')" prop="SamplingPlanNo">
              <el-input v-model="formData.SamplingPlanNo" :disabled="!canEdit" autocomplete="off" maxlength="25" :placeholder="$t('UI.编号')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-tabs>
        <el-tab-pane :label="$t('UI.抽样方案') + $t('UI.明细')">
          <el-table v-loading="loadingEdit" :data="formData.SamplingPlanDetail" border class="table" header-cell-class-name="table-header" :max-height="400">
            <el-table-column prop="InspLevel" :label="$t('UI.检验等级')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.InspLevel" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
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
            <el-table-column prop="SampleSize" :label="$t('UI.样本数量')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.SampleSize" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AqlValue" :label="$t('UI.AQL值')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AqlValue" :min="0" :precision="3" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AcceptPoint" :label="$t('UI.接受限(Ac)')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AcceptPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="RejectPoint" :label="$t('UI.拒收限(Re)')">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.RejectPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="80" align="center" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加明细')" placement="top">
                  <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addDetailRow"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="removeDetailRow(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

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
  name: "SamplingPlan",
  data() {
    return {
      suffix: "QCM.SamplingPlan.",
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: "",
      searchData: {
        QuickKeyword: "",
        SamplingPlanNo: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      ruleForm: {
        SamplingPlanNo: [{ required: true, message: this.$t('UI.请输入抽样方案编号'), trigger: "change" }]
      },
      editVisible: false,
      loadingEdit: false,
      InspLevelList: [],
      CheckListList: ["100", "200", "300"],
      SamplingPlanStatusMap: {
        100: "UI.设计",
        200: "UI.审核",
        300: "UI.发布",
        500: "UI.废止"
      },
      SamplingPlanStatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        300: "tag-status-purple",
        500: "tag-status-gray"
      }
    };
  },
  mounted() {
    this.getData();
    this.getInspLevelList();
  },
  methods: {
    getSamplingPlanStatusText(status) {
      const key = this.SamplingPlanStatusMap[status] || this.SamplingPlanStatusMap[String(status)];
      return key ? this.$t(key) : "";
    },
    getStatusTagClass(status) {
      return this.SamplingPlanStatusClassMap[status] || this.SamplingPlanStatusClassMap[String(status)] || "";
    },
    isStatus(row, status) {
      return row.SamplingPlanStatus == status || row.SamplingPlanStatus == String(status);
    },
    EditVisiable(row) {
      return this.isStatus(row, 100);
    },
    DeleteVisiable(row) {
      return this.isStatus(row, 100);
    },
    CheckVisiable(row) {
      return this.isStatus(row, 100);
    },
    UnCheckVisiable(row) {
      return this.isStatus(row, 200);
    },
    ReleaseVisiable(row) {
      return this.isStatus(row, 200);
    },
    UnReleaseVisiable(row) {
      return this.isStatus(row, 300);
    },
    ObsoleteVisiable(row) {
      return this.isStatus(row, 200);
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        const url = "/api/QualityMgmt/ReviewSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    uncheck(index, row) {
      const doc = this;
      doc.$confirmUnCheckMsg(function () {
        const url = "/api/QualityMgmt/UnReviewSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    release(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/releaseSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    unrelease(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要撤销发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/UnreleaseSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    obsolete(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.废止") + "?", doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/ObsoleteSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.废止") + doc.$t("UI.成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    getInspLevelList() {
      this.$http.post("/api/QualityMgmt/GetInspLevelList").then((res) => {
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
      this.searchData.SamplingPlanNo = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SamplingPlanNo = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SamplingPlanId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.SamplingPlanNo && this.searchData.SamplingPlanNo !== "") {
          filters.push({
            FieldName: "SamplingPlanNo",
            FieldValues: [this.searchData.SamplingPlanNo],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({
            FieldName: "SamplingPlanStatus",
            FieldValues: this.CheckListList,
            Operator: "Or"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetSamplingPlanList", JSON.stringify(sortFilter))
          .then((res) => {
            this.loading = false;
            if (res.status === 200) {
              const result = JSON.parse(res.data);
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection || [];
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
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.loadingEdit = true
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = false
      this.dialogName = this.$t("UI.新增");
      this.formData = {
        SamplingPlanNo: "",
        SamplingPlanStatus: "100",
        Memo: "",
        SamplingPlanDetail: []
      };
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.loadingEdit = true
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetSamplingPlanById", { id: row.SamplingPlanId }).then((res) => {
        this.loadingEdit = false
        if (res.status === 200) {
          const result = JSON.parse(res.data);
          if (!result.SamplingPlanDetail) {
            result.SamplingPlanDetail = [];
          }
          doc.formData = result;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    addDetailRow() {
      if (!this.formData.SamplingPlanDetail) {
        this.formData.SamplingPlanDetail = [];
      }
      this.formData.SamplingPlanDetail.push({});
    },
    removeDetailRow(index) {
      this.formData.SamplingPlanDetail.splice(index, 1);
    },
    validateDetailList() {
      const list = this.formData.SamplingPlanDetail || [];
      for (let i = 0; i < list.length; i++) {
        const row = list[i];
        if (row.InspLevel === "" || row.InspLevel == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行检验等级不能为空'));
          return false;
        }
        if (row.LotSizeMin === "" || row.LotSizeMin == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行批量下限不能为空'));
          return false;
        }
        if (row.LotSizeMax === "" || row.LotSizeMax == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行批量上限不能为空'));
          return false;
        }
        if (row.SampleSize === "" || row.SampleSize == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行样本量不能为空'));
          return false;
        }
        if (row.AqlValue === "" || row.AqlValue == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行AQL值不能为空'));
          return false;
        }
        if (row.AcceptPoint === "" || row.AcceptPoint == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行接受限不能为空'));
          return false;
        }
        if (row.RejectPoint === "" || row.RejectPoint == null) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行拒收限不能为空'));
          return false;
        }
      }
      return true;
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        if (!doc.validateDetailList()) return;

        this.edit_loading = true;
        const url = doc.formData.SamplingPlanId
          ? "/api/QualityMgmt/UpdateSamplingPlan"
          : "/api/QualityMgmt/CreateSamplingPlan";
        doc.formData.DesignedBy = this.$store.state.UserId
        doc.formData.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        doc.$http
          .post(url, JSON.stringify(doc.formData))
          .then((res) => {
            doc.edit_loading = false;
            if (res.status === 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.SamplingPlanId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
          .catch(() => {
            doc.edit_loading = false;
          });
      });
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/DeleteSamplingPlanById", { id: row.SamplingPlanId }).then((res) => {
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
