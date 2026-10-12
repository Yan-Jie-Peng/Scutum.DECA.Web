<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="crumb-btn">
        <el-button class="save-btn" @click="saveEdit(0)" :loading="edit_loading0" v-if="canEdit">{{ $t('UI.暂存草稿') }}</el-button>
        <!-- <el-button class="save-btn" @click="clearCache()" v-if="canEdit">{{ $t('UI.清除缓存') }}</el-button> -->
        <el-button class="save-btn" @click="saveEdit(1)" :loading="edit_loading1" v-if="canEdit">{{ $t('UI.提交') }}</el-button>
      </div>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Routing' }">{{ $t('UI.工艺路线') }}</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div :style="{'margin-top':'10px',height: $store.state.maxTableHeight+38+52-31-10+'px'}">
        <el-row class="box-out">
          <el-col :span="18" class="box-item" style="border-right:1px solid #f1f1f1">
            <div class="card-title">{{ $t('UI.工艺路线') }}</div>
            <div style="height: calc(100% - 40px);overflow: scroll;">
              <div style="display:flex;align-items: center;padding:12px;box-sizing:border-box;flex-direction: column;justify-content: center;" @click="clickEmpty">
                <div class="node-box-out">
                  <div :class="currentNode==formDataR.RoutingId&&configType=='Routing'?'node-box-current node-box node-box1':'node-box node-box1'" @click.stop="clickNode('Routing',formDataR)">
                    <div class="node-box-label">
                      <el-input v-model="formDataR.RoutingName" :readonly="!canEdit"></el-input>
                    </div>
                    <div class="node-btn" v-if="canEdit">
                      <el-tooltip :content="$t('UI.添加工序')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAdd(formDataR,'top-top')"></el-button>
                      </el-tooltip>
                    </div>
                  </div>
                  <div class="node-line-con" v-if="RoutingOperationList.length>0">
                    <div class="line"></div>
                  </div>
                </div>
                <div class="node-box-out node-box-routing">
                  <template v-for="item,index in RoutingOperationList" :key="index">
                    <NodeBoxOutBatch :list="item" :data="formDataR" :currentNode="currentNode" :upList="RoutingOperationList" :upIndex="index" :canAdd="canEdit" :showLine="showLine" :configType="configType" :hideBottomLine="index === RoutingOperationList.length - 1" :isLastPath="index === RoutingOperationList.length - 1" :isRoot="true" lastChild="''" next="" label="OperationName" id="OperationId" @clickNode="clickNode" @handleAdd="handleAdd" @handleAddStep="handleAddStep">
                    </NodeBoxOutBatch>
                  </template>
                </div>
                <!-- <div class="node-box-out">
                  <div class="line"></div>
                  <div class="node-box node-box1">
                    <div class="node-box-label">{{ $t('UI.结束') }}</div>
                  </div>
                </div> -->
              </div>
            </div>
          </el-col>
          <el-col :span="6" class="box-item" style="padding-left: 16px;" v-if="configType=='Routing'">
            <div class="card-title">{{ $t('UI.工艺路线') }}</div>
            <el-form ref="formDataR" :model="formDataR" label-width="120px" style="height: calc(100% - 42px);overflow-y: auto;overflow-x: hidden;">
              <el-row>
                <!-- <el-col :span="24">
                  <el-form-item :label="$t('UI.编码') + ':'" prop="RoutingCode" class="form-item-required">
                    <el-input v-model="formDataR.RoutingCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col> -->
                <el-col :span="24">
                  <el-form-item :label="$t('UI.产品')+':'" prop="ProductId" class="form-item-required">
                    <inventory-select :disabled="!canEdit" v-model="formDataR.ProductId" :filters="InventoryFilters" :name="formDataR.ProductCode" :placeholder="$t('UI.请选择')" @change="changeProduct"></inventory-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.版本') + ':'" prop="RoutingVersion" class="form-item-required">
                    <el-input v-model="formDataR.RoutingVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.名称') + ':'" prop="RoutingName" class="form-item-required">
                    <el-input v-model="formDataR.RoutingName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.设计编号') + ':'" prop="RoutingDesignNo">
                    <el-input v-model="formDataR.RoutingDesignNo" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.作用范围') + ':'" prop="RoutingScope" class="form-item-required">
                    <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.RoutingScope" :disabled="!canEdit">
                      <el-option v-for="(item, index) in RoutingScopeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.类型') + ':'" prop="RoutingType" class="form-item-required">
                    <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.RoutingType" disabled>
                      <el-option v-for="(item, index) in RoutingTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-col>
          <el-col :span="6" class="box-item" style="padding-left: 16px;" v-if="configType=='Operation'">
            <div class="card-title">{{ $t('UI.工序') }}<div class="card-title-btn">
                <el-button class="del" text @click="handleDelete('Operation')" :disabled="DisabledBtn(suffix+'Delete')" v-if="canEdit">{{ $t("UI.删除") }}</el-button>
              </div>
            </div>
            <el-form ref="formDataO" :model="formDataO" label-width="140px" :style="{height:isAsgmt? 'calc(100% - 42px - 48px)':'calc(100% - 42px)','overflow-y': 'auto','overflow-x': 'hidden'}">
              <el-col :span="24">
                <el-form-item :label="$t('UI.名称') + ':'" prop="OperationName" class="form-item-required">
                  <el-input v-model="formDataO.OperationName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
              <div v-if="!isAsgmt">
                <div class="section-title">{{ $t('UI.产能配置') }}</div>
                <el-col :span="24">
                  <el-form-item :label="$t('UI. 生产前准备时间(s)') + ':'" prop="SetupTime">
                    <el-input-number v-model="formDataO.SetupTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.单件加工时间(s)') + ':'" prop="StandardTime">
                    <el-input-number v-model="formDataO.StandardTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.单件人工工时(s)') + ':'" prop="LaborTime">
                    <el-input-number v-model="formDataO.LaborTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI. 生产后处理时间(s)') + ':'" prop="TeardownTime">
                    <el-input-number v-model="formDataO.TeardownTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.备注') + ':'">
                    <el-input type="textarea" autosize v-model="formDataO.Memo" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <!-- <div>
                  <div class="section-title">
                    {{ $t('UI.产出') }} ({{ formDataO.RoutingOutputAsgmt?formDataO.RoutingOutputAsgmt.length:0 }})
                    <el-popover placement="bottom-end" popper-style="padding: 0 12px !important;" v-if="canEdit">
                      <template #reference>
                        <i class="setting-icon el-icon-setting"></i>
                      </template>
                      <div class="section-pop-item" @click="asgmt('Output', 1)">{{ $t('UI.从配方中选择') }}</div>
                      <div class="section-pop-item" @click="asgmt('Output', 2)">{{ $t('UI.从存货中选择') }}</div>
                    </el-popover>
                  </div>
                  <div v-if="formDataO.RoutingOutputAsgmt&&formDataO.RoutingOutputAsgmt.length>0">
                    <div class="asgmt-item-content-item" v-for="item1,index1 in formDataO.RoutingOutputAsgmt" :key="index1">
                      <i class="scutumfont scutum-shrink-s" @click="deleteAsgmt('Output', item1, index1)" v-if="canEdit"></i>
                      <el-card class="section-card">
                        <el-form :model="item1" label-width="100px">
                          <el-form-item :label="$t('UI.物料编码') + ':'">
                            <el-input v-model="item1.ProductCode" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.物料名称') + ':'">
                            <el-input v-model="item1.ProductName" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.物料规格') + ':'">
                            <el-input v-model="item1.ProductModelNo" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.配比') + ':'">
                            <div style="display: flex;flex-wrap: nowrap;">
                              <el-input-number v-model="item1.NQuantity" :min="0" :controls="false" :disabled="!canEdit"></el-input-number>
                              <div style="padding: 0 4px;">/</div>
                              <el-input-number v-model="item1.DQuantity" :min="0" :controls="false" :disabled="!canEdit"></el-input-number>
                            </div>
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div> -->
                <div v-if="formDataR.RoutingType">
                  <div class="section-title">
                    {{ $t('UI.适用生产中心') }} ({{ formDataO.RoutingCenterAsgmt?formDataO.RoutingCenterAsgmt.length:0 }})
                    <i class="setting-icon el-icon-setting" @click="asgmt('WorkCenter')" v-if="canEdit"></i>
                  </div>
                  <div v-if="formDataO.RoutingCenterAsgmt&&formDataO.RoutingCenterAsgmt.length>0">
                    <div class="tag-item" v-for="item,index in formDataO.RoutingCenterAsgmt" :key="index">
                      <span>{{item.WorkCenterName}}</span><i class="el-icon-close" @click="deleteAsgmt('WorkCenter', item, index)" v-if="canEdit"></i>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div>
              </div>
              <div v-else>
                <div v-if="asgmtType=='WorkCenter'">
                  <div class="section-title">{{ $t('UI.适用生产中心') }}</div>
                  <WorkCenterMultipleSelect :selectedData0="formDataO.RoutingCenterAsgmt" @handleChange="val=>selectAsgmt('WorkCenter', val)" @cancelChange="isAsgmt=false"></WorkCenterMultipleSelect>
                </div>
                <!-- <div v-if="asgmtType=='Output'">
                  <div class="section-title">{{ $t('UI.产出') }}</div>
                  <InventoryMultipleSelect :selectedData0="formDataO.RoutingOutputAsgmt" :ProductId="formDataR.ProductId" @handleChange="val=>selectAsgmt('Output', val)" :putType="putType" type="Output" @cancelChange="isAsgmt=false"></InventoryMultipleSelect>
                </div> -->
              </div>
            </el-form>
            <!-- <div style="width:100%;text-align:right;padding-top:20px" v-if="isAsgmt">
              <el-button type="info" @click="asgmtSave" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
              <el-button @click="isAsgmt = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
            </div> -->
          </el-col>
          <el-col :span="6" class="box-item" style="padding-left: 16px;" v-if="configType=='Step'">
            <div class="card-title">{{ $t('UI.工步') }}<div class="card-title-btn">
                <el-button class="del" text @click="handleDelete('Step')" :disabled="DisabledBtn(suffix+'Delete')" v-if="canEdit">{{ $t("UI.删除") }}</el-button>
              </div>
            </div>
            <el-form ref="formDataS" :model="formDataS" label-width="120px" :style="{height:!showWorkInstruction&&isAsgmt? 'calc(100% - 42px)':'calc(100% - 42px)','overflow-y': 'auto','overflow-x': 'hidden'}">
              <el-col :span="24">
                <el-form-item :label="$t('UI.名称') + ':'" prop="StepName" class="form-item-required">
                  <el-input v-model="formDataS.StepName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
              <div v-if="!isAsgmt">
                <div>
                  <div class="section-title">
                    {{ $t('UI.工具') }} ({{ formDataS.RoutingToolingAsgmt?formDataS.RoutingToolingAsgmt.length:0 }})
                    <i class="setting-icon el-icon-setting" @click="asgmt('Tooling')" v-if="canEdit"></i>
                  </div>
                  <div v-if="formDataS.RoutingToolingAsgmt&&formDataS.RoutingToolingAsgmt.length>0">
                    <div class="tag-item" v-for="item,index in formDataS.RoutingToolingAsgmt" :key="index">
                      <span>{{item.ToolingName}}</span><i class="el-icon-close" @click="deleteAsgmt('Tooling', item, index)" v-if="canEdit"></i>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div>
                <!-- <div>
                  <div class="section-title">
                    {{ $t('UI.投入') }} ({{ formDataS.RoutingInputAsgmt?formDataS.RoutingInputAsgmt.length:0 }})
                    <el-popover placement="bottom-end" popper-style="padding: 0 12px !important;" v-if="canEdit">
                      <template #reference>
                        <i class="setting-icon el-icon-setting"></i>
                      </template>
                      <div class="section-pop-item" @click="asgmt('Input', 1)">{{ $t('UI.从配方中选择') }}</div>
                      <div class="section-pop-item" @click="asgmt('Input', 2)">{{ $t('UI.从存货中选择') }}</div>
                    </el-popover>
                  </div>
                  <div v-if="formDataS.RoutingInputAsgmt&&formDataS.RoutingInputAsgmt.length>0">
                    <div class="asgmt-item-content-item" v-for="item1,index1 in formDataS.RoutingInputAsgmt" :key="index1">
                      <i class="scutumfont scutum-shrink-s" @click="deleteAsgmt('Input', item1, index1)" v-if="canEdit"></i>
                      <el-card class="section-card">
                        <el-form :model="item1" label-width="100px">
                          <el-form-item :label="$t('UI.物料编码') + ':'">
                            <el-input v-model="item1.MaterialCode" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.物料名称') + ':'">
                            <el-input v-model="item1.MaterialName" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.物料规格') + ':'">
                            <el-input v-model="item1.MaterialModelNo" disabled></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.配比') + ':'">
                            <div style="display: flex;flex-wrap: nowrap;">
                              <el-input-number v-model="item1.NQuantity" :min="0" :controls="false" :disabled="!canEdit"></el-input-number>
                              <div style="padding: 0 4px;">/</div>
                              <el-input-number v-model="item1.DQuantity" :min="0" :controls="false" :disabled="!canEdit"></el-input-number>
                            </div>
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div> -->
                <!-- <div>
                  <div class="section-title">
                    {{ $t('UI.质检规程') }} ({{ formDataS.RoutingCheckpointAsgmt?formDataS.RoutingCheckpointAsgmt.length:0 }})
                    <i class="setting-icon el-icon-setting" @click="asgmt('Sip')" v-if="canEdit"></i>
                  </div>
                  <div v-if="formDataS.RoutingCheckpointAsgmt&&formDataS.RoutingCheckpointAsgmt.length>0">
                    <div class="tag-item" v-for="item,index in formDataS.RoutingCheckpointAsgmt" :key="index">
                      <span>{{item.SipName}}</span><i class="el-icon-close" @click="deleteAsgmt('Sip', item, index)" v-if="canEdit"></i>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div> -->
                <!-- <div>
                  <div class="section-title">
                    {{ $t('UI.作业指导书') }} ({{ formDataS.WorkInstruction?formDataS.WorkInstruction.length:0 }})
                    <i class="setting-icon el-icon-setting" @click="asgmt('WorkInstruction')" v-if="canEdit"></i>
                  </div>
                  <div v-if="formDataS.WorkInstruction&&formDataS.WorkInstruction.length>0">
                    <div class="asgmt-item-content-item" v-for="item1,index1 in formDataS.WorkInstruction" :key="index1">
                      <i class="scutumfont scutum-shrink-s" @click="deleteAsgmt('WorkInstruction', item1, index1)" v-if="canEdit"></i>
                      <el-card class="section-card">
                        <el-form :model="item1" label-width="100px">
                          <el-form-item :label="$t('UI.编号') + ':'" prop="WiCode">
                            <el-input v-model="item1.WiCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.标题') + ':'" prop="WiTitle">
                            <el-input v-model="item1.WiTitle" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.类型') + ':'" prop="WiType">
                            <el-select :placeholder="$t('UI.请选择')" v-model="item1.WiType" clearable :disabled="!canEdit">
                              <el-option v-for="item in WiTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                            </el-select>
                          </el-form-item>
                          <el-form-item :label="$t('UI.内容') + ':'" prop="WiContent" v-if="item1.WiType==1000">
                            <el-input type="textarea" autosize v-model="item1.WiContent" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.文件') + ':'" prop="FileName" v-if="item1.WiType==2000">
                            <div style="display:flex">
                              <el-input class="file-input" readonly v-model="item1.FileName" @click="openFileInput(item1)"></el-input>
                              <el-upload ref="upload" action="" style="margin-left:4px" accept=".pdf" :show-file-list="false" :limit="1" :on-exceed="(val)=>handleExceed(val,item1)" :http-request="imgUploadUrl" :on-change="(val)=>changeFile(val,item1)" v-if="canEdit">
                                <el-button type="primary" :loading="loadingObj">{{ $t('UI.浏览') }}</el-button>
                              </el-upload>
                            </div>
                          </el-form-item>
                          <el-form-item :label="$t('UI.地址') + ':'" prop="WiFileUrl" v-if="item1.WiType==3000">
                            <el-input v-model="item1.WiFileUrl" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                          </el-form-item>
                          <el-form-item :label="$t('UI.备注') + ':'" prop="Memo">
                            <el-input type="textarea" autosize v-model="item1.Memo" :disabled="!canEdit"></el-input>
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </div>
                  <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
                </div> -->
              </div>
              <div v-else>
                <div v-if="asgmtType=='Tooling'">
                  <div class="section-title">{{ $t('UI.工具') }}</div>
                  <ToolingMultipleSelect :selectedData0="formDataS.RoutingToolingAsgmt" @handleChange="val=>selectAsgmt('Tooling', val)" @cancelChange="isAsgmt=false"></ToolingMultipleSelect>
                </div>
                <!-- <div v-if="asgmtType=='Input'">
                  <div class="section-title">{{ $t('UI.投入') }}</div>
                  <InventoryMultipleSelect :selectedData0="formDataS.RoutingInputAsgmt" :ProductId="formDataR.ProductId" @handleChange="val=>selectAsgmt('Input', val)" :putType="putType" type="Input" @cancelChange="isAsgmt=false"></InventoryMultipleSelect>
                </div> -->
                <!-- <div v-if="asgmtType=='Sip'">
                  <div class="section-title">{{ $t('UI.质检规程') }}</div>
                  <SipMultipleSelect :selectedData0="formDataS.RoutingCheckpointAsgmt" :InventoryId="formDataR.InventoryId" @handleChange="val=>selectAsgmt('Sip', val)" @cancelChange="isAsgmt=false"></SipMultipleSelect>
                </div> -->
              </div>
            </el-form>
            <!-- <div style="width:100%;text-align:right;padding-top:20px" v-if="!showWorkInstruction&&isAsgmt">
              <el-button type="info" @click="asgmtSave" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
              <el-button @click="isAsgmt = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
            </div> -->
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script>
import ToolingMultipleSelect from './Components/ToolingMultipleSelect.vue'
import InventoryMultipleSelect from './Components/InventoryMultipleSelect.vue'
import SipMultipleSelect from './Components/SipMultipleSelect.vue'
import WorkCenterMultipleSelect from './Components/WorkCenterMultipleSelect.vue'
import NodeBoxOutBatch from "./NodeBoxOutBatch"
import bus from '@/assets/js/bus'
export default {
  name: 'RoutingSet',
  data() {
    return {
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      filters: [],
      visibleInventory: false,
      suffix: 'BAS.Routing.',
      loading: false,
      edit_loading: false,
      edit_loading0: false,
      edit_loading1: false,
      name: "",
      formData: {},
      formDataR: {},
      ruleFormR: {
        OperationName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        SetupTime: [
          { required: true, message: this.$t('UI.请填写安装准备时间'), trigger: "change" }
        ],
        TeardownTime: [
          { required: true, message: this.$t('UI.请填写 生产后处理时间'), trigger: "change" }
        ],
        LaborTime: [
          { required: true, message: this.$t('UI.请填写单件人工工时'), trigger: "change" }
        ],
        StandardTime: [
          { required: true, message: this.$t('UI.请填写单件加工时间'), trigger: "change" }
        ],
        StepName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
      },
      canEdit: false,
      activeName: "",
      dialogName: "",
      editVisible: false,
      RoutingTypeList: [],
      RoutingScopeList: [],
      RoutingOperationList: [],
      OperationStepList: [],
      formDataO: {},
      WorkCenterList: [],
      AreaWorkCenterList: [],
      WorkUnitList: [],
      ParamList: [],
      currentNode: "",
      configType: "",
      ToolingTypeToolingList: [],
      ToolingTypeList: [],
      WiTypeList: [],
      SipList: [],
      CenterTree: [],
      ParamTree: [],
      UnitTree: [],
      ToolingTree: [],
      CheckpointTree: [],
      WorkInstructionTree: [],
      isAsgmt: false,
      activeArea: [],
      activeTooling: [],
      formDataWI: {},
      ruleFormWI: {
        WiType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        WiCode: [
          { required: true, message: this.$t('UI.请填写编号'), trigger: "change" }
        ],
        WiTitle: [
          { required: true, message: this.$t('UI.请填写标题'), trigger: "change" }
        ],
        WiContent: [
          { required: true, message: this.$t('UI.请填写内容'), trigger: "change" }
        ],
        WiFilePath: [
          { required: true, message: this.$t('UI.请上传文件'), trigger: "change" }
        ],
        WiFileUrl: [
          { required: true, message: this.$t('UI.请填写地址'), trigger: "change" }
        ],
      },
      showWorkInstruction: false,
      loadingObj: false,
      formDataOutPut: {},
      ruleFormOutPut: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        NQuantity: [
          { required: true, message: this.$t('UI.请填写分子'), trigger: "change" }
        ],
        DQuantity: [
          { required: true, message: this.$t('UI.请填写分母'), trigger: "change" }
        ],
      },
    }
  },
  computed: {
    // formDataS 始终从 RoutingOperationList 中按 currentNode(StepId) 取当前工步，修改即改数据源
    formDataS() {
      if (this.configType !== "Step" || !this.currentNode) return {}
      return this.findStepInList(this.currentNode) || {}
    }
  },
  components: { NodeBoxOutBatch, ToolingMultipleSelect, InventoryMultipleSelect, SipMultipleSelect, WorkCenterMultipleSelect },
  created() { },
  mounted() {
    this.name = this.$route.query.name
    if (this.$route.query.id) {
      if (this.$route.query.show) {
        this.canEdit = false
      } else {
        this.canEdit = true
      }
      this.formDataR.RoutingId = this.$route.query.id
      this.getDetail()
    } else {
      this.canEdit = true
      this.configType = "Routing"
      this.currentNode = this.guid()
      if (this.$route.query.useCaoGao) {
        this.formDataR = localStorage.getItem("Routing") ? JSON.parse(localStorage.getItem("Routing")) : { Memo: "", RoutingDesignNo: "", RoutingOperation: [], RoutingType: 1010 }
        this.RoutingOperationList = this.formDataR.RoutingOperation
        delete this.formDataR.RoutingOperation
      } else {
        this.formDataR = { Memo: "", RoutingDesignNo: "", RoutingOperation: [], RoutingType: 1010 }
      }
      this.formDataR.RoutingId = this.currentNode
      this.formDataR = JSON.parse(JSON.stringify(this.formDataR))
    }
    this.getRoutingTypeList()
    this.getRoutingScopeList()
    this.getParamList()
    this.getWiTypeList()
    this.getWorkCenter()
    this.getSipTypes()
  },
  watch: {
    '$route.query.id'(newId, oldId) {
      if (this.$route.path !== '/RoutingSet') return
      if (newId) {
        if (String(this.formDataR.RoutingId) === String(newId)) return
        if (this.$route.query.show) {
          this.canEdit = false
        } else {
          this.canEdit = true
        }
        this.name = this.$route.query.name
        this.formDataR.RoutingId = newId
        this.getDetail()
      } else if (oldId != null && oldId !== '') {
        this.name = this.$route.query.name
        this.canEdit = true
        this.configType = "Routing"
        this.currentNode = this.guid()
        if (this.$route.query.useCaoGao) {
          this.formDataR = localStorage.getItem("Routing") ? JSON.parse(localStorage.getItem("Routing")) : { Memo: "", RoutingDesignNo: "", RoutingOperation: [], RoutingType: 1010 }
          this.RoutingOperationList = this.formDataR.RoutingOperation
          delete this.formDataR.RoutingOperation
        } else {
          this.formDataR = { Memo: "", RoutingDesignNo: "", RoutingOperation: [], RoutingType: 1010 }
        }
        this.formDataR.RoutingId = this.currentNode
        this.formDataR = JSON.parse(JSON.stringify(this.formDataR))
      }
    }
  },
  methods: {
    showLine(item) {
      let canShowLine = false
      if (this.RoutingOperationList.length > 0) {
        console.log(this.RoutingOperationList)
        this.RoutingOperationList[this.RoutingOperationList.length - 1].forEach(item1 => {
          if (item1.nodeList && item1.nodeList.length > 0) {
            if (this.getshowLine(item, item1.nodeList, canShowLine)) {
              canShowLine = true
            }
          } else {
            if (item1.OperationId == item.OperationId && this.RoutingOperationList[this.RoutingOperationList.length - 1].length == 1) {
              canShowLine = true
            }
          }
        })

      }
      return canShowLine
    },
    getshowLine(item, nodeList, canShowLine) {
      if (nodeList && nodeList.length > 0) {
        nodeList[nodeList.length - 1].forEach(item1 => {
          if (item1.nodeList && item1.nodeList.length > 0) {
            if (this.getshowLine(item, item1.nodeList, canShowLine)) {
              canShowLine = true
            }
          } else {
            if (item1.OperationId == item.OperationId && nodeList[nodeList.length - 1].length == 1) {
              canShowLine = true
            }
          }
        })
      }
      return canShowLine
    },
    getSipType(type) {
      let obj = this.SipTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    openLink(index, row) {
      if (!row.WiFileUrl) {
        return
      }
      window.open(row.WiFileUrl)
    },
    openFile(index, row) {
      if (!row.FileName) {
        return
      }
      let previewImgUrl = this.$getPathByServerPath(row.WiFilePath)
      window.open(previewImgUrl)
    },
    openFileInput(file) {
      if (!file.FileName) {
        return
      }
      let previewImgUrl = this.$getPathByServerPath(file.WiFilePath)
      window.open(previewImgUrl)
    },
    imgUploadUrl() { },
    handleExceed(file, item) {//覆盖之前的图
      this.changeFile({ raw: file[0] }, item)
    },
    changeFile(file, item) {
      let doc = this
      console.log(file)
      this.$refs.upload.clearFiles()
      this.$nextTick(function () {
        file.name = file.raw.name
        item.FileName = file.raw.name
        item.FileType = '.' + item.FileName.split('.')[1]
        item.FileSize = file.raw.size
        item.FileHash = ""
        item.ServerFileName = file.raw.name
      })
      this.loadingObj = true
      this.$uploadAttachment(file, "dom").then(res => {
        this.loadingObj = false
        this.$message.success(this.$t('UI.上传成功'))
        item.WiFilePath = res
      }).catch(() => {
        this.loadingObj = false
        item.FileName = ""
        item.FileType = ""
        item.FileSize = ""
        item.FileHash = ""
        item.ServerFileName = ""
        this.$message.error(this.$t('UI.上传失败，请重新上传'));
      })
    },
    saveWorkInstruction() {
      this.$refs.formDataWI.validate((valid) => {
        if (valid) {
          this.showWorkInstruction = false
          if (this.formDataWI.WiType == 1000) {
            this.formDataWI.WiFilePath = ""
            this.formDataWI.WiFileUrl = ""
          }
          if (this.formDataWI.WiType == 2000) {
            this.formDataWI.WiContent = ""
            this.formDataWI.WiFileUrl = ""
          }
          if (this.formDataWI.WiType == 3000) {
            this.formDataWI.WiContent = ""
            this.formDataWI.WiFilePath = ""
          }
          this.formDataS.WorkInstruction.push(this.formDataWI)
        }
      })
    },
    addWorkInstruction() {
      this.showWorkInstruction = true
      this.$nextTick(() => {
        this.formDataWI = {
          WiType: "",
          WiContent: "",
          WiFilePath: "",
          WiFileUrl: "",
          Memo: ""
        }
        this.$refs.formDataWI.resetFields()
      })
    },
    selectAsgmt(type, data) {
      if (type == 'Tooling') {
        this.formDataS.RoutingToolingAsgmt = data
        this.isAsgmt = false
      }
      if (type == 'Sip') {
        this.formDataS.RoutingCheckpointAsgmt = data
        this.isAsgmt = false
      }
      if (type == 'WorkCenter') {
        if (this.formDataR.RoutingType == 1020 && data.length > 1) {
          this.$message.error(this.$t('UI.适用生产中心不能超过1个'))
          return
        }
        this.formDataO.RoutingCenterAsgmt = data
        this.isAsgmt = false
      }
      if (type == 'Input') {
        this.formDataS.RoutingInputAsgmt = data
        this.isAsgmt = false
      }
      if (type == 'Output') {
        this.formDataO.RoutingOutputAsgmt = data
        this.isAsgmt = false
      }
    },
    deleteAsgmt(type, item1, index1) {
      if (type == 'Output') {
        this.formDataO.RoutingOutputAsgmt.splice(index1, 1)
      }
      if (type == 'WorkCenter') {
        this.formDataO.RoutingCenterAsgmt.splice(index1, 1)
      }
      if (type == 'Tooling') {
        this.formDataS.RoutingToolingAsgmt.splice(index1, 1)
      }
      if (type == 'Input') {
        this.formDataS.RoutingInputAsgmt.splice(index1, 1)
      }
      if (type == 'Sip') {
        this.formDataS.RoutingCheckpointAsgmt.splice(index1, 1)
      }
      if (type == 'WorkInstruction') {
        this.formDataS.WorkInstruction.splice(index1, 1)
      }
    },
    asgmt(type, val) {
      this.asgmtType = type
      if (type == "WorkCenter") {
        this.isAsgmt = true
      }
      if (type == "Tooling") {
        this.isAsgmt = true
      }
      if (type == "Sip") {
        this.isAsgmt = true
      }
      if (type == "Input") {
        this.putType = val
        if (val == 1) {
          if (!this.formDataR.ProductId) {
            this.$message.error(this.$t('UI.请先选择产品'))
            return
          } else {
            this.isAsgmt = true
          }
        } else {
          this.isAsgmt = true
        }
      }
      if (type == "Output") {
        this.putType = val
        if (val == 1) {
          if (!this.formDataR.ProductId) {
            this.$message.error(this.$t('UI.请先选择产品'))
            return
          } else {
            this.isAsgmt = true
          }
        } else {
          this.isAsgmt = true
        }
      }
      if (type == "WorkInstruction") {
        this.formDataS.WorkInstruction.push({
          WiType: "",
          WiContent: "",
          WiFilePath: "",
          WiFileUrl: "",
          Memo: ""
        })
      }
    },
    asgmtSave() {
      if (this.asgmtType == "WorkCenter") {
        if (this.formDataR.RoutingType == 1010) {
          let arr = this.AreaWorkCenterList.filter(a => { return a.selectedWorkCenters.length > 0 })
          this.formDataO.RoutingCenterAsgmtTree = arr
          this.isAsgmt = false
        }
        if (this.formDataR.RoutingType == 1020) {
          let arr = this.AreaWorkCenterList.filter(a => { return a.selectedWorkCenters.length > 0 })
          if (arr.length > 1 || (arr.length == 1 && arr[0].selectedWorkCenters.length > 1)) {
            this.$message.error(this.$t('UI.适用生产中心不能超过1个'))
            return
          }
          this.formDataO.RoutingCenterAsgmtTree = arr
          this.isAsgmt = false
        }
      }
      if (this.asgmtType == "Tooling") {
        this.isAsgmt = false
      }
      if (this.asgmtType == "Sip") {
        this.isAsgmt = false
      }
      if (this.asgmtType == "Input") {
        this.isAsgmt = false
      }
      if (this.asgmtType == "Output") {
        this.$refs.formDataOutPut.validate((valid) => {
          if (valid) {
            this.isAsgmt = false
            this.formDataO.RoutingOutputAsgmt = [this.formDataOutPut]
          }
        })
      }
      if (this.asgmtType == "WorkInstruction") {
        this.isAsgmt = false
      }
      console.log(this.RoutingOperationList)
    },
    clickIcon(node) {
      node.expanded = !node.expanded
    },
    getRoutingType(row) {
      let arr = this.RoutingTypeList.filter(a => { return a.EnumValue == row.RoutingType })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    getRoutingScope(row) {
      let arr = this.RoutingScopeList.filter(a => { return a.EnumValue == row.RoutingScope })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    getRoutingScopeList() {
      var url = "/api/ProcessMgmt/GetRoutingScopeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.RoutingScopeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getRoutingTypeList() {
      var url = "/api/ProcessMgmt/GetRoutingTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.RoutingTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getWiTypeList() {
      var url = "/api/ProcessMgmt/GetWiTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.WiTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getSipTypes() {
      var url = "/api/QualityMgmt/GetSipTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.SipTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getToolingTypeList() {
      return new Promise((resolve, reject) => {
        Promise.all([this.getToolingType(), this.getTooling()]).then(([r1, r2]) => {
          r1.forEach(item => {
            item.ToolingList = r2.filter(a => { return a.ToolingTypeId == item.ToolingTypeId })
            item.selectedToolings = []
          })
          resolve(r1)
        })
      })
    },
    getToolingType() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingTypeCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ToolingMgmt/GetToolingTypeList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.ToolingTypeList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getTooling() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ToolingMgmt/GetToolingList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.ToolingList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getAreaWorkCenterList() {
      return new Promise((resolve, reject) => {
        Promise.all([this.getArea(), this.getWorkCenter()]).then(([r1, r2]) => {
          r1.forEach(item => {
            item.WorkCenterList = r2.filter(a => { return a.AreaId == item.AreaId })
            item.selectedWorkCenters = []
          })
          resolve(r1)
        })
      })
    },
    getArea() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({ FieldName: "HasWorkCenter", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkCenter() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnitList(WorkCenterId) {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkUnitList";
      var sortFilter = {};
      var filters = [];
      if (WorkCenterId) {
        filters.push({ FieldName: "WorkCenterId", FieldValues: [WorkCenterId], Operator: "Equals" })
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          this.WorkUnitList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getParamList() {
      var doc = this;
      var url = "/api/DigitalEntity/GetParamList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ParamBizType", FieldValues: ["Process"], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          this.ParamList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    changeProduct(val) {
      if (!val || !val.InventoryId) {
        this.formDataR.ProductId = ""
        this.formDataR.ProductName = ""
        this.formDataR.ProductCode = ""
        return
      }
      this.formDataR.ProductId = val.InventoryId
      this.formDataR.ProductName = val.InventoryName
      this.formDataR.ProductCode = val.InventoryCode
      this.fetchNextRoutingVersion(val.InventoryId).then(ver => {
        this.formDataR.RoutingVersion = ver
        this.formDataR.RoutingName = (val.InventoryName || '') + '-' + ver
      })
    },
    // 同产品最大版本 + 0.1；无记录从 1.0 开始
    calcNextRoutingVersion(versions) {
      let max = null
        ; (versions || []).forEach(v => {
          if (v == null || v === '') return
          const m = String(v).trim().match(/^(\d+)\.(\d+)$/)
          if (!m) return
          const n = parseFloat(m[1] + '.' + m[2])
          if (Number.isNaN(n)) return
          if (max === null || n > max) max = n
        })
      if (max === null) return '1.0'
      return (Math.round((max + 0.1) * 10) / 10).toFixed(1)
    },
    fetchNextRoutingVersion(productId) {
      return new Promise(resolve => {
        if (!productId) {
          resolve('1.0')
          return
        }
        const sortFilter = {
          filterConditions: [
            { FieldName: "ProductId", FieldValues: [productId], Operator: "Equals" }
          ]
        }
        this.$http.post("/api/ProcessMgmt/GetRoutingList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            const list = (res.data && res.data.Collection) ? res.data.Collection : []
            resolve(this.calcNextRoutingVersion(list.map(a => a.RoutingVersion)))
          } else {
            resolve('1.0')
          }
        }).catch(() => resolve('1.0'))
      })
    },
    isValidRoutingVersion(ver) {
      return /^\d+\.\d$/.test(String(ver == null ? '' : ver).trim())
    },
    getOperationStepList(OperationId) {
      let doc = this
      var sortFilter = {
        sortConditions: [{ FieldName: "StepSn", Operator: "ASC" }],
      };
      var filters = [];
      if (OperationId) {
        filters.push({ FieldName: "OperationId", FieldValues: [OperationId], Operator: "Equals" });
      } else {
        filters.push({ FieldName: "OperationId", FieldValues: [this.formDataO.OperationId], Operator: "Equals" });
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post("/api/ProcessMgmt/GetOperationStepList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = res.data.Collection
            result = [{ "StepName": this.$t('UI.工步1') }, { "StepName": this.$t('UI.工步2') }, { "StepName": this.$t('UI.工步3') }]
            this.OperationStepList = result
            resolve(result)
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      })
    },
    handleAddStep(item) {
      this.edit_loading = false
      this.activeName = "WorkUnit";
      this.isAsgmt = false
      this.currentNode = ""
      // this.editVisible = true
      this.dialogName = this.$t('UI.新增工步')
      this.configType = "Step"
      this.activeName = "WorkCenter";
      this.$nextTick(function () {
        const newStep = {
          StepId: this.guid(),
          StepName: "",
          OperationId: item.OperationId,
          Memo: "",
          RoutingUnitAsgmt: [],
          RoutingToolingAsgmt: [],
          RoutingCheckpointAsgmt: [],
          RoutingInputAsgmt: [],
          WorkInstruction: []
        }
        if (this.formDataR.RoutingType == 1020) {
          if (item.RoutingCenterAsgmt.length > 0) {
            this.getWorkUnitList(item.RoutingCenterAsgmt[0].WorkCenterId)
          } else {
            this.getWorkUnitList(item.RoutingCenterAsgmt[0].WorkCenterId)
          }
        }
        item.OperationStep.push(newStep)
        this.currentNode = newStep.StepId
        this.$forceUpdate()
        if (this.$refs.formDataS) this.$refs.formDataS.resetFields()
      });
    },
    getNextNodeJson(lastChildStr, list, narr1) {
      let json2 = list.filter(a => { return a.RoutingOpNode.map(p => { return p.ParentOpId }).sort((a, b) => { return a - b }).join(',') == lastChildStr })
      let newJson = []
      json2.forEach(item2 => {
        let item2_lastChildStr = item2.OperationId
        let nextJson = this.getNextNodeJson(item2_lastChildStr, list, [])
        item2.nodeList = nextJson
        item2.lastChildStr = lastChildStr
        newJson.push(item2)
      })
      if (newJson.length > 0) {
        narr1.push(newJson)
      }
      let newLastChild = this.getLastChild(lastChildStr, list)
      //如果查到这一块整体子节点数量大于1，则再往下添加块
      if (newLastChild.length > 1) {
        let newLastChildStr = newLastChild.join(',')
        newLastChildStr = newLastChildStr.split(',').sort((a, b) => { return a - b }).join(',')
        this.getNextNodeJson(newLastChildStr, list, narr1)
      }
      return narr1
    },
    getLastChild(childStr, list) {
      let json1_lastChild = []
      let arr = list.filter(a => { return a.RoutingOpNode.map(p => { return p.ParentOpId }).sort((a, b) => { return a - b }).join(',') == childStr })
      arr.forEach(item => {
        let children = this.getChildren(list, item.OperationId)
        if (children.length > 0) {
          if (children.length > 1) {
            let childrenIds = children.map(a => { return a.childLast }).sort((a, b) => { return a - b })
            let childrenIdsStr = childrenIds.sort((a, b) => { return a - b }).join(',')
            let arr = list.filter(a => { return a.RoutingOpNode.map(p => { return p.ParentOpId }).sort((a, b) => { return a - b }).join(',') == childrenIdsStr })
            if (arr.length > 0) {
              json1_lastChild = json1_lastChild.concat(this.getLastChild(childrenIdsStr, list))
            } else {
              json1_lastChild = json1_lastChild.concat(childrenIds)
            }
          } else {
            let childrenIds = children.map(a => { return a.OperationId }).sort((a, b) => { return a - b })
            json1_lastChild = json1_lastChild.concat(childrenIds)
          }
        } else {
          json1_lastChild = json1_lastChild.concat([item.OperationId])
        }
      })
      return json1_lastChild
    },
    getChildren(list, id) {
      let children = list.filter(a => { return a.RoutingOpNode.some(p => p.ParentOpId == id) && a.RoutingOpNode.length == 1 })
      children.forEach(item => {
        item.childLast = item.OperationId
        let children1 = this.getChildren(list, item.OperationId)
        item.children = children1
        if (children1.length > 0) {
          item.childLast = children1.map(a => { return a.OperationId }).sort((a, b) => { return a - b }).join(',')
        }
      })
      return children
    },
    handleAdd(data, position, item, list, upIndex, upList, lastChild) {
      this.edit_loading = false
      this.activeName = "WorkCenter";
      this.isAsgmt = false
      this.currentNode = ""
      // this.editVisible = true
      this.dialogName = this.$t('UI.新增工序')
      this.configType = "Operation"
      this.$nextTick(function () {
        //开始下方的按钮top-top,右侧right,下方bottom,合并节点all
        if (position == "top-top") {
          if (this.RoutingOperationList.length > 0) {
            this.currentNode = this.guid()
            this.RoutingOperationList[0].push({ OperationId: this.currentNode, RoutingId: data.RoutingId, RoutingName: "", OperationExecMode: 0, OperationSn: 0, Memo: "", OperationStep: [], RoutingCenterAsgmt: [], RoutingOutputAsgmt: [], RoutingParamAsgmt: [], RoutingOpNode: [], isNew: true })
          } else {
            this.currentNode = this.guid()
            this.RoutingOperationList = [[{ OperationId: this.currentNode, RoutingId: data.RoutingId, RoutingName: "", OperationExecMode: 0, OperationSn: 0, Memo: "", OperationStep: [], RoutingCenterAsgmt: [], RoutingOutputAsgmt: [], RoutingParamAsgmt: [], RoutingOpNode: [], isNew: true }]]
          }
          console.log(this.RoutingOperationList)
        } else if (position == "right") {
          let index = list.findIndex(a => { return a.OperationId == item.OperationId })
          this.currentNode = this.guid()
          list.splice(index + 1, 0, { OperationId: this.currentNode, RoutingId: data.RoutingId, RoutingName: "", OperationExecMode: 0, OperationSn: 0, Memo: "", OperationStep: [], RoutingCenterAsgmt: [], RoutingOutputAsgmt: [], RoutingParamAsgmt: [], RoutingOpNode: item.RoutingOpNode, isNew: true })
        } else if (position == "bottom") {
          this.currentNode = this.guid()
          item.nodeList = item.nodeList ? item.nodeList : []
          item.nodeList.unshift([{ OperationId: this.currentNode, RoutingId: data.RoutingId, RoutingName: "", OperationExecMode: 0, OperationSn: 0, Memo: "", OperationStep: [], RoutingCenterAsgmt: [], RoutingOutputAsgmt: [], RoutingParamAsgmt: [], RoutingOpNode: [{ ParentOpId: item.OperationId }], isNew: true }])
          this.RoutingOperationList = JSON.parse(JSON.stringify(this.RoutingOperationList))
          console.log(this.RoutingOperationList)
        } else if (position == "all") {
          console.log(list)
          this.currentNode = this.guid()
          let str = upList[upIndex].map(a => { return a.childLast }).sort((a, b) => { return a - b }).join(',')
          let arr = str.split(',')
          let parent = []
          arr.forEach(up => {
            let obj = { ParentOpId: up }
            parent.push(obj)
          })
          upList.splice(upIndex + 1, 0, [{ OperationId: this.currentNode, RoutingId: data.RoutingId, RoutingName: "", OperationExecMode: 0, OperationSn: 0, Memo: "", OperationStep: [], RoutingCenterAsgmt: [], RoutingOutputAsgmt: [], RoutingParamAsgmt: [], RoutingOpNode: parent, isNew: true }])
        }
        this.RoutingOperationList = JSON.parse(JSON.stringify(this.RoutingOperationList))
        this.RoutingOperationList.forEach(item1 => {
          item1.forEach(item11 => {
            if (item11.OperationId == this.currentNode) {
              this.formDataO = item11
            }
            if (item11.nodeList) {
              this.getFormData(item11.nodeList)
            }
          })
        })
        this.$refs.formDataO.resetFields();
      })
    },
    getFormData(nodeList, type) {
      nodeList.forEach(item => {
        item.forEach(item1 => {
          if (item1.OperationId == this.currentNode) {
            this.formDataO = item1
          }
          if (item1.nodeList) {
            this.getFormData(item1.nodeList, type)
          }
        })
      })
    },
    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    addWorkCenter() {
      this.formData.RoutingCenterAsgmt.push({})
    },
    deleteWorkCenter(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.RoutingCenterAsgmt.splice(index, 1);
      });
    },
    addParam() {
      this.formData.RoutingParamAsgmt.push({})
    },
    deleteParam(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.RoutingParamAsgmt.splice(index, 1);
      });
    },





    findStepInList(stepId) {
      if (!stepId || !this.RoutingOperationList || !this.RoutingOperationList.length) return null
      const searchInBatchList = (batchList) => {
        if (!batchList || !batchList.length) return null
        for (let batch of batchList) {
          for (let op of batch) {
            if (op.OperationStep && op.OperationStep.length > 0) {
              const step = op.OperationStep.find(s => s.StepId === stepId)
              if (step) return step
            }
            if (op.nodeList && op.nodeList.length > 0) {
              const found = searchInBatchList(op.nodeList)
              if (found) return found
            }
          }
        }
        return null
      }
      return searchInBatchList(this.RoutingOperationList)
    },
    clickNode(type, item) {
      if (type == "Routing") {
        this.currentNode = item.RoutingId
        this.formDataR = item
      }
      if (type == "Operation") {
        this.currentNode = item.OperationId
        this.formDataO = item
      }
      if (type == "Step") {
        this.currentNode = item.StepId
        this.formDataS = item
      }
      this.configType = type
      this.isAsgmt = false
      console.log(this.formDataO, this.currentNode, this.configType)
      // if (!item.isNew) {
      //   this.getById(item)
      // } else {
      // }
    },
    getById(item) {
      this.$http.get("/api/ProcessMgmt/GetRoutingOperationById?id=" + item.OperationId).then(res => {
        if (res.status == 200) {
          let result = res.data
          this.formDataO = result
          this.formDataO.RoutingCenterAsgmt = [{ "WorkCenterName": this.$t('UI.生产中心1') }, { "WorkCenterName": this.$t('UI.生产中心2') }]
          this.formDataO.RoutingParamAsgmt = [{ "ParamName": this.$t('UI.参数1') }, { "ParamName": this.$t('UI.参数2') }]
          this.CenterTree = [{
            id: 0,
            label: this.$t('UI.生产中心'),
            children: this.formDataO.RoutingCenterAsgmt
          }]
          this.ParamTree = [{
            id: 0,
            label: this.$t('UI.参数'),
            children: this.formDataO.RoutingParamAsgmt
          }]
          this.getOperationStepList()
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    clearCache() {
      localStorage.removeItem("Routing")
      this.$message.success(this.$t('UI.清除缓存成功'));
    },
    saveEdit(type) {
      if (type == 0) {
        let formData = JSON.parse(JSON.stringify(this.formDataR))
        formData.RoutingOperation = JSON.parse(JSON.stringify(this.RoutingOperationList))
        delete formData.RoutingId
        localStorage.setItem("Routing", JSON.stringify(formData))
        this.$message.success(this.$t('UI.暂存成功'));
        return
      }
      if (type == 1) {
        // this.$refs["formData"].validate(valid => {
        //   if (valid) {
        let doc = this;
        let url1
        let json = []
        let formData = JSON.parse(JSON.stringify(this.formDataR))
        if (!formData.ProductId) {
          this.$message.error(this.$t('UI.请选择产品'));
          return;
        }
        // if (!formData.RoutingCode) {
        //   this.$message.error(this.$t('UI.请填写编码'));
        //   return;
        // }
        if (!formData.RoutingName) {
          this.$message.error(this.$t('UI.请填写名称'));
          return;
        }
        if (!formData.RoutingType) {
          this.$message.error(this.$t('UI.请选择类型'));
          return;
        }
        if (!formData.RoutingScope) {
          this.$message.error(this.$t('UI.请选择作用范围'));
          return;
        }
        if (!formData.RoutingVersion) {
          this.$message.error(this.$t('UI.请填写版本'));
          return;
        }
        if (!this.isValidRoutingVersion(formData.RoutingVersion)) {
          this.$message.error(this.$t('UI.版本号格式不正确'));
          return;
        }
        json = this.getSaveJson(this.RoutingOperationList)
        for (let i = 0; i < json.length; i++) {
          if (!json[i].OperationName) {
            this.$message.warning(this.$t('UI.工序名称不能为空'))
            return
          }
          for (let j = 0; j < json[i].RoutingCenterAsgmt.length; j++) {
            if (!json[i].RoutingCenterAsgmt[j].WorkCenterId) {
              this.$message.warning(this.$t('UI.工序') + '【' + json[i].OperationName + '】，' + this.$t('UI.生产中心不能为空'))
              return
            }
          }
          for (let j = 0; j < json[i].RoutingParamAsgmt.length; j++) {
            if (!json[i].RoutingParamAsgmt[j].ParamId) {
              this.$message.warning(this.$t('UI.工序') + '【' + json[i].OperationName + '】，' + this.$t('UI.参数不能为空'))
              return
            }
          }
          // for (let j = 0; j < json[i].RoutingOutputAsgmt.length; j++) {
          //   if (!json[i].RoutingOutputAsgmt[j].ProductId) {
          //     this.$message.warning("工序【" + json[i].OperationName + "】，产品不能为空")
          //     return
          //   }
          //   if (!json[i].RoutingOutputAsgmt[j].NQuantity) {
          //     this.$message.warning("工序【" + json[i].OperationName + "】，分子不能为空")
          //     return
          //   }
          //   if (!json[i].RoutingOutputAsgmt[j].DQuantity) {
          //     this.$message.warning("工序【" + json[i].OperationName + "】，分母不能为空")
          //     return
          //   }
          // }
          for (let j = 0; j < json[i].OperationStep.length; j++) {
            if (!json[i].OperationStep[j].StepName) {
              this.$message.warning(this.$t('UI.工步名称不能为空'))
              return
            }
            for (let k = 0; k < json[i].OperationStep[j].RoutingUnitAsgmt.length; k++) {
              if (!json[i].OperationStep[j].RoutingUnitAsgmt[k].WorkUnitId) {
                this.$message.warning(this.$t('UI.工步') + '【' + json[i].OperationStep[j].StepName + '】，' + this.$t('UI.生产单元不能为空'))
                return
              }
            }
            for (let k = 0; k < json[i].OperationStep[j].RoutingToolingAsgmt.length; k++) {
              if (!json[i].OperationStep[j].RoutingToolingAsgmt[k].ToolingId) {
                this.$message.warning(this.$t('UI.工步') + '【' + json[i].OperationStep[j].StepName + '】，' + this.$t('UI.工具不能为空'))
                return
              }
            }
            // for (let k = 0; k < json[i].OperationStep[j].RoutingCheckpointAsgmt.length; k++) {
            //   if (!json[i].OperationStep[j].RoutingCheckpointAsgmt[k].SipId) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，质检规程不能为空")
            //     return
            //   }
            // }
            // for (let k = 0; k < json[i].OperationStep[j].RoutingInputAsgmt.length; k++) {
            //   if (!json[i].OperationStep[j].RoutingInputAsgmt[k].MaterialId) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，原料不能为空")
            //     return
            //   }
            //   if (!json[i].OperationStep[j].RoutingInputAsgmt[k].NQuantity) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，分子不能为空")
            //     return
            //   }
            //   if (!json[i].OperationStep[j].RoutingInputAsgmt[k].DQuantity) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，分母不能为空")
            //     return
            //   }
            // }
            // for (let k = 0; k < json[i].OperationStep[j].WorkInstruction.length; k++) {
            //   if (!json[i].OperationStep[j].WorkInstruction[k].WiType) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书类型不能为空")
            //     return
            //   }
            //   if (!json[i].OperationStep[j].WorkInstruction[k].WiCode) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书编号不能为空")
            //     return
            //   }
            //   if (!json[i].OperationStep[j].WorkInstruction[k].WiTitle) {
            //     this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书标题不能为空")
            //     return
            //   }
            //   if (json[i].OperationStep[j].WorkInstruction[k].WiType == 1000) {
            //     if (!json[i].OperationStep[j].WorkInstruction[k].WiContent) {
            //       this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书内容不能为空")
            //       return
            //     }
            //     json[i].OperationStep[j].WorkInstruction[k].WiFilePath = ""
            //     json[i].OperationStep[j].WorkInstruction[k].WiFileUrl = ""
            //   }
            //   if (json[i].OperationStep[j].WorkInstruction[k].WiType == 2000) {
            //     if (!json[i].OperationStep[j].WorkInstruction[k].WiFilePath) {
            //       this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书文件不能为空")
            //       return
            //     }
            //     json[i].OperationStep[j].WorkInstruction[k].WiContent = ""
            //     json[i].OperationStep[j].WorkInstruction[k].WiFileUrl = ""
            //   }
            //   if (json[i].OperationStep[j].WorkInstruction[k].WiType == 3000) {
            //     if (!json[i].OperationStep[j].WorkInstruction[k].WiFileUrl) {
            //       this.$message.warning("工步【" + json[i].OperationStep[j].StepName + "】，工作指导书地址不能为空")
            //       return
            //     }
            //     json[i].OperationStep[j].WorkInstruction[k].WiFilePath = ""
            //     json[i].OperationStep[j].WorkInstruction[k].WiContent = ""
            //   }
            // }
          }
        }
        json.forEach((item, index) => {
          delete item.RoutingId
          item.OperationStep.forEach((item1, index1) => {
            delete item1.OperationId
            if (item1.StepId.length > 20) {
              delete item1.StepId
            }
            item1.StepSn = index1 + 1
          })
        })
        formData.RoutingOperation = json
        if (formData.RoutingId.length > 20) {
          delete formData.RoutingId
        }
        formData.DesignedBy = this.$store.state.UserId
        formData.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        url1 = formData.RoutingId ? "/api/ProcessMgmt/UpdateRouting" : "/api/ProcessMgmt/CreateRouting";
        if (this.edit_loading1) {
          return
        }
        this.edit_loading1 = true
        this.$http.post(url1, JSON.stringify(formData)).then(res => {
          doc.edit_loading1 = false
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.currentNode = ""
            doc.configType = ""
            if (!formData.RoutingId) {
              doc.formDataR.RoutingId = res.data
              doc.name = this.$t('UI.编辑')
              localStorage.removeItem("Routing")
            }
            doc.getDetail()
            bus.$emit('refreshRouting')
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
        //   }
        // });
      }
    },

    getJsonList(nodeList, json) {
      nodeList.forEach(item => {
        item.forEach(item1 => {
          json.push(item1)
          if (item1.nodeList) {
            this.getJsonList(item1.nodeList, json)
          }
        })
      })
    },
    getParentNode(nodeList, nodeParentList) {
      nodeList.forEach((item, index) => {
        item.forEach((item1, index1) => {
          if (item1.nodeList) {
            this.getParentNode(item1.nodeList, [{ ParentOpId: item1.OperationId, ParentOpName: item1.OperationName }])
          }
          if (item1.nodeList && item1.nodeList.length > 0) {
            let list = []
            item1.nodeList[item1.nodeList.length - 1].forEach(node => {
              list = list.concat(node.lastChildList)
            })
            item1.lastChildList = list
          } else {
            item1.lastChildList = [{ ParentOpId: item1.OperationId, ParentOpName: item1.OperationName }]
          }
        })
        if (index == 0) {
          item.forEach(item1 => {
            item1.ParentNode = nodeParentList
          })
        } else {
          item.forEach(item1 => {
            let list = []
            nodeList[index - 1].forEach(node => {
              list = list.concat(node.lastChildList)
            })
            item1.ParentNode = list
          })
        }
      })
    },
    getSaveJson(dataList) {
      let json = []
      dataList.forEach((item, index) => {
        item.forEach((item1, index1) => {
          if (item1.nodeList) {
            this.getParentNode(item1.nodeList, [{ ParentOpId: item1.OperationId, ParentOpName: item1.OperationName }])
          }
          if (item1.nodeList && item1.nodeList.length > 0) {
            let list = []
            item1.nodeList[item1.nodeList.length - 1].forEach(node => {
              list = list.concat(node.lastChildList)
            })
            item1.lastChildList = list
          } else {
            item1.lastChildList = [{ ParentOpId: item1.OperationId, ParentOpName: item1.OperationName }]
          }
        })
        if (index == 0) {
          item.forEach(item1 => {
            item1.ParentNode = []
          })
        } else {
          item.forEach(item1 => {
            let list = []
            dataList[index - 1].forEach(node => {
              list = list.concat(node.lastChildList)
            })
            item1.ParentNode = list
          })
        }
      })
      //整合成Json
      dataList.forEach(item => {
        item.forEach(item1 => {
          json.push(item1)
          if (item1.nodeList && item1.nodeList.length > 0) {
            this.getJsonList(item1.nodeList, json)
          }
        })
      })
      json = JSON.parse(JSON.stringify(json))
      json.forEach(item => {
        if (item.OperationId.length > 20) {
          delete item.OperationId
        }
        item.ParentNode.forEach(item1 => {
          if (item1.ParentOpId.length > 20) {
            delete item1.ParentOpId
          }
          item1.CurrentOpName = item.OperationName
        })
        item.RoutingOpNode = item.ParentNode
        delete item.ParentNode
        delete item.lastChildList
        delete item.nodeList
      })
      return json
    },
    //初始化的时候节点都是放在第一个节点的nodelist下，没有放到batch，特殊处理
    deleteNode1(nodeList, type) {
      const doc = this
      nodeList.forEach((item) => {
        const newIndex = item.findIndex((a) => a.OperationId === doc.formDataO.OperationId)
        if (newIndex > -1) {
          if (item[newIndex].nodeList && item[newIndex].nodeList.length > 0) {
            const childRows = item[newIndex].nodeList
            const firstRowNodes = Array.isArray(childRows[0]) ? childRows[0] : childRows
            item.splice(newIndex, 1, ...firstRowNodes)
          } else {
            item.splice(newIndex, 1)
          }
        }
        item.forEach((item1) => {
          if (item1.nodeList && item1.nodeList.length > 0) {
            item1.nodeList = this.deleteNode1(item1.nodeList, type)
          }
        })
      })
      nodeList = nodeList.filter(a => { return a.length != 0 })
      return nodeList
    },
    deleteNode1Step(nodeList, type) {
      let doc = this
      nodeList.forEach(item => {
        let newIndex = item.findIndex(a => a.OperationId == doc.formDataS.OperationId)
        if (newIndex > -1) {
          if (item[newIndex].nodeList && item[newIndex].nodeList.length > 0) {
            nodeList = nodeList.concat(item[newIndex].nodeList)
          }
          let newIndex1 = item[newIndex].OperationStep.findIndex(a => a.StepId == doc.formDataS.StepId)
          if (newIndex1 > -1) {
            item[newIndex].OperationStep.splice(newIndex1, 1)
          }
          item.splice(newIndex, 1)
        }
        item.forEach(item1 => {
          if (item1.nodeList && item1.nodeList.length > 0) {
            item1.nodeList = this.deleteNode1Step(item1.nodeList, type)
          }
        })
      })
      nodeList = nodeList.filter(a => { return a.length != 0 })
      return nodeList
    },
    handleDelete(type) {
      const doc = this
      doc.$confirmMsg(function () {
        // 放到下一个任务执行，先让确认框关闭、主线程释放，避免整段同步逻辑卡死页面、断点难进
        setTimeout(() => {
          if (doc.configType === 'Operation') {
            const json = JSON.parse(JSON.stringify(doc.RoutingOperationList))
            json.forEach((item1) => {
              const newIndex = item1.findIndex((a) => a.OperationId === doc.formDataO.OperationId)
              if (newIndex > -1) {
                if (item1[newIndex].nodeList && item1[newIndex].nodeList.length > 0) {
                  // nodeList 是「行的数组」[[node10]…]，item1 是「一行节点」，用第一行的节点替换被删节点（7→10）
                  const childRows = item1[newIndex].nodeList
                  const firstRowNodes = Array.isArray(childRows[0]) ? childRows[0] : childRows
                  item1.splice(newIndex, 1, ...firstRowNodes)
                } else {
                  item1.splice(newIndex, 1)
                }
              }
              item1.forEach((item11) => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  item11.nodeList = doc.deleteNode1(item11.nodeList, type)
                }
              })
            })
            doc.RoutingOperationList = json
            doc.currentNode = ""
            doc.configType = ""
          }
          if (doc.configType === 'Step') {
            const json = JSON.parse(JSON.stringify(doc.RoutingOperationList))
            json.forEach((item1) => {
              const newIndex = item1.findIndex((a) => a.OperationId === doc.formDataS.OperationId)
              if (newIndex > -1) {
                const newIndex1 = item1[newIndex].OperationStep.findIndex((a) => a.StepId === doc.formDataS.StepId)
                if (newIndex1 > -1) {
                  item1[newIndex].OperationStep.splice(newIndex1, 1)
                }
              }
              item1.forEach((item11) => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  item11.nodeList = doc.deleteNode1Step(item11.nodeList, type)
                }
              })
            })
            doc.RoutingOperationList = json
            doc.currentNode = ""
            doc.configType = ""
          }
        }, 0)
      })
    },
    handleEdit(type, item, index) {
      if (type == "Operation") {
        this.edit_loading = false
        this.activeName = "WorkCenter";
        this.currentNode = ""
        this.editVisible = true
        this.dialogName = this.$t('UI.新增工序')
        this.configType = "Operation"
        this.$http.get("/api/ProcessMgmt/GetRoutingOperationById?id=" + this.formDataO.OperationId).then(res => {
          if (res.status == 200) {
            let result = res.data
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Step") {
        this.edit_loading = false
        this.activeName = "WorkUnit";
        this.currentNode = ""
        this.editVisible = true
        this.dialogName = this.$t('UI.新增工序')
        this.configType = "Step"
        this.$http.get("/api/ProcessMgmt/GetOperationStepById?id=" + item.StepId).then(res => {
          if (res.status == 200) {
            let result = res.data
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
    },
    getDetail() {
      let doc = this
      this.$http.get("/api/ProcessMgmt/GetRoutingById?id=" + this.formDataR.RoutingId).then(res => {
        if (res.status == 200) {
          let result = res.data
          this.formDataR = result
          this.currentNode = this.formDataR.RoutingId
          this.configType = "Routing"
          this.formDataR.RoutingOperation.forEach(item => {
            item.OperationStep.forEach(item1 => {
              item1.RoutingUnitAsgmt = []
              // item1.WorkInstruction.forEach(item2 => {
              //   if (item2.WiFilePath) {
              //     let urlObj = new URL(this.$getPathByServerPath(item2.WiFilePath))
              //     let arr = urlObj.pathname.split('/')
              //     if (arr.length > 0) {
              //       item2.FileName = arr[arr.length - 1]
              //     }
              //   }
              // })
            })
          })
          let narr1 = []
          this.getNextNodeJson("", this.formDataR.RoutingOperation, narr1)
          this.RoutingOperationList = narr1
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    }
  },
}
</script>
<style scoped>
.crumb-btn {
  position: absolute;
  right: 0;
  right: 30px;
  top: 12px;
}
.box-out {
  height: 100%;
}
.box-item {
  height: 100%;
}
.el-card {
  height: 100%;
  width: 100%;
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

.card-title-btn .el-button:focus,
.card-title-btn .el-button:focus-visible,
.card-title-btn .el-button:active,
.card-title-btn .el-button:visited,
.card-title-btn .el-button {
  border: none;
  background-color: transparent !important;
  padding: 0;
}
.card-title-btn .el-button.del,
.card-title-btn .el-button.del:hover {
  color: var(--color-theme1) !important;
}
.el-card + .el-card {
  height: auto;
  margin-top: 15px;
}
.el-card .el-card {
  height: auto;
}
>>> .el-card .el-card .el-card__body {
  padding: 12px 20px;
}
.card-title1 {
  position: relative;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  cursor: pointer;
  align-items: center;
}
.card-title1-expand {
  /* height: 30px; */
  /* line-height: 30px; */
  position: relative;
  margin-bottom: 12px;
  padding-bottom: 8px;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #dfe1e6;
  box-sizing: border-box;
  cursor: pointer;
}
.card-title1 i,
.card-title1-expand i {
  padding-right: 4px;
  font-size: 14px;
}
.card-content {
  height: calc(100% - 30px);
  filter: drop-shadow(0px 0px 12px rgba(0, 0, 0, 0.12));
  overflow: auto;
}
.card-content .el-card {
  box-shadow: none;
}
.add-btn {
  position: relative;
  float: left;
  width: 60px;
  font-size: 14px;
  height: 28px;
  line-height: 28px;
  box-sizing: border-box;
  /* border: 1px solid #adb0b8; */
  border-radius: 2px;
  text-align: center;
  cursor: pointer;
  color: #fff;
  background-color: var(--color-theme1);
}
.card-btn-diliver {
  padding: 0 6px;
}
.el-form.nomargin .el-form-item {
  margin-bottom: 0;
}
>>> .el-card__body {
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.node-box-out {
  position: relative;
  /* width: 100%; */
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  display: inline-flex;
  flex-direction: column;
}
.node-box-out >>> .el-popper {
  min-width: 100px;
}
.node-box-out-batch {
  position: relative;
  display: inline-flex;
  /* border-top: 1px solid #8076a3;
  border-bottom: 1px solid #8076a3; */
  background: #ffffff;
}
.node-box-out-batch .node-box-out {
  position: relative;
  padding: 40px 30px 0;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 {
  position: relative;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-box-out-batch .node-box-out .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.batch-batch-line-con {
  position: relative;
  height: 40px;
  width: 100%;
}
.batch-batch-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.line-leftTop-hide {
  position: absolute;
  top: -2px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightTop-hide {
  position: absolute;
  top: -2px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-leftBottom-hide {
  position: absolute;
  bottom: -2px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightBottom-hide {
  position: absolute;
  bottom: -2px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.node-box {
  position: relative;
  width: 140px;
  /* padding: 0px 20px; */
  min-height: 40px;
  line-height: 40px;
  /* border: 1px solid #8076a3; */
  border-radius: 6px;
  z-index: 1;
  /* background: #e9e9f9; */
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  margin: 0 auto;
}
.node-box1 {
  background: #40ab92;
  color: #ffffff;
  /* border-radius: 20px; */
}
.node-box-new {
  background: #f6f6f9;
  border: 1px solid #c6c2d3;
}
.node-box-current:before {
  position: absolute;
  content: "";
  border: 2px dashed var(--color-theme1);
  width: calc(100% + 10px);
  height: calc(100% + 10px);
  top: -5px;
  left: -5px;
  box-sizing: border-box;
  border-radius: 8px;
}
.node-box-label {
  font-size: 16px;
  min-height: 40px;
}
>>> .node-box-label .el-input {
  height: 40px;
  line-height: 40px;
}
>>> .node-box-label .el-input__wrapper {
  background-color: transparent;
  height: 40px;
  line-height: 40px;
  box-shadow: none;
}
>>> .node-box-label .el-input__inner {
  text-align: center;
  color: #ffffff;
}
.node-line-con {
  width: 120px;
  min-height: 40px;
  padding-bottom: 12px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.node-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-btn {
  display: none;
  position: absolute;
  width: 100%;
  left: 0;
}
.node-btn-right {
  position: absolute;
  right: -40px;
  top: 0;
  padding-left: 30px;
  padding-right: 10px;
  display: none;
  z-index: 1;
}
.node-btn-leftTop {
  position: absolute;
  left: 0px;
  top: 0;
  padding: 4px;
  display: none;
  z-index: 1;
}
.node-btn-all {
  position: absolute;
  bottom: -12px;
  left: calc(50% - 12px);
  display: none;
  z-index: 1;
  /* width: 100%; */
}
.node-btn .el-button,
.node-btn-right .el-button,
.node-btn-all .el-button {
  border: 1px solid #8076a3;
  background: #8076a3;
}
>>> .node-btn .el-button .el-icon,
>>> .node-btn-right .el-button .el-icon,
>>> .node-btn-all .el-button .el-icon {
  color: #ffffff;
}
.node-box:hover .node-btn,
.node-box:hover .node-btn-right,
.node-box:hover .node-btn-leftTop {
  display: block;
}
.node-box-out-batch:hover .node-btn-all {
  display: block;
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
.asgmt-item-title {
  font-size: 14px;
  min-height: 30px;
  line-height: 30px;
  color: #333333;
}
.asgmt-item-content {
  font-size: 14px;
  line-height: 30px;
  padding-left: 30px;
  color: #333333;
}
.asgmt-item-content-item {
  position: relative;
  display: flex;
  margin: 4px 0;
}
.asgmt-item-content-item .scutumfont {
  font-size: 20px;
  cursor: pointer;
  margin-right: 10px;
}
.nodata {
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  text-align: center;
}
.el-collapse {
  border: none;
}
>>> .el-collapse-item__header {
  padding: 0 20px;
  font-size: 14px;
  color: #333333;
  border: none;
}
>>> .el-collapse-item__wrap {
  border: none;
}
.card-item-title {
  line-height: 40px;
  font-size: 14px;
  color: #333333;
  border-bottom: 1px solid #f1f1f1;
}
.card-item-content {
  padding-top: 4px;
  line-height: 30px;
  font-size: 14px;
  color: #333333;
}
.card-img-btn {
  text-align: center;
  cursor: pointer;
  height: 20px;
  line-height: 20px;
}
.tag-item {
  position: relative;
  display: inline-block;
  height: 26px;
  line-height: 26px;
  color: #333333;
  background: #ffffff;
  padding: 0 12px 0 12px;
  font-size: 14px;
  border: 1px solid var(--color-theme2);
  border-radius: 4px;
  margin-right: 8px;
  margin-bottom: 10px;
}
.tag-item span {
  color: #333333;
}
.tag-item i {
  line-height: 26px;
  font-size: 14px;
  right: 4px;
  padding-left: 4px;
  cursor: pointer;
}
.section-pop-item {
  font-size: 14px;
  line-height: 40px;
  color: #333333;
  cursor: pointer;
}
.section-pop-item + .section-pop-item {
  border-top: 1px solid #f1f1f1;
}
>>> .section-card .el-card__body {
  padding: 10px;
}
.section-card .el-form-item {
  margin-bottom: 5px;
}
.section-card {
  margin-bottom: 10px;
}
.form-item-required >>> .el-form-item__label:before {
  content: "*";
  color: var(--el-color-danger);
  margin-right: 4px;
}
</style>

