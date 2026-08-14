<template>
  <div v-dialogDrag>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-if="canEdit" :disabled="DisabledBtn(suffix + (formData.SipId ? 'Edit' : 'Add'))">{{ $t('UI.保存') }}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Sip' }">{{ $t('UI.标准检验规程') }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div style="margin-top:20px;height:calc(100% - 42px);overflow-y:auto;overflow-x:hidden" v-loading="loading">
        <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-form-item :label="$t('UI.产品')" prop="InventoryId">
                <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :disabled="!canEdit" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP类型')" prop="SipType">
                <el-select v-model="formData.SipType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in SipTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP名称')" prop="SipName">
                <el-input v-model="formData.SipName" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP版本')" prop="SipVersion">
                <el-input v-model="formData.SipVersion" :disabled="!canEdit" maxlength="10" :placeholder="$t('UI.输入文本')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.检验类型')" prop="InspType">
                <el-select v-model="formData.InspType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.检验方案')" prop="SamplingPlanNo">
                <el-select v-model="formData.SamplingPlanNo" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择检验方案')" @change="onSamplingPlanNoChange">
                  <el-option v-for="item in PublishedSamplingPlanList" :key="item.SamplingPlanId" :value="item.SamplingPlanNo" :label="item.SamplingPlanNo"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.检验等级')" prop="InspLevel">
                <el-select v-model="formData.InspLevel" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.样本数量')" prop="SampleSize">
                <el-input-number :disabled="!canEdit" v-model="formData.SampleSize" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.抽样类型')" prop="SamplingType">
                <el-select v-model="formData.SamplingType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="onMainSamplingTypeChange">
                  <el-option v-for="item in SamplingTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.抽样间隔')" prop="SamplingInterval">
                <el-input-number :disabled="!canEdit" v-model="formData.SamplingInterval" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.备注')">
                <el-input v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <div class="sip-detail-section">
          <div class="sip-detail-header">
            <span class="sip-detail-title">{{ $t('UI.规程明细') }}</span>
            <el-button v-if="canEdit" class="add-action-btn" @click="openAddItemDialog">{{ $t('UI.添加') }}</el-button>
          </div>
          <div class="cp-item-list">
            <div v-if="!(formData.SipInspItem || []).length" class="cp-item-empty">{{ $t('UI.暂无数据') }}</div>
            <div v-for="(item, index) in formData.SipInspItem" :key="item._rowKey || index" class="cp-item-card">
              <div class="cp-item-body">
                <el-row :gutter="12">
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.项目类型') }}：</span>{{ getEnumText(InspItemTypeList, item.InspItemType) || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.项目名称') }}：</span>{{ item.InspItemName || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field cp-item-field-switch">
                      <span class="label">{{ $t('UI.启用过程控制') }}：</span>
                      <el-switch :disabled="!canEdit" v-model="item.IsSpcItem"></el-switch>
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.值类型') }}：</span>{{ formatValueTypeDisplay(item) }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.默认值') }}：</span>{{ formatBoolishValue(item.ValueType, item.ValueDefault) }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.目标值') }}：</span>{{ hasTarget(item) ? formatBoolishValue(item.ValueType, item.NominalValue) : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">LSL / USL：</span>{{ displayLimit(item.LslValue) }} / {{ displayLimit(item.UslValue) }}
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.规格要求') }}：</span>{{ item.Specification || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.测量设备') }}：</span>{{ item.MeasurementDevice || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.控制方法') }}：</span>{{ item.InspMethodDesc || '-' }}
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.AQL') }}：</span>{{ item.AqlValue != null && item.AqlValue !== '' ? item.AqlValue : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.接受限') }}：</span>{{ item.AcceptPoint != null && item.AcceptPoint !== '' ? item.AcceptPoint : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.拒收限') }}：</span>{{ item.RejectPoint != null && item.RejectPoint !== '' ? item.RejectPoint : '-' }}
                    </div>
                  </el-col>
                </el-row>
              </div>
              <div class="cp-item-actions">
                <el-button text class="main-operation-button" @click="openEditItemDialog(item, index)">{{ canEdit ? $t('UI.编辑') : $t('UI.查看') }}</el-button>
                <el-button v-if="canEdit" text class="main-operation-button" @click="deleteSipInspItem(index)">{{ $t('UI.删除') }}</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog class="dialog-small" :title="itemDialogTitle" v-model="itemDialogVisible" :close-on-click-modal="false" append-to-body top="8vh">
      <el-form ref="itemForm" :model="itemFormData" label-width="120px" :rules="itemRuleForm" :disabled="!canEdit">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.项目类型')" prop="InspItemType">
              <el-select :disabled="!canEdit" v-model="itemFormData.InspItemType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InspItemTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.项目名称')" prop="InspItemName">
              <el-input :disabled="!canEdit" v-model="itemFormData.InspItemName" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.值类型')" prop="ValueType">
              <el-select :disabled="!canEdit" v-model="itemFormData.ValueType" filterable clearable :placeholder="$t('UI.请选择')" @change="onItemValueTypeChange">
                <el-option v-for="item in ValueTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.值精度')" prop="ValuePrecision">
              <el-input-number
                :disabled="!canEdit || !isNumericType(itemFormData.ValueType)"
                v-model="itemFormData.ValuePrecision"
                :min="0"
                :max="10"
                :precision="0"
                :controls="false"
                style="width:100%"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.默认值')">
              <el-select
                v-if="isBooleanType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.ValueDefault"
                clearable
                :placeholder="$t('UI.请选择')"
              >
                <el-option value="1" :label="$t('UI.是')"></el-option>
                <el-option value="0" :label="$t('UI.否')"></el-option>
              </el-select>
              <el-input-number
                v-else-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.ValueDefault"
                :precision="itemFormData.ValuePrecision || 0"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
              ></el-input-number>
              <el-input
                v-else
                :disabled="!canEdit || !isStringType(itemFormData.ValueType)"
                v-model="itemFormData.ValueDefault"
                :placeholder="$t('UI.输入文本')"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.目标值')">
              <el-select
                v-if="isBooleanType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.NominalValue"
                clearable
                :placeholder="$t('UI.请选择')"
              >
                <el-option value="1" :label="$t('UI.是')"></el-option>
                <el-option value="0" :label="$t('UI.否')"></el-option>
              </el-select>
              <el-input-number
                v-else
                :disabled="!canEdit || !isNumericType(itemFormData.ValueType)"
                v-model="itemFormData.NominalValue"
                :precision="itemFormData.ValuePrecision || 0"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.下限LSL')" prop="LslValue" :required="isNumericType(itemFormData.ValueType)">
              <el-input-number
                :disabled="!canEdit || !isNumericType(itemFormData.ValueType)"
                v-model="itemFormData.LslValue"
                :precision="itemFormData.ValuePrecision || 0"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.上限USL')" prop="UslValue" :required="isNumericType(itemFormData.ValueType)">
              <el-input-number
                :disabled="!canEdit || !isNumericType(itemFormData.ValueType)"
                v-model="itemFormData.UslValue"
                :precision="itemFormData.ValuePrecision || 0"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.规格要求')">
              <el-input :disabled="!canEdit" v-model="itemFormData.Specification" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.测量设备')">
              <el-input :disabled="!canEdit" v-model="itemFormData.MeasurementDevice" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.控制方法')">
              <el-input :disabled="!canEdit" v-model="itemFormData.InspMethodDesc" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.AQL')">
              <el-select
                v-if="canSelectItemAql"
                :disabled="!canEdit"
                v-model="itemFormData.AqlValue"
                filterable
                clearable
                :placeholder="$t('UI.请选择')"
                style="width:100%"
              >
                <el-option v-for="aql in itemAqlOptions" :key="aql" :value="aql" :label="aql"></el-option>
              </el-select>
              <el-input-number
                v-else
                :disabled="!canEdit"
                v-model="itemFormData.AqlValue"
                :min="0"
                :precision="3"
                :controls="false"
                style="width:100%"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.接受限')">
              <el-input-number :disabled="!canEdit" v-model="itemFormData.AcceptPoint" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.拒收限')">
              <el-input-number :disabled="!canEdit" v-model="itemFormData.RejectPoint" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input :disabled="!canEdit" v-model="itemFormData.Memo" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveItemDialog" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="itemDialogVisible = false" class="dialog-footer-cancel">{{ canEdit ? $t('UI.取消') : $t('UI.关闭') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
const SAMPLING_NONE = 0;
const SAMPLING_BY_LOT = 1;
const SAMPLING_BY_TIME = 2;
const SAMPLING_AQL = 3;
const VALUE_BOOLEAN = 1000;
const VALUE_NUMERIC = 2000;
const VALUE_STRING = 3000;
const SIP_TYPE_IQC = 1000;
const SIP_TYPE_IPQC = 2000;
const SIP_TYPE_OQC = 4000;

let sipItemKeySeq = 1;

export default {
  name: "SipSet",
  data() {
    return {
      suffix: "QCM.Sip.",
      SAMPLING_NONE,
      SAMPLING_BY_LOT,
      SAMPLING_BY_TIME,
      SAMPLING_AQL,
      InventoryFilters: [],
      name: "",
      canEdit: false,
      loading: false,
      edit_loading: false,
      formData: {
        InventoryId: "",
        InventoryName: "",
        SipType: null,
        InspType: null,
        SipName: "",
        SipVersion: "",
        SamplingPlanNo: "",
        SamplingType: SAMPLING_NONE,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: 0,
        SipStatus: "100",
        Memo: "",
        SipInspItem: []
      },
      SipTypeList: [],
      InspTypeList: [],
      SamplingTypeList: [],
      InspLevelList: [],
      InspItemTypeList: [],
      ValueTypeList: [],
      PublishedSamplingPlanList: [],
      itemDialogVisible: false,
      itemDialogTitle: "",
      itemEditIndex: -1,
      itemFormData: {},
      ruleForm: {
        InventoryId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        SipType: [{ required: true, message: this.$t("UI.请选择类型"), trigger: "change" }],
        InspType: [{ required: true, message: this.$t("UI.请选择检验类型"), trigger: "change" }],
        SipName: [{ required: true, message: this.$t("UI.请填写SIP名称"), trigger: "change" }],
        SipVersion: [{ required: true, message: this.$t("UI.请填写版本"), trigger: "change" }],
        SamplingType: [{ required: true, message: this.$t("UI.行抽样类型不能为空"), trigger: "change" }],
        InspLevel: [{ required: true, message: this.$t("UI.请选择检验等级"), trigger: "change" }]
      },
      itemRuleForm: {
        InspItemType: [{ required: true, message: this.$t("UI.请选择项目类型"), trigger: "change" }],
        InspItemName: [{ required: true, message: this.$t("UI.请填写名称"), trigger: "change" }],
        ValueType: [{ required: true, message: this.$t("UI.请选择值类型"), trigger: "change" }],
        LslValue: [{
          validator: (rule, value, callback) => {
            if (!this.isNumericType(this.itemFormData.ValueType)) {
              callback();
              return;
            }
            if (value === "" || value == null) {
              callback(new Error(this.$t("UI.请填写上下限")));
              return;
            }
            callback();
          },
          trigger: "change"
        }],
        UslValue: [{
          validator: (rule, value, callback) => {
            if (!this.isNumericType(this.itemFormData.ValueType)) {
              callback();
              return;
            }
            if (value === "" || value == null) {
              callback(new Error(this.$t("UI.请填写上下限")));
              return;
            }
            callback();
          },
          trigger: "change"
        }]
      },
      samplingPlanDetailList: []
    };
  },
  computed: {
    canSelectItemAql() {
      return !!(this.formData.SamplingPlanNo && this.formData.InspLevel !== "" && this.formData.InspLevel != null);
    },
    itemAqlOptions() {
      const level = this.formData.InspLevel;
      const seen = new Set();
      const opts = [];
      (this.samplingPlanDetailList || []).forEach((d) => {
        if (d.InspLevel != level) return;
        if (d.AqlValue === "" || d.AqlValue == null) return;
        const num = Number(d.AqlValue);
        const key = Number.isNaN(num) ? String(d.AqlValue) : num;
        if (seen.has(key)) return;
        seen.add(key);
        opts.push(Number.isNaN(num) ? d.AqlValue : num);
      });
      return opts.sort((a, b) => Number(a) - Number(b));
    }
  },
  mounted() {
    this.loadEnumLists();
    this.getPublishedSamplingPlanList();
    this.initPage();
  },
  methods: {
    initPage() {
      const query = this.$route.query || {};
      if (query.id) {
        if (query.show) {
          this.canEdit = false;
          this.name = this.$t("UI.查看");
        } else {
          this.canEdit = true;
          this.name = this.$t("UI.编辑");
        }
        this.getById(query.id);
      } else if (query.copyId) {
        this.canEdit = true;
        this.name = this.$t("UI.新增");
        this.loadCopyData(query.copyId);
      } else {
        this.canEdit = true;
        this.name = query.name || this.$t("UI.新增");
        this.formData = this.createEmptyForm();
      }
    },
    createEmptyForm() {
      return {
        InventoryId: "",
        InventoryName: "",
        SipType: null,
        InspType: null,
        SipName: "",
        SipVersion: "",
        SamplingPlanNo: "",
        SamplingType: SAMPLING_NONE,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: 0,
        SipStatus: "100",
        Memo: "",
        SipInspItem: []
      };
    },
    onInventoryChange(row) {
      if (row && row.InventoryId) {
        this.formData.InventoryName = row.InventoryName || "";
        const sipType = this.resolveSipTypeFromInventory(row);
        if (sipType != null) {
          this.formData.SipType = sipType;
        }
      } else {
        this.formData.InventoryName = "";
      }
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate(["InventoryId", "SipType"]);
      });
    },
    // 采购件→来料检，自制件→过程检，销售件→出货检（多选时优先采购>销售>自制）
    resolveSipTypeFromInventory(inv) {
      if (!inv) return null;
      if (inv.IsPurchase) return SIP_TYPE_IQC;
      if (inv.IsSale) return SIP_TYPE_OQC;
      if (inv.IsSelf) return SIP_TYPE_IPQC;
      return null;
    },
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : (val == null || val === "" ? "" : val);
    },
    formatValueTypeDisplay(item) {
      const name = this.getEnumText(this.ValueTypeList, item.ValueType);
      if (!name) return "-";
      if (this.isNumericType(item.ValueType) && item.ValuePrecision != null && item.ValuePrecision !== "") {
        return `${name}(${item.ValuePrecision})`;
      }
      return name;
    },
    isBooleanType(val) {
      return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN);
    },
    isNumericType(val) {
      return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC);
    },
    isStringType(val) {
      return val == VALUE_STRING || val == String(VALUE_STRING);
    },
    hasTarget(item) {
      return this.isBooleanType(item.ValueType) || this.isNumericType(item.ValueType);
    },
    displayLimit(val) {
      return val === "" || val == null ? "-" : val;
    },
    formatBoolishValue(valueType, val) {
      if (val === "" || val == null) return "-";
      if (this.isBooleanType(valueType)) {
        if (val == "1" || val === 1 || val === true) return this.$t("UI.是");
        if (val == "0" || val === 0 || val === false) return this.$t("UI.否");
      }
      return val;
    },
    isSamplingNone(row) {
      return row.SamplingType == SAMPLING_NONE || row.SamplingType == String(SAMPLING_NONE);
    },
    isSamplingByLot(row) {
      return row.SamplingType == SAMPLING_BY_LOT || row.SamplingType == String(SAMPLING_BY_LOT);
    },
    isSamplingByTime(row) {
      return row.SamplingType == SAMPLING_BY_TIME || row.SamplingType == String(SAMPLING_BY_TIME);
    },
    isSamplingAql(row) {
      return row.SamplingType == SAMPLING_AQL || row.SamplingType == String(SAMPLING_AQL);
    },
    loadEnumLists() {
      const enumApis = [
        { url: "/api/QualityMgmt/GetSipTypeList", key: "SipTypeList" },
        { url: "/api/QualityMgmt/GetInspTypeList", key: "InspTypeList" },
        { url: "/api/QualityMgmt/GetSamplingTypeList", key: "SamplingTypeList" },
        { url: "/api/QualityMgmt/GetInspLevelList", key: "InspLevelList" },
        { url: "/api/QualityMgmt/getInspItemTypeList", key: "InspItemTypeList" }
      ];
      enumApis.forEach((item) => {
        this.$http.post(item.url, JSON.stringify({})).then((res) => {
          if (res.status === 200) {
            this[item.key] = res.data;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
      this.$http.post("/api/QualityMgmt/GetInspValueTypeList").then((res) => {
        if (res.status === 200) {
          this.ValueTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getPublishedSamplingPlanList() {
      const sortFilter = {
        filterConditions: [
          { FieldName: "SamplingPlanStatus", FieldValues: ["200"], Operator: "Equals" }
        ],
        pageCondition: { PageIndex: 1, PageSize: 9999 }
      };
      this.$http.post("/api/QualityMgmt/GetSamplingPlanList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.PublishedSamplingPlanList = res.data.Collection || [];
          if (this.formData.SamplingPlanNo) {
            this.loadSamplingPlanDetails();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onSamplingPlanNoChange() {
      this.loadSamplingPlanDetails();
    },
    loadSamplingPlanDetails() {
      const planNo = this.formData.SamplingPlanNo;
      if (!planNo) {
        this.samplingPlanDetailList = [];
        return Promise.resolve([]);
      }
      const plan = (this.PublishedSamplingPlanList || []).find((p) => p.SamplingPlanNo === planNo);
      if (!plan || !plan.SamplingPlanId) {
        this.samplingPlanDetailList = [];
        return Promise.resolve([]);
      }
      return this.$http.get("/api/QualityMgmt/GetSamplingPlanById", { id: plan.SamplingPlanId }).then((res) => {
        if (res.status === 200) {
          this.samplingPlanDetailList = (res.data && res.data.SamplingPlanDetail) || [];
        } else {
          this.samplingPlanDetailList = [];
          this.$message.error(this.resMessage(res));
        }
        return this.samplingPlanDetailList;
      }).catch(() => {
        this.samplingPlanDetailList = [];
        return [];
      });
    },
    onMainSamplingTypeChange() {
      if (this.isSamplingNone(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.AqlValue = 0;
        this.formData.SamplingInterval = 0;
      } else if (this.isSamplingByLot(this.formData)) {
        this.formData.AqlValue = 0;
        this.formData.SamplingInterval = 0;
      } else if (this.isSamplingByTime(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.AqlValue = 0;
      } else if (this.isSamplingAql(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.SamplingInterval = 0;
      }
    },
    ensureItemRowKey(item) {
      if (!item._rowKey) {
        item._rowKey = `sip-item-${sipItemKeySeq++}`;
      }
      return item;
    },
    clearIrrelevantValueFields(row) {
      if (this.isBooleanType(row.ValueType)) {
        row.ValuePrecision = 0;
        row.LslValue = "";
        row.UslValue = "";
        if (row.ValueDefault !== "1" && row.ValueDefault !== "0") row.ValueDefault = "";
        if (row.NominalValue !== "1" && row.NominalValue !== "0") row.NominalValue = "";
      } else if (this.isNumericType(row.ValueType)) {
        if (row.ValuePrecision == null) row.ValuePrecision = 0;
      } else if (this.isStringType(row.ValueType)) {
        row.ValuePrecision = 0;
        row.NominalValue = "";
        row.LslValue = "";
        row.UslValue = "";
      } else {
        row.ValuePrecision = 0;
        row.ValueDefault = "";
        row.NominalValue = "";
        row.LslValue = "";
        row.UslValue = "";
      }
    },
    onItemValueTypeChange() {
      const row = this.itemFormData;
      if (this.isBooleanType(row.ValueType)) {
        row.ValuePrecision = 0;
        row.ValueDefault = "";
        row.NominalValue = "";
        row.LslValue = "";
        row.UslValue = "";
      } else if (this.isNumericType(row.ValueType)) {
        row.ValuePrecision = row.ValuePrecision || 0;
        row.ValueDefault = null;
        row.NominalValue = null;
        row.LslValue = null;
        row.UslValue = null;
      } else if (this.isStringType(row.ValueType)) {
        row.ValuePrecision = 0;
        row.ValueDefault = "";
        row.NominalValue = "";
        row.LslValue = "";
        row.UslValue = "";
      } else {
        row.ValuePrecision = 0;
        row.ValueDefault = "";
        row.NominalValue = "";
        row.LslValue = "";
        row.UslValue = "";
      }
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate(["LslValue", "UslValue"]);
      });
    },
    openAddItemDialog() {
      this.itemEditIndex = -1;
      this.itemDialogTitle = this.$t("UI.添加明细");
      this.itemDialogVisible = true;
      this.itemFormData = {
        _rowKey: `sip-item-${sipItemKeySeq++}`,
        InspItemType: null,
        InspItemName: "",
        ValueType: null,
        ValuePrecision: 0,
        ValueDefault: "",
        NominalValue: "",
        LslValue: null,
        UslValue: null,
        Specification: "",
        MeasurementDevice: "",
        InspMethodDesc: "",
        AqlValue: null,
        AcceptPoint: null,
        RejectPoint: null,
        Memo: "",
        IsSpcItem: false
      };
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.resetFields();
      });
    },
    openEditItemDialog(item, index) {
      this.itemEditIndex = index;
      this.itemDialogTitle = this.canEdit ? this.$t("UI.编辑明细") : this.$t("UI.查看");
      this.itemDialogVisible = true;
      this.itemFormData = JSON.parse(JSON.stringify(this.ensureItemRowKey(item)));
      this.clearIrrelevantValueFields(this.itemFormData);
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate();
      });
    },
    saveItemDialog() {
      this.$refs.itemForm.validate((valid) => {
        if (!valid) return;
        if (!this.validateItemValueFields(this.itemFormData)) return;
        const payload = JSON.parse(JSON.stringify(this.itemFormData));
        this.clearIrrelevantValueFields(payload);
        delete payload.InspItemSn;
        if (!this.formData.SipInspItem) this.formData.SipInspItem = [];
        if (this.itemEditIndex >= 0) {
          const old = this.formData.SipInspItem[this.itemEditIndex];
          payload.IsSpcItem = old ? !!old.IsSpcItem : !!payload.IsSpcItem;
          this.formData.SipInspItem.splice(this.itemEditIndex, 1, this.ensureItemRowKey(payload));
        } else {
          payload.IsSpcItem = false;
          this.formData.SipInspItem.push(this.ensureItemRowKey(payload));
        }
        this.itemDialogVisible = false;
      });
    },
    validateItemValueFields(row) {
      if (this.isNumericType(row.ValueType)) {
        if (row.LslValue === "" || row.LslValue == null || row.UslValue === "" || row.UslValue == null) {
          this.$message.warning(this.$t("UI.请填写上下限"));
          return false;
        }
        if (!this.$isStrictNumber(row.LslValue)) {
          this.$message.warning(this.$t("UI.行，下限LSL只能填数字类型"));
          return false;
        }
        if (!this.$isStrictNumber(row.UslValue)) {
          this.$message.warning(this.$t("UI.行，上限USL只能填数字类型"));
          return false;
        }
      }
      return true;
    },
    deleteSipInspItem(index) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipInspItem.splice(index, 1);
      });
    },
    normalizeFormDataOnLoad(data) {
      if (data.SampleSize == null && data.SamplingSize != null) {
        data.SampleSize = data.SamplingSize;
      }
      if (data.SamplingType == null && data.SamplingIntervalType != null) {
        data.SamplingType = data.SamplingIntervalType;
      }
      if (data.SampleSize == null) data.SampleSize = 0;
      if (data.AqlValue == null) data.AqlValue = 0;
      if (data.SamplingInterval == null) data.SamplingInterval = 0;
      (data.SipInspItem || []).forEach((item) => {
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
        if (item.IsSpcItem == null) item.IsSpcItem = false;
        else item.IsSpcItem = item.IsSpcItem === true || item.IsSpcItem === 1 || item.IsSpcItem === "1";
        this.ensureItemRowKey(item);
        if (this.isBooleanType(item.ValueType)) {
          if (item.ValueDefault === true || item.ValueDefault === 1) item.ValueDefault = "1";
          else if (item.ValueDefault === false || item.ValueDefault === 0) item.ValueDefault = "0";
          if (item.NominalValue === true || item.NominalValue === 1) item.NominalValue = "1";
          else if (item.NominalValue === false || item.NominalValue === 0) item.NominalValue = "0";
        } else if (this.isNumericType(item.ValueType)) {
          if (item.ValueDefault === "") item.ValueDefault = null;
          else if (item.ValueDefault != null && item.ValueDefault !== "") item.ValueDefault = Number(item.ValueDefault);
          if (item.NominalValue === "") item.NominalValue = null;
          else if (item.NominalValue != null && item.NominalValue !== "") item.NominalValue = Number(item.NominalValue);
          if (item.LslValue === "") item.LslValue = null;
          else if (item.LslValue != null && item.LslValue !== "") item.LslValue = Number(item.LslValue);
          if (item.UslValue === "") item.UslValue = null;
          else if (item.UslValue != null && item.UslValue !== "") item.UslValue = Number(item.UslValue);
        }
        this.clearIrrelevantValueFields(item);
      });
      data.SipInspItem = (data.SipInspItem || []).sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0));
      return data;
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      (data.SipInspItem || []).forEach((item, i) => {
        delete item.InspItemId;
        delete item._rowKey;
        item.InspItemSn = i + 1;
        this.clearIrrelevantValueFields(item);
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
        // 库字段为 NOT NULL 字符串，null 改为空串；数值型上下限转字符串
        if (item.LslValue == null) item.LslValue = "";
        else item.LslValue = String(item.LslValue);
        if (item.UslValue == null) item.UslValue = "";
        else item.UslValue = String(item.UslValue);
        if (item.NominalValue == null) item.NominalValue = "";
        else item.NominalValue = String(item.NominalValue);
        if (item.ValueDefault == null) item.ValueDefault = "";
        else item.ValueDefault = String(item.ValueDefault);
        if (item.Specification == null) item.Specification = "";
        if (item.MeasurementDevice == null) item.MeasurementDevice = "";
        if (item.InspMethodDesc == null) item.InspMethodDesc = "";
        if (item.Memo == null) item.Memo = "";
      });
      return data;
    },
    validateMainSampling() {
      if (this.formData.InspLevel === "" || this.formData.InspLevel == null) {
        this.$message.warning(this.$t("UI.请选择检验等级"));
        return false;
      }
      if (this.isSamplingByLot(this.formData) && (!this.formData.SampleSize || this.formData.SampleSize <= 0)) {
        this.$message.warning(this.$t("UI.请填写样本数量"));
        return false;
      }
      if (this.isSamplingByTime(this.formData) && (!this.formData.SamplingInterval || this.formData.SamplingInterval <= 0)) {
        this.$message.warning(this.$t("UI.请填写抽检间隔"));
        return false;
      }
      return true;
    },
    validateSipInspItemList() {
      const list = this.formData.SipInspItem || [];
      const nameKeys = new Set();
      for (let i = 0; i < list.length; i++) {
        const row = list[i];
        const rowNo = i + 1;
        if (row.InspItemType === "" || row.InspItemType == null) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行项目类型不能为空"));
          return false;
        }
        if (!row.InspItemName) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行检验项目名称不能为空"));
          return false;
        }
        if (row.ValueType === "" || row.ValueType == null) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.请选择值类型"));
          return false;
        }
        const dupKey = `${row.InspItemType}_${row.InspItemName}`;
        if (nameKeys.has(dupKey)) {
          this.$message.warning(this.$t("UI.不能添加重复的检验项目"));
          return false;
        }
        nameKeys.add(dupKey);
        if (this.isNumericType(row.ValueType)) {
          if (row.LslValue === "" || row.LslValue == null || row.UslValue === "" || row.UslValue == null) {
            this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行") + this.$t("UI.请填写上下限"));
            return false;
          }
          if (!this.$isStrictNumber(row.LslValue)) {
            this.$message.warning(this.$t("UI.第") + rowNo + this.$t("UI.行，下限LSL只能填数字类型"));
            return false;
          }
          if (!this.$isStrictNumber(row.UslValue)) {
            this.$message.warning(this.$t("UI.第") + rowNo + this.$t("UI.行，上限USL只能填数字类型"));
            return false;
          }
        }
      }
      return true;
    },
    getById(id) {
      const doc = this;
      doc.loading = true;
      this.$http.get("/api/QualityMgmt/GetSipById", { id }).then((res) => {
        doc.loading = false;
        if (res.status === 200) {
          doc.formData = doc.normalizeFormDataOnLoad(res.data);
          doc.loadSamplingPlanDetails();
          doc.$nextTick(() => {
            doc.$refs.form && doc.$refs.form.clearValidate();
          });
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      }).catch(() => {
        doc.loading = false;
      });
    },
    loadCopyData(copyId) {
      const doc = this;
      doc.loading = true;
      this.$http.get("/api/QualityMgmt/GetSipById", { id: copyId }).then((res) => {
        doc.loading = false;
        if (res.status === 200) {
          const data = doc.normalizeFormDataOnLoad(res.data);
          delete data.SipId;
          (data.SipInspItem || []).forEach((item) => {
            delete item.InspItemId;
            delete item.SipId;
          });
          data.SipName = (data.SipName || "") + "-COPY";
          data.SipStatus = "100";
          doc.formData = data;
          doc.loadSamplingPlanDetails();
          doc.$nextTick(() => {
            doc.$refs.form && doc.$refs.form.clearValidate();
          });
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      }).catch(() => {
        doc.loading = false;
      });
    },
    refreshPage() {
      this.formData = this.createEmptyForm();
      this.samplingPlanDetailList = [];
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    save() {
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (!doc.validateMainSampling()) return;
        if (!doc.validateSipInspItemList()) return;
        if (doc.edit_loading) return;

        doc.edit_loading = true;
        const payload = doc.prepareFormDataForSave();
        const url = payload.SipId ? "/api/QualityMgmt/UpdateSip" : "/api/QualityMgmt/CreateSip";
        payload.DesignedBy = this.$store.state.UserId;
        payload.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        doc.$http.post(url, JSON.stringify(payload)).then((res) => {
          doc.edit_loading = false;
          if (res.status === 200) {
            if (doc.name == doc.$t("UI.新增")) {
              doc.refreshPage();
            }
            doc.$message.success(doc.$t("UI.保存成功"));
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
      });
    }
  }
};
</script>

<style scoped>
.save-btn {
  position: absolute;
  right: 30px;
  top: 12px;
  z-index: 1;
}
.sip-detail-section {
  margin-top: 8px;
  padding: 0 10px 16px;
}
.sip-detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.sip-detail-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.cp-item-list {
  max-height: none;
  overflow-y: visible;
  padding: 4px 0;
  min-height: 80px;
}
.cp-item-empty {
  text-align: center;
  color: #909399;
  padding: 24px 0;
}
.cp-item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  background: transparent;
}
.cp-item-body {
  flex: 1;
  min-width: 0;
  background: #f5f7fa;
  padding: 10px 14px;
}
.cp-item-field {
  font-size: 14px;
  line-height: 1.9;
  color: #303133;
  word-break: break-all;
}
.cp-item-field-switch {
  display: flex;
  align-items: center;
  gap: 6px;
}
.cp-item-field-switch .label {
  flex-shrink: 0;
}
.cp-item-field .label {
  color: #303133;
}
.cp-item-actions {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  background: transparent;
}
.cp-item-actions :deep(.main-operation-button) {
  display: inline-block;
  background-color: transparent !important;
}
</style>
