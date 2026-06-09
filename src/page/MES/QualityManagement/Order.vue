<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="title" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.创建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.检验') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.评审') }}</el-checkbox>
              <el-checkbox label="400" class="checkItem-status checkItem-status-green">{{ $t('UI.完成') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspOrderNo" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate"></el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')" min-width="130" show-overflow-tooltip></el-table-column>
          <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" width="110" :formatter="DateTimeFormat"></el-table-column>
          <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="80">
            <template #default="{row}">
              <div v-show="row.InspOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
              <div v-show="row.InspOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.检验') }}</div>
              <div v-show="row.InspOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.评审') }}</div>
              <div v-show="row.InspOrderStatus=='400'" class="tag-status tag-status-green">{{ $t('UI.完成') }}</div>
              <div v-show="row.InspOrderStatus=='500'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
            </template>
          </el-table-column>
          <el-table-column v-if="showSourceField" prop="SourceNo" :label="$t('UI.生产订单')" min-width="130" show-overflow-tooltip></el-table-column>
          <el-table-column prop="InventoryName" :label="$t('UI.产品')" min-width="120" show-overflow-tooltip></el-table-column>
          <el-table-column prop="BatchNo" :label="$t('UI.产品批次')" min-width="100" show-overflow-tooltip></el-table-column>
          <el-table-column prop="Qty" :label="$t('UI.检测数量')" width="100"></el-table-column>
          <el-table-column prop="QualifiedQty" :label="$t('UI.质检合格数量')" width="110"></el-table-column>
          <el-table-column prop="SipName" :label="$t('UI.SIP名称')" min-width="120" show-overflow-tooltip></el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.启动') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="SubmitVisiable(row)" @click="submit($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.提交') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnSubmitVisiable(row)" @click="unSubmit($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤销') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ReviewVisiable(row)" @click="review($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.评审') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="close($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.关闭') }}</el-button>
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

    <el-dialog class="dialog-large" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm" v-loading="loadingEdit">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item :label="$t('UI.单据号')" prop="InspOrderNo">
              <el-input v-model="formData.InspOrderNo" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.质检日期')" prop="InspOrderDate">
              <el-date-picker v-model="formData.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEdit" style="width:100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="showSourceField">
            <el-form-item :label="$t('UI.生产订单')" prop="SourceId">
              <MfgOrderSelect v-model="formData.SourceId" :name="formData.SourceNo" :disabled="!canEdit" :width="900" :placeholder="$t('UI.请选择')" @change="onMfgOrderChange"></MfgOrderSelect>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品')" prop="InventoryId">
              <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :disabled="!canEdit || sourceLocksInventory" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品批次')" prop="BatchNo">
              <el-input v-model="formData.BatchNo" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.SIP名称')" prop="SipId">
              <el-select v-model="formData.SipId" :disabled="!canEdit || !formData.InventoryId" filterable clearable :placeholder="$t('UI.请选择')" @change="onSipChange" style="width:100%">
                <el-option v-for="item in SipList" :key="item.SipId" :value="item.SipId" :label="item.SipName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.检测数量')" prop="Qty">
              <el-input-number v-model="formData.Qty" :min="0" :controls="false" :disabled="!canEdit" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.质检合格数量')" prop="QualifiedQty">
              <el-input-number v-model="formData.QualifiedQty" :min="0" :controls="false" :disabled="!canEdit" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-tabs>
        <el-tab-pane :label="$t('UI.检验明细')">
          <el-table :data="formData.InspOrderDetail" border header-cell-class-name="table-header" :max-height="400">
            <el-table-column prop="InspSn" :label="$t('UI.检测序号')" width="90">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.InspSn" :min="1" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="InventorySn" :label="$t('UI.序列号')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.InventorySn" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="_InspItemName" :label="$t('UI.检验项目')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_NominalValue" :label="$t('UI.目标值')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_LslValue" :label="$t('UI.下限LSL')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_UslValue" :label="$t('UI.上限USL')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_Specification" :label="$t('UI.规格要求')" min-width="110" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InspItemValue" :label="$t('UI.检验值')" min-width="110">
              <template #default="scope">
                <el-checkbox v-if="scope.row._ValueType == 1000 || scope.row._ValueType == '1000'" :disabled="!canEdit" v-model="scope.row.InspItemValue" :true-label="'1'" :false-label="'0'" @change="onInspItemValueChange(scope.row)" />
                <el-input-number v-else-if="scope.row._ValueType == 2000 || scope.row._ValueType == '2000'" :disabled="!canEdit" v-model="scope.row.InspItemValue" :precision="scope.row._ValuePrecision || 0" :controls="false" @change="onInspItemValueChange(scope.row)"></el-input-number>
                <el-input v-else :disabled="!canEdit" v-model="scope.row.InspItemValue" :placeholder="$t('UI.输入文本')" @change="onInspItemValueChange(scope.row)"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="InspResult" :label="$t('UI.检验结果')" min-width="150">
              <template #default="scope">
                <el-radio-group v-model="scope.row.InspResult" size="small" v-if="canEdit">
                  <el-radio :label="1" @click.stop="toggleInspResult(scope.row, 1)"><span style="color:green">{{ $t('UI.合格') }}</span></el-radio>
                  <el-radio :label="-1" @click.stop="toggleInspResult(scope.row, -1)"><span style="color:red">{{ $t('UI.不合格') }}</span></el-radio>
                </el-radio-group>
                <span v-else :style="{ color: scope.row.InspResult == 1 ? 'green' : scope.row.InspResult == -1 ? 'red' : '#000' }">{{ getInspResultText(scope.row.InspResult) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
const STAGE_IPQC = 2000;
const STAGE_FQC = 3000;

export default {
  name: "InspOrderPage",
  props: {
    controlPlanStage: {
      type: [Number, String],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    suffix: {
      type: String,
      default: "QCM.InspOrder."
    }
  },
  data() {
    return {
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false,
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      dialogName: "",
      editVisible: false,
      searchData: {
        QuickKeyword: "",
        InspOrderNo: "",
        InventoryId: "",
        DataRange: null,
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      SipList: [],
      CheckListList: ["100", "200", "300"],
      ruleForm: {
        InspOrderNo: [{ required: true, message: this.$t("UI.请输入单据号"), trigger: "change" }],
        InspOrderDate: [{ required: true, message: this.$t("UI.请填写质检日期"), trigger: "change" }],
        InventoryId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        BatchNo: [{ required: true, message: this.$t("UI.请填写产品批次"), trigger: "change" }],
        SipId: [{ required: true, message: this.$t("UI.请选择标准检验规程"), trigger: "change" }],
        Qty: [{ required: true, message: this.$t("UI.请填写检测数量"), trigger: "change" }],
        QualifiedQty: [{ required: true, message: this.$t("UI.请填写合格数量"), trigger: "change" }]
      }
    };
  },
  computed: {
    showSourceField() {
      const stage = Number(this.controlPlanStage);
      return stage === STAGE_IPQC || stage === STAGE_FQC;
    },
    sourceLocksInventory() {
      return this.showSourceField && !!this.formData.SourceId;
    }
  },
  mounted() {
    this.updateSourceRules();
    this.getData();
  },
  methods: {
    updateSourceRules() {
      if (this.showSourceField) {
        this.ruleForm.SourceId = [{ required: true, message: this.$t("UI.请选择生产订单"), trigger: "change" }];
      } else {
        delete this.ruleForm.SourceId;
      }
    },
    toInt(val) {
      if (val === null || val === undefined) return val;
      const n = typeof val === "string" ? parseInt(val, 10) : val;
      return Number.isNaN(n) ? val : n;
    },
    getInspResultText(val) {
      const v = this.toInt(val);
      if (v === 1) return this.$t("UI.合格");
      if (v === -1) return this.$t("UI.不合格");
      if (v === 0) return this.$t("UI.未检");
      return "-";
    },
    toggleInspResult(row, val) {
      const cur = this.toInt(row.InspResult);
      if (cur === val) {
        setTimeout(() => {
          row.InspResult = 0;
        }, 0);
      } else {
        row.InspResult = val;
      }
    },
    onInspItemValueChange(row) {
      if (row._ValueType != 2000 && row._ValueType != "2000") return;
      let pass = true;
      const val = parseFloat(row.InspItemValue);
      if (row._LslValue && !Number.isNaN(val) && val < parseFloat(row._LslValue)) pass = false;
      if (row._UslValue && !Number.isNaN(val) && val > parseFloat(row._UslValue)) pass = false;
      if (!row._LslValue && !row._UslValue && row._NominalValue) {
        if (parseFloat(row._NominalValue) !== val) pass = false;
      }
      row.InspResult = pass ? 1 : -1;
    },
    onMfgOrderChange(row) {
      if (row && row.MfgOrderId) {
        this.formData.SourceId = row.MfgOrderId;
        this.formData.SourceNo = row.MfgOrderNo;
        this.formData.InventoryId = row.ProductId;
        this.formData.InventoryName = row.ProductName;
        this.formData.SipId = null;
        this.formData.InspOrderDetail = [];
        this.getSipList();
      } else {
        this.formData.SourceId = "";
        this.formData.SourceNo = "";
      }
    },
    onInventoryChange(val) {
      if (val && val.InventoryId) {
        this.formData.InventoryName = val.InventoryName;
      }
      this.formData.SipId = null;
      this.formData.InspOrderDetail = [];
      this.getSipList();
    },
    getSipList() {
      if (!this.formData.InventoryId) {
        this.SipList = [];
        return Promise.resolve([]);
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: "SipStatus", FieldValues: ["300"], Operator: "Equals" },
          { FieldName: "InventoryId", FieldValues: [this.formData.InventoryId], Operator: "Equals" }
        ]
      };
      return this.$http.post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.SipList = JSON.parse(res.data).Collection || [];
          if (this.SipList.length === 1 && this.canEdit && !this.formData.SipId) {
            this.formData.SipId = this.SipList[0].SipId;
            this.onSipChange(this.formData.SipId);
          }
        } else {
          this.SipList = [];
        }
        return this.SipList;
      }).catch(() => {
        this.SipList = [];
        return [];
      });
    },
    onSipChange(sipId) {
      if (!sipId) {
        this.formData.InspOrderDetail = [];
        return;
      }
      this.$http.get("/api/QualityMgmt/GetSipById", { id: sipId }).then((res) => {
        if (res.status === 200) {
          const sip = JSON.parse(res.data);
          this.formData.SipName = sip.SipName;
          if (sip.SampleSize != null || sip.SamplingSize != null) {
            this.formData.Qty = sip.SampleSize != null ? sip.SampleSize : sip.SamplingSize;
          }
          this.formData.InspOrderDetail = this.buildDetailFromSip(sip);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    buildDetailFromSip(sip) {
      const items = (sip.SipInspItem || []).slice().sort((a, b) => a.InspItemSn - b.InspItemSn);
      return items.map((item) => ({
        InspSn: item.InspItemSn,
        InventorySn: "",
        SipInspItemId: item.SipInspItemId,
        InspItemValue: item.ValueType == 1000 || item.ValueType == "1000" ? "" : (item.ValueType == 2000 || item.ValueType == "2000" ? null : ""),
        InspResult: 0,
        _InspItemName: item.InspItemName,
        _InspItemType: item.InspItemType,
        _ValueType: item.ValueType,
        _ValuePrecision: item.ValuePrecision,
        _NominalValue: item.NominalValue,
        _LslValue: item.LslValue,
        _UslValue: item.UslValue,
        _Specification: item.Specification,
        _IsSpcItem: item.IsSpcItem
      }));
    },
    enrichDetailFromSip(sip, details) {
      const map = {};
      (sip.SipInspItem || []).forEach((item) => {
        map[item.SipInspItemId] = item;
      });
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {};
        return {
          ...row,
          InspResult: this.toInt(row.InspResult),
          InspItemValue: row.InspItemValue == null ? (item.ValueType == 2000 || item.ValueType == "2000" ? null : "") : row.InspItemValue,
          _InspItemName: item.InspItemName || row._InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType,
          _ValuePrecision: item.ValuePrecision,
          _NominalValue: item.NominalValue,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _Specification: item.Specification,
          _IsSpcItem: item.IsSpcItem
        };
      }).sort((a, b) => a.InspSn - b.InspSn);
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      data.ControlPlanStage = Number(this.controlPlanStage);
      if (this.showSourceField) {
        data.SourceType = "MfgOrder";
      } else {
        data.SourceType = "";
        data.SourceId = 0;
      }
      delete data.SourceNo;
      (data.InspOrderDetail || []).forEach((item) => {
        Object.keys(item).forEach((key) => {
          if (key.startsWith("_")) delete item[key];
        });
        if (item.InspItemValue == null) item.InspItemValue = "";
        item.InspResult = this.toInt(item.InspResult) || 0;
      });
      return data;
    },
    EditVisiable(row) {
      return row.InspOrderStatus == "100" || row.InspOrderStatus == "200";
    },
    StartVisiable(row) {
      return row.InspOrderStatus == "100";
    },
    DeleteVisiable(row) {
      return row.InspOrderStatus == "100";
    },
    SubmitVisiable(row) {
      return row.InspOrderStatus == "200";
    },
    UnSubmitVisiable(row) {
      return row.InspOrderStatus == "300";
    },
    ReviewVisiable(row) {
      return row.InspOrderStatus == "300";
    },
    CloseVisiable(row) {
      return row.InspOrderStatus == "200";
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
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
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    getData() {
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") return;
      const sortFilter = {
        sortConditions: [{ FieldName: "InspOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [
        { FieldName: "ControlPlanStage", FieldValues: [String(this.controlPlanStage)], Operator: "Equals" }
      ];
      if (this.searchData.InventoryId) {
        filters.push({ FieldName: "InventoryId", FieldValues: [this.searchData.InventoryId], Operator: "Equals" });
      }
      if (this.searchData.InspOrderNo) {
        filters.push({ FieldName: "InspOrderNo", FieldValues: [this.searchData.InspOrderNo], Operator: "Contains" });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: "InspOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")],
          Operator: "IsGreaterThanOrEqaulTo"
        });
        filters.push({
          FieldName: "InspOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, "day").format("YYYY-MM-DD")],
          Operator: "IsLessThan"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: "InspOrderStatus", FieldValues: this.CheckListList, Operator: "Or" });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post("/api/QualityMgmt/GetInspOrderList", JSON.stringify(sortFilter)).then((res) => {
        this.loading = false;
        if (res.status === 200) {
          const result = JSON.parse(res.data);
          this.TotalCount = result.TotalCount;
          this.tableData = result.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    handleAdd() {
      this.canEdit = true;
      this.dialogName = this.$t("UI.新增");
      this.editVisible = true;
      this.loadingEdit = false;
      this.SipList = [];
      this.formData = {
        InspOrderDate: this.$moment().format("YYYY-MM-DD"),
        ControlPlanStage: Number(this.controlPlanStage),
        SourceType: this.showSourceField ? "MfgOrder" : "",
        SourceId: this.showSourceField ? "" : 0,
        SourceNo: "",
        InventoryId: "",
        InventoryName: "",
        BatchNo: "",
        SipId: null,
        SipName: "",
        Qty: 0,
        QualifiedQty: 0,
        Memo: "",
        InspOrderDetail: []
      };
      this.$http.get("/api/SystemMgmt/GetOrderNo", { orderType: 1040 }).then((res) => {
        if (res.status === 200) {
          this.formData.InspOrderNo = JSON.parse(res.data);
        }
      });
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.getById(row);
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.getById(row);
    },
    getById(row) {
      this.loadingEdit = true;
      this.$http.get("/api/QualityMgmt/GetInspOrderById", { id: row.InspOrderId }).then((res) => {
        if (res.status === 200) {
          const data = JSON.parse(res.data);
          if (!data.InspOrderDetail) data.InspOrderDetail = [];
          this.formData = data;
          if (this.showSourceField && data.SourceId) {
            this.formData.SourceNo = data.SourceNo || data.MfgOrderNo || "";
          }
          this.getSipList().then(() => {
            if (data.SipId) {
              this.$http.get("/api/QualityMgmt/GetSipById", { id: data.SipId }).then((sipRes) => {
                if (sipRes.status === 200) {
                  const sip = JSON.parse(sipRes.data);
                  this.formData.InspOrderDetail = this.enrichDetailFromSip(sip, data.InspOrderDetail);
                }
                this.loadingEdit = false;
              }).catch(() => {
                this.loadingEdit = false;
              });
            } else {
              this.loadingEdit = false;
            }
          });
        } else {
          this.loadingEdit = false;
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loadingEdit = false;
      });
    },
    saveEdit() {
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        if (!this.formData.InspOrderDetail || this.formData.InspOrderDetail.length === 0) {
          this.$message.warning(this.$t("UI.请选择标准检验规程"));
          return;
        }
        if (this.formData.Qty <= 0) {
          this.$message.warning(this.$t("UI.总量不能为零"));
          return;
        }
        const payload = this.prepareFormDataForSave();
        const url = payload.InspOrderId ? "/api/QualityMgmt/UpdateInspOrder" : "/api/QualityMgmt/CreateInspOrder";
        this.edit_loading = true;
        this.$http.post(url, JSON.stringify(payload)).then((res) => {
          this.edit_loading = false;
          if (res.status === 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.editVisible = false;
            if (!payload.InspOrderId) this.searchData.PageIndex = 1;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
        });
      });
    },
    start(index, row) {
      this.$confirm(this.$t("UI.确定启动检验吗？"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        this.$http.get("/api/QualityMgmt/StartInspOrder", { id: row.InspOrderId, userId: this.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.启动检验成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    submit(index, row) {
      this.$confirm(this.$t("UI.确定提交检验吗？"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        this.$http.get("/api/QualityMgmt/SubmitInspOrder", { id: row.InspOrderId, userId: this.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.提交检验成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    unSubmit(index, row) {
      this.$confirm(this.$t("UI.确定撤销检验吗？"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        this.$http.get("/api/QualityMgmt/UnSubmitInspOrder", { id: row.InspOrderId, userId: this.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.撤销检验成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    review(index, row) {
      this.$confirm(this.$t("UI.确定评审检验吗？"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        this.$http.get("/api/QualityMgmt/ReviewInspOrder", { id: row.InspOrderId, userId: this.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.评审检验成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    close(index, row) {
      this.$confirm(this.$t("UI.确定关闭检验吗？"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        this.$http.get("/api/QualityMgmt/CloseInspOrder", { id: row.InspOrderId, userId: this.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.关闭检验成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get("/api/QualityMgmt/DeleteInspOrderById", { id: row.InspOrderId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.删除成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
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
.el-radio-group {
  display: flex;
  justify-content: space-between;
}
.el-radio {
  display: flex;
  flex-flow: row;
  margin-right: 0;
}
:deep(.el-radio__label) {
  padding-left: 10px;
}
:deep(.el-radio.el-radio--small) {
  height: 30px;
}
</style>
