<template>
  <div v-dialogDrag>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-if="canEdit" type="primary">保存</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path:backUrl}">设备</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="out">
        <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm" v-loading="loading">
          <el-row>
            <el-col class="upload-img" style="width:210px">
              <div v-show="ImageUrl != ''&&canEdit" class="upload-delete">
                <i class="el-icon-delete" @click="handleRemove()"> </i>
              </div>
              <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" :http-request="imgUploadUrl" accept=".jpg,.jpeg,.png">
                <img v-if="ImageUrl" :src="ImageUrl" width="100" class="avatar" />
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-col>
            <el-col style="width:calc(100% - 210px)">
              <el-row>
                <el-col :span="8">
                  <el-form-item label="品牌" prop="Brand">
                    <el-input v-model="formData.Brand" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Class_Title') + ':'" prop="EqClassId">
                    <!-- <el-input class="input-with-select"> -->
                    <!-- <template #prepend> -->
                    <el-select :disabled="!canEdit" v-model="formData.EqClassId" clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="(item, index) in classItems" :value="item.EqClassId" :label="item.EqClassName" :key="index">
                        <span style="float: left">{{
                          item.EqClassCode
                        }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.EqClassName }}</span>
                      </el-option>
                    </el-select>
                    <!-- </template> -->
                    <!-- <template #append>
                        <el-button icon="el-icon-plus" @click=""></el-button>
                      </template> -->
                    <!-- </el-input> -->
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_WorkCenter_Title') + ':'" prop="WorkCenterId">
                    <el-select :disabled="!canEdit" v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Code_Title') + ':'" prop="EquipmentCode">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Name_Title') + ':'" prop="EquipmentName">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Spec_Title') + ':'" prop="EquipmentSpec">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentSpec" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <!-- <el-col :span="8">
                  <el-form-item label="设备类型:" prop="EquipmentTypeId">
                    <el-select :disabled="!canEdit" v-model="formData.EquipmentTypeId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeEquipmentType(formData.EquipmentTypeId)">
                      <el-option v-for="item in EquipmentTypeList" :key="item.EquipmentTypeId" :value="item.EquipmentTypeId" :label="item.EquipmentTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col> -->
                <!-- <el-col :span="8">
                  <el-form-item label="资产编号:">
                    <el-input :disabled="!canEdit" v-model="formData.AssetCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="出厂编号:">
                    <el-input :disabled="!canEdit" v-model="formData.ExFactoryCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item label="出厂日期:">
                    <el-date-picker :disabled="!canEdit" v-model="formData.ExFactoryDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.Ctl_InputDate_Title')" autocomplete="off">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="生产厂家:">
                    <el-input :disabled="!canEdit" v-model="formData.Manufacturer" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="设备功率（单位kw）:">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentPower" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item label="设备尺寸（单位mm）:">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentSize" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="设备重量（单位kg）:">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentWeight" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="控制系统:">
                    <el-input :disabled="!canEdit" v-model="formData.EquipmentControlSystem" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item label="实测CT(S):">
                    <el-input :disabled="!canEdit" v-model="formData.MeasuredCT" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="验收时间:">
                    <el-date-picker :disabled="!canEdit" v-model="formData.AcceptanceDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.Ctl_InputDate_Title')" autocomplete="off">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="质保期（年）:">
                    <el-input :disabled="!canEdit" v-model="formData.WarrantyPeriod" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col> -->
              </el-row>
              <el-row>
                <!-- <el-col :span="8">
                  <el-form-item :label="$t('UI.Ctl_Equipment_LifeCircleYear_Title')+':'">
                    <el-input-number v-model="formData.LifeCircleYear"  :precision="0" :min="0" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </el-form-item>
                </el-col> -->

                <!-- <el-col :span="8">
                  <el-form-item label="是否注塑机:">
                    <el-switch :disabled="!canEdit" v-model="formData.IsInjectionMachine" @change="changeInjectionMachine"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="8" v-show="formData.IsInjectionMachine">
                  <el-form-item label="注射单元数量:">
                    <el-input-number @change="changeInjectionUnit" :disabled="!canEdit" :min="0" v-model="formData.InjectionUnit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="生产属性:" prop="ProductionAttr">
                    <el-radio :disabled="!canEdit" v-model="formData.ProductionAttr" :label="1">
                      <span>主机 <el-tooltip content="主机：主要用于生产的设备" placement="top">
                          <i class="el-icon-question" style="color: var(--color-theme2);font-size:14px"></i>
                        </el-tooltip>
                      </span>
                    </el-radio>
                    <el-radio :disabled="!canEdit" v-model="formData.ProductionAttr" :label="2">
                      <span>辅机 <el-tooltip content="辅机：如模温机、烘料机以及产线配套的辅助生产设备" placement="top">
                          <i class="el-icon-question" style="color: var(--color-theme2);font-size:14px"></i>
                        </el-tooltip>
                      </span>
                    </el-radio>

                  </el-form-item>
                </el-col> -->
                <el-col :span="16">
                  <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
                    <el-input :disabled="!canEdit" type="textarea" autosize v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <!-- <el-row>
                <el-col :span="8">
                  <el-form-item label="是否有设备手册:">
                    <el-switch :disabled="!canEdit" v-model="formData.HasEquipmentManual" @change="changeManual"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item label="设备手册" v-if="formData.HasEquipmentManual">
                    <el-upload ref="uploadFile" action="" :show-file-list="true" :on-remove="onRemove1" :on-change="onChange1" :file-list="fileList1" :auto-upload="false">
                      <template #trigger>
                        <el-button type="primary">选择文件</el-button>
                      </template>
                    </el-upload>
                    <div class="upload-download" v-if="fileList1.length>0">
                      <div class="download-item" v-for="item,index in fileList1" :key="index"><i class="el-icon-download" @click="download(item,index)"></i></div>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row> -->
            </el-col>
          </el-row>

          <div style="margin-top:20px;border-top: 1px solid #ebeef5" v-if="false">
            <el-row style="margin-top:20px">
              <el-col style="margin-right: 20px">
                <el-form-item label="是否注塑机:">
                  <el-switch :disabled="!canEdit" v-model="formData.IsInjectionMachine" @change="changeInjectionMachine"></el-switch>
                </el-form-item>
              </el-col>
              <el-col v-show="formData.IsInjectionMachine" style="margin-right: 20px">
                <el-form-item label="注射单元数量:">
                  <el-input-number @change="changeInjectionUnit" :disabled="!canEdit" :min="1" v-model="formData.InjectionUnit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="生产属性:" prop="ProductionAttr">
                  <el-radio v-model="formData.ProductionAttr" :label="1">
                    <span>主机 <el-tooltip content="主机：主要用于生产的设备" placement="top">
                        <i class="el-icon-question" style="color: var(--color-theme2);font-size:14px"></i>
                      </el-tooltip>
                    </span>
                  </el-radio>
                  <el-radio :disabled="formData.IsInjectionMachine" v-model="formData.ProductionAttr" :label="2">
                    <span>辅机 <el-tooltip content="辅机：如模温机、烘料机以及产线配套的辅助生产设备" placement="top">
                        <i class="el-icon-question" style="color: var(--color-theme2);font-size:14px"></i>
                      </el-tooltip>
                    </span>
                  </el-radio>

                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <div style="margin-top:10px">
            <!-- <el-row :gutter="30" style="margin-bottom:10px">
              <el-col :span="12" style='max-width:500px'>
                <el-form-item label="锁模力(t)">
                  <el-row :gutter="30">
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="formData.ClampingForceMin" @change="changeClampingForceMin" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                    <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="formData.ClampingForceMin" v-model="formData.ClampingForceMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>

              <el-col :span="12" style='max-width:500px'>
                <el-form-item label="模厚(mm)">
                  <el-row :gutter="30">
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="formData.MoldDepthMin" @change="changeMoldDepthMin" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                    <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="formData.MoldDepthMin" v-model="formData.MoldDepthMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="30" style="margin-bottom:10px">
              <el-col :span="12" style='max-width:500px'>
                <el-form-item label="格林住间距-H">
                  <el-row :gutter="30">
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="formData.HTiebarMin" @change="changeHTiebarMin" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                    <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="formData.HTiebarMin" :max="4000" v-model="formData.HTiebarMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
              <el-col :span="12" style='max-width:500px'>
                <el-form-item label="格林住间距-V">
                  <el-row :gutter="30">
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="formData.VTiebarMin" @change="changeVTiebarMin" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                    <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                    <el-col :span="12">
                      <el-input-number :disabled="!canEdit" :controls="false" :min="formData.VTiebarMin" :max="4000" v-model="formData.VTiebarMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-show="formData.IsInjectionMachine">
              <el-col :span="6">
                <el-form-item label="注塑机驱动方式:">
                  <el-select :disabled="!canEdit" v-model="formData.DriveMode" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                    <el-option v-for="item in DriveModeList" :key="item.DriveMode" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="注塑机结构:">
                  <el-select :disabled="!canEdit" v-model="formData.Structure" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                    <el-option v-for="item in StructureList" :key="item.Structure" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="码模板类型:">
                  <el-select :disabled="!canEdit" v-model="formData.ClampSlotType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                    <el-option v-for="item in ClampSlotTypeList" :key="item.ClampSlotType" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="注射单元数量:">
                  <el-input-number :disabled="!canEdit" :min="0" v-model="formData.InjectionUnit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row> -->
          </div>
          <el-tabs v-model="activeName" style="position:relative;margin:20px" v-show="formData.IsInjectionMachine" v-if="false">
            <el-tab-pane :label="'注塑单元参数'+(index+1)" :name="index+''" v-for="(item,index) in tabList" :key="index">
              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="锁模力(t)">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.ClampingForceMin" @change="changeClampingForceMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.ClampingForceMin" v-model="item.ClampingForceMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <!-- <el-form-item label="模厚(mm)">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.MoldDepthMin" @change="changeMoldDepthMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.MoldDepthMin" v-model="item.MoldDepthMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item> -->
                  <el-form-item label="射出压力">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.InjectionPressureMin" @change="changeInjectionPressureMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.InjectionPressureMin" v-model="item.InjectionPressureMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="射出速度">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.InjectionSpeedMin" @change="changeInjectionSpeedMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.InjectionSpeedMin" v-model="item.InjectionSpeedMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="射出时间">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.InjectionTimeMin" @change="changeInjectionTimeMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.InjectionTimeMin" v-model="item.InjectionTimeMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="保压压力">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.HoldinglPresureMin" @change="changeHoldingPresureMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.HoldinglPresureMin" v-model="item.HoldingPresureMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="保压时间">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.HoldingTimeMin" @change="changeHoldingTimeMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.HoldingTimeMin" v-model="item.HoldingTimeMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="保压速度">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.HoldingSpeedMin" @change="changeHoldingSpeedMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.HoldingSpeedMin" v-model="item.HoldingSpeedMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="计量位置">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.MeasurePositionMin" @change="changeMeasurePositionMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.MeasurePositionMin" v-model="item.MeasurePositionMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="计量转速">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.MeasureSpeedMin" @change="changeMeasureSpeedMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.MeasureSpeedMin" v-model="item.MeasureSpeedMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="计量背压">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.MeasureBackPressureMin" @change="changeMeasureBackPressureMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.MeasureBackPressureMin" v-model="item.MeasureBackPressureMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="开模位置">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.OpeningPositionMin" @change="changeOpeningPositionMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.OpeningPositionMin" v-model="item.OpeningPositionMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="格林柱间距-H">
                    <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.HTiebar" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="格林柱间距-V">
                    <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.VTiebar" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="单模板上模厚度">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.SUpperMoldThickMin" @change="changeSUpperMoldThickMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.SUpperMoldThickMin" v-model="item.SUpperMoldThickMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="双模板上模厚度">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.DUpperMoldThickMin" @change="changeDUpperMoldThickMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :max="4000" :min="item.DUpperMoldThickMin" v-model="item.DUpperMoldThickMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>

              </el-row>

              <!-- <el-row :gutter="30" style="margin-bottom:10px">
                <el-col :span="12">
                  <el-form-item label="格林住间距-H">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.HTiebarMin" @change="changeHTiebarMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="item.HTiebarMin" :max="4000" v-model="item.HTiebarMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="格林住间距-V">
                    <el-row :gutter="30">
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.VTiebarMin" @change="changeVTiebarMin(item)" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                      <el-col style="width:20px;position:absolute;left:calc(50% - 18px)">-</el-col>
                      <el-col :span="12">
                        <el-input-number :disabled="!canEdit" :controls="false" :min="item.VTiebarMin" :max="4000" v-model="item.VTiebarMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </el-col>
              </el-row> -->

              <!-- <el-row>
                <el-col :span="8">
                  <el-form-item label="注塑机驱动方式:">
                    <el-select :disabled="!canEdit" v-model="item.DriveMode" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in DriveModeList" :key="item.DriveMode" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="注塑机结构:">
                    <el-select :disabled="!canEdit" v-model="item.Structure" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in StructureList" :key="item.Structure" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="码模板类型:">
                    <el-select :disabled="!canEdit" v-model="item.ClampSlotType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in ClampSlotTypeList" :key="item.ClampSlotType" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row> -->

              <el-row>
                <el-col :span="8">
                  <el-form-item label="注塑方式:">
                    <el-select :disabled="!canEdit" v-model="item.Structure" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in StructureList" :key="item.Structure" :value="item.DictionaryKey" :label="item.DictionaryKey"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="螺杆直径:" style="padding-right: 35px">
                    <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.ScrewDiameter" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="最大理论射出克重:" label-width="150">
                    <el-input-number :disabled="!canEdit" :controls="false" :min="0" :max="4000" v-model="item.InjectionWeightMax" size="small" autocompleel-input-numberte="off" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import bus from "../../../assets/js/bus";
