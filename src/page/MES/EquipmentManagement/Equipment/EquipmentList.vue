<template>
  <div v-dialogDrag style="height:100%">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.Func_Create_Title")
        }}</el-button>
        <!-- <el-dropdown>
          <el-button>
            Excel
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="importExcel">导入</el-dropdown-item>
              <el-dropdown-item @click="exportExcel">导出</el-dropdown-item>
              <el-dropdown-item @click="exportTemplate">模板下载</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown> -->
        <el-row class="t-search-container">
          <div class="t-search-out2">

            <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
          </div>
          <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
          <div class="t-refresh-out" @click="refreshSearch">
            查询
          </div>
        </el-row>
        <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-more-item">
              <newOption v-model="aaa" placeholder="" :disabled='false' filterable :optionData="optionData0"></newOption>
            </div>
            <div class="t-search-more-item">
              <el-input v-model="aaa" clearable></el-input>
            </div>
            <div class="m-more-action-row">
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
      </div>
    </div>
    <div class="table-main table-main1" :style="{ height: $store.state.maxTableHeight + 'px',overflow:'auto' }">
      <el-col v-for="(item, index) in dataList" :key="index" style="padding-bottom: 10px;width:100%" :span="24">
        <el-card :body-style="{
              padding: '0px',
              height: '121px',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              'justify-content':'space-between'
            }" :mid="item.EquipmentId">
          <div style="width:200px">
            <div style="display:flex;flex-wrap:wrap;padding-top:0px;padding:10px;justify-content:center">
              <el-popover trigger="click" placement="right">
                <template #reference>
                  <el-image style="width: 100px;height:100px; cursor:pointer" fit="scale-down" :src="getImg(item)">
                    <template #error>
                      <div class="image-slot" style="background:#f0f0f0;width:100%;height:100%">
                      </div>
                    </template>
                  </el-image>
                </template>
                <el-image style="width: 200px;height:200px " fit="scale-down" :src="getImg(item)">
                  <template #error>
                    <div class="image-slot" style="background:#f0f0f0;width:100%;height:100%">
                    </div>
                  </template>
                </el-image>
              </el-popover>
            </div>
          </div>
          <div style="padding: 14px;width:calc(100% - 380px)">
            <el-descriptions class="description" title="" :column="4" v-if="showDescriptions">
              <el-descriptions-item label="生产中心：">{{
                    item.WorkCenterName
                  }}</el-descriptions-item>
              <el-descriptions-item label="分类：">{{
                    item.EqClassName
                  }}</el-descriptions-item>
              <el-descriptions-item label="编码：">{{
                    item.EqMachineCode
                  }}</el-descriptions-item>
              <el-descriptions-item label="名称：">{{
                    item.EqMachineName
                  }}</el-descriptions-item>
              <el-descriptions-item label="品牌：">{{
                    item.EqMachineBrand
                  }}</el-descriptions-item>

              <!-- <el-descriptions-item label="类型：">{{
                    item.EqTypeName
                  }}</el-descriptions-item> -->
              <el-descriptions-item label="规格：">{{ item.EqMachineSpec }}</el-descriptions-item>
              <el-descriptions-item label="联网">
                <el-tag :type="
                      item.EqMachineRunningStatus !=0
                        ? 'success'
                        : 'warning'
                    " disable-transitions style="height: 23px;line-height: 23px;">{{
                      item.EqMachineRunningStatus != 0
                        ? "已联网":"未联网"
                    }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="设备类型：">{{
                   getEquipmentType(item)
                  }}</el-descriptions-item>
              <el-descriptions-item label="辅机：" class="auxiliary-descriptions">
                <div style="position: absolute;top:0;left:50px;display: flex;">
                  <div v-for="(item1,index1) in item.EqAuxiliary" :key="index1+'-'" style="display: inline-block;height: 26px;margin-right:  6px;margin-bottom: 6px;cursor: pointer;" @click="handleEdit(item1)">
                    <el-image fit="cover" :src="item1.imgSrc" v-if="item1.imgSrc" style="width: 25px;height: 25px;border-radius: 50px;">
                      <template #error>
                        <div class="auxiliary-name">
                          {{item1.shortName}}
                        </div>
                      </template>
                    </el-image>
                    <div v-else class="auxiliary-name">{{item1.shortName}}</div>
                  </div>
                  <div class="scutum-tianjia3 scutumfont" style="display: inline-block;height: 26px;margin-right:  6px;margin-bottom: 6px;cursor: pointer;" @click.stop="addEquipment2(item)"></div>
                </div>
              </el-descriptions-item>

            </el-descriptions>
          </div>
          <div style="display:flex;align-items:center;width:110px">
            <div style="width:109px;position:relative" class="btns">
              <el-tooltip :content="$t('UI.Ctl_Edit_Title')" placement="top" v-model:visible="item.toolVisible">
                <el-button :disabled="DisabledBtn(suffix+'Edit')" circle class="itemBtn" icon="el-icon-edit-outline" @mouseenter="item.toolVisible = true" @mouseleave="item.toolVisible = false" @click.stop="handleEdit(index, item)" v-show=" item.IsEnable"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.Ctl_Equipment_DeleteEquipment_Title')" placement="top">
                <el-button :disabled="DisabledBtn(suffix+'Delete')" circle class="itemBtn" icon="el-icon-delete" @click.prevent="handleDelete(index, item)"></el-button>
              </el-tooltip>
              <!-- <el-tooltip content="报废设备" placement="top">
                    <el-button v-has="suffix+'dead'" circle class="itemBtn" icon="el-icon-remove" v-show="item.EquipmentCurrentStatus=='100'" @click.prevent="equipmentDead(index, item)"></el-button>
                  </el-tooltip>
                  <el-tooltip content="恢复报废" placement="top">
                    <el-button v-has="suffix+'undead'" circle class="itemBtn" icon="el-icon-circle-check" v-show="item.EquipmentCurrentStatus=='500'" @click.prevent="equipmentUnDead(index, item)"></el-button>
                  </el-tooltip> -->
              <el-tooltip :content="$t('UI.Ctl_Equipment_SetParam_Title')" placement="left">
                <el-button circle class="itemBtn" icon="el-icon-setting" @click="handleSet(index, item)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <!-- <el-tooltip :content="$t('UI.Ctl_Equipment_SetAdon_Title')" placement="right">
                <el-button circle class="itemBtn" icon="el-icon-bell" @click="handleAndon(item.EquipmentId,true)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <el-tooltip content="设备履历" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-view" @click="handleEquipmentVita(index, item)"></el-button>
              </el-tooltip> -->

              <el-tooltip content="编辑" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-edit" @click="handleEdit(item)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <!-- <el-tooltip content="启用" placement="bottom">
                <el-button circle v-show=" !item.IsEnable" class="itemBtn" icon="el-icon-circle-check" @click="handleEnable(index, item)" :disabled="DisabledBtn(suffix+'Audit')"></el-button>
              </el-tooltip>
              <el-tooltip content="禁用" placement="bottom">
                <el-button circle class="itemBtn" v-show=" item.IsEnable" icon="el-icon-circle-close" @click="handleUnEnable(index, item)" :disabled="DisabledBtn(suffix+'Audit')"></el-button>
              </el-tooltip> -->
            </div>
          </div>
        </el-card>
      </el-col>
    </div>

    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>
    <!-- 模板配置 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.Ctl_Equipment_SetParam_Title')" v-model="setVisible" :close-on-click-modal="false">
      <el-form ref="formParam" :model="formParam" label-width="100px" :rules="ruleFormSet" v-loading="dialogLoading">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Equipment_Device_Title') + ':'" prop="">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formParam.DeviceId" @change="changeDevice(formParam)" clearable>
                <el-option v-for="(item, index) in DeviceList" :key="index" :value="item.DeviceId" :label="item.DeviceName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="点位过滤:" prop="">
              <el-input v-model="formParam.TagName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" @change="changeDevice(formParam)"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-button @click="AutoTag()">自动匹配点位</el-button>
          </el-col>
        </el-row>
        <el-tabs v-model="activeName" v-loading="loadingParam">
          <el-tab-pane :label="item.EqParamTypeName" :name="index+''" v-for="(item,index) in EqParamTemplateStructureList" :key="item.EqParamTypeId">
            <el-collapse v-model="item.activeName_">
              <el-collapse-item :title="item.EqParamClass.length>1? item1.EqParamClassName:''" :name="index1+''" v-for="(item1,index1) in item.EqParamClass" :key="item1.EqParamClassId">
                <!-- //非设定参数 -->
                <template v-if="item.EqParamClass.length==1">
                  <div v-for="(item2,index2) in item1.EqParamAttr" :key="index2+'attr'">
                    <el-table max-height="320" :data="item1.EqParamGroup" border ref="multipleTable" header-cell-class-name="table-header">
                      <el-table-column width="120" label="序号">
                        <template #default=" {row,$index}">
                          <span>{{$index + 1}}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="EqParamGroupCode" :label="$t('UI.Ctl_Equipment_ParamKey_Title')" min-width="180px">
                      </el-table-column>
                      <el-table-column prop="EqParamGroupName" :label="$t('UI.Ctl_Equipment_ParamName_Title')" min-width="150px">
                      </el-table-column>
                      <el-table-column prop="DeviceTag" :label="$t('UI.Ctl_Equipment_DeviceTag_Title')" min-width="300px">
                        <template #default=" {row,$index}">
                          <div>
                            <el-select v-if="row.showselect&&item1.EqParamAttr&&item2" :ref="'Select2'+$index" @change="(val)=>changeSelect(val, item,item2,row)" v-model="ParamCodeIDCode[item.EqParamTypeId+'-'+item2.EqParamAttrId+'-'+row.EqParamGroupId]" clearable filterable @visible-change="visibleChange($event,row)" @mouseleave="handleMouseLeave(row)">
                              <el-option v-for="(item, index) in DeviceTagList" :key="index" :value="item.TagName" :label="item.TagName + ' ' +item.Memo">
                              </el-option>
                            </el-select>
                            <div class="show-out" v-else @click="clickTag2(row,$index,item1.EqParamGroup)">{{getParamCodeObj(item,item2,row)}}</div>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </template>

                <!-- //设定参数 -->
                <el-table v-else max-height="400" :data="item1.EqParamGroup" border ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column width="120">
                    <template #default=" {row,$index}">{{ row.EqParamGroupName}}</template>
                  </el-table-column>
                  <el-table-column v-for="item2,index2 in item1.EqParamAttr" :key="index2" :label="item2.EqParamAttrName" min-width="180px">
                    <template #header>
                      <div v-html="item2.EqParamAttrName"></div>
                    </template>
                    <template #default=" {row,$index}">
                      <div>
                        <el-select :ref="'Select3'+$index+index2" v-model="ParamCodeIDCode[item.EqParamTypeId+'-'+item2.EqParamAttrId+'-'+row.EqParamGroupId]" @change="(val)=>changeSelect(val, item,item2,row)" clearable filterable @visible-change="visibleChange1($event,row,index2)" @mouseleave="handleMouseLeave1(row,index2)" v-if="row['showselect'+index2]">
                          <el-option v-for="(item, index) in DeviceTagList" :key="index" :value="item.TagName" :label="item.TagName + ' ' +item.Memo">
                          </el-option>
                        </el-select>
                        <div class="show-out" v-else @click="clickTag3(row,$index,index2,item1.EqParamGroup)">{{getParamCodeObj(item,item2,row)}}</div>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>

              </el-collapse-item>
            </el-collapse>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="setParam" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="setVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 安灯配置 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.Ctl_Equipment_SetAndon_Title')" v-model="andonListVisible" :close-on-click-modal="false">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAddAndon" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
        </div>
      </div>
      <div class="table-main">
        <el-table :height="$store.state.maxTableHeight-200" :data="tableDataAndon" border ref="multipleTable" header-cell-class-name="table-header">
          <el-table-column :label="$t('UI.Ctl_NO_Title')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="RequestType" label="呼叫类型">
            <template #default="scope">
              <div>
                {{getRequestTypeName(scope.row)}}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="RequestTriggerExpression" label="触发表达式">
          </el-table-column>
          <el-table-column prop="OutputTagFullName" label="点位">
          </el-table-column>
          <el-table-column prop="OutputTagValue" label="点位值">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleEditAndon($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRowAndon($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="andonListVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-mini" :append-to-body="false" :title="AdnTitle" v-model="andonSetVisible" :close-on-click-modal="false">
      <el-form ref="formAndon" :model="formDataAndon" label-width="110px" :rules="ruleFormAndon">
        <el-row>
          <el-col :span="24">
            <el-form-item label="呼叫类型" prop="RequestTypeId">
              <el-select v-model="formDataAndon.RequestTypeId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="item in RequestTypeList" :key="item.RequestTypeId" :value="item.RequestTypeId" :label="item.RequestTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="触发表达式" prop="RequestTriggerExpression">
              <el-input v-model="formDataAndon.RequestTriggerExpression" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="点位" prop="OutputTagFullName">
              <el-input v-model="formDataAndon.OutputTagFullName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              <!-- <el-select v-model="formDataAndon.OutputTagFullName" remote filterable clearable :placeholder="$t('UI.Ctl_InputText_Title')" :remote-method="query => {remoteMethodListReplace(query)} ">
                <el-option v-for="(item,index) in DeviceTagList" :key="index" :value="item.TagName" :label="item.TagName"></el-option>
              </el-select> -->
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="点位值" prop="OutputTagValue">
              <el-input v-model="formDataAndon.OutputTagValue" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveAndon" class="dialog-footer-sure" :loading="edit_loading">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="andonSetVisible = false" class="btn-close">{{
            $t("UI.Func_Close_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增和编辑 -->
    <el-dialog title="设备" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-medium">
      <div v-loading="loadingAdd">
        <el-row>
          <div class="upload-img" style="width:210px">
            <div v-show="ImageUrl != ''" class="upload-delete" v-if="canEdit">
              <i class="el-icon-delete" @click="handleRemove()"> </i>
            </div>
            <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" accept=".jpg,.jpeg,.png,.x-icon" :before-upload="beforeUpload">
              <img v-if="ImageUrl!=''&&ImageUrl!=null" :src="ImageUrl" width="100" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </div>
          <div style="width: calc(100% - 210px) ">
            <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
              <el-row>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_WorkCenter_Title') + ':'" prop="WorkCenterId">
                    <el-select :disabled="!canEdit" v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Class_Title')" prop="EqClassId">
                    <el-select v-model="formData.EqClassId" clearable :placeholder="$t('UI.Ctl_Select_Title')" disabled>
                      <el-option v-for="(item, index) in classItems" :value="item.EqClassId" :label="item.EqClassName" :key="index">
                        <span style="float: left">{{
                          item.EqClassCode
                        }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.EqClassName }}</span>
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="品牌" prop="Brand">
                    <el-input v-model="formData.Brand" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Code_Title') + ':'" prop="EqCode">
                    <el-input :disabled="!canEdit" v-model="formData.EqCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Name_Title') + ':'" prop="EqName">
                    <el-input :disabled="!canEdit" v-model="formData.EqName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Equipment_Spec_Title') + ':'" prop="EqSpec">
                    <el-input :disabled="!canEdit" v-model="formData.EqSpec" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item label="设备类型:" prop="EqTypeId">
                    <el-select :disabled="!canEdit" v-model="formData.EqTypeId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeEquipmentType">
                      <el-option v-for="item in EquipmentTypeList" :key="item.EqTypeId" :value="item.EqTypeId" :label="item.EqTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Memo_Title')">
                    <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </el-row>
      </div>
      <el-tabs v-model="activeNameType" style="position:relative;margin-top:16px">
        <el-tab-pane label="设备属性" name="first">
          <el-table :data="formData.EquipmentPropItem" max-height="360px" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header" :loading="loadingTab1">
            <el-table-column prop="EquipmentPropId" label="属性名称">
              <template #default="scope">
                <el-input v-model="scope.row.EquipmentPropName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="EquipmentPropValue" label="属性值">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.EquipmentPropValue" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" v-if="scope.row.DataSourceType=='SelectItem'" style="width:100%">
                  <el-option v-for="item in scope.row.EquipmentPropDict" :key="item.EquipmentPropDictValue" :value="item.EquipmentPropDictValue" :label="item.EquipmentPropDictValue"></el-option>
                </el-select>
                <div v-else>
                  <!-- 布尔类型 -->
                  <el-checkbox :disabled="!canEdit" v-model="scope.row.EquipmentPropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                  <!-- Int,Int16,UInt -->
                  <el-input-number v-model="scope.row.EquipmentPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222" :precision="0"></el-input-number>
                  <!-- Float -->
                  <el-input-number v-model="scope.row.EquipmentPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230"></el-input-number>
                  <!-- String 1290-->
                  <el-input v-model="scope.row.EquipmentPropValue" :disabled="!canEdit" v-else></el-input>

                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{
            $t("UI.Func_Close_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import dialogImport from "@/components/common/dialogImport.vue";
import bus from '@/assets/js/bus'
export default {
  name: "",
  data() {
    return {
      suffix: 'EQP.Equipment.',
      fromType: "",//1 辅机；0 主机
      MachineId: "",//添加辅机的时候，主机的id
      optionData0: [
        {
          label: "编码",
          value: "EqMachineCode"
        },
        {
          label: "名称",
          value: "EqMachineName"
        }
      ],
      WorkCenterList: [],
      classItems: [],
      showDescriptions: true,
      importVisible: false,
      InventoryId: "",
      SearchParamsList: [],
      loading: true,
      searchData: {
        optionValue: "EqMachineCode",
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      ruleForm: {
        Brand: [{ required: true, message: "请填写品牌", trigger: "change" }],
        EqClassId: [
          { required: true, message: "请选择设备分类", trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: "请选择生产中心", trigger: "change" }
        ],
        // EqName: [{ required: true, message: '请填写名称', trigger: 'change' }],
        EqCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        EqTypeId: [
          { required: true, message: "请选择设备类型", trigger: "change" }
        ],
        ProductionAttr: [
          { required: true, message: "请选择生产属性", trigger: "change" }
        ],
      },
      ruleFormAndon: {
        RequestTriggerExpression: [
          { required: true, message: "请填写触发表达式", trigger: "change" }
        ],
        RequestTypeId: [
          { required: true, message: "请选择呼叫类型", trigger: "change" }
        ],
      },
      DeviceList: [],
      setVisible: false,
      loadingParam: false,
      formParam: {},
      ruleFormSet: {
        EquipmentParamTemplateType: [
          { required: true, message: this.$t('UI.Msg_Equipment_ParamTemplate'), trigger: "change" }
        ]
      },
      EqParamTemplateStructureList: [],
      EqParamTmplList: [],
      DeviceTagList: [],
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      dialogLoading: false,
      dialogAddVisible: false,
      deleteImgs: [],
      file: "",
      ImageUrl: "",
      loadingAdd: false,
      activeName: "0",
      activeNameType: "first",
      MachineTypeList: [],
      EquipmentTypeList: [],
      filterEqTypeId: "",
      loadingTab1: false,
      edit_loading: false,
      andonListVisible: false,
      tableDataAndon: [],
      loadingAndon: false,
      andonSetVisible: false,
      formDataAndon: {},
      andonEquipmentId: "",
      RequestTypeList: [],
      DeviceTagList: [],
      AllDeviceTagList: [],
      AdnTitle: "",
      seletValue: {},
      ParamIDObj: {},
      ParamCodeObj: {},
      ParamCodeIDCode: {},
      TagNameId: {},
      EqParamItem: []

    };
  },
  components: { dialogImport },
  props: ["EqClassId", "ParamsName"],
  created() { },
  computed: {},
  mounted() {
    this.getEquipmentTypes()
    this.InitData();
    this.getDevice()
    this.InitClass();
    this.InitWorkCenterList();
    this.getRequestTypeList()
    // this.getDeviceTagList()
    // this.getMachineTypeList() 
  },
  watch: {},
  methods: {
    getParamCodeObj(itemType, itemAttr, itemGroup) {
      let key = this.ParamCodeIDCode[itemType.EqParamTypeId + '-' + itemAttr.EqParamAttrId + '-' + itemGroup.EqParamGroupId]
      if (key) {
        return key
      }
    },
    changeSelect(val, item, itemAttr, row) {
      this.ParamCodeIDCode[item.EqParamTypeId + '-' + itemAttr.EqParamAttrId + '-' + row.EqParamGroupId] = val
    },
    getImg(item) {
      if (item.EqMachineImage[0]) {
        return this.$getPathByFile(item.EqMachineImage[0])
      } else if (item.EqMachineTypeIcon) {
        return this.$store.state.baseFileURL + "DefaultImage/" + item.EqMachineTypeIcon
      }
    },

    // 辅机图片
    getImgAuxiliary(item) {
      let EqImage;
      if (item.EqImage && item.EqImage.length > 0) {
        EqImage = this.$getPathByFile(item.EqImage[0])
      } else if (item.EqTypeIcon) {
        EqImage = this.$store.state.baseFileURL + "DefaultImage/" + item.EqTypeIcon
      }
      return EqImage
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
    getRequestTypeList() {
      return ///////
      var doc = this;
      var url = "/api/andonRequestType/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.RequestTypeList = JSON.parse(res.data).Collection;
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
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.Msg_NavigationItem_ImageType"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.Msg_NavigationItem_ImageSize"));
        return false;
      }
      return true;
    },
    //上传图片
    onChange(file, fileList) {
      this.ImageUrl = URL.createObjectURL(file.raw);
      this.file = file;
    },

    // 提交的时候上传图片
    submitUpload(file) {
      return new Promise((resolve, reject) => {
        this.$uploadAttachment(file, "equipment").then(res => {
          resolve(res);
        }).catch(() => {
          this.$message.error("上传图片失败");
          reject()
        })
      });
    },
    //删除图片
    handleRemove() {
      this.file = "";
      this.ImageUrl = "";
      this.formData.EqImage = [];
    },

    //提交 
    saveSubmit() {
      var doc = this;
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        // for (let i = 0; i < this.formData.EquipmentPropItem.length; i++) {//////
        //   if (this.formData.EquipmentPropItem[i].IsKey && (this.formData.EquipmentPropItem[i].EquipmentPropValue == "" && this.formData.EquipmentPropItem[i].ValueType != 1220 && this.formData.EquipmentPropItem[i].ValueType != 1221 && this.formData.EquipmentPropItem[i].ValueType != 1222 && this.formData.EquipmentPropItem[i].ValueType != 1230)) {
        //     this.$message.warning("设备属性第" + (i + 1) + "行属性值不能为空")
        //     return
        //   }
        // }
        if (doc.file != "") {
          doc.submitUpload(doc.file).then(r => {
            if (r) {
              var images = [];
              var imgJson = {};
              imgJson.ServerPath = r;
              images.push(imgJson);
              doc.formData.EqImage = images;
            } else {
              doc.formData.EqImage = [];
            }
            if (this.formData.EqMachineId) {
              this.getEquipmentById().then(res => {
                if (res.status == 200) {
                  let result = JSON.parse(res.data);
                  if (this.formData.EqTypeId != "" && this.formData.EqTypeId != result.EqTypeId) {
                    this.$confirm('确定更换设备类型码?', '提示', {
                      confirmButtonText: '确定',
                      cancelButtonText: '取消',
                      type: 'warning'
                    }).then(() => {
                      toSave()
                    })
                  } else {
                    toSave()
                  }
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              }).catch(() => {
                doc.dialogAddVisible = false;
              });
            } else {
              toSave()
            }

          });
        } else {
          if (this.formData.EqMachineId) {
            this.getEquipmentById().then(res => {
              if (res.status == 200) {
                let result = JSON.parse(res.data);
                if (this.formData.EqTypeId != "" && this.formData.EqTypeId != result.EqTypeId) {
                  this.$confirm('确定更换设备类型码?', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                  }).then(() => {
                    toSave()
                  })
                } else {
                  toSave()
                }
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            }).catch(() => {
              doc.dialogAddVisible = false;
            });
          } else {
            toSave()
          }

        }

        function toSave() {
          doc.formData.EqName = doc.formData.EqName
            ? doc.formData.EqName
            : "";
          doc.formData.EqSpec = doc.formData.EqSpec
            ? doc.formData.EqSpec
            : "";
          doc.formData.Memo = doc.formData.Memo
            ? doc.formData.Memo
            : "";
          doc.formData.IsEnable = true
          let formData = JSON.parse(JSON.stringify(doc.formData))
          formData.EqTypeId = doc.formData.EqTypeId ? doc.formData.EqTypeId : 0


          // formData.EquipmentPropItem.forEach(item => {//////
          //   delete item.EquipmentPropDict
          //   delete item.EquipmentPropTemplate
          //   delete item.DataSourceType
          //   delete item.IsKey
          //   delete item.ValueType
          // })
          let url = formData.EqId ? "/api/FactoryModel/UpdateEq" : doc.fromType == 0 ? "/api/FactoryModel/CreateWorkUnitMachine" : "/api/FactoryModel/CreateWorkUnitAuxiliary"
          if (!formData.EqId && doc.fromType == 1) {//添加辅机
            formData.EqId = doc.MachineId
          }
          doc.$http.post(url, JSON.stringify(formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.dialogAddVisible = false;
              doc.InitData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    getEquipmentById() {
      return new Promise((resolve, reject) => {
        if (!this.formData.EquipmentId) {
          resolve()
        } else {
          this.$http.post("/api/Equipment/GetById?id=" + this.formData.EquipmentId).then(res => {
            resolve(res)
          })
        }
      })
    },
    getDevice() {
      this.$http.post("/api/Iot/GetDeviceList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.DeviceList = result.filter(a => {
            return a.IsEnable
          })
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
        .catch(err => { });
    },
    //机型
    getMachineTypeList() {
      this.$http.get("/api/EquipmentParamTemplate/GetMachineTypeList?language=" + this.lang).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.MachineTypeList = result
          this.MachineTypeList.forEach(item => {
            item.value = item.MachineTypeCode
            item.label = item.MachineTypeName
            item.MachineSpec.forEach(item1 => {
              item1.value = item1.MachineSpecCode
              item1.label = item1.MachineSpecName
            })
            item.children = item.MachineSpec
          })
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
        .catch(err => { });
    },
    //模板配置
    handleSet(index, row) {
      this.setVisible = true
      this.edit_loading = false
      this.dialogLoading = true
      this.formParam = {
        EqId: row.EqMachineId,
        EquipmentName: row.EqMachineName,
        EquipmentTypeId: row.EqMachineTypeId,
        EquipmentTypeName: row.EqMachineTypeName,
        MachineType: [],
        preMachineType: []
      }
      this.EqParamTemplateStructureList = []
      this.EqParamTmplList = []
      this.DeviceTagList = []
      this.EqParamItem = []
      this.TagNameId = {}
      this.ParamCodeIDCode = {}
      this.activeName = "0"
      Promise.all([this.GetEqParamTmplByTypeId(row), this.getParamTemplateStructureByTypeId(row), this.GetEqParamItemByEqId(row)]).then(([result1, result2, result3]) => {
        this.dialogLoading = false
        this.EqParamTmplList = result1
        let objEqParamTmpl = {}
        result1.forEach(a => {
          objEqParamTmpl[a.EqParamClassId + '-' + a.EqParamGroupId + '-' + a.EqParamAttrId] = a.ParamCode
        })
        this.EqParamItem = result3
        //显示表格结构
        result2.forEach(item => {
          if (item.EqParamTypeCode == "Setting") {//设定
            item.EqParamClass.forEach(item1 => {
              let tableTr = []
              item1.EqParamGroup.forEach(item2 => {
                let bool = false //配置了点位的才显示
                item1.EqParamAttr.forEach(item3 => {
                  if (objEqParamTmpl[item1.EqParamClassId + "-" + item2.EqParamGroupId + "-" + item3.EqParamAttrId]) { //配置了点位的才显示
                    bool = true
                  }
                })
                if (bool) {
                  tableTr.push(item2)
                }
              })
              item1.EqParamGroup = tableTr
            })
          }
        })

        this.EqParamTemplateStructureList = result2

        console.log("---getEqParamTmplStructureByTypeId")
        console.log(this.EqParamTemplateStructureList)
        let obj = {}
        result3.forEach(a => {
          obj[a.TagName] = a.TagId
        })
        this.TagNameId = obj
        this.EqParamTemplateStructureList.forEach((item, index) => {
          item.activeName_ = '0'
        })
        if (result3.length > 0) {
          this.setDeviceTag()
        }
        // this.setDeviceTag()
      })
    },

    AutoTag() {
      this.setDeviceTag()
    },
    setDeviceTag() {
      if (this.EqParamItem.length == 0) {//还未配置过点位
        let ParamCodeIDCode = {}
        this.EqParamTmplList.forEach(a => {
          let obj1 = this.DeviceTagList.find(b => {
            return b.TagName == a.ParamCode
          })
          if (obj1) {
            ParamCodeIDCode[a.EqParamTypeId + '-' + a.EqParamAttrId + "-" + a.EqParamGroupId] = a.ParamCode
          }
        })
        this.ParamCodeIDCode = ParamCodeIDCode
      } else {
        let ParamCodeIDCode = {}
        this.EqParamItem.forEach(a => {
          let obj = this.EqParamTmplList.find(b => {
            return b.ParamId == a.ParamId
          })

          if (obj) {
            ParamCodeIDCode[obj.EqParamTypeId + '-' + obj.EqParamAttrId + "-" + obj.EqParamGroupId] = a.TagName
          }
        })
        this.ParamCodeIDCode = ParamCodeIDCode
      }

      console.log("---ParamCodeIDCode")
      console.log(this.ParamCodeIDCode)
    },
    //获取设备参数
    GetEqParamItemByEqId(row) {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/EqParamItem/GetEqParamItemByEqId?eqId=" + row.EqMachineId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            console.log("---qParamItem")
            console.log(result)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    //获取参数
    GetEqParamTmplByTypeId(row) {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/EqParamItem/GeEqParamTmplByTypeId?typeId=" + row.EqMachineTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            console.log("---GeEqParamTmplByTypeId")
            console.log(result)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    //获取参数结构
    getParamTemplateStructureByTypeId(row) {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/EqParamItem/getEqParamTmplStructureByTypeId?typeId=" + row.EqMachineTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    changeDevice(formParam) {
      if (formParam.DeviceId) {
        let sortFilter = { filterConditions: [{ FieldName: "DeviceId", FieldValues: [formParam.DeviceId], Operator: "Equals" }] }
        if (formParam.TagName && formParam.TagName != "") {
          sortFilter.filterConditions.push({ FieldName: "TagName", FieldValues: [formParam.TagName], Operator: "Contains" })
        }
        this.$http.post("/api/Iot/GetTagList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.DeviceTagList = result
            console.log("----DeviceTagList")
            console.log(this.DeviceTagList)
            if (this.EqParamItem.length == 0) {
              let obj = {}
              result.forEach(a => {
                obj[a.TagName] = a.TagId
              })
              this.TagNameId = obj
            }
            console.log("----TagNameId")
            console.log(this.TagNameId)
            this.setDeviceTag()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      } else {
        this.DeviceTagList = []
      }
    },

    setParam() {
      this.$refs["formParam"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = "/api/EqParamItem/SaveEqParamItem?eqId=" + this.formParam.EqId
          let arrs = []
          this.EqParamTmplList.forEach(item1 => {
            for (let n in this.ParamCodeIDCode) {
              if (item1.EqParamTypeId + "-" + item1.EqParamAttrId + "-" + item1.EqParamGroupId == n) {
                let TagId = this.TagNameId[this.ParamCodeIDCode[n]]
                if (TagId) {
                  let obj = {
                    EqId: this.formParam.EqId,
                    ParamId: item1.ParamId,
                    TagId: TagId
                  }
                  arrs.push(obj)
                }

              }
            }

          })
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(arrs)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.setVisible = false;
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    getRequestTypeName(row) {
      if (row) {
        let obj = this.RequestTypeList.find(a => {
          return a.RequestTypeId == row.RequestTypeId
        })
        if (obj) {
          return obj.RequestTypeName
        }
      }
    },
    //安灯配置
    handleAndon(EquipmentId, bool) {
      if (bool) {
        this.loadingAndon = true
        this.tableDataAndon = []

      }
      this.andonEquipmentId = EquipmentId
      this.andonListVisible = true
      var url = '/api/AdnRequestTrigger/GetList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'RequestSourceId', FieldValues: [EquipmentId], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      return new Promise((resolve) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loadingAndon = false
          if (res.status == 200) {
            this.tableDataAndon = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data))
          }
        });
      })
    },
    handleAddAndon() {
      this.AdnTitle = this.$t("UI.Func_Create_Title")
      this.andonSetVisible = true
      this.canEdit = true;
      this.$nextTick(function () {
        this.$refs.formAndon.resetFields();
        this.formDataAndon = {
          RequestSourceType: "Equipment",
          RequestSourceId: this.andonEquipmentId
        }
      });
    },
    //编辑
    handleEditAndon(index, row) {
      this.AdnTitle = this.$t("UI.Func_Update_Title")
      this.canEdit = true;
      this.andonSetVisible = true
      this.formDataAndon = JSON.parse(JSON.stringify(row))
      // this.remoteMethodListReplace(this.formDataAndon.OutputTagFullName)
    },
    deleteRowAndon(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/AdnRequestTrigger/Delete";
        doc.$http.get(url, { id: row.RequestTriggerId }).then((res) => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.handleAndon(doc.andonEquipmentId);
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    saveAndon() {
      this.$refs["formAndon"].validate((valid) => {
        if (valid) {
          var doc = this;
          var url = this.formDataAndon.RequestTriggerId ? "/api/adnRequestTrigger/Update" : "/api/adnRequestTrigger/Create"
          if (this.edit_loading) {
            return;
          }

          this.edit_loading = true;
          this.$http
            .post(url, JSON.stringify(doc.formDataAndon))
            .then((res) => {
              this.edit_loading = false;
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_Success"));
                doc.andonSetVisible = false
                doc.handleAndon(this.andonEquipmentId)
              } else {
                doc.$message.error(this.resMessage(res));
              }
            })
            .catch(() => {
              this.edit_loading = false;
            });
        }
      });
    },

    visibleChange(e, row) {
      if (e == true) {
        row.visible = true
      } else {
        row.visible = false
        row.showselect = false
      }
    },
    visibleChange1(e, row, index2) {
      if (e == true) {
        row['visible' + index2] = true
      } else {
        row['visible' + index2] = false
        row['showselect' + index2] = false
      }
    },
    handleMouseLeave(row) {
      if (row.visible != true) {
        row.showselect = false
      }
    },
    handleMouseLeave1(row, index2) {
      if (row['visible' + index2] != true) {
        row['showselect' + index2] = false
      }
    },
    clickTag1(row, index, source) {
      source.forEach((item, indexD) => {
        if (index == indexD) {
          if (row.showselect == true) {
            row.showselect = false
          } else {
            row.showselect = true
            row.STagFullName = row.TagFullName == 0 ? '' : row.TagFullName
            this.$nextTick(() => {
              if (this.$refs['Select1' + index]) {
                this.$refs['Select1' + index].focus()
              }
            })
          }
        } else {
          item.showselect = false
        }
      })
    },
    clickTag2(row, index, source) {
      source.forEach((item, indexD) => {
        if (index == indexD) {
          if (row.showselect == true) {
            row.showselect = false
          } else {
            row.showselect = true
            row.STagFullName = row.TagFullName == 0 ? '' : row.TagFullName
            this.$nextTick(() => {
              if (this.$refs['Select2' + index]) {
                this.$refs['Select2' + index].focus()
              }
            })
          }
        } else {
          item.showselect = false
        }
      })
    },
    clickTag3(row, index, index2, source) {
      source.forEach((item, indexD) => {
        if (index == indexD) {
          if (row['showselect' + index2] == true) {
            row['showselect' + index2] = false
          } else {
            row['showselect' + index2] = true
            row['STagFullName' + index2] = row['TagFullName' + index2] == 0 ? '' : row['TagFullName' + index2]
            this.$nextTick(() => {
              if (this.$refs['Select3' + index + index2]) {
                this.$refs['Select3' + index + index2].focus()
              }
            })
          }
        } else {
          item['showselect' + index2] = false
        }
      })
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    firstInit() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    handleAdd() {
      this.fromType = 0
      this.activeName = "first"
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.$nextTick(function () {
        this.$refs.form.resetFields();

        this.formData = {
          EqClassId: this.EqClassId,
          EquipmentPropItem: []
        }
        this.formData.Memo = "";
      });

    },
    addEquipment2(item) {//添加辅机
      this.fromType = 1
      this.MachineId = item.EqMachineId
      this.activeName = "first"
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.$nextTick(function () {
        this.$refs.form.resetFields();

        this.formData = {
          EqClassId: this.EqClassId,
          EquipmentPropItem: []
        }
        this.formData.Memo = "";
      });
    },
    //编辑
    // handleEdit(index, row) {
    //   row.toolVisible = false
    //   // this.$store.commit("DUE_KEEP_ALIVE", ["EquipmentSet"]); //清除路由缓存
    //   // bus.$emit('refreshPath', { path: "/EquipmentSet", params: { id: row.EquipmentId } })
    // },

    handleEdit(row) {
      this.deleteImgs = [];
      this.canEdit = true;
      this.getById(row);
    },
    handleShow(index, row) {
      this.deleteImgs = [];
      this.canEdit = false;
      this.getById(row);
    },
    getById(row) {
      var doc = this;
      doc.dialogAddVisible = true;
      doc.loadingAdd = true;
      doc.file = "";
      doc.ImageUrl = "";
      this.formData.EquipmentPropItem = []
      var url = row.EqMachineId ? "/api/FactoryModel/GetEqById?id=" + row.EqMachineId : "/api/FactoryModel/GetEqById?id=" + row.EqId;
      this.$http.post(url).then(res => {
        doc.loadingAdd = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          doc.formData.EqTypeId = doc.formData.EqTypeId ? doc.formData.EqTypeId : ""
          if (doc.formData.EqImage.length > 0) {
            doc.ImageUrl = doc.$getPathByFile(doc.formData.EqImage[0])
          } else {
            doc.ImageUrl = ""
          }
          this.filterEqTypeId = doc.formData.EqTypeId
          return //////
          this.getEquipmentPropItem(this.filterEqTypeId).then(result => {
            doc.formData.EquipmentPropItem.forEach(a => {
              a.EquipmentPropId = parseInt(a.EquipmentPropId)
              let obj = result.find(b => {
                return a.EquipmentPropId == b.EquipmentPropId
              })
              if (obj) {
                a.IsKey = obj.IsKey
                a.DataSourceType = obj.DataSourceType
                a.ValueType = obj.ValueType
                a.EquipmentPropDict = obj.EquipmentPropDict
              }
            })

          })
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //删除
    handleDelete(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/FactoryModel/DeleteEqById?id=" + row.EqId;
        doc.$http.get(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            bus.$emit('update-equipmentNum')
            bus.$emit('update-equipmentRecycle')
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleEnable(index, row) {
      this.$confirm("确定启用吗？", this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        this.$http.get("/api/Equipment/EnableById?id=" + row.EquipmentId).then(res => {
          if (res.status == 200) {
            this.$message.success("启用成功")
            this.InitData()
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    handleUnEnable(index, row) {
      this.$confirm("确定禁用吗？", this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        this.$http.get("/api/Equipment/disableById?id=" + row.EquipmentId).then(res => {
          if (res.status == 200) {
            this.$message.success("禁用成功")
            this.InitData()
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    handleEquipmentVita(index, item) {
      this.$emit("handleEquipmentVita0", index, item)
    },
    equipmentDead(index, rows) {
      var doc = this;
      doc.$confirm('此操作将永久报废该记录，是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        var url = '/api/Equipment/Dead';
        doc.$http.get(url, { "id": rows.EquipmentId }).then(res => {
          if (res.status == 200) {
            doc.$message.success("报废成功");
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    equipmentUnDead(index, rows) {
      var doc = this;
      doc.$confirm('此操作将恢复报废该记录，是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        var url = '/api/Equipment/Restart';
        doc.$http.get(url, { "id": rows.EquipmentId }).then(res => {
          if (res.status == 200) {
            doc.$message.success("恢复报废成功");
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    InitData: function () {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/FactoryModel/GetEqList";
      var sortFilter = {
        sortConditions: [{ FieldName: "EqMachineCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (doc.searchData.EqMachineCode && doc.searchData.EqMachineCode != "") {
        filters.push({
          FieldName: "EqMachineCode",
          FieldValues: [doc.searchData.EqMachineCode],
          Operator: "Contains"
        });
      }
      if (doc.searchData.EqMachineName && doc.searchData.EqMachineName != "") {
        filters.push({
          FieldName: "EqMachineName",
          FieldValues: [doc.searchData.EqMachineName],
          Operator: "Contains"
        });
      }
      // filters.push({
      //   FieldName: "IsEnable",
      //   FieldValues: [true],
      //   Operator: "Equals"
      // });
      if (doc.EqClassId != "") {
        filters.push({
          FieldName: "EqClassId",
          FieldValues: [doc.EqClassId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          let result = JSON.parse(res.data).Collection;
          result.forEach(a => {
            a.EqAuxiliary.forEach(b => {
              let name = b.EqName.slice(0, 1)
              b.shortName = name
              b.imgSrc = this.getImgAuxiliary(b)
            })
          })
          doc.dataList = result
          doc.showDescriptions = false
          doc.$nextTick(function () {
            doc.showDescriptions = true
          })

        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    changeEquipmentType() {
      return //////
      if (this.filterEqTypeId != this.formData.EqTypeId) {
        this.formData.EquipmentPropItem = []
      }
      this.filterEqTypeId = this.formData.EqTypeId
      this.getEquipmentPropItem(this.filterEqTypeId).then(result => {
        result.forEach(item => {
          item.EquipmentPropValue = ""
        })
        this.formData.EquipmentPropItem = result
      })
    },
    //设备类型
    getEquipmentTypes() {
      this.$http.post("/api/EqType/getList", "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.EquipmentTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getEquipmentType(item) {
      let obj = this.EquipmentTypeList.find(a => {
        return a.EqTypeId == item.EqMachineTypeId
      })
      if (obj) {
        return obj.EqTypeName

      }
    },
    //设备属性
    getEquipmentPropItem(filterEqTypeId) {
      return new Promise(resolve => {
        if (!filterEqTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "EqTypeId",
          FieldValues: [filterEqTypeId],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/EquipmentPropTmpl/GetEquipmentProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            result.forEach(item => {
              item.DataSourceType = item.EquipmentPropTemplate ? item.EquipmentPropTemplate.DataSourceType : ""
              item.ValueType = item.EquipmentPropTemplate ? item.EquipmentPropTemplate.ValueType : ""
              item.IsKey = item.EquipmentPropTemplate ? item.EquipmentPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

  }
};
</script>
<style scoped>
>>> .el-descriptions--small td {
  border-bottom: none;
  position: relative;
}
>>> .el-table--enable-row-hover .el-table__body tr:hover > td {
  background-color: #ffffff;
}

.btns {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding-right: 40px;
  box-sizing: border-box;
}
.btns >>> .el-button + .el-button,
.el-checkbox.is-bordered + .el-checkbox.is-bordered {
  margin-left: 0px;
}
.btns >>> .el-button--small.is-circle {
  /* padding: 6px; */
  margin-bottom: 5px;
  margin-right: 5px;
}
>>> .table-main1 .el-table__header {
  display: none;
}
>>> .el-descriptions__table tr .el-descriptions__cell {
  width: 25%;
}
>>> .el-descriptions--small
  .el-descriptions__body
  .el-descriptions__table:not(.is-bordered)
  .el-descriptions__cell {
}
.show-out {
  height: 28px;
  line-height: 24px;
  border: 1px solid #adb0b8;
  border-radius: 2px;
  cursor: pointer;
  padding: 0px 6px;
  font-size: inherit;
}
>>> .el-table .el-select {
  width: 100%;
}

>>> .upload-img {
  width: 210px;
}
>>> .upload-img:hover .upload-delete {
  display: inline-flex;
}
>>> .upload-img .upload-delete {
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
>>> .upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}

>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 210px;
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
}

>>> .avatar-uploader .el-upload:hover {
  border-color: var(--color-theme2);
}

>>> .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 210px;
  height: 210px;
  line-height: 210px;
  text-align: center;
}

>>> .avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
>>> .el-cascader {
  width: 100%;
}
>>> .el-tabs__content {
  max-height: 400px;
  overflow: auto !important;
}
>>> .el-dialog .el-tabs__header {
  padding-right: 0 !important;
}

.auxiliary-name {
  width: 26px;
  height: 26px;
  border-radius: 50px;
  line-height: 26px;
  text-align: center;
  font-size: 13px;
  background-color: #fff;
  background-color: #d1d1d1;
  /* border: 1px solid #cdcdcd; */
  box-sizing: border-box;
}
.scutum-tianjia3 {
  font-size: 25px;
  line-height: 25px;
  color: #333;
  margin-bottom: 6px;
}
</style>
