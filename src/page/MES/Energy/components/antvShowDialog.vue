<template>
  <div>
    <!-- left:paramsDialogLeft+'px',top:paramsDialogTop+'px', -->
    <div class="paramsDialog drag-area-container" :id="'drag-area-container'+id" ref="paramsDialog" v-show="editVisible" :style="{width:paramsDialogWidth+'px'}" @click.stop>
      <el-icon style="position:absolute;right:16px;top:10px;font-size:18px;color:#666;cursor:pointer" @click="hiddenDialog">
        <Close />
      </el-icon>
      <span class="dialogTitle drag-area " :id="'drag-area'+id">{{dialogTitle}}</span>
      <el-form ref="formData" label-width="70px">
        <!-- 基础 -->
        <div class="parameters-item-container" v-if=" parameters.basics&&dialogTitle != $t('UI.仪表详情')">
          <el-divider content-position="left"></el-divider>
          <el-row :gutter="10">
            <el-col :span="bengOrFa==$t('UI.阀门')||bengOrFa==$t('UI.泵')?19:24">
              <el-col :span="24">
                <el-form-item :label="$t('UI.编号')" label-width="40px">
                  <el-input v-model="parameters.basics.code" disabled>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.名称')" label-width="40px">
                  <el-input v-model="parameters.basics.name" disabled>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-col>
            <el-col :span="5" v-if="bengOrFa==$t('UI.阀门')||bengOrFa==$t('UI.泵')">
              <div class="setBtn" @click="showSetBtn=!showSetBtn">{{showSetBtn?$t('UI.设置'):$t('UI.主页')}}</div>
            </el-col>
          </el-row>
        </div>
        <!-- 仪表详情 -->
        <div class="parameters-item-container" v-if="dialogTitle == $t('UI.仪表详情')">
          <el-divider content-position="left"></el-divider>
          <el-row :gutter="10">
            <el-col :span="12">
              <el-form-item :label="$t('UI.编号')" label-width="60px">
                <el-input v-model="parameters.basics.code" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.名称')" label-width="60px">
                <el-input v-model="parameters.basics.name" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.介质')" label-width="60px">
                <el-input v-model="parameters.basics.EnergyName" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.区域')" label-width="60px">
                <el-input v-model="parameters.basics.EnergyAreaName" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.是否关键')" label-width="60px">
                <el-switch v-model="parameters.basics.IsKey" disabled></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.是否手动')" label-width="60px">
                <el-switch v-model="parameters.basics.IsManual" disabled></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.是否虚拟')" label-width="60px">
                <el-switch v-model="parameters.basics.IsVirtual" disabled></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.是否可用')" label-width="60px">
                <el-switch v-model="parameters.basics.IsEnable" disabled></el-switch>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-tabs v-model="activeNameMeter" style="position:relative;margin-top:16px">
                <el-tab-pane :label="$t('UI.参数')" name="1" v-if="parameters.basics.MeterParamItem">
                  <el-table :data="parameters.basics.MeterParamItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="antvShowDialogTable-header" row-class-name="antvShowDialogTable-tr">
                    <el-table-column prop="MeterParamId" :label="$t('UI.参数名称')">
                      <template #default="scope">
                        {{scope.row.MeterParamName}}
                      </template>
                    </el-table-column>
                    <el-table-column prop="TagFullName" :label="$t('UI.点位')">
                      <template #default="scope">
                        {{getByTagFullName(scope.row.TagFullName)}}
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
                <el-tab-pane :label="$t('UI.属性')" name="2" v-if="parameters.basics.MeterPropItem">
                  <el-table :data="parameters.basics.MeterPropItem" max-height="360px" :empty-text="$t('UI.没有数据')" header-cell-class-name="antvShowDialogTable-header" row-class-name="antvShowDialogTable-tr">
                    <el-table-column prop="MeterPropId" :label="$t('UI.属性名称')">
                      <template #default="scope">
                        {{scope.row.MeterPropName}}
                      </template>
                    </el-table-column>
                    <el-table-column prop="MeterPropValue" :label="$t('UI.属性值')">
                      <template #default="scope">
                        <span>{{scope.row.MeterPropValue}}</span>
                      </template>
                    </el-table-column>

                  </el-table>
                </el-tab-pane>
                <el-tab-pane :label="$t('UI.报警')" name="3">
                </el-tab-pane>
                <el-tab-pane :label="$t('UI.能耗')" name="4">
                </el-tab-pane>
                <el-tab-pane :label="$t('UI.曲线')" name="5">
                </el-tab-pane>
              </el-tabs>
            </el-col>

          </el-row>
        </div>
        <div class="parameters-item-container" v-if="bengOrFa==$t('UI.阀门')||bengOrFa==$t('UI.泵')">
          <el-divider content-position="left" v-if="(parameters.status&&parameters.status.defineList&&parameters.status.defineList.length>0)||(parameters.yuanChengFeedback&&parameters.yuanChengFeedback.groupItemName)||(parameters.faultFeedback&&parameters.faultFeedback.groupItemName)||(parameters.machineRate&&parameters.machineRate.feedbackGroupItemName)||(parameters.kaiDuFeedback&&parameters.kaiDuFeedback.groupItemName)||(parameters.delays&&parameters.delays.openGroupItemName)||( parameters.delays&&parameters.delays.closeGroupItemName)||(parameters.delaysAlarm&&parameters.delaysAlarm.openGroupItemName)||(parameters.delaysAlarm&&parameters.delaysAlarm.closeGroupItemName)"></el-divider>
          <el-row>
            <el-col :span="24" v-show="showSetBtn">
              <!-- 阀门锁定状态 -->
              <el-col :span="24" v-if="parameters.suoDing&&parameters.suoDing.groupItemName">
                <el-form-item :label="$t('UI.互锁状态')">
                  <el-input :value="$t('UI.锁定')" disabled v-if="parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true" />
                  <el-input :value="$t('UI.自由')" disabled v-else />
                </el-form-item>
              </el-col>
              <!-- 反馈 -->
              <el-col :span="24" v-if=" parameters.status&&parameters.status.defineList&&parameters.status.defineList.length>0&&filterDefineList(parameters.status.defineList).length>0">
                <el-form-item :label="$t('UI.状态反馈')">
                  <el-input v-model="parameters.status.defaultType" disabled>
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- 远程反馈 -->
              <el-col :span="24" v-if="parameters.yuanChengFeedback&&parameters.yuanChengFeedback.groupItemName">
                <el-form-item :label="$t('UI.远程反馈')">
                  <el-input v-model="parameters.yuanChengFeedback.defaultType" disabled>
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- 故障反馈 -->
              <el-col :span="24" v-if="parameters.faultFeedback&&parameters.faultFeedback.groupItemName">
                <el-form-item :label="$t('UI.故障反馈')">
                  <el-input v-model="parameters.faultFeedback.defaultType" disabled :class="parameters.faultShield&&(parameters.faultShield.groupItemName)?'btn-input':''">
                  </el-input>
                  <el-button type="primary" :loading="loadingObj.faultShieldgroupItemName" v-if=" parameters.faultShield&&(parameters.faultShield.groupItemName)" @click="clickCheckboxFaultShield(parameters.faultShield,parameters.faultShield.groupItemName,true);" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)">{{ $t('UI.复位') }}</el-button>
                </el-form-item>
              </el-col>
              <el-row>
                <el-col :span="12" v-if="parameters.kaiDuFeedback&&parameters.kaiDuFeedback.groupItemName" style="float:left">
                  <el-form-item :label="$t('UI.开度反馈')">
                    <el-input :controls="false" v-model="parameters.kaiDuFeedback.pointData" disabled></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="parameters.kaiDu&&(parameters.kaiDu.groupItemName)" style="float:left">
                  <el-form-item :label="$t('UI.开度控制(%)')" label-width="90px">
                    <el-input-number v-loading="loadingObj.kaiDu" :min="0" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :max="100" v-model="parameters.kaiDu.pointData" @change="toChangeTag(parameters.kaiDu.groupItemName,parameters.kaiDu.pointData,'kaiDu')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12" v-if="parameters.machineRate&&parameters.machineRate.feedbackGroupItemName" style="float:left">
                  <el-form-item :label="$t('UI.频率反馈')">
                    <el-input :controls="false" v-model="parameters.machineRate.feedbackPointData" disabled></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="parameters.machineRate&&parameters.machineRate.settingGroupItemName" style="float:left">
                  <el-form-item :label="$t('UI.频率设置')">
                    <el-input-number v-loading="loadingObj.settingGroupItemName" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :min="0" v-model="parameters.machineRate.settingPointData" @change="toChangeTag(parameters.machineRate.settingGroupItemName,parameters.machineRate.settingPointData,'settingGroupItemName')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

            </el-col>
            <el-col :span="24" v-show="!showSetBtn">
              <el-col :span="24" v-if=" parameters.delays&&(parameters.delays.openGroupItemName)">
                <el-form-item :label="$t('UI.延迟开阀时间(秒)')" label-width="120px">
                  <el-input-number v-loading="loadingObj.delaysopenTime" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :min="0" :controls="false" v-model="parameters.delays.openTime" @change="toChangeTag(parameters.delays.openGroupItemName,parameters.delays.openTime,'delaysopenTime')"></el-input-number>
                  <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if=" parameters.delays&&(parameters.delays.closeGroupItemName)">
                <el-form-item :label="$t('UI.延迟关阀时间(秒)')" label-width="120px">
                  <el-input-number v-loading="loadingObj.delayscloseTime" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :min="0" :controls="false" v-model="parameters.delays.closeTime" @change="toChangeTag(parameters.delays.closeGroupItemName,parameters.delays.closeTime,'delayscloseTime')"></el-input-number>
                  <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if=" parameters.delaysAlarm&&(parameters.delaysAlarm.openGroupItemName)">
                <el-form-item :label="$t('UI.开阀延迟报警(秒)')" label-width="120px">
                  <el-input-number v-loading="loadingObj.delaysAlarmsopenTime" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :min="0" :controls="false" v-model="parameters.delaysAlarm.openTime" @change="toChangeTag(parameters.delaysAlarm.openGroupItemName,parameters.delaysAlarm.openTime,'delaysAlarmsopenTime')"></el-input-number>
                  <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if=" parameters.delaysAlarm&&(parameters.delaysAlarm.closeGroupItemName)">
                <el-form-item :label="$t('UI.关阀延迟报警(秒)')" label-width="120px">
                  <el-input-number v-loading="loadingObj.delaysAlarmcloseTime" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" :min="0" :controls="false" v-model="parameters.delaysAlarm.closeTime" @change="toChangeTag(parameters.delaysAlarm.closeGroupItemName,parameters.delaysAlarm.closeTime,'delaysAlarmcloseTime')"></el-input-number>
                  <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                </el-form-item>
              </el-col>

            </el-col>
          </el-row>
        </div>
        <div class="parameters-item-container">
          <el-divider content-position="left" v-show="(parameters.machineRate&&parameters.machineRate.settingGroupItemName)||(parameters.modes&&parameters.modes.groupItemName)||(parameters.repairMode&&parameters.repairMode.groupItemName)||(parameters.controls&&(parameters.controls.openGroupItemName||parameters.controls.openInPlaceGroupItemName||parameters.controls.closeGroupItemName||parameters.controls.closeInPlaceGroupItemName))"></el-divider>
          <el-row>
            <el-col :span="24" v-if=" parameters.modes&&parameters.modes.groupItemName">
              <el-form-item :label="$t('UI.控制模式')">
                <el-checkbox-group v-model="parameters.modes.defaultType" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" v-loading="loadingObj.modesgroupItemName">
                  <el-checkbox :label="$t('UI.手动')" @change="clickCheckboxModes(parameters.modes,parameters.modes.groupItemName,true)" />
                  <el-checkbox :label="$t('UI.自动')" @change="clickCheckboxModes(parameters.modes,parameters.modes.groupItemName,false)" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if=" parameters.repairMode&&parameters.repairMode.groupItemName">
              <el-form-item :label="$t('UI.维修模式')">
                <el-checkbox-group v-model="parameters.repairMode.defaultType" :disabled="$store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true)" v-loading="loadingObj.RepairModegroupItemName">
                  <el-checkbox :label="$t('UI.正常')" @change="clickCheckboxRepairMode(parameters.repairMode,parameters.repairMode.groupItemName,false)" />
                  <el-checkbox :label="$t('UI.维修')" @change="clickCheckboxRepairMode(parameters.repairMode,parameters.repairMode.groupItemName,true)" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if=" parameters.controls&&(parameters.controls.openGroupItemName||parameters.controls.openInPlaceGroupItemName||parameters.controls.closeGroupItemName||parameters.controls.closeInPlaceGroupItemName)">
              <el-form-item :label="$t('UI.运行控制')">
                <el-button type="primary" :disabled="(parameters.modes&&parameters.modes.defaultType==$t('UI.自动'))||($store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true))" v-show="parameters.controls.openGroupItemName" @click="toChangeTag(parameters.controls.openGroupItemName,true,'controlsKai')" :loading='loadingObj.controlsKai'>{{bengOrFa==$t('UI.阀门')?$t('UI.开阀'):$t('UI.启动')}}</el-button>
                <el-button type="primary" :disabled="(parameters.modes&&parameters.modes.defaultType==$t('UI.自动'))||($store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true))" v-show="parameters.controls.closeGroupItemName" @click="toChangeTag(parameters.controls.closeGroupItemName,true,'controlsGuan')" :loading='loadingObj.controlsGuan'>{{bengOrFa==$t('UI.阀门')?$t('UI.关阀'):$t('UI.停止')}}</el-button>
                <el-button type="primary" v-if="bengOrFa==$t('UI.阀门')" :disabled="(parameters.modes&&parameters.modes.defaultType==$t('UI.自动'))||($store.state.locked&&parameters.suoDing&&(parameters.suoDing.TagValue==1||parameters.suoDing.TagValue==true))" v-show="parameters.controls.stopGroupItemName" @click="toChangeTag(parameters.controls.stopGroupItemName,true,'controlsStop')" :loading='loadingObj.controlsStop'>{{ $t('UI.停止') }}</el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <!-- 流量计 -->
        <div class="parameters-item-container" v-if=" parameters.flowBasics&&parameters.flowBasics.length>0&&(parameters.flowBasics[0].groupItemName||parameters.flowBasics[1].groupItemName)">
          <el-divider content-position="left"></el-divider>
          <el-row>
            <el-col :span="24" v-for="(item,index) in parameters.flowBasics" :key="index" style="margin-bottom:6px">
              <el-form-item :label="item.labelName">
                <el-input v-model="item.value" disabled>
                </el-input>
                <span style="position:absolute;right:6px">{{item.unitName}}</span>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <!-- //酒罐 -->
        <div class="parameters-item-container" v-if="showDialog=='tank'&&TankForm.TankCode">
          <el-divider content-position="left"></el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item :label="$t('UI.编号')">
                <el-input v-model="TankForm.TankCode" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.名称')">
                <el-input v-model="TankForm.TankName" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.位置')">
                <el-input v-model="TankForm.TankAreaName" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-for="(item,index) in paramsList" :key="index">
              <el-form-item :label="item.TankParamName">
                <el-input v-model="TankForm[item.TankParamCode]" disabled>
                  <template #suffix v-if="item.TankParamCode=='Weight'">t
                  </template>
                  <template #suffix v-else-if="item.TankParamCode=='Level'">m
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.纠正重量')">
                <el-input v-model="TankForm.newWeight" disabled>
                  <template #suffix>t
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <!-- 液位计 -->
        <div class="parameters-item-container" v-if="dialogTitle==$t('UI.液位计')">
          <el-divider content-position="left"></el-divider>
          <el-row :gutter="10">
            <el-col :span="24">
              <el-col :span="24">
                <el-form-item :label="$t('UI.当前液位')" label-width="70px">
                  <el-input disabled :value="getParamValue1()">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.最大量程')" label-width="70px">
                  <el-input disabled v-model="LevelFrom.maxGroupItemName_Value">
                  </el-input>
                </el-form-item>
              </el-col>
            </el-col>
            <el-divider content-position="left"></el-divider>
            <el-col :span="getAlarmLevelSpan1()" v-if="LevelFrom.defineList.length>0">
              <el-row v-if="LevelFrom.defineList[0].value">
                <el-col :span="8" class="text1">{{ $t('UI.低液位') }}</el-col>
                <el-col :span="8" class="text1">{{LevelFrom.defineList[0].value}}</el-col>
                <el-col :span="8" class="text1" style="display:flex;align-items:center">
                  <div :class="getCicleColor(0)"></div>
                </el-col>
              </el-row>
              <el-row v-if="LevelFrom.defineList[1].value">
                <el-col :span="8" class="text1">{{ $t('UI.高液位') }}</el-col>
                <el-col :span="8" class="text1">{{LevelFrom.defineList[1].value}}</el-col>
                <el-col :span="8" class="text1" style="display:flex;align-items:center">
                  <div :class="getCicleColor(1)"></div>
                </el-col>
              </el-row>
              <el-row v-if="LevelFrom.defineList[2].value">
                <el-col :span="8" class="text1">{{ $t('UI.超高液位') }}</el-col>
                <el-col :span="8" class="text1">{{LevelFrom.defineList[2].value}}</el-col>
                <el-col :span="8" class="text1" style="display:flex;align-items:center">
                  <div :class="getCicleColor(2)"></div>
                </el-col>
              </el-row>
            </el-col>
            <el-col :span="getAlarmLevelSpan2()" v-show="showAlarmLevelSpan2()">
              <div class="setBtn" @click="clickAlarmVideo">{{getLevelAlarmText()}}</div>
            </el-col>
          </el-row>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