export default {
  name: "EquipmentSet",
  data() {
    return {
      oldClass: "",//原来的设备分类
      newClass: "",//现在的设备分类
      tabList: [],
      canEdit: false,
      backUrl: "",
      marks: {
        0: "0",
        4000: "4000"
      },
      EquipmentTypeList: [],
      WorkCenterList: [],
      classItems: [],
      edit_loading1: false,
      ruleFormInventory: {
        InventoryClassGrade: [
          { required: true, message: "请选择分类等级", trigger: "change" }
        ],
        ParentId: [
          { required: true, message: "请选择父类", trigger: "change" }
        ],
        InventoryClassCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        InventoryClassName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
      },
      formInventory: {},
      dialogAddInventory: false,
      IsSelfDisabled: false,
      IsHalfDisabled: false,
      IsPurchaseDisabled: false,
      loading: false,
      submitUrl: "",
      activeName: "0",
      ImageUrl: "",
      edit_loading: false,
      name: "",
      formData: {
        Memo: "",
        EquipmentSpec: "",
        Brand: "",
        ClampingForceMax: undefined,
        ClampingForceMin: undefined,
        MoldDepthMax: undefined,
        MoldDepthMin: undefined,
        HTiebarMax: undefined,
        HTiebarMin: undefined,
        VTiebarMax: undefined,
        VTiebarMin: undefined,
        ClampingForces: [0, 0],
        MoldDepth: [0, 0],
        HTiebar: [0, 0],
        VTiebar: [0, 0],
        DriveMode: "",
        Structure: "",
        ClampSlotType: "",
        InjectionUnit: 0,
        EquipmentTypeId: "",
        LifeCircleYear: 0,
        IsInjectionMachine: true,
        ProductionAttr: 1,
        ProductionDate: this.$moment().format("YYYY-MM-DD"),
        HasEquipmentManual: false
      },
      ruleForm: {
        Brand: [{ required: true, message: "请填写品牌", trigger: "change" }],
        EqClassId: [
          { required: true, message: "请选择设备分类", trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: "请选择生产中心", trigger: "change" }
        ],
        // EquipmentName: [{ required: true, message: '请填写名称', trigger: 'change' }],
        EquipmentCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        EquipmentTypeId: [
          { required: true, message: "请选择设备类型", trigger: "change" }
        ],
        ProductionAttr: [
          { required: true, message: "请选择生产属性", trigger: "change" }
        ],
      },
      ruleFormSpec: {
        PackSpcLevel: [
          { required: true, message: "请填写等级", trigger: "change" }
        ],
        PackSpcCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        PackSpcName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        UPC: [{ required: true, message: "请填写UPC", trigger: "change" }],
        EAN: [{ required: true, message: "请填写EAN", trigger: "change" }],
        Quantity: [{ required: true, message: "请填写数量", trigger: "change" }]
      },
      InventoryClassList: [],
      UnitGroupList: [],
      UnitList: [],
      WarehouseList: [],
      PositionList: [],
      dialogPackSpecAddVisible: false,
      PackSpec: {},
      InventoryClassGrade: [],
      // DriveModeList: [
      //   {
      //     DictionaryKey: "液压",
      //     DictionaryValue: "液压"
      //   },
      //   {
      //     DictionaryKey: "混合动力",
      //     DictionaryValue: "混合动力"
      //   },
      //   {
      //     DictionaryKey: "全自动",
      //     DictionaryValue: "全自动"
      //   }
      // ],
      StructureList: [
        {
          DictionaryKey: "卧式",
          DictionaryValue: "卧式"
        },
        {
          DictionaryKey: "立式",
          DictionaryValue: "立式"
        }
      ],
      // ClampSlotTypeList: [
      //   {
      //     DictionaryKey: "传统码模",
      //     DictionaryValue: "传统码模"
      //   },
      //   {
      //     DictionaryKey: "快速码模",
      //     DictionaryValue: "快速码模"
      //   },
      //   {
      //     DictionaryKey: "磁力码模",
      //     DictionaryValue: "磁力码模"
      //   }
      // ],
      fileList1: []
    };
  },
  created() { },
  computed: {},
  beforeRouteEnter(to, from, next) {
    next(vm => {
      // 通过 `vm` 访问组件实例
      if (to.query.id) {
        vm.formData.EquipmentId = to.query.id;
        vm.getDetail();
        if (to.path == "/EquipmentSetShow") {
          vm.canEdit = false
          vm.name = "查看";
          vm.backUrl = "/EquipmentListRecycle"
        } else {
          vm.canEdit = true
          vm.name = "编辑";
          vm.backUrl = "/Equipment"
        }
      } else {
        vm.canEdit = true
        vm.name = "新增";
        vm.backUrl = "/Equipment"
        vm.refreshPage()
      }
      vm.InitClass();
      vm.InitWorkCenterList();
      // vm.InitEquipmentType();
    })
  },
  mounted() {
    this.tabList = [{}]
    // if (this.$route.query.id) {
    //   this.formData.EquipmentId = this.$route.query.id;
    //   this.GetEquipmentRunningStatus(this.formData.EquipmentId);
    //   this.GetEquipmentRunningHistory(this.formData.EquipmentId);
    //   this.getDetail();
    //   // if (this.$route.path == "/EquipmentSetShow") {
    //   //   this.canEdit = false
    //   //   this.name = "查看";
    //   //   this.backUrl = "/EquipmentListRecycle"
    //   // } else {
    //   //   this.canEdit = true
    //   //   this.name = "编辑";
    //   //   this.backUrl = "/Equipment"
    //   // }
    // } else {
    //   this.canEdit = true
    //   this.name = "新增";
    //   this.backUrl = "/Equipment"
    // }
    // this.InitClass();
    // this.InitWorkCenterList();
    // this.InitEquipmentType();
  },
  methods: {
    imgUploadUrl() { },
    changeManual() {
      if (this.formData.HasEquipmentManual == false) {
        this.fileList1 = []
      }
    },
    download(item, index) {
      if (item.FileAddress) {
        window.open(this.$store.state.baseFileURL + item.FileAddress);
      } else {
        window.open(URL.createObjectURL(item.raw));
      }
    },
    // 移除el-upload文件列表
    onRemove1(file, fileList) {
      this.fileList1 = fileList
    },
    onChange1(file, fileList) {
      this.fileList1 = fileList
    },
    changeInjectionUnit() {
      if (this.formData.InjectionUnit > this.tabList.length) {
        let num = this.formData.InjectionUnit - this.tabList.length
        for (let i = 0; i < num; i++) {
          this.tabList.push({})
        }
        if (num == 1) {
          this.activeName = this.tabList.length - 1 + ""
        }
      } else if (this.formData.InjectionUnit < this.tabList.length) {
        let num = this.tabList.length - this.formData.InjectionUnit
        this.tabList.splice(this.tabList.length - num, num)
        if (parseInt(this.activeName) > this.tabList.length - 1) {
          this.activeName = this.tabList.length - 1 + ""
        }
      }
    },
    //获取产线的设备类型（虚拟）
    getProductionLineTypeName() {
      // return new Promise(resolve => {
      //   var url = '/api/SystemSetting/GetValueByName';
      //   this.$http.get(url, { 'name': 'ProductionLineTypeName' }).then(res => {
      //     if (res.status == 200) {
      //       var result = JSON.parse(res.data);
      //       resolve(result)
      //     } else {
      //       resolve("")
      //     }
      //   })
      // })

    },
    changeEquipmentType(id) {
      this.EquipmentTypeList.forEach(item => {
        if (item.EquipmentTypeId == id) {
          this.formData.Manufacturer = item.Manufacturer;
        }
      });
    },

    // changeClampingForce(val) {
    //   this.formData.ClampingForceMin = val[0]
    //   this.formData.ClampingForceMax = val[1]
    // },
    // 锁模力
    changeClampingForceMin(item) {
      let val = item.ClampingForceMin
      if (!item.ClampingForceMax) {
        item.ClampingForceMax = val
      } else if (val > item.ClampingForceMax) {
        item.ClampingForceMax = item.ClampingForceMin
      }
    },
    // 射出压力
    changeInjectionPressureMin(item) {
      let val = item.InjectionPressureMin
      if (!item.InjectionPressureMax) {
        item.InjectionPressureMax = val
      } else if (val > item.InjectionPressureMax) {
        item.InjectionPressureMax = item.InjectionPressureMin
      }
    },
    // 射出速度
    changeInjectionSpeedMin(item) {
      let val = item.InjectionSpeedMin
      if (!item.InjectionSpeedMax) {
        item.InjectionSpeedMax = val
      } else if (val > item.InjectionSpeedMax) {
        item.InjectionSpeedMax = item.InjectionSpeedMin
      }
    },
    // 射出时间
    changeInjectionTimeMin(item) {
      let val = item.InjectionTimeMin
      if (!item.InjectionTimeMax) {
        item.InjectionTimeMax = val
      } else if (val > item.InjectionTimeMax) {
        item.InjectionTimeMax = item.InjectionTimeMin
      }
    },
    // 保压压力
    changeHoldingPresureMin(item) {
      let val = item.HoldinglPresureMin
      if (!item.HoldingPresureMax) {
        item.HoldingPresureMax = val
      } else if (val > item.HoldingPresureMax) {
        item.HoldingPresureMax = item.HoldinglPresureMin
      }
    },
    // 保压时间
    changeHoldingTimeMin(item) {
      let val = item.HoldingTimeMin
      if (!item.HoldingTimeMax) {
        item.HoldingTimeMax = val
      } else if (val > item.HoldingTimeMax) {
        item.HoldingTimeMax = item.HoldingTimeMin
      }
    },
    // 保压速度
    changeHoldingSpeedMin(item) {
      let val = item.HoldingSpeedMin
      if (!item.HoldingSpeedMax) {
        item.HoldingSpeedMax = val
      } else if (val > item.HoldingSpeedMax) {
        item.HoldingSpeedMax = item.HoldingSpeedMin
      }
    },
    // 计量位置
    changeMeasurePositionMin(item) {
      let val = item.MeasurePositionMin
      if (!item.MeasurePositionMax) {
        item.MeasurePositionMax = val
      } else if (val > item.MeasurePositionMax) {
        item.MeasurePositionMax = item.MeasurePositionMin
      }
    },
    // 计量转速
    changeMeasureSpeedMin(item) {
      let val = item.MeasureSpeedMin
      if (!item.MeasureSpeedMax) {
        item.MeasureSpeedMax = val
      } else if (val > item.MeasureSpeedMax) {
        item.MeasureSpeedMax = item.MeasureSpeedMin
      }
    },
    // 计量背压
    changeMeasureBackPressureMin(item) {
      let val = item.MeasureBackPressureMin
      if (!item.MeasureBackPressureMax) {
        item.MeasureBackPressureMax = val
      } else if (val > item.MeasureBackPressureMax) {
        item.MeasureBackPressureMax = item.MeasureBackPressureMin
      }
    },
    // 开模位置
    changeOpeningPositionMin(item) {
      let val = item.OpeningPositionMin
      if (!item.OpeningPositionMax) {
        item.OpeningPositionMax = val
      } else if (val > item.OpeningPositionMax) {
        item.OpeningPositionMax = item.OpeningPositionMin
      }
    },
    // 双模板上模厚度
    changeDUpperMoldThickMin(item) {
      let val = item.DUpperMoldThickMin
      if (!item.DUpperMoldThickMax) {
        item.DUpperMoldThickMax = val
      } else if (val > item.DUpperMoldThickMax) {
        item.DUpperMoldThickMax = item.DUpperMoldThickMin
      }
    },
    // 单模板上模厚度
    changeSUpperMoldThickMin(item) {
      let val = item.SUpperMoldThickMin
      if (!item.SUpperMoldThickMax) {
        item.SUpperMoldThickMax = val
      } else if (val > item.SUpperMoldThickMax) {
        item.SUpperMoldThickMax = item.SUpperMoldThickMin
      }
    },
    // changeMoldDepth(val) {
    //   this.formData.MoldDepthMin = val[0]
    //   this.formData.MoldDepthMax = val[1]
    // },
    // changeMoldDepthMin(item) {
    //   let val = item.MoldDepthMin
    //   if (!item.MoldDepthMax) {
    //     item.MoldDepthMax = val
    //   } else if (val > item.MoldDepthMax) {
    //     item.MoldDepthMax = item.MoldDepthMin
    //   }
    // },
    // changeHTiebar(val) {
    //   this.formData.HTiebarMin = val[0]
    //   this.formData.HTiebarMax = val[1]
    // },
    // changeHTiebarMin(item) {
    //   let val = item.HTiebarMin
    //   if (!item.HTiebarMax) {
    //     item.HTiebarMax = val
    //   } else if (val > item.HTiebarMax) {
    //     item.HTiebarMax = item.HTiebarMin
    //   }
    // },
    // changeVTiebar(val) {
    //   this.formData.VTiebarMin = val[0]
    //   this.formData.VTiebarMax = val[1]
    // },
    // changeVTiebarMin(item) {
    //   let val = item.VTiebarMin
    //   if (!item.VTiebarMax) {
    //     item.VTiebarMax = val
    //   } else if (val > item.VTiebarMax) {
    //     item.VTiebarMax = item.VTiebarMin
    //   }
    // },
    changeInjectionMachine() {
      if (this.formData.IsInjectionMachine) {
        this.formData.ProductionAttr = 1;
        // if (this.formData.EquipmentMainParameters.length == 0) {
        //   // this.formData.InjectionUnit = 1;
        //   this.tabList.push({})
        // } else {
        //   this.tabList = this.formData.EquipmentMainParameters
        // }
      }
    },
    async InitEquipmentType() {
      let classname = await this.getProductionLineTypeName()
      var doc = this;
      var url = "/api/EquipmentType/GetList";
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'EquipmentTypeName', FieldValues: [classname], Operator: 'DoesNotEqual' });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.EquipmentTypeList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    InitClass() {
      var doc = this;
      var url = "/api/MaintMgmt/GetEqClassList";
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'EqClassCode', FieldValues: [this.$store.state.ProductionLineClass], Operator: 'DoesNotEqual' });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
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

    //删除图片
    handleRemove() {
      if (!this.canEdit) {
        return
      }
      this.submitUrl = "";
      this.ImageUrl = "";
    },
    //上传图片
    onChange(file, fileList) {
      if (!this.canEdit) {
        return
      }
      this.$uploadAttachment(file, "equipment").then(res => {
        this.submitUrl = res
        this.ImageUrl = this.$getPathByServerPath(this.submitUrl)
      }).catch(() => {
        this.$message.error("上传失败，请重新上传");
      })

    },
    refreshPage() {
      this.$refs.form.resetFields();
      this.formData = {
        Memo: "",
        EquipmentSpec: "",
        Brand: "",
        ClampingForces: [0, 0],
        ClampingForceMax: undefined,
        ClampingForceMin: undefined,
        MoldDepthMax: undefined,
        MoldDepthMin: undefined,
        HTiebarMax: undefined,
        HTiebarMin: undefined,
        VTiebarMax: undefined,
        VTiebarMin: undefined,
        MoldDepth: [0, 0],
        HTiebar: [0, 0],
        VTiebar: [0, 0],
        DriveMode: "",
        Structure: "",
        ClampSlotType: "",
        InjectionUnit: 0,
        EquipmentTypeId: "",
        LifeCircleYear: 0,
        IsInjectionMachine: true,
        ProductionAttr: 1,
        ProductionDate: this.$moment().format("YYYY-MM-DD"),
        HasEquipmentManual: false
      };
      this.submitUrl = "";
      this.ImageUrl = "";
      this.fileList1 = []
      this.tabList = [{}]
    },
    //获取详情
    getDetail() {
      var doc = this;
      var url = "/api/Equipment/GetById?id=" + this.formData.EquipmentId;
      this.loading = true;
      this.$http.post(url).then(res => {
        this.loading = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          this.oldClass = JSON.parse(res.data).EqClassId
          // doc.formData.ClampingForces = [
          //   doc.formData.ClampingForceMin,
          //   doc.formData.ClampingForceMax
          // ];
          // doc.formData.MoldDepth = [
          //   doc.formData.MoldDepthMin,
          //   doc.formData.MoldDepthMax
          // ];
          // doc.formData.HTiebar = [
          //   doc.formData.HTiebarMin,
          //   doc.formData.HTiebarMax
          // ];
          // doc.formData.VTiebar = [
          //   doc.formData.VTiebarMin,
          //   doc.formData.VTiebarMax
          // ];
          if (doc.formData.Attachment.length > 0) {
            doc.submitUrl = doc.formData.Attachment[0].ServerPath;
            doc.ImageUrl = doc.$getPathByFile(doc.formData.Attachment[0])
          }
          // 显示注塑机参数设置
          // doc.tabList = doc.formData.EquipmentMainParameters;
          // doc.formData.InjectionUnit = doc.formData.EquipmentMainParameters.length

        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //保存
    save() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          var doc = this;
          if (doc.submitUrl != "") {
            doc.formData.Attachment = [
              {
                ServerPath: doc.submitUrl
              }
            ];

          } else {
            doc.formData.Attachment = [];
          }
          var url = doc.formData.EquipmentId
            ? "/api/Equipment/Update"
            : "/api/Equipment/Create";
          if (doc.edit_loading) {
            return;
          }
          doc.edit_loading = true;
          doc.formData.EquipmentName = doc.formData.EquipmentName
            ? doc.formData.EquipmentName
            : "";
          this.formData.IsEnable = true
          // // 注塑机参数设置
          // if (!this.formData.IsInjectionMachine) {
          //   doc.formData.EquipmentMainParameters = []
          //   doc.formData.InjectionUnit = 0
          // } else {
          //   doc.formData.EquipmentMainParameters = doc.tabList
          //   // 空值赋0
          //   for (let i in doc.formData.EquipmentMainParameters) {
          //     doc.formData.EquipmentMainParameters[i].ClampingForceMin = doc.formData.EquipmentMainParameters[i].ClampingForceMin ? doc.formData.EquipmentMainParameters[i].ClampingForceMin : 0
          //     doc.formData.EquipmentMainParameters[i].ClampingForceMax = doc.formData.EquipmentMainParameters[i].ClampingForceMax ? doc.formData.EquipmentMainParameters[i].ClampingForceMax : 0

          //     doc.formData.EquipmentMainParameters[i].InjectionPressureMin = doc.formData.EquipmentMainParameters[i].InjectionPressureMin ? doc.formData.EquipmentMainParameters[i].InjectionPressureMin : 0
          //     doc.formData.EquipmentMainParameters[i].InjectionPressureMax = doc.formData.EquipmentMainParameters[i].InjectionPressureMax ? doc.formData.EquipmentMainParameters[i].InjectionPressureMax : 0

          //     doc.formData.EquipmentMainParameters[i].InjectionSpeedMin = doc.formData.EquipmentMainParameters[i].InjectionSpeedMin ? doc.formData.EquipmentMainParameters[i].InjectionSpeedMin : 0
          //     doc.formData.EquipmentMainParameters[i].InjectionSpeedMax = doc.formData.EquipmentMainParameters[i].InjectionSpeedMax ? doc.formData.EquipmentMainParameters[i].InjectionSpeedMax : 0

          //     doc.formData.EquipmentMainParameters[i].InjectionTimeMin = doc.formData.EquipmentMainParameters[i].InjectionTimeMin ? doc.formData.EquipmentMainParameters[i].InjectionTimeMin : 0
          //     doc.formData.EquipmentMainParameters[i].InjectionTimeMax = doc.formData.EquipmentMainParameters[i].InjectionTimeMax ? doc.formData.EquipmentMainParameters[i].InjectionTimeMax : 0

          //     doc.formData.EquipmentMainParameters[i].InjectionTimeMin = doc.formData.EquipmentMainParameters[i].InjectionTimeMin ? doc.formData.EquipmentMainParameters[i].InjectionTimeMin : 0
          //     doc.formData.EquipmentMainParameters[i].InjectionTimeMax = doc.formData.EquipmentMainParameters[i].InjectionTimeMax ? doc.formData.EquipmentMainParameters[i].InjectionTimeMax : 0

          //     doc.formData.EquipmentMainParameters[i].HoldinglPresureMin = doc.formData.EquipmentMainParameters[i].HoldinglPresureMin ? doc.formData.EquipmentMainParameters[i].HoldinglPresureMin : 0
          //     doc.formData.EquipmentMainParameters[i].HoldingPresureMax = doc.formData.EquipmentMainParameters[i].HoldingPresureMax ? doc.formData.EquipmentMainParameters[i].HoldingPresureMax : 0

          //     doc.formData.EquipmentMainParameters[i].HoldingTimeMin = doc.formData.EquipmentMainParameters[i].HoldingTimeMin ? doc.formData.EquipmentMainParameters[i].HoldingTimeMin : 0
          //     doc.formData.EquipmentMainParameters[i].HoldingTimeMax = doc.formData.EquipmentMainParameters[i].HoldingTimeMax ? doc.formData.EquipmentMainParameters[i].HoldingTimeMax : 0

          //     doc.formData.EquipmentMainParameters[i].HoldingSpeedMin = doc.formData.EquipmentMainParameters[i].HoldingSpeedMin ? doc.formData.EquipmentMainParameters[i].HoldingSpeedMin : 0
          //     doc.formData.EquipmentMainParameters[i].HoldingSpeedMax = doc.formData.EquipmentMainParameters[i].HoldingSpeedMax ? doc.formData.EquipmentMainParameters[i].HoldingSpeedMax : 0

          //     doc.formData.EquipmentMainParameters[i].MeasurePositionMin = doc.formData.EquipmentMainParameters[i].MeasurePositionMin ? doc.formData.EquipmentMainParameters[i].MeasurePositionMin : 0
          //     doc.formData.EquipmentMainParameters[i].MeasurePositionMax = doc.formData.EquipmentMainParameters[i].MeasurePositionMax ? doc.formData.EquipmentMainParameters[i].MeasurePositionMax : 0

          //     doc.formData.EquipmentMainParameters[i].MeasureSpeedMin = doc.formData.EquipmentMainParameters[i].MeasureSpeedMin ? doc.formData.EquipmentMainParameters[i].MeasureSpeedMin : 0
          //     doc.formData.EquipmentMainParameters[i].MeasureSpeedMax = doc.formData.EquipmentMainParameters[i].MeasureSpeedMax ? doc.formData.EquipmentMainParameters[i].MeasureSpeedMax : 0

          //     doc.formData.EquipmentMainParameters[i].MeasureBackPressureMin = doc.formData.EquipmentMainParameters[i].MeasureBackPressureMin ? doc.formData.EquipmentMainParameters[i].MeasureBackPressureMin : 0
          //     doc.formData.EquipmentMainParameters[i].MeasureBackPressureMax = doc.formData.EquipmentMainParameters[i].MeasureBackPressureMax ? doc.formData.EquipmentMainParameters[i].MeasureBackPressureMax : 0

          //     doc.formData.EquipmentMainParameters[i].OpeningPositionMin = doc.formData.EquipmentMainParameters[i].OpeningPositionMin ? doc.formData.EquipmentMainParameters[i].OpeningPositionMin : 0
          //     doc.formData.EquipmentMainParameters[i].OpeningPositionMax = doc.formData.EquipmentMainParameters[i].OpeningPositionMax ? doc.formData.EquipmentMainParameters[i].OpeningPositionMax : 0

          //     doc.formData.EquipmentMainParameters[i].DUpperMoldThickMin = doc.formData.EquipmentMainParameters[i].DUpperMoldThickMin ? doc.formData.EquipmentMainParameters[i].DUpperMoldThickMin : 0
          //     doc.formData.EquipmentMainParameters[i].DUpperMoldThickMax = doc.formData.EquipmentMainParameters[i].DUpperMoldThickMax ? doc.formData.EquipmentMainParameters[i].DUpperMoldThickMax : 0

          //     doc.formData.EquipmentMainParameters[i].SUpperMoldThickMin = doc.formData.EquipmentMainParameters[i].SUpperMoldThickMin ? doc.formData.EquipmentMainParameters[i].SUpperMoldThickMin : 0
          //     doc.formData.EquipmentMainParameters[i].SUpperMoldThickMax = doc.formData.EquipmentMainParameters[i].SUpperMoldThickMax ? doc.formData.EquipmentMainParameters[i].SUpperMoldThickMax : 0

          //     doc.formData.EquipmentMainParameters[i].HTiebar = doc.formData.EquipmentMainParameters[i].HTiebar ? doc.formData.EquipmentMainParameters[i].HTiebar : 0
          //     doc.formData.EquipmentMainParameters[i].VTiebar = doc.formData.EquipmentMainParameters[i].VTiebar ? doc.formData.EquipmentMainParameters[i].VTiebar : 0

          //     doc.formData.EquipmentMainParameters[i].Structure = doc.formData.EquipmentMainParameters[i].Structure ? doc.formData.EquipmentMainParameters[i].Structure : ""
          //     doc.formData.EquipmentMainParameters[i].ScrewDiameter = doc.formData.EquipmentMainParameters[i].ScrewDiameter ? doc.formData.EquipmentMainParameters[i].ScrewDiameter : 0
          //     doc.formData.EquipmentMainParameters[i].InjectionWeightMax = doc.formData.EquipmentMainParameters[i].InjectionWeightMax ? doc.formData.EquipmentMainParameters[i].InjectionWeightMax : 0
          //   }
          // }
          // doc.formData.ClampingForceMax = doc.formData.ClampingForceMax ? doc.formData.ClampingForceMax : 0
          // doc.formData.ClampingForceMin = doc.formData.ClampingForceMin ? doc.formData.ClampingForceMin : 0
          // doc.formData.MoldDepthMax = doc.formData.MoldDepthMax ? doc.formData.MoldDepthMax : 0
          // doc.formData.MoldDepthMin = doc.formData.MoldDepthMin ? doc.formData.MoldDepthMin : 0
          // doc.formData.HTiebarMax = doc.formData.HTiebarMax ? doc.formData.HTiebarMax : 0
          // doc.formData.HTiebarMin = doc.formData.HTiebarMin ? doc.formData.HTiebarMin : 0
          // doc.formData.VTiebarMax = doc.formData.VTiebarMax ? doc.formData.VTiebarMax : 0
          // doc.formData.VTiebarMin = doc.formData.VTiebarMin ? doc.formData.VTiebarMin : 0
          // if (this.fileList1.length > 0) {
          //   let oldlist = this.fileList1.filter(a => {
          //     return a.EquipmentManualId
          //   })
          //   let newlist = this.fileList1.filter(a => {
          //     return !a.EquipmentManualId
          //   })
          //   let arr = []
          //   newlist.forEach(item => {
          //     let suffix = item.name.substring(item.name.lastIndexOf("."))
          //     var tempFormData = new FormData()
          //     tempFormData.append('file', item.raw, item.name) //上传blob对象
          //     let guid = this.guid()
          //     var rootName = this.$store.state.AccountCode.toLowerCase();
          //     arr.push(
          //       new Promise((resolve, reject) => {
          //         instance({
          //           url: "/api/Server/UploadIMSPhoto?filePath=" + rootName + "/file/equipmentManual/" + this.$moment().format('YYYY-MM-DD') + "/" + guid + suffix,
          //           method: 'post',
          //           data: tempFormData,
          //           processData: false, // 告诉axios不要去处理发送的数据(重要参数)
          //           headers: {
          //             'Content-Type': 'multipart/form-data',
          //           },
          //         })
          //           .then(res => { resolve(JSON.parse(res.data).replace(/^\"|\"$/g, '')) })
          //       })
          //     )
          //   })
          //   let json = []
          //   Promise.all(arr).then((ress) => {
          //     ress.forEach(item => {
          //       let d = {
          //         FileAddress: item
          //       }
          //       json.push(d)
          //     })
          //     doc.formData.EquipmentManuals = oldlist.concat(json)
          //     doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
          //       doc.edit_loading = false;
          //       if (res.status == 200) {

          //         let EqClassId = doc.formData.EqClassId
          //         bus.$emit("update-equipmentNum");
          //         if (doc.name == "新增") {
          //           doc.refreshPage();
          //         } else {
          //           if (this.oldClass != this.formData.EqClassId) {
          //             bus.$emit("update-equipment", this.oldClass);
          //           }
          //         }
          //         doc.$message.success(doc.$t("UI.Msg_System_Success"));
          //         bus.$emit("update-equipment", EqClassId);
          //         let result = JSON.parse(res.data)
          //         doc.fileList1 = result.EquipmentManuals
          //         doc.fileList1.forEach(item => {
          //           item.name = item.FileAddress
          //           item.url = doc.$store.state.OBSUrl + item.FileAddress
          //         })
          //       } else {
          //         doc.$message.error(doc.resMessage(res));
          //       }
          //     });
          //   })
          // } else {
          //   doc.formData.EquipmentManuals = []
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false;
            if (res.status == 200) {
              let EqClassId = doc.formData.EqClassId
              bus.$emit("update-equipmentNum");
              if (doc.name == "新增") {
                doc.refreshPage();
              } else {
                if (this.oldClass != this.formData.EqClassId) {
                  bus.$emit("update-equipment", this.oldClass);
                }
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              bus.$emit("update-equipment", EqClassId);
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
          // }
        }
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

.upload-img {
  width: 210px;
}
.upload-img:hover .upload-delete {
  display: inline-flex;
}
.upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 210px;
  height: 210px;
  top: 1px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
.upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}
>>> .el-col-24 {
  flex: none;
}

.avatar-uploader >>> .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  height: 210px;
  display: flex;
  align-items: center;
}
.el-upload--text {
  width: 210px;
}
.avatar-uploader >>> .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 210px;
  height: 210px;
  line-height: 210px;
  text-align: center;
}

.avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
>>> .el-input-number {
  width: 100%;
}
.out {
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  margin-top: 20px;
  max-height: calc(100% - 50px);
}

>>> .el-upload-list {
  padding-left: 20px;
}
.upload-download {
  position: absolute;
  top: 38px;
  left: 0;
}
.upload-download i {
  font-size: 16px;
  cursor: pointer;
}
.download-item {
  line-height: 26px;
  margin-bottom: 4px;
}
</style>
