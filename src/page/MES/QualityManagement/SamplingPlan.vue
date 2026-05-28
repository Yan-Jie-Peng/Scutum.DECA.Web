<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.抽样计划')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SamplingPlanNo" :placeholder="$t('UI.抽样计划编号')" clearable />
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
          <el-table-column prop="SamplingPlanNo" :label="$t('UI.抽样计划编号')"></el-table-column>
          <el-table-column prop="SamplingPlanStatus" :label="$t('UI.状态')">
            <template #default="{row}">
              <div v-show="row.SamplingPlanStatus == '100'" class="tag-status tag-status-green">{{ $t('UI.新建') }}</div>
              <div v-show="row.SamplingPlanStatus == '200'" class="tag-status tag-status-blue">{{ $t('UI.审核') }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="IsSelfDefine" :label="$t('UI.自定义')">
            <template #default="{row}">
              <el-tag :type="row.IsSelfDefine ? 'success' : 'info'" disable-transitions>{{ row.IsSelfDefine ? $t('UI.是') : $t('UI.否') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="InspLevel" :label="$t('UI.检验等级')">
            <template #default="{row}">{{ getInspLevelText(row.InspLevel) }}</template>
          </el-table-column>
          <el-table-column prop="SamplingSize" :label="$t('UI.抽检数量')"></el-table-column>
          <el-table-column prop="SamplingIntervalType" :label="$t('UI.抽检间隔类型')">
            <template #default="{row}">{{ getSamplingIntervalTypeText(row.SamplingIntervalType) }}</template>
          </el-table-column>
          <el-table-column prop="SamplingInterval" :label="$t('UI.抽检间隔')"></el-table-column>
          <el-table-column prop="OpUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="OpDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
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
      <el-form ref="form" :model="formData" label-width="130px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.抽样计划编号')" prop="SamplingPlanNo">
              <el-input v-model="formData.SamplingPlanNo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.编号')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.自定义')" prop="IsSelfDefine">
              <el-switch v-model="formData.IsSelfDefine" :disabled="!canEdit"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.检验等级')" prop="InspLevel">
              <el-select v-model="formData.InspLevel" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.抽检数量')" prop="SamplingSize">
              <el-input-number :disabled="!canEdit" v-model="formData.SamplingSize" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.抽检间隔类型')" prop="SamplingIntervalType">
              <el-select v-model="formData.SamplingIntervalType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in SamplingIntervalTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.抽检间隔')" prop="SamplingInterval">
              <el-input-number :disabled="!canEdit" v-model="formData.SamplingInterval" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.抽样方法说明')" prop="SamplingMethodDesc">
              <el-input type="textarea" :autosize="{ minRows: 2, maxRows: 6 }" v-model="formData.SamplingMethodDesc" :disabled="!canEdit" :placeholder="$t('UI.抽样方法说明')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-tabs>
        <el-tab-pane :label="$t('UI.检验缺陷')">
          <el-table :data="formData.SamplingPlanByDefect" border class="table" header-cell-class-name="table-header" :max-height="360">
            <el-table-column prop="InspDefectSeverity" :label="$t('UI.缺陷等级')">
              <template #default="scope">
                <el-select v-model="scope.row.InspDefectSeverity" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspDefectSeverityList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="AqlValue" :label="$t('UI.AQL值')">
              <template #default="scope">
                <el-input-number v-model="scope.row.AqlValue" :min="0" :precision="3" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AcceptPoint" :label="$t('UI.接受限(Ac)')">
              <template #default="scope">
                <el-input-number v-model="scope.row.AcceptPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="RejectPoint" :label="$t('UI.拒收限(Re)')">
              <template #default="scope">
                <el-input-number v-model="scope.row.RejectPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column v-if="canEdit" :label="$t('UI.操作')" width="80" align="center" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加明细')" placement="top">
                  <el-button circle icon="el-icon-plus" size="small" @click="addDefectRow"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-button circle icon="el-icon-delete" size="small" @click="removeDefectRow(scope.$index)"></el-button>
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
        SamplingPlanNo: [{ required: true, message: this.$t('UI.请输入抽样计划编号'), trigger: "change" }],
        InspLevel: [{ required: true, message: this.$t('UI.请选择检验等级'), trigger: "change" }],
        SamplingSize: [{ required: true, message: this.$t('UI.请填写抽检数量'), trigger: "change" }],
        SamplingIntervalType: [{ required: true, message: this.$t('UI.请选择抽检间隔类型'), trigger: "change" }],
        SamplingInterval: [{ required: true, message: this.$t('UI.请填写抽检间隔'), trigger: "change" }],
        SamplingMethodDesc: [{ required: true, message: this.$t('UI.请填写抽样方法说明'), trigger: "change" }]
      },
      editVisible: false,
      InspLevelList: [],
      SamplingIntervalTypeList: [],
      InspDefectSeverityList: [],
      CheckListList: ["100", "200"],
    };
  },
  mounted() {
    this.getData();
    this.getInspLevelList();
    this.getSamplingIntervalTypeList();
    this.getInspDefectSeverityList();
  },
  methods: {
    DateTimeFormat(row, column, cellValue) {
      const v = cellValue != null && cellValue !== "" ? cellValue : row[column.property];
      if (!v) return "";
      return this.$moment(v).format("YYYY-MM-DD HH:mm:ss");
    },
    getInspLevelText(val) {
      const o = this.InspLevelList.find((a) => a.EnumValue == val);
      return o ? o.DisplayName : val;
    },
    getSamplingIntervalTypeText(val) {
      const o = this.SamplingIntervalTypeList.find((a) => a.EnumValue == val);
      return o ? o.DisplayName : val;
    },
    EditVisiable(row) {
      return row.SamplingPlanStatus == "100" || row.SamplingPlanStatus == 100;
    },
    DeleteVisiable(row) {
      return row.SamplingPlanStatus == "100" || row.SamplingPlanStatus == 100;
    },
    CheckVisiable(row) {
      return row.SamplingPlanStatus == "100" || row.SamplingPlanStatus == 100;
    },
    UnCheckVisiable(row) {
      return row.SamplingPlanStatus == "200" || row.SamplingPlanStatus == 200;
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        const url = "/api/QualityMgmt/ApproveSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, handlerId: user }).then((res) => {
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
        const url = "/api/QualityMgmt/UnApproveSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, unhandlerId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getInspLevelList() {
      this.$http.get("/api/QualityMgmt/GetInspLevelList").then((res) => {
        if (res.status === 200) {
          this.InspLevelList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getSamplingIntervalTypeList() {
      this.$http.get("/api/QualityMgmt/GetSamplingIntervalTypeList").then((res) => {
        if (res.status === 200) {
          this.SamplingIntervalTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getInspDefectSeverityList() {
      this.$http.post("/api/QualityMgmt/GetInspDefectSeverityList").then((res) => {
        if (res.status === 200) {
          this.InspDefectSeverityList = JSON.parse(res.data);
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
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.dialogName = this.$t("UI.新增");
      this.formData = {
        SamplingPlanNo: "",
        SamplingPlanStatus: "100",
        IsSelfDefine: false,
        InspLevel: "",
        SamplingSize: 0,
        SamplingIntervalType: "",
        SamplingInterval: 0,
        SamplingMethodDesc: "",
        Memo: "",
        SamplingPlanByDefect: [],
      };
      var url = "/api/SystemMgmt/GetOrderNo";
      this.$http.get(url, { orderType: 1050 }).then(res => {
        if (res.status == 200) {
          this.formData.SamplingPlanNo = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      doc.editVisible = true;
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetSamplingPlanById", { id: row.SamplingPlanId }).then((res) => {
        if (res.status === 200) {
          const result = JSON.parse(res.data);
          doc.formData = result;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    addDefectRow() {
      this.formData.SamplingPlanByDefect.push({});
    },
    removeDefectRow(index) {
      this.formData.SamplingPlanByDefect.splice(index, 1);
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        const list = doc.formData.SamplingPlanByDefect || [];
        for (let i = 0; i < list.length; i++) {
          if (list[i].InspDefectSeverity === "" || list[i].InspDefectSeverity == null) {
            doc.$message.warning(this.$t('UI.按缺陷等级明细第') + (i + 1) + this.$t('UI.行请选择缺陷等级'));
            return;
          }
        }

        doc.formData.OpUserId = this.$store.state.UserId;
        doc.formData.OpDateTime = this.$moment().format(
          "YYYY-MM-DD HH:mm:ss"
        );
        this.edit_loading = true;
        const url = doc.formData.SamplingPlanId
          ? "/api/QualityMgmt/UpdateSamplingPlan"
          : "/api/QualityMgmt/CreateSamplingPlan";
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