let timerDialog;
export default {
  name: 'WMESTianBaoFengManagementAntvShowDialog',

  data() {
    return {
      cellData: {},
      showDialog: "",
      TankForm: {},
      LevelFrom: { defineList: [] },
      parameters: {},
      editVisible: false,
      paramsDialogLeft: 0,
      paramsDialogTop: 0,
      paramsDialogWidth: 0,
      dialogTitle: "",
      bengOrFa: "",
      showSetBtn: false,
      clickCellId: "",
      loadingObj: {},
      paramsList: [],
      allHeight: 0,
      allWidth: 0,
      activeNameMeter: "1",
    };
  },
  props: {
    id: {},
    allTanksObj: {
      default: {}
    },
    allTagObj: {
      default: {}
    },
    closedVideoAlarms: {
      default: {}
    },
    alarmLevelIDs: {
      default: []
    },
    defaultWidth: {},
    defaultHeight: {}
  },
  mounted() {
    // this.getTankParam()
    this.initDrag();
    let paramsDialog = document.querySelectorAll(".paramsDialog")
    paramsDialog.forEach(item => {
      item.oncontextmenu = function () {
        return false
      }
    })

    let doc = this

    let allWidth = document.documentElement.clientWidth
    let allHeight = document.documentElement.clientHeight
    doc.allWidth = this.defaultWidth ? this.defaultWidth : allWidth
    doc.allHeight = this.defaultHeight ? this.defaultHeight : allHeight
    window.addEventListener("resize", function () {
      let allWidth = document.documentElement.clientWidth
      let allHeight = document.documentElement.clientHeight
      doc.allWidth = doc.defaultWidth ? doc.defaultWidth : allWidth
      doc.allHeight = doc.defaultHeight ? doc.defaultHeight : allHeight
    });
  },
  watch: {

  },
  methods: {
    getByTagFullName(tagname) {
      return this.allTagObj[tagname]
    },
    getCicleColor(index) {
      let class_ = "cicleDot "
      let value = this.cellData.defineList[index].value
      if (this.allTagObj[this.cellData.alarmGroupItemName] == value) {
        class_ = "cicleDot cicleDotRed"

      }
      return class_
    },
    getParamValue1() {
      // LevelFrom
      let value = this.allTagObj[this.cellData.groupItemName]
      let maxValue = this.allTagObj[this.cellData.maxGroupItemName]
      this.LevelFrom.maxGroupItemName_Value = maxValue
      this.LevelFrom.defineList = this.cellData.defineList
      if (value) {
        return value
      }
    },
    clickAlarmVideo() {
      if (this.closedVideoAlarms[this.id]) {//开启了声音报警
        this.$emit("updateAlarmLevelIDS", { state: true, id: this.id })
      } else if (!this.closedVideoAlarms[this.id]) {//关闭了声音报警
        this.$emit("updateAlarmLevelIDS", { state: false, id: this.id })
      }
    },
    getAlarmLevelSpan1() {
      let obj = this.alarmLevelIDs.find(a => {
        return a.id == this.id
      })
      if (obj) {
        return 16
      } else {
        return 24
      }
    },
    getAlarmLevelSpan2() {
      let obj = this.alarmLevelIDs.find(a => {
        return a.id == this.id
      })
      if (obj) {
        return 8
      } else {
        return 0
      }
    },
    showAlarmLevelSpan2() {
      let obj = this.alarmLevelIDs.find(a => {
        return a.id == this.id
      })
      if (obj) {
        return true
      } else {
        return false
      }
    },
    getLevelAlarmText() {

      if (this.closedVideoAlarms[this.id]) {
        return this.$t('UI.开启')
      } else {
        return this.$t('UI.关闭')
      }
    },
    hiddenDialog() {
      this.editVisible = false
      this.$emit('closeDialog', this.id)
    },
    initDrag() {
      let doc = this
      let dragScrollArea = document.getElementById("drag-area" + this.id)
      dragScrollArea.onmousedown = (e) => {
        let target = document.getElementById('drag-area-container' + this.id);
        let fromX = e.clientX;
        let fromY = e.clientY;
        let scrollLeft = target.offsetLeft;
        let scrollTop = target.offsetTop;
        let targetWidth;
        let targetHeight;
        document.onmousemove = (e) => {
          targetWidth = target.offsetWidth
          targetHeight = target.offsetHeight
          let toX = e.clientX;
          let toY = e.clientY;
          document.body.style["user-select"] = "none"  // 防止拖拽时候选中元素
          let t = scrollTop - (fromY - toY)
          if (t <= 0) {
            t = 0
          }
          if (t >= doc.allHeight - targetHeight) {
            t = doc.allHeight - targetHeight
          }
          target.style.top = t + 'px';
          let l = scrollLeft - (fromX - toX)
          if (l <= 0) {
            l = 0
          }
          if (l >= doc.allWidth - targetWidth) {
            l = doc.allWidth - targetWidth
          }
          target.style.left = l + 'px';
        }
        document.onmouseup = function (e) {
          document.onmousemove = null;
          document.onmouseup = null;
          document.body.style["user-select"] = "auto"  // 防止拖拽时候选中元素
        };
      }

    },
    //酒罐属性
    getTankParam() {
      var url = "/api/TankParamValue/GetTankParamList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.success == true) {
          let result = JSON.parse(res.result);
          this.paramsList = result
          // TankDAQTagItemsAll: [{ ParamTypeName: this.$t('UI.酒品') }, { ParamTypeName: this.$t('UI.批次') }, { ParamTypeName: this.$t('UI.酒量') }],
        }
      });
    },
    toChangeTag(name, value, loading) {
      if (name) {
        let arr = [
          {
            TagValue: value,
            TagName: name
          }
        ]
        this.loadingObj[loading] = true
        this.$http.post("/api/Configure/WriteInfoToPLC", JSON.stringify(arr)).then(res => {
          this.loadingObj[loading] = false
          if (res.success) {
            this.$message.success(this.$t('UI.操作成功'))
          } else {
            let message = this.resMessage(res) ? this.resMessage(res) : this.$t('UI.操作失败')
            this.$message.error(message)
          }
        })
      } else {
        this.$message.warning(this.$t('UI.未绑定点位'))
      }
    },
    //改控制模式的值
    clickCheckboxModes(modes, groupItemName, bool) {
      if (bool == true) {
        modes.defaultType = [this.$t('UI.手动')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'modesgroupItemName')
        })
      } else {
        modes.defaultType = [this.$t('UI.自动')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'modesgroupItemName')
        })
      }
    },
    //改维修模式的值
    clickCheckboxRepairMode(RepairMode, groupItemName, bool) {
      if (bool == true) {
        RepairMode.defaultType = [this.$t('UI.维修')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'RepairModegroupItemName')
        })
      } else {
        RepairMode.defaultType = [this.$t('UI.正常')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'RepairModegroupItemName')
        })
      }
    },
    //改故障复位的值
    clickCheckboxFaultShield(faultShield, groupItemName, bool) {
      if (bool == true) {
        faultShield.defaultType = [this.$t('UI.开启')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'faultShieldgroupItemName')
        })
      } else {
        faultShield.defaultType = [this.$t('UI.关闭')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'faultShieldgroupItemName')
        })
      }
    },
    //改模拟的值
    clickCheckboxAnalogSimulation(analogSimulation, groupItemName, bool) {
      if (bool == true) {
        analogSimulation.defaultType = [this.$t('UI.模拟')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'analogSimulationgroupItemName')
        })
      } else {
        analogSimulation.defaultType = [this.$t('UI.正常')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'analogSimulationgroupItemName')
        })
      }
    },
    filterDefineList(list) {
      this.parameters.status.defaultType
      if (!list) {
        return
      }
      let arr = list.filter(a => {
        return a.type
      })
      return arr
    },
    clickCell(cell, e) {
      this.showSetBtn = true
      this.bengOrFa = ""
      this.dialogTitle = ""
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.能源仪表')) {
        this.dialogTitle = this.$t('UI.仪表详情')
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.阀门')) {
        this.bengOrFa = this.$t('UI.阀门')
        this.dialogTitle = this.$t('UI.控制&反馈')
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.泵')) {
        this.bengOrFa = this.$t('UI.泵')
        this.dialogTitle = this.$t('UI.控制&反馈')
      }
      if (cell.data && cell.data.attributes && (cell.data.attributes.categoryB == this.$t('UI.酒罐') || cell.data.attributes.TankId)) {
        this.dialogTitle = this.$t('UI.酒罐信息')
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.流量计')) {
        this.dialogTitle = this.$t('UI.流量计信息')
      }
      if (cell.data.attributes.type == "vueComponentProgressLevel") {
        this.dialogTitle = this.$t('UI.液位计')
      }
      this.clickCellId = cell.id
      if ((cell.data && cell.data.parameters && cell.shape.indexOf('edge') < 0) || (cell.data && cell.data.attributes && cell.data.attributes.TankId) || (cell.data && cell.data.attributes) || (cell.data.attributes.type == "vueComponentProgressLevel")) {//展示组态参数
        if (cell.data.parameters) {
          if (cell.data.parameters.modes) {//运行模式
            cell.data.parameters.modes.defaultType = cell.data.parameters.modes.defaultType ? cell.data.parameters.modes.defaultType : []
          }
          if (cell.data.parameters.repairMode) {//维修模式
            cell.data.parameters.repairMode.defaultType = cell.data.parameters.repairMode.defaultType ? cell.data.parameters.repairMode.defaultType : []
          }
          this.showDialog = 'parameters'
          let parameters = JSON.parse(JSON.stringify(cell.data.parameters))
          this.parameters = parameters
          if (timerDialog) {
            clearTimeout(timerDialog)
          }
          if (parameters.flowBasics) {
            this.paramsDialogWidth = 350
          } else {
            this.paramsDialogWidth = 398
          }
        } else if (cell.data && cell.data.attributes && cell.data.attributes.TankId) {//酒罐点击的弹出框
          this.parameters = {}
          this.showDialog = 'tank'
          let tankProgressLevel = cell.children && cell.children.find(a => {//找到酒罐关联的液位计
            return a.data && a.data.attributes && a.data.attributes.type == "vueComponentProgressLevel"
          })
          this.getTank(cell.data.attributes.TankId, tankProgressLevel ? tankProgressLevel.data.groupItemName : "")
          this.paramsDialogWidth = 398
        } else if (cell.data && cell.data.attributes && cell.data.attributes.type == "vueComponentProgressLevel") {//液位计
          this.parameters = {}
          this.cellData = cell.data
          this.paramsDialogWidth = 350
        } else {
          return
        }
        timerDialog = setTimeout(() => {
          this.editVisible = true
          this.$nextTick(function () {
            this.paramsDialogTop = e.offsetY + 2
            this.paramsDialogLeft = e.offsetX + 2
            let target = document.getElementById('drag-area-container' + this.id);
            let offsetWidth = this.$refs.paramsDialog.offsetWidth
            let offsetHeight = this.$refs.paramsDialog.offsetHeight
            let clientWidth = document.documentElement.clientWidth
            let clientHeight = document.documentElement.clientHeight
            if (clientWidth - e.offsetX < offsetWidth) {//右边距离不够,显示到鼠标点左边
              this.paramsDialogLeft = e.offsetX - offsetWidth > 0 ? e.offsetX - offsetWidth : 10
            }
            if (clientHeight - e.offsetY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
              this.paramsDialogTop = e.offsetY - offsetHeight > 0 ? e.offsetY - offsetHeight : 10
            }
            target.style.left = this.paramsDialogLeft + "px"
            target.style.top = this.paramsDialogTop + "px"
          })
        }, 100)
      } else {
        this.parameters = {}
      }
    },

    getTank(id) {
      this.$http.get("/api/Tank/GetById?id=" + id).then(res => {
        if (res.success) {
          let result = JSON.parse(res.result)
          this.TankForm = result
          this.paramsList.forEach(p => {
            this.TankForm[p.TankParamCode] = this.allTanksObj && this.allTanksObj[result.TankId + '-' + p.TankParamCode] ? this.allTanksObj[result.TankId + '-' + p.TankParamCode] : ""
          })
          this.TankForm.TankAreaName = result.StorehouseName + '/' + result.StorehouseAreaName
          let DeviationValue = this.allTanksObj && this.allTanksObj[result.TankId + '-' + 'DeviationValue'] ? this.allTanksObj[result.TankId + '-' + 'DeviationValue'] : 0
          DeviationValue = parseFloat(DeviationValue)
          let weight = this.allTanksObj && this.allTanksObj[result.TankId + '-' + 'Weight'] ? this.allTanksObj[result.TankId + '-' + 'Weight'] : 0
          weight = parseFloat(weight)
          this.TankForm.newWeight = parseFloat((weight + DeviationValue).toFixed(2))//纠正重量
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
  },
};
</script>

<style lang="less" scoped>
.dialogTitle {
  position: absolute;
  top: 0;
  left: 0;
  padding-left: 24px;
  height: 40px;
  padding-top: 10px;
  box-sizing: border-box;
  right: 38px;
  cursor: move;
}
.dialogTitle:before {
  position: absolute;
  height: 24px;
  width: 4px;
  left: 0;
  top: 10px;
  content: "";
  background-color: var(--color-theme1);
}
.edit-form-value-suffix {
  position: absolute;
  right: 11px;
  line-height: 28px;
  top: 0;
  font-size: 12px;
  color: #999999;
}
::v-deep.parameters-item-container
  .el-row
  .el-col:nth-last-child(1)
  .el-form-item {
  // margin-bottom: 0px;
}
::v-deep.el-divider--horizontal {
  border-top: 1px solid #ddd;
}
::v-deep.el-button.is-disabled,
::v-deep.el-button.is-disabled:focus,
::v-deep.el-button.is-disabled:hover {
  background-color: #d1d1d1 !important;
  border-color: #d1d1d1 !important;
}
.paramsDialog {
  position: fixed;
  padding: 20px;
  padding-top: 30px;
  box-sizing: border-box;
  left: 0;
  top: 0;
  width: 600px;
  max-height: 700px;
  overflow: auto;
  z-index: 10;
  background-color: #ebebeb;
  box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1), -1px -1px 5px rgba(0, 0, 0, 0.1);
}
::v-deep .paramsDialog .el-form-item--small.el-form-item {
  margin-bottom: 4px;
  align-items: center;
}
::v-deep .paramsDialog .el-input.is-disabled .el-input__wrapper {
  background-color: #e5e5e5;
}
::v-deep.el-input.is-disabled .el-input__inner {
  -webkit-text-fill-color: #575d6c;
}

::v-deep.dialog-footer-qidong {
  background: #00b050 !important;
  &:hover {
    background: #00b050 !important;
  }
  &:focus {
    background: #00b050 !important;
  }
}
::v-deep.dialog-footer-tingzhi {
  background: #dc3040 !important;
  &:hover {
    background: #dc3040 !important;
  }
  &:focus {
    background: #dc3040 !important;
  }
}
::v-deep.btn-input {
  width: 190px;
  margin-right: 6px;
}
.setBtn {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #999999;
  color: #fff;
  border-radius: 2px;
}
.text1 {
  color: #606266;
  font-size: 14px;
  line-height: 24px;
}
.cicleDot {
  width: 10px;
  height: 10px;
  border-radius: 20px;
  background-color: green;
}
.cicleDotRed {
  background-color: red;
}
::v-deep .antvShowDialogTable-tr,
::v-deep .antvShowDialogTable-header {
  background-color: #e1e1e1 !important;
}
::v-deep
  .el-table--enable-row-hover
  .el-table__body
  .antvShowDialogTable-tr:hover
  > td.el-table__cell {
  background-color: #e1e1e1 !important;
}
::v-deep .antvShowDialogTable-tr td.el-table__cell,
::v-deep .antvShowDialogTable-header {
  border-bottom: none !important;
}
::v-deep .el-table {
  background-color: #ebebeb !important;
}
</style>