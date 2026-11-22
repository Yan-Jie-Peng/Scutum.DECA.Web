<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar :title="$t('UI.设备')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.EqCode" :placeholder="$t('UI.编码')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.EqName" :placeholder="$t('UI.名称')" clearable />
        </div>
      </template>
      <template #actions>
        <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
      </template>
    </SearchToolbar>
    <div class="table-main table-main1" :style="{ height: (type=='inside'?550:$store.state.maxTableHeight) + 'px',overflow:'auto' }" v-loading="loading">
      <el-col v-for="(item, index) in dataList" :key="index" style="padding-bottom: 10px;width:100%" :span="24">
        <el-card :body-style="{
              padding: '0px',
              height: '121px',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              'justify-content':'space-between'
            }" :mid="item.EqId">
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
            <el-descriptions class="description" title="" :column="3" v-if="showDescriptions">
              <el-descriptions-item :label="$t('UI.分类') + ':'">{{
                    item.EqClassName
                  }}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.编码') + ':'">{{
                    item.EqCode
                  }}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.名称') + ':'">{{
                    item.EqName
                  }}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.品牌') + ':'">{{
                    item.EqBrand
                  }}</el-descriptions-item>
              <!-- <el-descriptions-item label="类型：">{{
                    item.DigitalEntityTypeName
                  }}</el-descriptions-item> -->
              <el-descriptions-item :label="$t('UI.规格') + ':'">{{ item.EqSpec }}</el-descriptions-item>
              <!-- <el-descriptions-item label="联网：">
                <el-tag :type="
                      item.EqRunningStatus !=0
                        ? 'success'
                        : 'warning'
                    " disable-transitions style="height: 23px;line-height: 23px;">{{
                      item.EqRunningStatus != 0
                        ? "已联网":"未联网"
                    }}</el-tag>
              </el-descriptions-item> -->
              <!-- <el-descriptions-item :label="$t('UI.设备类型') + ':'">
                {{item.DigitalEntityTypeName}}</el-descriptions-item> -->
              <el-descriptions-item :label="$t('UI.维保部门') + ':'">{{
                    item.DeptName
                  }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div style="display:flex;align-items:center;width:110px">
            <div style="width:109px;position:relative" class="btns">
              <!-- <el-tooltip :content="$t('UI.编辑')" placement="top" v-model:visible="item.toolVisible">
                <el-button :disabled="DisabledBtn(suffix+'Edit')" circle class="itemBtn" icon="el-icon-edit-outline" @mouseenter="item.toolVisible = true" @mouseleave="item.toolVisible = false" @click.stop="handleEdit(index, item)" v-show=" item.IsEnable"></el-button>
              </el-tooltip> -->
              <el-tooltip :content="$t('UI.删除设备')" placement="top">
                <el-button :disabled="DisabledBtn(suffix+'Delete')" circle class="itemBtn" icon="el-icon-delete" @click.prevent="handleDelete( item)"></el-button>
              </el-tooltip>
              <!-- <el-tooltip content="报废设备" placement="top">
                    <el-button v-has="suffix+'dead'" circle class="itemBtn" icon="el-icon-remove" v-show="item.EquipmentCurrentStatus=='100'" @click.prevent="equipmentDead(index, item)"></el-button>
                  </el-tooltip>
                  <el-tooltip content="恢复报废" placement="top">
                    <el-button v-has="suffix+'undead'" circle class="itemBtn" icon="el-icon-circle-check" v-show="item.EquipmentCurrentStatus=='500'" @click.prevent="equipmentUnDead(index, item)"></el-button>
                  </el-tooltip> -->
              <el-tooltip :content="$t('UI.联网')" placement="right">
                <el-button circle class="itemBtn" icon="el-icon-setting" @click="handleSet(index, item)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <!-- 
              <el-tooltip content="设备履历" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-view" @click="handleEquipmentVita(index, item)"></el-button>
              </el-tooltip> -->

              <el-tooltip :content="$t('UI.编辑')" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-edit" @click="handleEdit(item)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.安灯')" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-bell" @click="handleAndon(item)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <!-- <el-tooltip content="启用" placement="bottom">
                <el-button circle v-show=" !item.IsEnable" class="itemBtn" icon="el-icon-circle-check" @click="handleEnable(index, item)" :disabled="DisabledBtn(suffix+'Enable')"></el-button>
              </el-tooltip>
              <el-tooltip content="禁用" placement="bottom">
                <el-button circle class="itemBtn" v-show=" item.IsEnable" icon="el-icon-circle-close" @click="handleUnEnable(index, item)" :disabled="DisabledBtn(suffix+'UnEnable')"></el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.联网')" v-model="setVisible" :close-on-click-modal="false">
      <el-form ref="formParam" :model="formParam" label-width="80px" :rules="ruleFormSet" v-loading="dialogLoading">
        <el-row :gutter="10">
          <!-- <el-col :span="5">
            <el-form-item label="主/辅机" prop="EqZF">
              <el-select :placeholder="$t('UI.请选择')" v-model="formParam.EqZF" @change="changeZF" :clearable="false">
                <el-option v-for="(item, index) in ZFList" :key="index" :value="item.value" :label="item.text">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="设备名称" prop="DigitalEntityId">
              <el-select :placeholder="$t('UI.请选择')" v-model="formParam.DigitalEntityId" @change="changeEq" :clearable="false">
                <el-option v-for="(item, index) in EquipmentList" :key="index" :value="item.value" :label="item.text">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="5">
            <el-form-item :label="$t('UI.采集设备') + ':'" prop="">
              <el-select :placeholder="$t('UI.请选择')" v-model="formParam.DeviceId" @change="changeDevice(formParam)" clearable>
                <el-option v-for="(item, index) in DeviceList" :key="index" :value="item.DeviceId" :label="item.DeviceName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="5">
            <el-form-item label="点位过滤:" prop="">
              <el-input v-model="formParam.TagName" autocomplete="off" :placeholder="$t('UI.输入文本')" @change="changeDevice(formParam)"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="4">
            <el-button @click="AutoTag()">{{ $t('UI.自动匹配点位') }}</el-button>
          </el-col>
        </el-row>
        <el-tabs v-model="activeName" v-loading="loadingParam">
          <el-tab-pane :label="item.DigitalEntityParamTypeName" :name="index+''" v-for="(item,index) in EqParamTemplateStructureList" :key="item.DigitalEntityParamTypeId">
            <el-collapse v-model="item.activeName_">
              <el-collapse-item :title="item.DigitalEntityParamClass.length>1? item1.DigitalEntityParamClassName:''" :name="index1+''" v-for="(item1,index1) in item.DigitalEntityParamClass" :key="item1.DigitalEntityParamClassId">
                <!-- //非设定参数 -->
                <template v-if="item.DigitalEntityParamClass.length==1">
                  <div v-for="(item2,index2) in item1.DigitalEntityParamAttr" :key="index2+'attr'">
                    <el-table max-height="320" :data="item1.DigitalEntityParamGroup" border ref="multipleTable" header-cell-class-name="table-header">

                      <el-table-column prop="DigitalEntityParamGroupCode" :label="$t('UI.参数编码')" min-width="180px">
                      </el-table-column>
                      <el-table-column prop="DigitalEntityParamGroupName" :label="$t('UI.参数名称')" min-width="150px">
                      </el-table-column>
                      <el-table-column prop="DeviceTag" :label="$t('UI.点位')" min-width="300px">
                        <template #default=" {row,$index}">
                          <!--  -->
                          <div>
                            <!-- <el-select v-if="row.showselect&&item1.DigitalEntityParamAttr&&item2" :ref="'Select2'+$index" @change="(val)=>changeSelect(val, item,item2,row)" v-model="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" clearable filterable @visible-change="visibleChange($event,row)" @mouseleave="handleMouseLeave(row)">
                              <el-option v-for="(item, index) in DeviceTagList" :key="index" :value="item.TagFullName" :label="item.TagFullName ">
                              </el-option>
                            </el-select> -->
                            <tag-select v-if="row.showselect&&item1.DigitalEntityParamAttr&&item2" :ref="'Select2'+$index+'_'+index2" v-model="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" :name="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" :filters="TagFilters" :placeholder="$t('UI.请选择')" @change="(tag)=>changeSelect(tag.TagFullName, item,item2,row)" style="height: 28px;"></tag-select>
                            <div class="show-out" v-else @click.stop="clickTag2(row,$index,index2,item1.DigitalEntityParamGroup)">{{getParamCodeObj(item,item2,row)}}</div>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </template>

                <!-- //设定参数 -->
                <el-table v-else max-height="400" :data="item1.DigitalEntityParamGroup" border ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column width="120">
                    <template #default=" {row,$index}">{{ row.DigitalEntityParamGroupName}}</template>
                  </el-table-column>
                  <el-table-column v-for="item2,index2 in item1.DigitalEntityParamAttr" :key="index2" :label="item2.DigitalEntityParamAttrName" min-width="180px">
                    <template #header>
                      <div v-html="item2.DigitalEntityParamAttrName"></div>
                    </template>
                    <template #default=" {row,$index}">
                      <div>
                        <!-- <el-select :ref="'Select3'+$index+index2" v-model="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" @change="(val)=>changeSelect(val, item,item2,row)" clearable filterable @visible-change="visibleChange1($event,row,index2)" @mouseleave="handleMouseLeave1(row,index2)" v-if="row['showselect'+index2]">
                          <el-option v-for="(item, index) in DeviceTagList" :key="index" :value="item.TagFullName" :label="item.TagFullName">
                          </el-option>
                        </el-select> -->
                        <tag-select v-if="row['showselect'+index2]" :ref="'Select3'+$index+index2" v-model="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" :name="ParamCodeTagFullName[item.DigitalEntityParamTypeId+'-'+item2.DigitalEntityParamAttrId+'-'+row.DigitalEntityParamGroupId]" :filters="TagFilters" :placeholder="$t('UI.请选择')" @change="(tag)=>changeSelect(tag.TagFullName, item,item2,row,index2)" style="height: 28px;"></tag-select>
                        <div class="show-out" v-else @click.stop="clickTag3(row,$index,index2,item1.DigitalEntityParamGroup)">{{getParamCodeObj(item,item2,row)}}</div>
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
          <el-button type="info" @click="setParam" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="setVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 安灯配置 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.安灯配置')" v-model="andonListVisible" :close-on-click-modal="false">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAddAndon" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </div>
      </div>
      <div class="table-main">
        <el-table :height="$store.state.maxTableHeight-200" :data="tableDataAndon" border ref="multipleTable" header-cell-class-name="table-header">

          <el-table-column prop="RequestType" :label="$t('UI.呼叫类型')">
            <template #default="scope">
              <div>
                {{getRequestTypeName(scope.row)}}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="RequestTriggerExpression" :label="$t('UI.触发表达式')">
          </el-table-column>
          <el-table-column prop="OutputTagFullName" :label="$t('UI.点位')">
          </el-table-column>
          <el-table-column prop="OutputTagValue" :label="$t('UI.点位值')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleEditAndon($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRowAndon($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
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
          <el-button @click="andonListVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-mini" :append-to-body="false" :title="AdnTitle" v-model="andonSetVisible" :close-on-click-modal="false">
      <el-form ref="formAndon" :model="formDataAndon" label-width="110px" :rules="ruleFormAndon">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.呼叫类型')" prop="RequestTypeId">
              <el-select v-model="formDataAndon.RequestTypeId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in RequestTypeList" :key="item.RequestTypeId" :value="item.RequestTypeId" :label="item.RequestTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.触发表达式')" prop="RequestTriggerExpression">
              <el-input v-model="formDataAndon.RequestTriggerExpression" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.点位')" prop="OutputTagFullName">
              <el-input v-model="formDataAndon.OutputTagFullName" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
              <!-- <el-select v-model="formDataAndon.OutputTagFullName" remote filterable clearable :placeholder="$t('UI.输入文本')" :remote-method="query => {remoteMethodListReplace(query)} ">
                <el-option v-for="(item,index) in DeviceTagList" :key="index" :value="item.TagName" :label="item.TagName"></el-option>
              </el-select> -->
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.点位值')" prop="OutputTagValue">
              <el-input v-model="formDataAndon.OutputTagValue" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveAndon" class="dialog-footer-sure" :loading="edit_loading">{{ $t("UI.确定") }}</el-button>
          <el-button @click="andonSetVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增和编辑 -->
    <el-dialog :title="dialogName" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-medium">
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
                <el-col :span="12" v-if="fromType!=1">
                  <el-form-item :label="$t('UI.分类')+':'" prop="EqClassId">
                    <el-input class="input-with-select">
                      <template #prepend>
                        <el-cascader
                          v-model="formData.EqClassId"
                          :options="eqClassTree"
                          :props="eqClassTreeProps"
                          filterable
                          clearable
                          :placeholder="$t('UI.请选择')"
                          :disabled="!canEdit"
                        />
                      </template>
                      <template #append>
                        <el-button icon="el-icon-plus" @click="setClass"></el-button>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.品牌') + ':'" prop="EqBrand">
                    <el-input v-model="formData.EqBrand" autocomplete="off" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.编码') + ':'" prop="EqCode">
                    <el-input :disabled="!canEdit" v-model="formData.EqCode" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.名称') + ':'" prop="EqName">
                    <el-input :disabled="!canEdit" v-model="formData.EqName" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.规格') + ':'" prop="EqSpec">
                    <el-input :disabled="!canEdit" v-model="formData.EqSpec" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item :label="$t('UI.设备类型') + ':'" prop="DigitalEntityTypeId">
                    <el-select :disabled="!canEdit||dialogName == $t('UI.编辑设备')" v-model="formData.DigitalEntityTypeId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeDigitalEntityType">
                      <el-option v-for="item in DigitalEntityTypeList" :key="item.DigitalEntityTypeId" :value="item.DigitalEntityTypeId" :label="item.DigitalEntityTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="fromType!=1">
                  <el-form-item :label="$t('UI.维保部门') + ':'">
                    <el-select
                      v-model="formData.DeptId"
                      filterable
                      clearable
                      :placeholder="$t('UI.请选择维保部门')"
                      :disabled="!canEdit"
                      style="width:100%"
                    >
                      <el-option
                        v-for="item in departmentList"
                        :key="item.DeptId"
                        :value="item.DeptId"
                        :label="item.DeptName"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.备注')+':'">
                    <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </el-row>
      </div>
      <el-tabs v-model="activeNameType" style="position:relative;margin-top:16px;display:none">
        <el-tab-pane :label="$t('UI.设备属性')" name="first">
          <el-table :data="formData.EquipmentPropItem" max-height="360px" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :loading="loadingTab1">
            <el-table-column prop="EquipmentPropId" :label="$t('UI.属性名称')">
              <template #default="scope">
                <el-input v-model="scope.row.EquipmentPropName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="EquipmentPropValue" :label="$t('UI.属性值')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.EquipmentPropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="scope.row.DataSourceType=='SelectItem'" style="width:100%">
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
          <el-button type="info" @click="handleDelete(formData, $t('UI.辅机'))" class="dialog-footer-sure" v-if="dialogName==$t('UI.编辑辅机')">{{ $t('UI.删除') }}</el-button>
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <ParamSet ref="ParamSet" :DigitalEntityParamTypeId="80000000" AlarmSourceType="1020" ParamSource="1010" :EqId="AndonEquipmentId" :DigitalEntityId="AndonDigitalEntityId" v-model:visible="showAndonSet" @saveParamSet="saveAndonParamSet"></ParamSet>
  </div>
</template>

<script>
import dialogImport from "@/components/common/dialogImport.vue";
import ParamSet from "@/page/MES/Andon/ParamSet.vue";
import bus from '@/assets/js/bus'
import { getEqClassList } from '@/api/equipment/eqClass'
import { buildEqClassTree, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'
export default {
  name: "",
  data() {
    return {
      suffix: 'EQP.Equipment.',
      showAndonSet: false,
      dialogName: "",
      EqAuxiliaryList: [],
      EquipmentList: [],
      fromType: "",//1 辅机；0 主机
      MachineId: "",//添加辅机的时候，主机的id
      showDescriptions: true,
      importVisible: false,
      InventoryId: "",
      SearchParamsList: [],
      loading: true,
      searchData: {
        EqCode: "",
        EqName: "",
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      ruleForm: {
        EqBrand: [{ required: true, message: this.$t('UI.请填写品牌'), trigger: "change" }],
        EqClassId: [
          { required: true, message: this.$t('UI.请选择设备分类'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        EqName: [{ required: true, message: this.$t('UI.请填写名称'), trigger: 'change' }],
        EqCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        DigitalEntityTypeId: [
          { required: true, message: this.$t('UI.请选择设备类型'), trigger: "change" }
        ],
        ProductionAttr: [
          { required: true, message: this.$t('UI.请选择生产属性'), trigger: "change" }
        ],
      },
      ruleFormAndon: {
        RequestTriggerExpression: [
          { required: true, message: this.$t('UI.请填写触发表达式'), trigger: "change" }
        ],
        RequestTypeId: [
          { required: true, message: this.$t('UI.请选择呼叫类型'), trigger: "change" }
        ],
      },
      DeviceList: [],
      setVisible: false,
      loadingParam: false,
      formParam: {},
      ruleFormSet: {
        EquipmentParamTemplateType: [
          { required: true, message: this.$t('UI.请选择参数模板'), trigger: "change" }
        ]
      },
      EqParamTemplateStructureList: [],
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
      DigitalEntityTypeList: [],
      filterDigitalEntityTypeId: "",
      loadingTab1: false,
      edit_loading: false,
      andonListVisible: false,
      tableDataAndon: [],
      loadingAndon: false,
      andonSetVisible: false,
      formDataAndon: {},
      AndonEquipmentId: "",
      AndonDigitalEntityId: "",
      RequestTypeList: [],
      DeviceTagList: [],
      AllDeviceTagList: [],
      AdnTitle: "",
      seletValue: {},
      ParamIDObj: {},
      ParamCodeObj: {},
      ParamCodeIDCode: {},
      ParamCodeTagFullName: {},
      EqParamItem: [],
      EqAuxiliaryIDs: [],
      ZFList: [{
        value: 1,
        text: this.$t('UI.主机')
      }, {
        value: 2,
        text: this.$t('UI.辅机')
      }],
      EqId: "",
      EqAuxiliaryIDArr: [],
      WorkUnitId: "",
      MachineList: [],
      AuxiliaryList: [],
      currentRow: {},
      dataList1: [],
      DigitalEntityParamsByDigitalEntity: [],
      DigitalEntityParamsByType: [],
      TmplStructureList: [],
      TagFilters: [{ FieldName: "DeviceId", FieldValues: [0], Operator: "Equals" }],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      fullEqClassList: [],
      departmentList: [],
    };
  },
  components: { dialogImport, ParamSet },
  props: ["type", "EqClassList", "EqClassId"],
  created() { },
  computed: {},
  mounted() {
    this.getDigitalEntityTypes()
    this.InitData();
    this.initEqClassTreeForForm()
    this.loadDepartmentList()
    this.getDevice()
    this.getRequestTypeList()
    // this.getDeviceTagList()
    // this.getMachineTypeList() 
  },
  watch: {
    EqClassList: {
      handler() {
        this.initEqClassTreeForForm()
      },
      deep: true
    },
    fullEqClassList: {
      handler() {
        this.ensureFormEqClassIdValid()
      },
      deep: true
    }
  },
  methods: {
    ensureFormEqClassIdValid() {
      if (!this.formData.EqClassId) return
      const list = this.fullEqClassList.length ? this.fullEqClassList : (this.EqClassList || [])
      const found = list.some(a => a.EqClassId == this.formData.EqClassId)
      if (!found) {
        this.formData.EqClassId = ''
      }
    },
    initEqClassTreeForForm() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          const list = res.data.Collection || []
          this.fullEqClassList = list
          this.eqClassTree = buildEqClassTree(list)
          this.ensureFormEqClassIdValid()
        }
      })
    },
    loadDepartmentList() {
      this.$http.post('/api/MasterData/GetDepartmentList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.departmentList = res.data.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    getEqList() {
      let eqIds = this.EqAuxiliaryIDArr.concat([this.EqId])
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'EqId',
          FieldValues: eqIds,
          Operator: 'Or'
        }]
      }
      this.$http.post("/api/FactoryModel/GetEqList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = res.data.Collection
          //主机列表
          let arrMachine = result.filter(a => {
            return a.EqId == this.EqId
          })
          this.MachineList = arrMachine.map(a => {
            return {
              value: a.DigitalEntityId,
              text: a.EqName,
              DigitalEntityTypeId: a.DigitalEntityTypeId,
              DigitalEntityTypeName: a.DigitalEntityTypeName
            }
          })
          this.formParam.DigitalEntityId = parseInt(this.MachineList[0].value)
          //辅机列表
          let arrAuxiliary = result.filter(a => {
            return this.EqAuxiliaryIDArr.indexOf(a.EqId) > -1
          })
          this.AuxiliaryList = arrAuxiliary.map(a => {
            return {
              value: a.DigitalEntityId,
              text: a.EqName,
              DigitalEntityTypeId: a.DigitalEntityTypeId,
              DigitalEntityTypeName: a.DigitalEntityTypeName
            }
          })
          this.EquipmentList = this.MachineList
          this.changeEq()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    changeZF() {
      this.dataList1 = []
      this.formParam.DigitalEntityId = ""
      this.formParam.DigitalEntityTypeName = ""
      this.formParam.DigitalEntityTypeId = ""
      if (this.formParam.EqZF == 1) {
        this.EquipmentList = this.MachineList
      } else {
        this.EquipmentList = this.AuxiliaryList
      }
      if (this.EquipmentList.length == 1) {
        this.formParam.DigitalEntityId = this.EquipmentList[0].value
        this.changeEq()
      }
    },
    changeEq() {
      this.activeName = "0"
      this.EqParamTemplateStructureList = []
      this.EqParamItem = []
      this.ParamCodeIDCode = {}
      this.ParamCodeTagFullName = {}
      // let obj = this.EquipmentList.find(a => {
      //   return a.value == this.formParam.DigitalEntityId
      // })
      // this.currentRow = obj
      // this.currentRow.DigitalEntityId = obj.value
      Promise.all([this.getParamTemplateStructureByTypeId(this.currentRow), this.GetEqParamTmplByTypeId(this.currentRow), this.GetEqParamItemByEqId(this.currentRow)]).then(([result1, result2, result3]) => {
        this.dialogLoading = false
        let arr = []
        let obj1 = {}
        let obj2 = {}
        this.TmplStructureList.forEach(item0 => {
          let arr1 = this.DigitalEntityParamsByType.filter(a => {
            return a.DigitalEntityParamTypeId == item0.DigitalEntityParamTypeId
          })
          if (this.DigitalEntityParamsByDigitalEntity.length > 0) {
            arr1.forEach(a => {
              let obj = this.DigitalEntityParamsByDigitalEntity.find(b => {
                return b.ParamId == a.ParamId
              })
              if (obj) {
                a.DigitalEntityParamItemId = obj.DigitalEntityParamItemId
                a.TagId = obj.TagId
                a.TagName = obj.TagName
                a.TagFullName = obj.TagFullName
                obj1[a.DigitalEntityParamTypeId + '-' + a.DigitalEntityParamAttrId + '-' + a.DigitalEntityParamGroupId] = obj.TagId
                obj2[a.DigitalEntityParamTypeId + '-' + a.DigitalEntityParamAttrId + '-' + a.DigitalEntityParamGroupId] = obj.TagFullName
              }
            })
          }
          let obj = {
            DigitalEntityParamTypeId: item0.DigitalEntityParamTypeId,
            DigitalEntityParamTypeCode: item0.DigitalEntityParamTypeCode,
            DigitalEntityParamTypeName: item0.DigitalEntityParamTypeName,
            ParamList: arr1
          }
          arr.push(obj)
        })
        this.ParamCodeIDCode = obj1
        this.ParamCodeTagFullName = obj2
        this.dataList1 = arr
        //显示表格结构
        let objEqParamTmpl = {}
        result2.forEach(a => {
          objEqParamTmpl[a.DigitalEntityParamClassId + '-' + a.DigitalEntityParamGroupId + '-' + a.DigitalEntityParamAttrId] = a.ParamCode
        })
        result1.forEach(item => {
          item.activeName_ = '0'
          if (item.DigitalEntityParamTypeCode == "Setting") {//设定
            item.DigitalEntityParamClass.forEach(item1 => {
              let tableTr = []
              item1.DigitalEntityParamGroup.forEach(item2 => {
                let bool = false //配置了点位的才显示
                item1.DigitalEntityParamAttr.forEach(item3 => {
                  if (objEqParamTmpl[item1.DigitalEntityParamClassId + "-" + item2.DigitalEntityParamGroupId + "-" + item3.DigitalEntityParamAttrId]) { //配置了点位的才显示
                    bool = true
                  }
                })
                if (bool) {
                  tableTr.push(item2)
                }
              })
              item1.DigitalEntityParamGroup = tableTr
            })
          }
        })
        this.EqParamTemplateStructureList = result1
        console.log(this.EqParamTemplateStructureList, this.dataList1, this.ParamCodeTagFullName)

      }).catch(e => {
      })
    },
    changeAuxiliary() {
      if (this.formData.AuxiliaryEqId && this.EqAuxiliaryIDs.indexOf(this.formData.AuxiliaryEqId) > -1) {
        this.$message.error(this.$t('UI.不可以选择重复的辅机'));
        this.formData.AuxiliaryEqId = ""
        return
      }
      let obj = this.EqAuxiliaryList.find(a => {
        return a.EqAuxiliaryId == this.formData.AuxiliaryEqId
      })
      let WorkCenterId = this.formData.WorkCenterId
      let EqClassId = this.formData.EqClassId
      this.$refs.form.resetFields();
      this.formData.WorkCenterId = WorkCenterId
      this.formData.EqClassId = EqClassId
      this.formData.AuxiliaryEqId = obj ? obj.EqAuxiliaryId : ""
      this.formData.EqName = obj ? obj.EqAuxiliaryName : ""
      this.formData.EqCode = obj ? obj.EqAuxiliaryCode : ""
      this.formData.EqBrand = obj ? obj.EqAuxiliaryBrand : ""
      this.formData.EqSpec = obj ? obj.EqAuxiliarySpec : ""
      this.formData.DigitalEntityTypeId = obj ? obj.DigitalEntityTypeId : ""
      this.ImageUrl = obj && obj.EqAuxiliaryImage.length > 0 ? this.$getPathByFile(obj.EqAuxiliaryImage[0]) : ""
      this.formData.EqImage = obj ? obj.EqAuxiliaryImage : []
    },
    setClass() {
      this.$emit("showClass")
    },
    getParamCodeObj(itemType, itemAttr, itemGroup) {
      let name = this.ParamCodeTagFullName[itemType.DigitalEntityParamTypeId + '-' + itemAttr.DigitalEntityParamAttrId + '-' + itemGroup.DigitalEntityParamGroupId]
      if (name) {
        return name
      }
      // let obj = this.dataList1.find(a => {
      //   return a.DigitalEntityParamTypeId == itemType.DigitalEntityParamTypeId
      // })
      // if (!obj) {
      //   return
      // }
      // let value;
      // for (let i = 0; i < this.dataList1.length; i++) {
      //   if (this.dataList1[i].DigitalEntityParamTypeId == itemType.DigitalEntityParamTypeId) {
      //     for (let j = 0; j < this.dataList1[i].ParamList.length; j++) {
      //       if (this.dataList1[i].ParamList[j].DigitalEntityParamAttrId == itemAttr.DigitalEntityParamAttrId && this.dataList1[i].ParamList[j].DigitalEntityParamGroupId == itemGroup.DigitalEntityParamGroupId) {
      //         value = this.dataList1[i].ParamList[j].TagFullName

      //       }
      //     }
      //   }
      // }
      // return value

    },
    changeSelect(val, item, itemAttr, row, index2) {
      let obj0 = this.DeviceTagList.find(a => {
        return a.TagFullName == val
      })
      this.ParamCodeIDCode[item.DigitalEntityParamTypeId + '-' + itemAttr.DigitalEntityParamAttrId + '-' + row.DigitalEntityParamGroupId] = obj0 ? obj0.TagId : ""
      this.ParamCodeTagFullName[item.DigitalEntityParamTypeId + '-' + itemAttr.DigitalEntityParamAttrId + '-' + row.DigitalEntityParamGroupId] = obj0 ? obj0.TagFullName : ""
      for (let i = 0; i < this.dataList1.length; i++) {
        if (this.dataList1[i].DigitalEntityParamTypeId == item.DigitalEntityParamTypeId) {
          for (let j = 0; j < this.dataList1[i].ParamList.length; j++) {
            if (this.dataList1[i].ParamList[j].DigitalEntityParamAttrId == itemAttr.DigitalEntityParamAttrId && this.dataList1[i].ParamList[j].DigitalEntityParamGroupId == row.DigitalEntityParamGroupId) {
              this.dataList1[i].ParamList[j].TagFullName = obj0 ? obj0.TagFullName : ""
              this.dataList1[i].ParamList[j].TagId = obj0 ? obj0.TagId : ""
            }
          }
        }
      }
      if (index2 !== undefined && index2 !== null) {
        row['showselect' + index2] = false
      } else {
        row.showselect = false
      }
    },
    getImg(item) {
      if (item.EqImage[0]) {
        return this.$getPathByFile(item.EqImage[0])
      } else if (item.DigitalEntityTypeIcon) {
        return this.$store.state.baseFileURL + "DefaultImage/" + item.DigitalEntityTypeIcon
      }
    },

    // 辅机图片
    getImgAuxiliary(item) {
      let EqImage;
      if (item.EqImage && item.EqImage.length > 0) {
        EqImage = this.$getPathByFile(item.EqImage[0])
      } else if (item.DigitalEntityTypeIcon) {
        EqImage = this.$store.state.baseFileURL + "DefaultImage/" + item.DigitalEntityTypeIcon
      }
      return EqImage
    },

    getRequestTypeList() {
      return ///////
      var doc = this;
      var url = "/api/andonRequestType/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.RequestTypeList = res.data.Collection;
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
      const isLt2M = file.size / 1024 / 1024 < 10;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片格式必须为png,jpg,icon,bmp!"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片大小不能超过 10MB!"));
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
          this.$message.error(this.$t('UI.上传图片失败'));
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
        //     this.$message.warning(this.$t('UI.设备属性第') + (i + 1) + this.$t('UI.行属性值不能为空'))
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
            // if (this.formData.EqId) {
            //   this.getEquipmentById().then(res => {
            //     if (res.status == 200) {
            //       let result = res.data;
            //       if (this.formData.DigitalEntityTypeId != "" && this.formData.DigitalEntityTypeId != result.DigitalEntityTypeId) {
            //         this.$confirm('确定更换设备类型码?', this.$t('UI.提示'), {
            //           confirmButtonText: this.$t('UI.确定'),
            //           cancelButtonText: this.$t('UI.取消'),
            //           type: 'warning'
            //         }).then(() => {
            //           toSave()
            //         })
            //       } else {
            //         toSave()
            //       }
            //     } else {
            //       doc.$message.error(doc.resMessage(res));
            //     }
            //   }).catch(() => {
            //     doc.dialogAddVisible = false;
            //   });
            // } else {
            //   toSave()
            // }
            toSave()

          });
        } else {
          toSave()
          // if (this.formData.EqId) {
          //   this.getEquipmentById().then(res => {
          //     if (res.status == 200) {
          //       let result = res.data;
          //       if (this.formData.DigitalEntityTypeId != "" && this.formData.DigitalEntityTypeId != result.DigitalEntityTypeId) {
          //         this.$confirm('确定更换设备类型码?', this.$t('UI.提示'), {
          //           confirmButtonText: this.$t('UI.确定'),
          //           cancelButtonText: this.$t('UI.取消'),
          //           type: 'warning'
          //         }).then(() => {
          //           toSave()
          //         })
          //       } else {
          //         toSave()
          //       }
          //     } else {
          //       doc.$message.error(doc.resMessage(res));
          //     }
          //   }).catch(() => {
          //     doc.dialogAddVisible = false;
          //   });
          // } else {
          //   toSave()
          // }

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
          formData.DigitalEntityTypeId = doc.formData.DigitalEntityTypeId ? doc.formData.DigitalEntityTypeId : 0
          formData.AuxiliaryEqId = formData.AuxiliaryEqId ? formData.AuxiliaryEqId : 0
          formData.DeptId = doc.formData.DeptId ? doc.formData.DeptId : 0

          // formData.EquipmentPropItem.forEach(item => {//////
          //   delete item.EquipmentPropDict
          //   delete item.EquipmentPropTemplate
          //   delete item.DataSourceType
          //   delete item.IsKey
          //   delete item.ValueType
          // })
          let url;
          if (!formData.EqId) {
            url = '/api/FactoryModel/CreateEq'
          } else {
            url = '/api/FactoryModel/UpdateEq'
          }

          doc.$http.post(url, JSON.stringify(formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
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
        if (!this.formData.EqId) {
          resolve()
        } else {
          this.$http.post("/api/FactoryModel/GetEqById?id=" + this.formData.EqId).then(res => {
            resolve(res)
          })
        }
      })
    },
    getDevice() {
      var sortFilter = {
        sortConditions: [{ FieldName: "DeviceName", Operator: "ASC" }]
      }
      this.$http.post("/api/Iot/GetDeviceList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = res.data.Collection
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
          let result = res.data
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
      this.currentRow = row
      // let EqAuxiliaryIDArr = row.EqAuxiliary ? row.EqAuxiliary.map(a => {
      //   return a.EqId
      // }) : []
      // this.EqAuxiliaryIDArr = EqAuxiliaryIDArr
      this.EqId = row.EqId
      this.WorkUnitId = row.WorkUnitId
      this.setVisible = true
      this.edit_loading = false
      this.dialogLoading = true
      this.formParam = {
        EqZF: 1,
        EqId: row.EqId,
        EquipmentName: row.EqName,
        DigitalEntityId: row.DigitalEntityId,
        DigitalEntityTypeId: row.DigitalEntityTypeId,
        DigitalEntityTypeName: row.DigitalEntityTypeName,
        MachineType: [],
        preMachineType: []
      }
      // this.getEqList()
      this.TagFilters = [{ FieldName: "DeviceId", FieldValues: [0], Operator: "Equals" }]
      this.EqParamTemplateStructureList = []
      this.DeviceTagList = []
      this.EqParamItem = []
      this.ParamCodeIDCode = {}
      this.ParamCodeTagFullName = {}
      this.activeName = "0"
      this.changeEq()
    },

    AutoTag() {
      this.setDeviceTag(-1)
    },
    setDeviceTag(n) {
      let obj = {}
      let obj1 = {}
      this.dataList1.forEach((item0) => {
        item0.ParamList.forEach(item1 => {
          item1.TagId = 0
          item1.TagFullName = ''
          obj[item1.DigitalEntityParamTypeId + '-' + item1.DigitalEntityParamAttrId + '-' + item1.DigitalEntityParamGroupId] = 0
          obj1[item1.DigitalEntityParamTypeId + '-' + item1.DigitalEntityParamAttrId + '-' + item1.DigitalEntityParamGroupId] = ''
          this.DeviceTagList.forEach((item2 => {
            if (item1.ParamCode == item2.TagName && item2.TagFullName) {
              item1.TagId = item2.TagId
              item1.TagFullName = item2.TagFullName
              obj[item1.DigitalEntityParamTypeId + '-' + item1.DigitalEntityParamAttrId + '-' + item1.DigitalEntityParamGroupId] = item2.TagId
              obj1[item1.DigitalEntityParamTypeId + '-' + item1.DigitalEntityParamAttrId + '-' + item1.DigitalEntityParamGroupId] = item2.TagFullName
            }
          }))
        })
      })
      this.ParamCodeIDCode = obj
      this.ParamCodeTagFullName = obj1
    },
    //获取设备参数
    GetEqParamItemByEqId(row) {
      return new Promise((resolve, reject) => {
        this.DigitalEntityParamsByDigitalEntity = []
        this.$http.post("/api/DigitalEntity/getDigitalEntityParamItemByDigitalEntity?DigitalEntityId=" + row.DigitalEntityId).then(res => {
          if (res.status == 200) {
            let result = res.data
            this.DigitalEntityParamsByDigitalEntity = result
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
        this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?digitalEntityTypeId=" + row.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = res.data
            if (result) {
              this.DigitalEntityParamsByType = result
            }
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
        this.$http.post("/api/digitalEntity/getDigitalEntityParamTmplStructureByType?digitalEntityTypeId=" + row.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = res.data
            this.TmplStructureList = result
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
        this.TagFilters = [{ FieldName: "DeviceId", FieldValues: [formParam.DeviceId], Operator: "Equals" }]
        let sortFilter = { filterConditions: [{ FieldName: "DeviceId", FieldValues: [formParam.DeviceId], Operator: "Equals" }] }
        if (formParam.TagName && formParam.TagName != "") {
          sortFilter.filterConditions.push({ FieldName: "TagName", FieldValues: [formParam.TagName], Operator: "Contains" })
        }
        this.$http.post("/api/Iot/GetTagList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = res.data.Collection
            this.DeviceTagList = result


            // this.setDeviceTag()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      } else {
        this.TagFilters = [{ FieldName: "DeviceId", FieldValues: [0], Operator: "Equals" }]
        this.DeviceTagList = []
      }
    },

    setParam() {
      this.$refs["formParam"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = "/api/digitalEntity/SaveDigitalEntityParamItem?digitalEntityId=" + this.formParam.DigitalEntityId
          let arrs = []
          this.dataList1.forEach(item0 => {
            item0.ParamList.forEach(item1 => {
              if (item1.TagId) {
                let obj = {
                  DigitalEntityId: this.formData.DigitalEntityId,
                  ParamId: item1.ParamId,
                  TagId: item1.TagId,
                  DigitalEntityParamItemId: item1.DigitalEntityParamItemId ? item1.DigitalEntityParamItemId : 0
                }
                arrs.push(obj)
              }

            })
          })
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(arrs)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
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
    handleAndon(item) {
      this.showAndonSet = true
      this.AndonEquipmentId = item.EqId
      this.AndonDigitalEntityId = item.DigitalEntityId

    },
    //保存安灯设置
    saveAndonParamSet(formData) {
      let url = formData.AlarmId ? "/api/Alarming/UpdateAlarm" : "/api/Alarming/CreateAlarm"
      this.$refs.ParamSet.loading = true
      this.$http.post(url, JSON.stringify(formData)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.$refs.ParamSet.loading = false
          this.showAndonSet = false
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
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
    clickTag2(row, index, index2, source) {
      source.forEach((item, indexD) => {
        if (index == indexD) {
          if (row.showselect == true) {
            row.showselect = false
          } else {
            row.showselect = true
            row.STagFullName = row.TagFullName == 0 ? '' : row.TagFullName
            const refKey = 'Select2' + index + '_' + index2
            setTimeout(() => {
              const comp = this.$refs[refKey]
              if (comp && (Array.isArray(comp) ? comp[0] : comp).showPop) {
                (Array.isArray(comp) ? comp[0] : comp).showPop()
              }
            }, 0)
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
            const refKey = 'Select3' + index + index2
            setTimeout(() => {
              const comp = this.$refs[refKey]
              if (comp && (Array.isArray(comp) ? comp[0] : comp).showPop) {
                (Array.isArray(comp) ? comp[0] : comp).showPop()
              }
            }, 0)
          }
        } else {
          item['showselect' + index2] = false
        }
      })
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.EqCode = "";
      this.searchData.EqName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.EqCode = "";
      this.searchData.EqName = "";
      this.refreshSearch();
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
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.dialogName = this.$t('UI.添加设备')
      this.$nextTick(function () {
        this.$refs.form.resetFields();

        this.formData = {
          // WorkCenterId: this.WorkCenterId,
          EquipmentPropItem: [],
        }
        const defaultClassId = this.EqClassId
          || (this.EqClassList.length == 1 ? this.EqClassList[0].EqClassId : '')
        if (this.DigitalEntityTypeList.length == 1) {
          this.formData.DigitalEntityTypeId = this.DigitalEntityTypeList[0].DigitalEntityTypeId
        }
        this.formData.Memo = "";
        this.formData.DeptId = ''
        if (defaultClassId) {
          this.formData.EqClassId = defaultClassId
        }
      });

    },
    addEquipment2(item) {//添加辅机
      this.fromType = 1
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.dialogName = this.$t('UI.添加辅机')
      this.$nextTick(function () {
        this.$refs.form.resetFields();
        this.formData = {
          EqClassId: item.EqClassId,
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
    handleEdit(row, type, item) {
      this.dialogName = this.$t('UI.编辑设备')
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
      var url = row.EqId ? "/api/FactoryModel/GetEqById?id=" + row.EqId : "/api/FactoryModel/GetEqById?id=" + row.EqId;
      this.$http.post(url).then(res => {
        doc.loadingAdd = false;
        if (res.status == 200) {
          doc.formData = res.data;
          doc.formData.DigitalEntityTypeId = doc.formData.DigitalEntityTypeId ? doc.formData.DigitalEntityTypeId : ""
          if (doc.formData.EqImage.length > 0) {
            doc.ImageUrl = doc.$getPathByFile(doc.formData.EqImage[0])
          } else {
            doc.ImageUrl = ""
          }
          this.filterDigitalEntityTypeId = doc.formData.DigitalEntityTypeId
          return //////
          this.getEquipmentPropItem(this.filterDigitalEntityTypeId).then(result => {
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
    handleDelete(row, type) {
      var doc = this;
      doc.$confirmMsg(function () {
        let url = "/api/FactoryModel/DeleteEqById?id=" + row.EqId
        doc.$http.get(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitData();
            doc.dialogAddVisible = false
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleEnable(index, row) {
      this.$confirm(this.$t('UI.确定启用吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.$http.get("/api/FactoryModel/EnableEqById?id=" + row.EqId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.启用成功'))
            this.InitData()
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    handleUnEnable(index, row) {
      this.$confirm(this.$t('UI.确定禁用吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.$http.get("/api/FactoryModel/DisableEqById?id=" + row.EqId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.禁用成功'))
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
      var doc = this;
      doc.loading = true;
      var url = "/api/FactoryModel/GetEqList";
      var sortFilter = {
        sortConditions: [{ FieldName: "EqCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (doc.searchData.QuickKeyword && doc.searchData.QuickKeyword !== "") {
      } else {
        if (doc.searchData.EqCode && doc.searchData.EqCode != "") {
          filters.push({
            FieldName: "EqCode",
            FieldValues: [doc.searchData.EqCode],
            Operator: "Contains"
          });
        }
        if (doc.searchData.EqName && doc.searchData.EqName != "") {
          filters.push({
            FieldName: "EqName",
            FieldValues: [doc.searchData.EqName],
            Operator: "Contains"
          });
        }
      }
      // filters.push({
      //   FieldName: "IsEnable",
      //   FieldValues: [true],
      //   Operator: "Equals"
      // });
      // if (doc.WorkCenterId != "") {
      //   filters.push({
      //     FieldName: "WorkCenterId",
      //     FieldValues: [doc.WorkCenterId],
      //     Operator: "Equals"
      //   });
      // }
      if (this.EqClassId) {
        filters.push({
          FieldName: "EqClassId",
          FieldValues: [this.EqClassId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = res.data.TotalCount;
          let result = res.data.Collection;
          // result.forEach(a => {
          //   a.EqAuxiliary.forEach(b => {
          //     let name = b.EqName.slice(0, 1)
          //     b.shortName = name
          //     b.imgSrc = this.getImgAuxiliary(b)
          //   })
          // })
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

    changeDigitalEntityType() {
      return //////
      if (this.filterDigitalEntityTypeId != this.formData.DigitalEntityTypeId) {
        this.formData.EquipmentPropItem = []
      }
      this.filterDigitalEntityTypeId = this.formData.DigitalEntityTypeId
      this.getEquipmentPropItem(this.filterDigitalEntityTypeId).then(result => {
        result.forEach(item => {
          item.EquipmentPropValue = ""
        })
        this.formData.EquipmentPropItem = result
      })
    },
    //设备类型
    getDigitalEntityTypes() {
      let sortFilter = {
        filterConditions: [{
          FieldName: "DigitalEntityBizType",
          FieldValues: [1], //0,Other; 1,Equipment; 2,Meter;3,Mold,
          Operator: "Equals"
        }]
      }
      this.$http.post("/api/DigitalEntity/GetDigitalEntityTypeList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.DigitalEntityTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getDigitalEntityType(item) {
      let obj = this.DigitalEntityTypeList.find(a => {
        return a.DigitalEntityTypeId == item.DigitalEntityTypeId
      })
      if (obj) {
        return obj.DigitalEntityTypeName

      }
    },
    //设备属性
    getEquipmentPropItem(filterDigitalEntityTypeId) {
      return new Promise(resolve => {
        if (!filterDigitalEntityTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "DigitalEntityTypeId",
          FieldValues: [filterDigitalEntityTypeId],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/EquipmentPropTmpl/GetEquipmentProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = res.data.Collection;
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
}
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
/* input-with-select 内 cascader：覆盖全局 .el-input__wrapper{z-index:-1}，否则边框被盖住 */
>>> .input-with-select .el-cascader {
  position: relative;
  z-index: 0;
  width: calc(100% + 40px);
  margin: 0 -20px;
  font-size: 14px;
}
>>> .input-with-select .el-input-group__prepend .el-cascader .el-input__wrapper {
  z-index: 0 !important;
  box-shadow: 0 0 0 1px var(--el-input-border-color, #dcdfe6) inset !important;
  background-color: #fff;
}
>>> .input-with-select .el-input-group__prepend .el-cascader:not(.is-disabled):hover .el-input__wrapper {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset !important;
}
>>> .input-with-select .el-input-group__append {
  position: relative;
  z-index: 2;
}
>>> .el-tabs__content {
  max-height: 400px;
  overflow: auto !important;
}
>>> .el-dialog .el-tabs__header {
  padding-right: 0 !important;
}

.auxiliary-name {
  height: 26px;
  padding: 0 4px;
  border-radius: 2px;
  line-height: 26px;
  text-align: center;
  font-size: 13px;
  border: 1px solid #b9b9b9;
  background-color: #fff;
  box-sizing: border-box;
}
.scutum-tianjia3 {
  font-size: 25px;
  line-height: 25px;
  color: #333;
  margin-bottom: 6px;
}
</style>
