<template>
  <div v-dialogDrag>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-if="canEdit || isBatchCopy" :disabled="DisabledBtn(suffix + (isBatchCopy ? 'Add' : (formData.SipId ? 'Edit' : 'Add')))">{{ $t('UI.保存') }}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Sip' }">{{ $t('UI.标准检验规程') }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div style="margin-top:20px;height:calc(100% - 42px);overflow:hidden" v-loading="loading">
        <el-row class="box-out">
          <el-col :span="isBatchCopy ? 18 : 24" class="box-item sip-main-pane" :class="{ 'sip-main-pane-with-copy': isBatchCopy }">
        <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-form-item :label="$t('UI.产品编码')" prop="InventoryId">
                <inventory-select
                  v-model="formData.InventoryId"
                  :name="formData.InventoryCode"
                  :disabled="!canEdit"
                  :filters="InventoryFilters"
                  :placeholder="$t('UI.请选择')"
                  @change="onInventoryChange"
                ></inventory-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP类型')" prop="SipType">
                <el-select v-model="formData.SipType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="onSipTypeChange">
                  <el-option v-for="item in SipTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.检验类型')" prop="InspType">
                <el-select v-model="formData.InspType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="onInspTypeChange">
                  <el-option v-for="item in filteredInspTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP版本')" prop="SipVersion">
                <el-input v-model="formData.SipVersion" :disabled="!canEdit" maxlength="10" :placeholder="$t('UI.输入文本')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.SIP名称')" prop="SipName">
                <el-input v-model="formData.SipName" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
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
              <el-form-item prop="SampleSize">
                <template #label>
                  <span class="form-label-tip">
                    {{ $t('UI.样本数量') }}
                    <el-tooltip placement="top" effect="dark" popper-class="sip-tip-popper">
                      <template #content>
                        <div class="sip-tip-content">{{ $t('UI.SIP样本数量提示') }}</div>
                      </template>
                      <i class="el-icon-question form-tip-icon"></i>
                    </el-tooltip>
                  </span>
                </template>
                <el-input-number :disabled="!canEdit" v-model="formData.SampleSize" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.抽样类型')">
                <el-select v-model="formData.SamplingType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="onMainSamplingTypeChange">
                  <el-option v-for="item in SamplingTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item prop="SamplingInterval">
                <template #label>
                  <span class="form-label-tip">
                    {{ $t('UI.抽样间隔') }}
                    <el-tooltip placement="top" effect="dark" popper-class="sip-tip-popper">
                      <template #content>
                        <div class="sip-tip-content">{{ $t('UI.SIP抽样间隔提示') }}</div>
                      </template>
                      <i class="el-icon-question form-tip-icon"></i>
                    </el-tooltip>
                  </span>
                </template>
                <el-input-number
                  :disabled="!canEdit || !needSamplingInterval"
                  v-model="formData.SamplingInterval"
                  :min="0"
                  :controls="false"
                  :placeholder="needSamplingInterval ? $t('UI.输入数字') : ''"
                  style="width:100%"
                ></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.图纸版本')">
                <el-input v-model="formData.DrawingVersion" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="$t('UI.备注')">
                <el-input v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <div class="sip-detail-section">
          <div class="sip-detail-header">
            <span class="sip-detail-title">{{ $t('UI.规程明细') }}</span>
            <div v-if="canEdit" class="sip-detail-actions">
              <el-button class="add-action-btn" @click="openImportItems">{{ $t('UI.导入') }}</el-button>
              <el-button class="add-action-btn" @click="openAddItemDialog">{{ $t('UI.添加') }}</el-button>
            </div>
          </div>
          <div class="cp-item-list">
            <div v-if="!(formData.SipInspItem || []).length" class="cp-item-empty">{{ $t('UI.暂无数据') }}</div>
            <draggable
              v-else
              v-model="formData.SipInspItem"
              item-key="_rowKey"
              handle=".sip-drag-handle"
              :disabled="!canEdit || isBatchCopy"
              animation="150"
              class="sip-item-draggable"
              @end="syncSipItemSn"
            >
              <template #item="{ element: item, index }">
            <div class="cp-item-card">
              <div class="cp-item-body">
                <el-row :gutter="12">
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.项目类型') }}：</span>{{ getInspItemTypeText(item.InspItemType) || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.项目名称') }}：</span>{{ item.InspItemName || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field cp-item-field-switch">
                      <span class="label">{{ $t('UI.启用过程控制') }}：</span>
                      <el-switch :disabled="!canEdit" v-model="item.IsSpcItem"></el-switch>
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field cp-item-field-switch">
                      <span class="label">{{ $t('UI.是否必检') }}：</span>
                      <el-switch :disabled="!canEdit" v-model="item.IsKey"></el-switch>
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.值类型') }}：</span>{{ formatValueTypeDisplay(item) }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.默认值') }}：</span>{{ formatBoolishValue(item.ValueType, item.ValueDefault) }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.标准值') }}：</span>{{ hasTarget(item) ? formatBoolishValue(item.ValueType, item.NominalValue) : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">LSL / USL：</span>{{ displayLimit(item.LslValue) }} / {{ displayLimit(item.UslValue) }}
                    </div>
                  </el-col>
                  <el-col :span="4">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.单位') }}：</span>{{ item.UnitSymbol || '-' }}
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.技术要求') }}：</span>{{ item.Specification || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.测量设备') }}：</span>{{ item.MeasurementDevice || '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.控制方法') }}：</span>{{ item.InspMethodDesc || '-' }}
                    </div>
                  </el-col>
                </el-row>
                <el-row :gutter="12">
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.AQL') }}：</span>{{ item.AqlValue != null && item.AqlValue !== '' ? item.AqlValue : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.接受限') }}：</span>{{ item.AcceptPoint != null && item.AcceptPoint !== '' ? item.AcceptPoint : '-' }}
                    </div>
                  </el-col>
                  <el-col :span="5">
                    <div class="cp-item-field">
                      <span class="label">{{ $t('UI.拒收限') }}：</span>{{ item.RejectPoint != null && item.RejectPoint !== '' ? item.RejectPoint : '-' }}
                    </div>
                  </el-col>
                </el-row>
              </div>
              <div class="cp-item-actions" v-if="!isBatchCopy">
                <el-button text class="main-operation-button action-edit" @click="openEditItemDialog(item, index)">{{ canEdit ? $t('UI.编辑') : $t('UI.查看') }}</el-button>
                <el-button v-if="canEdit" text class="main-operation-button action-copy" @click="copySipInspItem(index)">{{ $t('UI.复制') }}</el-button>
                <el-button v-if="canEdit" text class="main-operation-button action-delete" @click="deleteSipInspItem(index)">{{ $t('UI.删除') }}</el-button>
              </div>
              <i class="s-iconfont s-icon-gengduo3 sip-drag-handle" v-if="canEdit && !isBatchCopy"></i>
            </div>
              </template>
            </draggable>
          </div>
        </div>
          </el-col>
          <el-col v-if="isBatchCopy" :span="6" class="box-item sip-copy-pane">
            <div v-if="!isAsgmt">
              <div class="section-title">
                {{ $t('UI.选择产品') }} ({{ copyInventoryList.length }})
                <i class="setting-icon el-icon-setting" @click="openCopyInventorySelect"></i>
              </div>
              <div v-if="copyInventoryList.length" class="tag-list">
                <div class="tag-item" v-for="(item, index) in copyInventoryList" :key="item.InventoryId || index">
                  <span class="tag-text" :title="item.InventoryCode || item.InventoryName">{{ item.InventoryCode || item.InventoryName }}</span>
                  <i class="el-icon-close" @click="deleteCopyInventory(index)"></i>
                </div>
              </div>
              <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
            </div>
            <div v-else>
              <div class="section-title">{{ $t('UI.选择产品') }}</div>
              <InventoryMultipleSelect
                :selectedData0="copyInventoryList"
                :filters="InventoryFilters"
                :width="420"
                @handleChange="selectCopyInventory"
                @cancelChange="isAsgmt = false"
              />
            </div>
          </el-col>
        </el-row>
      </div>
    </div>

    <el-dialog class="dialog-small" :title="itemDialogTitle" v-model="itemDialogVisible" :close-on-click-modal="false" top="8vh" @closed="onItemDialogClosed">
      <el-form v-if="itemDialogVisible" :key="itemDialogKey" ref="itemForm" :model="itemFormData" label-width="120px" :rules="itemRuleForm" :disabled="!canEdit">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.项目类型')" prop="InspItemType">
              <el-input class="input-with-select" v-if="canEdit">
                <template #prepend>
                  <el-select v-model="itemFormData.InspItemType" filterable clearable :placeholder="$t('UI.请选择')">
                    <el-option
                      v-for="item in InspItemTypeList"
                      :key="item.InspItemTypeId"
                      :value="item.InspItemTypeId"
                      :label="item.InspItemTypeName"
                    />
                  </el-select>
                </template>
                <template #append>
                  <el-button
                    icon="el-icon-plus"
                    @click="openInspItemTypeDialog"
                    :disabled="DisabledBtn('QCM.InspItemType.Add')"
                  />
                </template>
              </el-input>
              <el-input v-else disabled :model-value="getInspItemTypeText(itemFormData.InspItemType)" />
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
                v-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.ValuePrecision"
                :min="0"
                :max="10"
                :precision="0"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
                :value-on-clear="null"
              ></el-input-number>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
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
                <el-option value="1" label="OK"></el-option>
                <el-option value="0" label="NG"></el-option>
              </el-select>
              <el-input-number
                v-else-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.ValueDefault"
                :precision="Number(itemFormData.ValuePrecision) || 0"
                :step="numericStep(itemFormData.ValuePrecision)"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
                :value-on-clear="null"
              ></el-input-number>
              <el-input
                v-else-if="isStringType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.ValueDefault"
                :placeholder="$t('UI.输入文本')"
              ></el-input>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.标准值')">
              <el-input-number
                v-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.NominalValue"
                :precision="Number(itemFormData.ValuePrecision) || 0"
                :step="numericStep(itemFormData.ValuePrecision)"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
                :value-on-clear="null"
              ></el-input-number>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.下限LSL')" prop="LslValue">
              <el-input-number
                v-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.LslValue"
                :precision="Number(itemFormData.ValuePrecision) || 0"
                :step="numericStep(itemFormData.ValuePrecision)"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
                :value-on-clear="null"
                @change="revalidateNumericLimits"
              ></el-input-number>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.上限USL')" prop="UslValue">
              <el-input-number
                v-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.UslValue"
                :precision="Number(itemFormData.ValuePrecision) || 0"
                :step="numericStep(itemFormData.ValuePrecision)"
                :controls="false"
                style="width:100%"
                :placeholder="$t('UI.输入数字')"
                :value-on-clear="null"
                @change="revalidateNumericLimits"
              ></el-input-number>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.单位')">
              <el-input
                v-if="isNumericType(itemFormData.ValueType)"
                :disabled="!canEdit"
                v-model="itemFormData.UnitSymbol"
                maxlength="20"
                :placeholder="$t('UI.输入文本')"
              ></el-input>
              <el-input v-else disabled :model-value="''" placeholder=""></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.测量设备')">
              <el-input :disabled="!canEdit" v-model="itemFormData.MeasurementDevice" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.技术要求')">
              <el-input :disabled="!canEdit" v-model="itemFormData.Specification" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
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
            <el-form-item :label="$t('UI.AQL')" prop="AqlValue">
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
                :placeholder="$t('UI.输入数字')"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="AcceptPoint">
              <template #label>
                <span class="form-label-tip">
                  {{ $t('UI.接受限') }}
                  <el-tooltip placement="top" effect="dark" popper-class="sip-tip-popper">
                    <template #content>
                      <div class="sip-tip-content">{{ $t('UI.SIP接受限提示') }}</div>
                    </template>
                    <i class="el-icon-question form-tip-icon"></i>
                  </el-tooltip>
                </span>
              </template>
              <el-input-number :disabled="!canEdit" v-model="itemFormData.AcceptPoint" :min="0" :controls="false" style="width:100%" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="RejectPoint">
              <template #label>
                <span class="form-label-tip">
                  {{ $t('UI.拒收限') }}
                  <el-tooltip placement="top" effect="dark" popper-class="sip-tip-popper">
                    <template #content>
                      <div class="sip-tip-content">{{ $t('UI.SIP拒收限提示') }}</div>
                    </template>
                    <i class="el-icon-question form-tip-icon"></i>
                  </el-tooltip>
                </span>
              </template>
              <el-input-number :disabled="!canEdit" v-model="itemFormData.RejectPoint" :min="0" :controls="false" style="width:100%" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item :label="$t('UI.启用过程控制')">
                  <el-switch :disabled="!canEdit" v-model="itemFormData.IsSpcItem"></el-switch>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.是否必检')">
                  <el-switch :disabled="!canEdit" v-model="itemFormData.IsKey"></el-switch>
                </el-form-item>
              </el-col>
            </el-row>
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

    <dialogImport ref="sipItemImport" v-model:visible="importVisible" :as-array="true" @submitImport="submitImportItems"></dialogImport>

    <el-dialog
      class="dialog-small"
      :append-to-body="false"
      :title="$t('UI.项目类型')"
      v-model="inspItemTypeVisible"
      :close-on-click-modal="false"
    >
      <InspItemType
        v-if="inspItemTypeVisible"
        embedded
        @updateList="onInspItemTypeListUpdate"
      />
    </el-dialog>
  </div>
</template>

<script>
import bus from '@/assets/js/bus'
import draggable from 'vuedraggable'
import dialogImport from '@/components/common/dialogImport.vue'
import InventoryMultipleSelect from '@/page/MES/ProcessManagement/Components/InventoryMultipleSelect.vue'
import InspItemType from '@/page/MES/QualityManagement/InspItemType.vue'

const SAMPLING_NONE = 0;
const SAMPLING_BY_LOT = 1;
const SAMPLING_BY_TIME = 2;
const SAMPLING_AQL = 3;
const VALUE_BOOLEAN = 1000;
const VALUE_NUMERIC = 2000;
const VALUE_STRING = 3000;
const SIP_TYPE_IPQC = 2000;
const SIP_TYPE_FQC = 3000;
const INSP_TYPE_FIRST = 1000;
const INSP_TYPE_PATROL = 1100;
const INSP_TYPE_FULL = 1300;
const INSP_TYPE_SAMPLING = 1400;

let sipItemKeySeq = 1;

export default {
  name: "SipSet",
  components: { InventoryMultipleSelect, draggable, dialogImport, InspItemType },
  data() {
    return {
      suffix: "QCM.Sip.",
      SAMPLING_NONE,
      SAMPLING_BY_LOT,
      SAMPLING_BY_TIME,
      SAMPLING_AQL,
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      name: "",
      canEdit: false,
      isBatchCopy: false,
      isAsgmt: false,
      copyInventoryList: [],
      loading: false,
      edit_loading: false,
      importVisible: false,
      inspItemTypeVisible: false,
      formData: {
        InventoryId: "",
        InventoryCode: "",
        InventoryName: "",
        SipType: null,
        InspType: null,
        SipName: "",
        SipVersion: "",
        SamplingPlanNo: "",
        SamplingType: null,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: null,
        SipStatus: "100",
        DrawingVersion: "",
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
      itemDialogKey: 0,
      itemEditIndex: -1,
      skipValueTypeChange: false,
      itemFormData: {},
      ruleForm: {
        InventoryId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        SipType: [{ required: true, message: this.$t("UI.请选择类型"), trigger: "change" }],
        InspType: [{ required: true, message: this.$t("UI.请选择检验类型"), trigger: "change" }],
        SipName: [{ required: true, message: this.$t("UI.请填写SIP名称"), trigger: "change" }],
        SipVersion: [{ required: true, message: this.$t("UI.请填写版本"), trigger: "change" }],
        SamplingPlanNo: [{ required: true, message: this.$t("UI.请选择检验方案"), trigger: "change" }],
        InspLevel: [{ required: true, message: this.$t("UI.请选择检验等级"), trigger: "change" }]
      },
      itemRuleForm: {
        InspItemType: [{ required: true, message: this.$t("UI.请选择项目类型"), trigger: "change" }],
        InspItemName: [{ required: true, message: this.$t("UI.请填写名称"), trigger: "change" }],
        ValueType: [{ required: true, message: this.$t("UI.请选择值类型"), trigger: "change" }],
        LslValue: [{
          validator: (rule, value, callback) => this.validateNumericLimitField(callback),
          trigger: "change"
        }],
        UslValue: [{
          validator: (rule, value, callback) => this.validateNumericLimitField(callback),
          trigger: "change"
        }]
      },
      samplingPlanDetailList: []
    };
  },
  computed: {
    needSamplingInterval() {
      return this.isSamplingByLot(this.formData) || this.isSamplingByTime(this.formData);
    },
    filteredInspTypeList() {
      const list = this.InspTypeList || [];
      const sipType = this.formData.SipType;
      if (sipType == SIP_TYPE_IPQC || sipType == String(SIP_TYPE_IPQC)) {
        return list.filter((item) => {
          const name = item.DisplayName || "";
          const val = Number(item.EnumValue);
          return name === "首件检" || name === "巡检" || val === INSP_TYPE_FIRST || val === INSP_TYPE_PATROL;
        });
      }
      if (sipType == SIP_TYPE_FQC || sipType == String(SIP_TYPE_FQC)) {
        return list.filter((item) => {
          const name = item.DisplayName || "";
          const val = Number(item.EnumValue);
          return name === "全检" || name === "抽样检" || val === INSP_TYPE_FULL || val === INSP_TYPE_SAMPLING;
        });
      }
      return [];
    },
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
      this.isBatchCopy = false;
      this.isAsgmt = false;
      this.copyInventoryList = [];
      if (query.id) {
        if (query.show) {
          this.canEdit = false;
          this.name = this.$t("UI.查看");
        } else {
          this.canEdit = true;
          this.name = this.$t("UI.编辑");
        }
        this.getById(query.id);
      } else if (query.copyBatchId) {
        this.isBatchCopy = true;
        this.canEdit = false;
        this.name = query.name || this.$t("UI.批量复制");
        this.getById(query.copyBatchId);
      } else if (query.copyId) {
        this.canEdit = true;
        this.name = this.$t("UI.新增");
        this.loadCopyData(query.copyId);
      } else {
        this.canEdit = true;
        this.name = query.name || this.$t("UI.新增");
        this.formData = this.createEmptyForm();
        this.applyCreatePrefill(query);
      }
    },
    applyCreatePrefill(query) {
      if (!query) return;
      if (query.inventoryId) {
        this.formData.InventoryId = Number(query.inventoryId) || query.inventoryId;
        this.formData.InventoryCode = query.inventoryCode || "";
        this.formData.InventoryName = query.inventoryName || "";
      }
      if (query.sipType != null && query.sipType !== "") {
        this.formData.SipType = Number(query.sipType);
      }
      if (query.inspType != null && query.inspType !== "") {
        this.formData.InspType = Number(query.inspType);
      }
      this.tryRefreshSipVersion();
    },
    createEmptyForm() {
      return {
        InventoryId: "",
        InventoryCode: "",
        InventoryName: "",
        SipType: null,
        InspType: null,
        SipName: "",
        SipVersion: "",
        SamplingPlanNo: "",
        SamplingType: null,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: null,
        SipStatus: "100",
        DrawingVersion: "",
        Memo: "",
        SipInspItem: []
      };
    },
    calcNextSipVersion(versions) {
      let max = null;
      (versions || []).forEach((v) => {
        if (v == null || v === "") return;
        const m = String(v).trim().match(/^(\d+)\.(\d+)$/);
        if (!m) return;
        const n = parseFloat(m[1] + "." + m[2]);
        if (Number.isNaN(n)) return;
        if (max === null || n > max) max = n;
      });
      if (max === null) return "1.0";
      return (Math.round((max + 0.1) * 10) / 10).toFixed(1);
    },
    isValidSipVersion(ver) {
      return /^\d+\.\d$/.test(String(ver == null ? "" : ver).trim());
    },
    fetchNextSipVersion(inventoryId, sipType, inspType) {
      return new Promise((resolve) => {
        if (!inventoryId || sipType == null || sipType === "" || inspType == null || inspType === "") {
          resolve("1.0");
          return;
        }
        const sortFilter = {
          filterConditions: [
            { FieldName: "InventoryId", FieldValues: [inventoryId], Operator: "Equals" },
            { FieldName: "SipType", FieldValues: [sipType], Operator: "Equals" },
            { FieldName: "InspType", FieldValues: [inspType], Operator: "Equals" }
          ],
          pageCondition: { PageIndex: 1, PageSize: 500 }
        };
        this.$http.post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter)).then((res) => {
          if (res.status === 200) {
            const list = (res.data && res.data.Collection) ? res.data.Collection : [];
            const versions = list
              .filter((a) => a.SipId !== this.formData.SipId)
              .map((a) => a.SipVersion);
            resolve(this.calcNextSipVersion(versions));
          } else {
            resolve("1.0");
          }
        }).catch(() => resolve("1.0"));
      });
    },
    tryRefreshSipVersion() {
      if (!this.canEdit || this.formData.SipId) return;
      const inventoryId = this.formData.InventoryId;
      const sipType = this.formData.SipType;
      const inspType = this.formData.InspType;
      if (!inventoryId || sipType == null || sipType === "" || inspType == null || inspType === "") {
        this.formData.SipVersion = "";
        return;
      }
      this.fetchNextSipVersion(inventoryId, sipType, inspType).then((ver) => {
        this.formData.SipVersion = ver;
      });
    },
    onInventoryChange(row) {
      if (row && row.InventoryId) {
        this.formData.InventoryCode = row.InventoryCode || "";
        this.formData.InventoryName = row.InventoryName || "";
      } else {
        this.formData.InventoryCode = "";
        this.formData.InventoryName = "";
      }
      this.tryRefreshSipVersion();
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate(["InventoryId"]);
      });
    },
    onSipTypeChange() {
      const allowed = this.filteredInspTypeList || [];
      const stillValid = allowed.some((item) => item.EnumValue == this.formData.InspType);
      if (!stillValid) {
        this.formData.InspType = null;
      }
      this.autoSelectIfSingle("InspType", allowed);
      this.tryRefreshSipVersion();
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate(["InspType"]);
      });
    },
    onInspTypeChange() {
      this.tryRefreshSipVersion();
    },
    autoSelectIfSingle(field, list) {
      if (!this.canEdit) return;
      const options = list || [];
      if (options.length !== 1) return;
      const current = this.formData[field];
      if (current !== "" && current != null) return;
      this.formData[field] = options[0].EnumValue != null ? options[0].EnumValue : (options[0].SamplingPlanNo || options[0].value);
    },
    autoSelectRequiredSingles() {
      this.autoSelectIfSingle("SipType", this.SipTypeList);
      this.autoSelectIfSingle("InspType", this.filteredInspTypeList);
      this.autoSelectIfSingle("InspLevel", this.InspLevelList);
      if (this.canEdit && (!this.formData.SamplingPlanNo) && (this.PublishedSamplingPlanList || []).length === 1) {
        this.formData.SamplingPlanNo = this.PublishedSamplingPlanList[0].SamplingPlanNo;
        this.loadSamplingPlanDetails();
      }
    },
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : (val == null || val === "" ? "" : val);
    },
    getInspItemTypeText(val) {
      const o = (this.InspItemTypeList || []).find((a) => a.InspItemTypeId == val);
      return o ? o.InspItemTypeName : (val == null || val === "" ? "" : val);
    },
    parseInspItemTypeList(data) {
      if (Array.isArray(data)) return data
      if (data && Array.isArray(data.Collection)) return data.Collection
      return []
    },
    loadInspItemTypeList() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
      }
      this.$http.post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.InspItemTypeList = this.parseInspItemTypeList(res.data)
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    openInspItemTypeDialog() {
      this.inspItemTypeVisible = true
    },
    onInspItemTypeListUpdate() {
      this.loadInspItemTypeList()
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
    numericStep(precision) {
      const p = Number(precision);
      const digits = Number.isFinite(p) && p > 0 ? Math.floor(p) : 0;
      return digits > 0 ? Number(`1e-${digits}`) : 1;
    },
    hasTarget(item) {
      return this.isNumericType(item.ValueType);
    },
    displayLimit(val) {
      return val === "" || val == null ? "-" : val;
    },
    hasLimitValue(val) {
      return val !== "" && val != null;
    },
    getNumericLimitMessage(row) {
      if (!this.isNumericType(row.ValueType)) return "";
      const hasLsl = this.hasLimitValue(row.LslValue);
      const hasUsl = this.hasLimitValue(row.UslValue);
      if (!hasLsl && !hasUsl) return this.$t("UI.请至少填写下限或上限");
      if (hasLsl && !this.$isStrictNumber(row.LslValue)) return this.$t("UI.行，下限LSL只能填数字类型");
      if (hasUsl && !this.$isStrictNumber(row.UslValue)) return this.$t("UI.行，上限USL只能填数字类型");
      if (hasLsl && hasUsl && Number(row.LslValue) > Number(row.UslValue)) return this.$t("UI.下限不能大于上限");
      return "";
    },
    validateNumericLimitField(callback) {
      const msg = this.getNumericLimitMessage(this.itemFormData);
      if (msg) callback(new Error(msg));
      else callback();
    },
    revalidateNumericLimits() {
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.validateField(["LslValue", "UslValue"]);
      });
    },
    formatBoolishValue(valueType, val) {
      if (val === "" || val == null) return "-";
      if (this.isBooleanType(valueType)) {
        if (val == "1" || val === 1 || val === true) return "OK";
        if (val == "0" || val === 0 || val === false) return "NG";
      }
      return val;
    },
    isSamplingNone(row) {
      return row.SamplingType == null || row.SamplingType === "" || row.SamplingType == SAMPLING_NONE || row.SamplingType == String(SAMPLING_NONE);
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
        { url: "/api/QualityMgmt/GetSipTypeList", key: "SipTypeList", field: "SipType" },
        { url: "/api/QualityMgmt/GetInspTypeList", key: "InspTypeList" },
        { url: "/api/QualityMgmt/GetSamplingTypeList", key: "SamplingTypeList" },
        { url: "/api/QualityMgmt/GetInspLevelList", key: "InspLevelList", field: "InspLevel" },
      ];
      enumApis.forEach((item) => {
        this.$http.post(item.url, JSON.stringify({})).then((res) => {
          if (res.status === 200) {
            this[item.key] = res.data;
            if (item.field) {
              this.autoSelectIfSingle(item.field, res.data);
            }
            if (item.key === "InspTypeList" || item.key === "SipTypeList") {
              this.autoSelectIfSingle("InspType", this.filteredInspTypeList);
              this.tryRefreshSipVersion();
            }
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
      this.loadInspItemTypeList();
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
      };
      this.$http.post("/api/QualityMgmt/GetSamplingPlanList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.PublishedSamplingPlanList = res.data.Collection || [];
          this.autoSelectRequiredSingles();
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
      if (!this.needSamplingInterval) {
        this.formData.SamplingInterval = null;
      }
    },
    ensureItemRowKey(item) {
      if (!item._rowKey) {
        item._rowKey = `sip-item-${sipItemKeySeq++}`;
      }
      return item;
    },
    syncSipItemSn() {
      (this.formData.SipInspItem || []).forEach((item, i) => {
        item.InspItemSn = i + 1;
      });
    },
    clearIrrelevantValueFields(row) {
      if (this.isBooleanType(row.ValueType)) {
        row.ValuePrecision = null;
        row.LslValue = null;
        row.UslValue = null;
        row.NominalValue = null;
        row.UnitSymbol = "";
        if (row.ValueDefault !== "1" && row.ValueDefault !== "0") row.ValueDefault = "";
      } else if (this.isNumericType(row.ValueType)) {
        if (row.ValuePrecision == null) row.ValuePrecision = 0;
      } else if (this.isStringType(row.ValueType)) {
        row.ValuePrecision = null;
        row.NominalValue = null;
        row.LslValue = null;
        row.UslValue = null;
        row.UnitSymbol = "";
      } else {
        row.ValuePrecision = null;
        row.ValueDefault = "";
        row.NominalValue = null;
        row.LslValue = null;
        row.UslValue = null;
        row.UnitSymbol = "";
      }
    },
    onItemValueTypeChange() {
      if (this.skipValueTypeChange) return;
      const row = this.itemFormData;
      // 先清空上下限，避免精度变为 0 时 input-number 把 0.5 四舍五入成 1
      row.LslValue = null;
      row.UslValue = null;
      if (this.isBooleanType(row.ValueType)) {
        row.ValuePrecision = null;
        row.ValueDefault = "";
        row.NominalValue = null;
        row.UnitSymbol = "";
      } else if (this.isNumericType(row.ValueType)) {
        row.ValuePrecision = row.ValuePrecision || 0;
        row.ValueDefault = null;
        row.NominalValue = null;
      } else if (this.isStringType(row.ValueType)) {
        row.ValuePrecision = null;
        row.ValueDefault = "";
        row.NominalValue = null;
        row.UnitSymbol = "";
      } else {
        row.ValuePrecision = null;
        row.ValueDefault = "";
        row.NominalValue = null;
        row.UnitSymbol = "";
      }
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate(["LslValue", "UslValue"]);
      });
    },
    openAddItemDialog() {
      this.itemEditIndex = -1;
      this.itemDialogTitle = this.$t("UI.添加明细");
      this.itemDialogKey += 1;
      this.skipValueTypeChange = true;
      const itemType = (this.InspItemTypeList || []).length === 1 ? this.InspItemTypeList[0].InspItemTypeId : null;
      const valueType = (this.ValueTypeList || []).length === 1 ? this.ValueTypeList[0].EnumValue : null;
      const aqlSingle = this.canSelectItemAql && (this.itemAqlOptions || []).length === 1 ? this.itemAqlOptions[0] : null;
      this.itemFormData = {
        _rowKey: `sip-item-${sipItemKeySeq++}`,
        InspItemType: itemType,
        InspItemName: "",
        ValueType: valueType,
        ValuePrecision: null,
        ValueDefault: "",
        NominalValue: null,
        LslValue: null,
        UslValue: null,
        UnitSymbol: "",
        Specification: "",
        MeasurementDevice: "",
        InspMethodDesc: "",
        AqlValue: aqlSingle,
        AcceptPoint: null,
        RejectPoint: null,
        Memo: "",
        IsSpcItem: false,
        IsKey: true
      };
      if (valueType) {
        this.clearIrrelevantValueFields(this.itemFormData);
      }
      this.itemDialogVisible = true;
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate();
        this.$nextTick(() => {
          this.skipValueTypeChange = false;
        });
      });
    },
    openImportItems() {
      this.importVisible = true;
    },
    cellText(val) {
      if (val == null || val === "") return "";
      return String(val).trim();
    },
    decimalPlacesOf(numStr) {
      const s = String(numStr);
      const i = s.indexOf(".");
      return i < 0 ? 0 : Math.min(10, s.length - i - 1);
    },
    parseLimitCell(raw, rowNo, isUsl) {
      const text = this.cellText(raw);
      if (!text || text === "-") return { ok: true, value: null };
      if (!this.$isStrictNumber(text)) {
        const msgKey = isUsl ? "UI.行，上限USL只能填数字类型" : "UI.行，下限LSL只能填数字类型";
        return { ok: false, message: this.$t("UI.第") + rowNo + this.$t(msgKey) };
      }
      return { ok: true, value: Number(text) };
    },
    parseSipInspItemExcel(aoa) {
      if (!Array.isArray(aoa) || aoa.length < 2) {
        return { ok: false, message: this.$t("UI.Excel格式不正确请检查表头") };
      }
      let headerRowIdx = -1;
      for (let i = 0; i < Math.min(aoa.length, 5); i++) {
        const cells = (aoa[i] || []).map((c) => this.cellText(c));
        if (cells.includes("项目编号") && cells.includes("标准值")) {
          headerRowIdx = i;
          break;
        }
      }
      if (headerRowIdx < 0) {
        return { ok: false, message: this.$t("UI.Excel格式不正确请检查表头") };
      }
      const header = (aoa[headerRowIdx] || []).map((c) => this.cellText(c));
      const col = {
        name: header.indexOf("项目编号"),
        nominal: header.indexOf("标准值"),
        device: header.indexOf("使用量具"),
        usl: header.indexOf("上限"),
        lsl: header.indexOf("下限")
      };
      if (col.name < 0 || col.nominal < 0 || col.usl < 0 || col.lsl < 0) {
        return { ok: false, message: this.$t("UI.Excel格式不正确请检查表头") };
      }
      const sizeType = (this.InspItemTypeList || []).find((item) => item.InspItemTypeName === "尺寸");
      if (!sizeType || sizeType.InspItemTypeId == null) {
        return { ok: false, message: this.$t("UI.未找到尺寸项目类型") };
      }
      const items = [];
      let skipped = 0;
      for (let r = headerRowIdx + 1; r < aoa.length; r++) {
        const row = aoa[r] || [];
        const excelRowNo = r + 1;
        const itemName = this.cellText(row[col.name]);
        const stdRaw = this.cellText(row[col.nominal]);
        const device = col.device >= 0 ? this.cellText(row[col.device]) : "";
        if (!itemName && !stdRaw && !device) continue;
        if (stdRaw === "参考左图") {
          skipped += 1;
          continue;
        }
        if (!itemName) continue;
        const nominalStr = stdRaw.replace(/[Φφ]/g, "").trim();
        if (!nominalStr || !this.$isStrictNumber(nominalStr)) {
          return { ok: false, message: this.$t("UI.第") + excelRowNo + this.$t("UI.行标准值无效") };
        }
        const uslRes = this.parseLimitCell(row[col.usl], excelRowNo, true);
        if (!uslRes.ok) return { ok: false, message: uslRes.message };
        const lslRes = this.parseLimitCell(row[col.lsl], excelRowNo, false);
        if (!lslRes.ok) return { ok: false, message: lslRes.message };
        if (uslRes.value == null && lslRes.value == null) {
          return { ok: false, message: this.$t("UI.第") + excelRowNo + this.$t("UI.行") + "，" + this.$t("UI.请至少填写下限或上限") };
        }
        if (uslRes.value != null && lslRes.value != null && lslRes.value > uslRes.value) {
          return { ok: false, message: this.$t("UI.第") + excelRowNo + this.$t("UI.行") + "，" + this.$t("UI.下限不能大于上限") };
        }
        const precision = Math.max(
          this.decimalPlacesOf(nominalStr),
          uslRes.value == null ? 0 : this.decimalPlacesOf(this.cellText(row[col.usl])),
          lslRes.value == null ? 0 : this.decimalPlacesOf(this.cellText(row[col.lsl]))
        );
        items.push({
          _rowKey: `sip-item-${sipItemKeySeq++}`,
          InspItemType: sizeType.InspItemTypeId,
          InspItemName: itemName,
          ValueType: VALUE_NUMERIC,
          ValuePrecision: precision,
          ValueDefault: null,
          NominalValue: Number(nominalStr),
          LslValue: lslRes.value,
          UslValue: uslRes.value,
          UnitSymbol: "",
          Specification: "",
          MeasurementDevice: device,
          InspMethodDesc: "",
          AqlValue: 0,
          AcceptPoint: 0,
          RejectPoint: 0,
          Memo: "",
          IsSpcItem: false,
          IsKey: true
        });
      }
      if (!items.length) {
        return { ok: false, message: this.$t("UI.没有可导入的明细行") };
      }
      return { ok: true, items, skipped };
    },
    applyImportedItems(items) {
      this.formData.SipInspItem = items.map((item) => this.ensureItemRowKey(item));
      this.syncSipItemSn();
      this.importVisible = false;
      this.$message.success(this.$t("UI.导入成功") + "（" + items.length + "）");
    },
    submitImportItems(excelData) {
      if (!excelData || !excelData.length) {
        this.$message.warning(this.$t("UI.请选择Excel文件"));
        return;
      }
      const parsed = this.parseSipInspItemExcel(excelData);
      if (!parsed.ok) {
        this.$message.warning(parsed.message);
        this.$refs.sipItemImport && this.$refs.sipItemImport.clearFiles();
        return;
      }
      const apply = () => this.applyImportedItems(parsed.items);
      if ((this.formData.SipInspItem || []).length) {
        this.$confirm(this.$t("UI.确认覆盖规程明细"), this.$t("UI.提示"), {
          confirmButtonText: this.$t("UI.继续"),
          cancelButtonText: this.$t("UI.取消"),
          type: "warning"
        }).then(apply).catch(() => {});
        return;
      }
      apply();
    },
    openEditItemDialog(item, index) {
      this.itemEditIndex = index;
      this.itemDialogTitle = this.canEdit ? this.$t("UI.编辑明细") : this.$t("UI.查看");
      this.itemDialogKey += 1;
      this.skipValueTypeChange = true;
      const data = JSON.parse(JSON.stringify(this.ensureItemRowKey(item)));
      if (this.isNumericType(data.ValueType)) {
        if (data.LslValue !== "" && data.LslValue != null) data.LslValue = Number(data.LslValue);
        if (data.UslValue !== "" && data.UslValue != null) data.UslValue = Number(data.UslValue);
        if (data.ValueDefault !== "" && data.ValueDefault != null) data.ValueDefault = Number(data.ValueDefault);
        if (data.NominalValue !== "" && data.NominalValue != null) data.NominalValue = Number(data.NominalValue);
        if (data.ValuePrecision !== "" && data.ValuePrecision != null) data.ValuePrecision = Number(data.ValuePrecision);
      } else {
        data.LslValue = null;
        data.UslValue = null;
      }
      this.clearIrrelevantValueFields(data);
      this.itemFormData = data;
      this.itemDialogVisible = true;
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate();
        this.$nextTick(() => {
          this.skipValueTypeChange = false;
        });
      });
    },
    onItemDialogClosed() {
      this.itemFormData = {};
      this.itemEditIndex = -1;
    },
    saveItemDialog() {
      this.$refs.itemForm.validate((valid) => {
        if (!valid) return;
        if (!this.validateItemValueFields(this.itemFormData)) return;
        const payload = JSON.parse(JSON.stringify(this.itemFormData));
        this.clearIrrelevantValueFields(payload);
        if (payload.AqlValue == null || payload.AqlValue === "") payload.AqlValue = 0;
        delete payload.InspItemSn;
        if (!this.formData.SipInspItem) this.formData.SipInspItem = [];
        if (this.itemEditIndex >= 0) {
          this.formData.SipInspItem.splice(this.itemEditIndex, 1, this.ensureItemRowKey(payload));
        } else {
          delete payload.SipInspItemId;
          delete payload.InspItemId;
          payload.IsSpcItem = !!payload.IsSpcItem;
          payload.IsKey = payload.IsKey !== false && payload.IsKey !== 0 && payload.IsKey !== "0";
          this.formData.SipInspItem.push(this.ensureItemRowKey(payload));
        }
        this.syncSipItemSn();
        this.itemDialogVisible = false;
      });
    },
    validateItemValueFields(row) {
      const msg = this.getNumericLimitMessage(row);
      if (msg) {
        this.$message.warning(msg);
        return false;
      }
      return true;
    },
    deleteSipInspItem(index) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipInspItem.splice(index, 1);
        doc.syncSipItemSn();
      });
    },
    copySipInspItem(index) {
      const src = (this.formData.SipInspItem || [])[index];
      if (!src) return;
      this.itemEditIndex = -1;
      this.itemDialogTitle = this.$t("UI.添加明细");
      this.itemDialogKey += 1;
      this.skipValueTypeChange = true;
      const data = JSON.parse(JSON.stringify(src));
      delete data.SipInspItemId;
      delete data.InspItemId;
      delete data.InspItemSn;
      data._rowKey = `sip-item-${sipItemKeySeq++}`;
      data.IsSpcItem = false;
      if (this.isNumericType(data.ValueType)) {
        if (data.LslValue !== "" && data.LslValue != null) data.LslValue = Number(data.LslValue);
        if (data.UslValue !== "" && data.UslValue != null) data.UslValue = Number(data.UslValue);
        if (data.ValueDefault !== "" && data.ValueDefault != null) data.ValueDefault = Number(data.ValueDefault);
        if (data.NominalValue !== "" && data.NominalValue != null) data.NominalValue = Number(data.NominalValue);
        if (data.ValuePrecision !== "" && data.ValuePrecision != null) data.ValuePrecision = Number(data.ValuePrecision);
      } else {
        data.LslValue = null;
        data.UslValue = null;
      }
      this.clearIrrelevantValueFields(data);
      this.itemFormData = data;
      this.itemDialogVisible = true;
      this.$nextTick(() => {
        this.$refs.itemForm && this.$refs.itemForm.clearValidate();
        this.$nextTick(() => {
          this.skipValueTypeChange = false;
        });
      });
    },
    normalizeFormDataOnLoad(data) {
      if (!data.InventoryCode) data.InventoryCode = data.InventoryCode || "";
      if (data.SampleSize == null && data.SamplingSize != null) {
        data.SampleSize = data.SamplingSize;
      }
      if (data.SamplingType == null && data.SamplingIntervalType != null) {
        data.SamplingType = data.SamplingIntervalType;
      }
      if (data.SampleSize == null) data.SampleSize = 0;
      if (data.AqlValue == null) data.AqlValue = 0;
      if (data.SamplingType == SAMPLING_NONE || data.SamplingType == String(SAMPLING_NONE)) {
        data.SamplingType = null;
      }
      if (data.SamplingInterval == null) data.SamplingInterval = null;
      const samplingRow = { SamplingType: data.SamplingType };
      if (!(this.isSamplingByLot(samplingRow) || this.isSamplingByTime(samplingRow))) {
        data.SamplingInterval = null;
      }
      (data.SipInspItem || []).forEach((item) => {
        if (item.AqlValue == null || item.AqlValue === "") item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
        if (item.IsSpcItem == null) item.IsSpcItem = false;
        else item.IsSpcItem = item.IsSpcItem === true || item.IsSpcItem === 1 || item.IsSpcItem === "1";
        if (item.IsKey == null) item.IsKey = true;
        else item.IsKey = item.IsKey === true || item.IsKey === 1 || item.IsKey === "1";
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
      if (data.SamplingType == null || data.SamplingType === "") {
        data.SamplingType = SAMPLING_NONE;
      }
      if (!(this.isSamplingByLot(data) || this.isSamplingByTime(data))) {
        data.SamplingInterval = 0;
      } else if (data.SamplingInterval == null || data.SamplingInterval === "") {
        data.SamplingInterval = 0;
      }
      if (data.SampleSize == null || data.SampleSize === "") data.SampleSize = 0;
      (data.SipInspItem || []).forEach((item, i) => {
        delete item.InspItemId;
        delete item._rowKey;
        item.InspItemSn = i + 1;
        this.clearIrrelevantValueFields(item);
        if (item.AqlValue == null || item.AqlValue === "") item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
        if (item.ValuePrecision == null) item.ValuePrecision = 0;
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
        if (item.UnitSymbol == null) item.UnitSymbol = "";
        if (item.MeasurementDevice == null) item.MeasurementDevice = "";
        if (item.InspMethodDesc == null) item.InspMethodDesc = "";
        if (item.Memo == null) item.Memo = "";
        item.IsKey = item.IsKey === true || item.IsKey === 1 || item.IsKey === "1";
      });
      return data;
    },
    validateMainSampling() {
      if (this.formData.InspLevel === "" || this.formData.InspLevel == null) {
        this.$message.warning(this.$t("UI.请选择检验等级"));
        return false;
      }
      if (this.needSamplingInterval && (!this.formData.SamplingInterval || this.formData.SamplingInterval <= 0)) {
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
        const limitMsg = this.getNumericLimitMessage(row);
        if (limitMsg) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行") + limitMsg);
          return false;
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
            delete item.SipInspItemId;
            delete item.InspItemId;
            delete item.SipId;
          });
          data.SipName = (data.SipName || "") + "-COPY";
          data.SipStatus = "100";
          doc.formData = data;
          doc.loadSamplingPlanDetails();
          doc.tryRefreshSipVersion();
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
      if (this.isBatchCopy) {
        this.saveBatchCopy();
        return;
      }
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (!doc.validateMainSampling()) return;
        if (!doc.validateSipInspItemList()) return;
        if (!doc.formData.SipVersion) {
          doc.$message.error(doc.$t("UI.请填写版本"));
          return;
        }
        if (!doc.isValidSipVersion(doc.formData.SipVersion)) {
          doc.$message.error(doc.$t("UI.版本号格式不正确"));
          return;
        }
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
            bus.$emit('refreshSip');
            doc.$message.success(doc.$t("UI.保存成功"));
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
      });
    },
    openCopyInventorySelect() {
      this.isAsgmt = true;
    },
    selectCopyInventory(list) {
      this.copyInventoryList = list || [];
      this.isAsgmt = false;
    },
    deleteCopyInventory(index) {
      this.copyInventoryList.splice(index, 1);
    },
    saveBatchCopy() {
      if (!this.formData.SipId) {
        return;
      }
      const inventoryIds = (this.copyInventoryList || [])
        .map((item) => item.InventoryId)
        .filter((id) => id != null && id !== "");
      if (!inventoryIds.length) {
        this.$message.error(this.$t("UI.请选择要复制到的产品"));
        return;
      }
      if (this.edit_loading) return;
      this.edit_loading = true;
      this.$http.post(
        "/api/QualityMgmt/CopySip?id=" + this.formData.SipId + "&userId=" + this.$store.state.UserId,
        JSON.stringify(inventoryIds)
      ).then((res) => {
        this.edit_loading = false;
        if (res.status === 200) {
          this.$message.success(this.$t("UI.保存成功"));
          bus.$emit("refreshSip");
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.edit_loading = false;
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
.box-out {
  height: 100%;
}
.box-item {
  height: 100%;
}
.sip-main-pane {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}
.sip-main-pane-with-copy {
  padding-right: 16px;
  border-right: 1px solid #f1f1f1;
  box-sizing: border-box;
}
.sip-copy-pane {
  height: 100%;
  padding-left: 16px;
  box-sizing: border-box;
  overflow-y: auto;
  overflow-x: hidden;
}
.card-title {
  height: 30px;
  line-height: 30px;
  position: relative;
  padding-left: 16px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}
.card-title:before {
  content: "";
  width: 4px;
  height: 16px;
  top: 7px;
  left: 0;
  background: var(--color-theme1);
  position: absolute;
  border-radius: 4px;
}
.section-title {
  font-size: 14px;
  width: 100%;
  height: 40px;
  line-height: 40px;
  margin-bottom: 10px;
  border-bottom: 1px solid #f1f1f1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f1f1f1;
  padding: 0 10px;
  box-sizing: border-box;
}
.section-title i {
  font-size: 20px;
  cursor: pointer;
}
.tag-list {
  width: 100%;
}
.tag-item {
  display: flex;
  align-items: center;
  max-width: 100%;
  height: 28px;
  line-height: 28px;
  color: #333333;
  background: #ffffff;
  padding: 0 8px 0 12px;
  font-size: 14px;
  border: 1px solid var(--color-theme2);
  border-radius: 4px;
  margin-bottom: 10px;
  box-sizing: border-box;
}
.tag-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #333333;
}
.tag-item i {
  flex-shrink: 0;
  line-height: 28px;
  font-size: 14px;
  padding-left: 6px;
  cursor: pointer;
}
.nodata {
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  text-align: center;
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
.sip-detail-actions {
  display: flex;
  align-items: center;
  gap: 8px;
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
  font-size: 14px;
}
.sip-item-draggable {
  min-height: 80px;
}
.cp-item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  background: transparent;
}
.sip-drag-handle {
  flex-shrink: 0;
  cursor: move;
  color: #909399;
  font-size: 16px;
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
.cp-item-actions :deep(.action-edit) {
  color: #409eff !important;
}
.cp-item-actions :deep(.action-copy) {
  color: #67c23a !important;
}
.cp-item-actions :deep(.action-delete) {
  color: #f56c6c !important;
}
.form-label-tip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.form-tip-icon {
  color: #909399;
  cursor: help;
  font-size: 14px;
}
.sip-tip-content {
  white-space: pre-line;
  line-height: 1.6;
  max-width: 360px;
}
</style>

<style>
.sip-tip-popper .sip-tip-content {
  white-space: pre-line;
  line-height: 1.6;
  max-width: 360px;
}
</style>
