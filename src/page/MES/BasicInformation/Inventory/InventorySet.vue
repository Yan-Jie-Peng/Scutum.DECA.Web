<template>
  <div v-dialogDrag>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-if="canEdit" :disabled="DisabledBtn(suffix+'Edit')">保存</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Inventory' }">存货</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div style="margin-top:20px;height:calc(100% - 42px);overflow-y:auto;overflow-x:hidden">
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm" v-loading="loading">
          <el-row>
            <!-- <el-col class="upload-img" style="width:210px">
              <div v-show="ImageUrl!=''" class="upload-delete">
                <i class="el-icon-delete" @click="handleRemove()"> </i>
              </div>
              <el-upload class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" :http-request="imgUploadUrl" accept=".jpg,.jpeg,.png">
                <img v-if="ImageUrl" :src="ImageUrl" width="100" class="avatar" />
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-col> -->

            <el-col style="width:calc(100% )">
              <el-row>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.Ctl_Inventory_Class_Title')+':'" prop="InventoryClassId">
                    <el-input class="input-with-select">
                      <template #prepend>
                        <el-select v-model="formData.InventoryClassId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="selectInventoryClass(formData.InventoryClassId)">
                          <el-option v-for="(item,index) in InventoryClassList" :value="item.InventoryClassId" :label="item.InventoryClassName" :key="index">
                            <span style="float: left">{{ item.InventoryClassCode }}</span>
                            <span style="float: right; color: #8492a6; font-size: 13px">{{ item.InventoryClassName }}</span>
                          </el-option>
                        </el-select>
                      </template>
                      <template #append>
                        <el-button icon="el-icon-plus" @click="addInventory"></el-button>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="存货类型:" prop="InventoryTypeId">
                    <el-select :disabled="!canEdit" v-model="formData.InventoryTypeId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeInventoryType">
                      <el-option v-for="item in InventoryTypeList" :key="item.InventoryTypeId" :value="item.InventoryTypeId" :label="item.InventoryTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.Ctl_Inventory_Code_Title')+':'" prop="InventoryCode">
                    <el-input v-model="formData.InventoryCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.Ctl_Inventory_Name_Title')+':'" prop="InventoryName">
                    <el-input v-model="formData.InventoryName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="规格:">
                    <el-input v-model="formData.InventoryModelNo" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item class="innerCode" :label="$t('UI.Ctl_Inventory_ExternalCode_Title')+':'">
                    <el-input v-model="formData.InventoryExtCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="品牌:">
                    <el-input v-model="formData.InventoryBrand" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="产地:">
                    <el-input v-model="formData.InventoryOrigin" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.Ctl_UnitGroup_Title')+':'" prop="UnitGroupId">
                    <el-input class="input-with-select">
                      <template #prepend>
                        <el-select v-model="formData.UnitGroupId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="SelectUnitGroup">
                          <el-option v-for="(item,index) in UnitGroupList" :value="item.UnitGroupId" :label="item.UnitGroupName" :key="index"></el-option>
                        </el-select>
                      </template>
                      <template #append>
                        <el-button icon="el-icon-refresh" @click="InitUnitGroup"></el-button>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.Ctl_Unit_Title')+':'" prop="MainUnitId">
                    <el-select v-model="formData.MainUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="(item,index) in UnitList" :value="item.UnitId" :label="item.UnitName" :key="index"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="库存单位:" prop="StockUnitId">
                    <el-select v-model="formData.StockUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="(item,index) in UnitList" :value="item.UnitId" :label="item.UnitName" :key="index"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="启用日期:" prop="StartDate">
                    <el-date-picker v-model="formData.StartDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="停用日期:" prop="EndDate">
                    <el-date-picker v-model="formData.EndDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
                    <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <div>
                <div style="max-width: 1000px">
                  <el-form-item :label="$t('UI.Ctl_Inventory_Business_type_Title')+':'" style="margin-bottom:10px;">
                    <el-row>
                      <el-col :span="4">
                        <el-checkbox label="自制件" v-model="formData.IsSelf" class="bigcheck" :disabled="IsSelfDisabled" @change="changeCheckbox('IsSelf')"></el-checkbox>
                      </el-col>
                      <!-- <el-col :span="4">
                  <el-checkbox label="半成品" v-model="formData.IsHalf" :disabled="IsHalfDisabled" @change="changeCheckbox('IsHalf')"></el-checkbox>
                </el-col> -->
                      <el-col :span="4">
                        <el-checkbox :label="$t('UI.Ctl_Inventory_IsPurchase_Title')" v-model="formData.IsPurchase" class="bigcheck" :disabled="IsPurchaseDisabled" @change="changeCheckbox('IsPurchase')"></el-checkbox>
                      </el-col>
                      <el-col :span="4">
                        <el-checkbox :label="$t('UI.Ctl_Inventory_IsSale_Title')" v-model="formData.IsSale"></el-checkbox>
                      </el-col>
                      <el-col :span="4">
                        <el-checkbox label="委外件" v-model="formData.IsOutsourcing"></el-checkbox>
                      </el-col>
                    </el-row>
                  </el-form-item>
                </div>
                <div style="max-width: 1000px">
                  <el-form-item :label="$t('UI.Ctl_Inventory_manage_model _Title')+':'" style="margin-bottom:10px;">
                    <el-row>

                      <el-col :span="4">
                        <el-checkbox :label="$t('UI.Ctl_Inventory_HasBatch_Title')" v-model="formData.HasBatch" :disabled="IsBatchDisabled" @change="changeCheckbox('HasBatch')"></el-checkbox>
                      </el-col>
                      <!-- <el-col :span="4">
                        <el-checkbox label="Gtin管理" v-model="formData.HasGtin"></el-checkbox>
                      </el-col> -->
                      <!-- <el-col :span="4" v-if="formData.HasBatch">
                        <el-checkbox :label="$t('UI.Ctl_Inventory_IsFIFO_Title')" v-model="formData.IsFIFO" @change="changeCheckbox('IsFIFO')"></el-checkbox>
                      </el-col> -->
                      <!-- <el-col :span="4">
                        <el-checkbox label="有效期管理" v-model="formData.HasExpDate"></el-checkbox>
                      </el-col> -->
                      <!-- <el-col :span="4">
                        <el-checkbox label="质量管理" v-model="formData.IsInspection"></el-checkbox>
                      </el-col> -->
                      <el-col :span="4">
                        <el-checkbox label="保质期管理" v-model="formData.HasShelfLife" @change="changeHasShelfLife"></el-checkbox>
                      </el-col>
                      <el-col :span="4">
                        <el-checkbox label="序列号管理" v-model="formData.HasSN"></el-checkbox>
                      </el-col>
                      <!-- <el-col :span="4">
                        <el-checkbox label="包装管理" v-model="formData.HasPackSpec" @change="ChangeHasPackSpec"></el-checkbox>
                      </el-col> -->

                    </el-row>
                  </el-form-item>
                </div>
                <el-row>
                  <el-col :span="6" v-if="formData.HasBatch">
                    <el-form-item label="批次模式">
                      <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.BatchMode" clearable>
                        <el-option v-for="(item) in BatchModeList" :key="item.Key" :value="item.Key" :label="item.Description">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6" v-if="formData.HasShelfLife">
                    <el-form-item :label="$t('UI.Ctl_Inventory_ShelfLifeDays_Title')+'(天):'">
                      <el-input-number v-model="formData.ShelfLifeDays" :min="formData.HasShelfLife?1:0" :precision="0" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="6">
                    <el-form-item :label="$t('UI.Ctl_Inventory_GrossWeight_Title')+'(kg):'">
                      <el-input-number v-model="formData.GrossWeight" :precision="2" :min="0" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item :label="$t('UI.Ctl_Inventory_NetWeight_Title')+'(kg):'">
                      <el-input-number v-model="formData.NetWeight" :min="0" :precision="2" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')">
                      </el-input-number>
                    </el-form-item>
                  </el-col> -->
                </el-row>
                <!-- <el-row>
                  <el-col :span="6">
                    <el-form-item label="长度(cm):">
                      <el-input-number v-model="formData.Depth" :min="0" :precision="2" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item :label="$t('UI.Ctl_Inventory_Width_Title')+'(cm):'">
                      <el-input-number v-model="formData.Width" :min="0" :precision="2" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')">
                      </el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item :label="$t('UI.Ctl_Inventory_Height_Title')+'(cm):'">
                      <el-input-number v-model="formData.Height" :min="0" :precision="2" :step="1" :placeholder="$t('UI.Ctl_InputNumber_Title')">
                      </el-input-number>
                    </el-form-item>
                  </el-col>
                </el-row> -->

              </div>
            </el-col>
          </el-row>
          <el-tabs v-model="activeName" style="position:relative;margin:20px" v-if="false">
            <!-- <el-tab-pane label="仓库货位" name="position">
              <el-table :data="formData.InventoryPosition" header-cell-class-name="table-header" :empty-text="$t('UI.Nav_System_NoRecord')">
                <el-table-column prop="WarehouseId" label="仓库">
                  <template #default="scope">
                    <el-select v-model="scope.row.WarehouseId" filterable :placeholder="$t('UI.Ctl_Select_Title')" v-on:change="SelectWarehouse(scope.row.WarehouseId,scope.$index)">
                      <el-option v-for="(item,index) in WarehouseList" :key="index" :value="item.WarehouseId" :label="item.WarehouseName">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="PositionCode" label="货位编码">
                  <template #default="scope">
                    <el-select v-model="scope.row.PositionCode" filterable :placeholder="$t('UI.Ctl_Select_Title')" v-on:change="SelectPosition(scope.row.PositionCode,scope.$index)" :disabled="!scope.row.HasPosition">
                      <el-option v-for="(item,index) in PositionList" :key="index" :value="item.PositionCode" :label="item.PositionCode">
                        <span style="float: left">{{ item.PositionCode }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.PositionName }}</span>
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="PositionName" label="货位名称">
                </el-table-column>
                <el-table-column prop="Depth" :label="$t('UI.Ctl_Position_Depth_Title')">
                </el-table-column>
                <el-table-column prop="Width" :label="$t('UI.Ctl_Position_Width_Title')">
                </el-table-column>
                <el-table-column prop="Height" :label="$t('UI.Ctl_Position_Height_Title')">
                </el-table-column>
                <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
                </el-table-column>

                <el-table-column prop="IsDefault" :label="$t('UI.Ctl_IsDefault')">
                  <template #default="scope">
                    <el-switch v-model="scope.row.IsDefault" @change="changeDefaultPosition(scope.row.IsDefault,scope.$index)">
                    </el-switch>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="60">
                  <template #header>
                    <el-tooltip content="添加" placement="right">
                      <el-button circle icon="el-icon-plus" @click="addPosition()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                      <el-button circle class="itemBtn" icon="el-icon-delete" @click="DeletePosition(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane> -->
            <!-- <el-tab-pane :label="$t('UI.Ctl_StockLimit_Title')" name="StockLimit">
              <el-table :data="formData.InventoryStockLimit" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header">
                <el-table-column prop="WarehouseId" :label="$t('UI.Ctl_StockLimit_Warehouse_Title')">
                  <template #default="scope">
                    <el-select v-model="scope.row.WarehouseId" filterable clearable>
                      <el-option v-for="(item,index) in WarehouseList" :key="index" :value="item.WarehouseId" :label="item.WarehouseName"></el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="MinQuantity" :label="$t('UI.Ctl_StockLimit_MinQuantity_Title')">
                  <template #default="scope">
                    <el-input-number v-model="scope.row.MinQuantity" autocomplete="off" :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column prop="MaxQuantity" :label="$t('UI.Ctl_StockLimit_MaxQuantity_Title')">
                  <template #default="scope">
                    <el-input-number v-model="scope.row.MaxQuantity" autocomplete="off" :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')"></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="60">
                  <template #header>
                    <el-tooltip content="添加" placement="right">
                      <el-button circle icon="el-icon-plus" @click="addStockLimit()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                      <el-button circle class="itemBtn" icon="el-icon-delete" @click="DeleteStockLimit(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane> -->
            <!-- <el-tab-pane label="保质期管理" name="shelfLife" v-if="formData.HasShelfLife==true">
              <el-row>
                <el-col :span="6">
                  <el-form-item label="预警" prop="IsWarning">
                    <el-switch v-model="formData.IsWarning"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="预警提前天数:" prop="EarlyWarningDays">
                    <el-input-number :min="0" v-model="formData.EarlyWarningDays" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane> -->
            <!-- <el-tab-pane label="排产参数设置" name="scheduling">
              <el-row>
                <el-col :span="6">
                  <el-form-item label="前置天数:" prop="LeadTime">
                    <el-input-number :min="0" v-model="formData.LeadTime" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="锁定天数:" prop="LockingTime">
                    <el-input-number :min="0" v-model="formData.LockingTime" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane> -->
            <el-tab-pane label="属性" name="prop">
              <el-table :data="formData.InventoryPropItem" max-height="360px" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header" :loading="loadingTab1">
                <el-table-column prop="PropId" label="属性名称" align="center">
                  <template #default="scope">
                    <el-input v-model="scope.row.PropName" disabled></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="PropValue" label="属性值" align="center">
                  <template #default="scope">
                    <el-select :disabled="!canEdit" v-model="scope.row.PropValue" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" v-if="scope.row.DataSrcType=='Enum'" style="width:100%">
                      <el-option v-for="item in scope.row.PropDict" :key="item.PropDictValue" :value="item.PropDictValue" :label="item.PropDictValue"></el-option>
                    </el-select>
                    <div v-else>
                      <!-- 布尔类型 -->
                      <el-checkbox :disabled="!canEdit" v-model="scope.row.PropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                      <!-- Int,Int16,UInt,Word,Dword -->
                      <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222||scope.row.ValueType==1223||scope.row.ValueType==1224" :precision="0"></el-input-number>
                      <!-- Float,Double -->
                      <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230||scope.row.ValueType==1231"></el-input-number>
                      <!-- String 1290-->
                      <el-input v-model="scope.row.PropValue" :disabled="!canEdit" v-else></el-input>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            <el-tab-pane :label="$t('UI.Ctl_PackSpecification_Title')" name="PackSpecification" v-if="formData.HasPackSpec==true">
              <el-table :data="formData.InventoryPackSpec" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header">
                <el-table-column prop="PackLevel" label="等级" align="center">
                </el-table-column>
                <el-table-column prop="PackUnit" label="单位" align="center">
                  <template #default="{row}">
                    {{getPackUnit(row)}}
                  </template>
                </el-table-column>
                <el-table-column prop="NetQty" label="皮重" align="right" header-align="center">
                </el-table-column>
                <el-table-column prop="GrossQty" label="毛重" align="right" header-align="center">
                </el-table-column>
                <el-table-column prop="Depth" label="长度(cm)" align="right" header-align="center">
                </el-table-column>
                <el-table-column prop="Width" label="宽度(cm)" align="right" header-align="center">
                </el-table-column>
                <el-table-column prop="Height" label="高度(cm)" align="right" header-align="center">
                </el-table-column>
                <el-table-column align="center" width="100">
                  <template #header>
                    <el-tooltip content="添加" placement="right">
                      <el-button circle icon="el-icon-plus" @click="AddPackSpecification()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.Ctl_Edit_Title')" placement="right">
                      <el-button circle class="itemBtn" icon="el-icon-edit-outline" @click="EditPackSpecification(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                    <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                      <el-button circle class="itemBtn" icon="el-icon-delete" @click="DeletePackSpecification(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            <el-tab-pane label="Gtin" name="gtin" v-if="formData.HasGtin==true">
              <el-table :data="formData.InventoryGtin" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header">
                <el-table-column prop="GtinCode" label="属性名称" align="center">
                  <template #default="scope">
                    <el-input v-model="scope.row.GtinCode"></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="GtinType" label="属性值" align="center">
                  <template #default="scope">
                    <el-select v-model="scope.row.GtinType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="(item) in GtinTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="100">
                  <template #header>
                    <el-tooltip content="添加" placement="right">
                      <el-button circle icon="el-icon-plus" @click="AddGtin()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                      <el-button circle class="itemBtn" icon="el-icon-delete" @click="DeleteGtin(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </el-form>
      </div>
    </div>
    <!-- 包装规格 -->
    <el-dialog v-model="dialogPackSpecAddVisible" class="dialog-medium" :append-to-body="false" title="包装规格" :close-on-click-modal="false">
      <el-form :model="PackSpec" label-width="100px" ref="formSpec" :rules="ruleFormSpec">
        <el-row>
          <el-col :span="12">
            <el-form-item label="等级:" prop="PackLevel">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="PackSpec.PackLevel" clearable>
                <el-option v-for="(item) in PackLevelList" :key="item.Key" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位:" prop="PackUnit">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="PackSpec.PackUnit" clearable>
                <el-option v-for="(item) in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="皮重" prop="NetQty">
              <el-input-number v-model="PackSpec.NetQty" autocomplete="off" :min="0" :placeholder="  $t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="毛重" prop="GrossQty">
              <el-input-number v-model="PackSpec.GrossQty" autocomplete="off" :min="0" :placeholder="  $t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="长度(cm):">
              <el-input-number v-model="PackSpec.Depth" :min="0" :placeholder="  $t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="  $t('UI.Ctl_PackSpec_Width_Title')+'(cm):'">
              <el-input-number v-model="PackSpec.Width" :min="0" :placeholder="  $t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="  $t('UI.Ctl_PackSpec_Height_Title')+'(cm):'">
              <el-input-number v-model="PackSpec.Height" :min="0" :placeholder="  $t('UI.Ctl_InputNumber_Title')"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addPackSpecSubmit" class="dialog-footer-sure">{{$t('UI.Func_Save_Title')}}</el-button>
          <el-button @click="dialogPackSpecAddVisible = false" class='dialog-footer-cancel'>{{$t('UI.Func_Cancel_Title')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 添加分类 -->
    <el-dialog class="dialog-small" :append-to-body="false" title="添加分类" v-model="dialogAddInventory" :close-on-click-modal="false">
      <el-form ref="formInventory" :model="formInventory" label-width="100px" :rules="ruleFormInventory">
        <el-row :gutter="10">
          <!-- <el-col :span="11">
            <el-form-item label="分类等级" prop="InventoryClassGrade">
              <el-select v-model="formInventory.InventoryClassGrade" filterable v-on:change="SelectGrade()">
                <el-option v-for="(item,index) in InventoryClassGrade" :key="index" :value="item.value" :label="item.label">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="11">
            <el-form-item label="父类">
              <el-select v-model="formInventory.ParentId" filterable>
                <el-option v-for="(item,index) in formInventory.ParentList?formInventory.ParentList:[]" :key="index" :value="item.InventoryClassId" :label="item.InventoryClassName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="11">
            <el-form-item label="编码" prop="InventoryClassCode">
              <el-input v-model="formInventory.InventoryClassCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="名称" prop="InventoryClassName">
              <el-input v-model="formInventory.InventoryClassName">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="22">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') ">
              <el-input type="textarea" autosize v-model="formInventory.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveInventory" v-loading="edit_loading1" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogAddInventory = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import bus from '@/assets/js/bus'
export default {
  name: 'InventorySet',
  data() {
    return {
      suffix: 'BAS.Inventory.',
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
      IsBatchDisabled: false,
      loading: false,
      submitUrl: "",
      activeName: "prop",
      ImageUrl: "",
      edit_loading: false,
      name: "",
      formData: {
        InventoryPropItem: [],
        InventoryGtin: [],
        InventoryPackSpec: [],
        InventoryTypeId: "",
        ShelfLifeDays: 0,
        GrossWeight: 0,
        NetWeight: 0,
        Depth: 0,
        Width: 0,
        Height: 0,
        Brand: "",
        Origin: "",
        EAN: "",
        InventoryBrand: "",
        InventoryOrigin: "",
        InventoryExtCode: "",
        InventoryModelNo: "",
        GTIN: "",
        UPC: "",
        LeadTime: 0,
        LockingTime: 0,
        IsWarning: false,
        EarlyWarningDays: 0,
        Memo: ""
      },
      ruleForm: {
        InventoryClassId: [{ required: true, message: '请选择分类', trigger: 'change' }],
        InventoryCode: [{ required: true, message: '请填写编码', trigger: 'change' }],
        InventoryName: [{ required: true, message: '请填写名称', trigger: 'change' }],
        UnitGroupId: [{ required: true, message: '请选择单位组', trigger: 'change' }],
        MainUnitId: [{ required: true, message: '请选择单位', trigger: 'change' }],
        StockUnitId: [{ required: true, message: '请选择库存单位', trigger: 'change' }],
        StartDate: [{ required: true, message: '请选择启用日期', trigger: 'change' }],
        EndDate: [{ required: true, message: '请选择停用日期', trigger: 'change' }],

        InventoryTypeId: [
          { required: true, message: "请选择存货类型", trigger: "change" }
        ],
        LotMode: [{ required: true, message: '请选择批次模式', trigger: 'change' }],
      },
      ruleFormSpec: {
        PackLevel: [{ required: true, message: '请填写等级', trigger: 'change' }],
        PackUnit: [{ required: true, message: '请选择单位', trigger: 'change' }],
      },
      InventoryClassList: [],
      UnitGroupList: [],
      UnitList: [],
      WarehouseList: [],
      PositionList: [],
      dialogPackSpecAddVisible: false,
      PackSpec: {},
      InventoryClassGrade: [],
      canEdit: false,
      ColorGroupList: [],
      ColorList: [],
      InventoryTypeList: [],
      loadingTab1: false,
      activeNameType: "first",
      filterInventoryTypeId: "",
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      PackLevelList: [],
      LotModeList: [],
      GtinTypeList: [],
      ParentList: []
    }
  },
  created() { },
  mounted() {
    this.formData.StartDate = this.$moment().format("YYYY-MM-DD");
    this.formData.EndDate = "9999-12-31";
    this.InitInventoryClass()
    // this.InitInventoryClassGrade();
    this.InitPackLevel()
    this.InitLotMode()
    this.InitGtinType()
    // this.InitColorGroup()
    if (this.$route.query.id) {
      if (this.$route.query.show) {
        this.canEdit = false
        this.name = "查看"
      } else {
        this.canEdit = true
        this.name = "编辑"

      }
      this.formData.InventoryId = this.$route.query.id
      this.getDetail()
      this.InitUnitGroup()
      this.getInventoryTypes()
    } else {
      this.canEdit = true
      // this.InitWarehouse();
      this.name = "新增"
      if (this.$route.query.InventoryClassId) {
        this.formData.InventoryClassId = parseInt(this.$route.query.InventoryClassId)
      }
      this.InitUnitGroup().then(() => {
        if (this.UnitGroupList.length == 1) {
          this.formData.UnitGroupId = this.UnitGroupList[0].UnitGroupId
          this.InitUnit().then(() => {
            if (this.UnitList.length == 1) {
              this.formData.MainUnitId = this.UnitList[0].UnitId
              this.formData.StockUnitId = this.UnitList[0].UnitId
            }
          })
        }
      })

      this.getInventoryTypes().then(() => {
        if (this.InventoryTypeList.length == 1) {
          this.formData.InventoryTypeId = this.InventoryTypeList[0].InventoryTypeId
        }
      })
    }
  },
  methods: {
    getPackUnit(row) {
      let arr = this.UnitList.filter(a => { return a.UnitId == row.PackUnit })
      if (arr.length > 0) {
        return arr[0].UnitName
      }
    },
    InitPackLevel() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "InventoryPackLevel" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.PackLevelList = result
          this.PackLevelList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
          this.PackLevelList = [{ Key: 1, Description: "一级" }, { Key: 2, Description: "二级" }]
        }
      });
    },
    InitLotMode() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "InventoryLotMode" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.LotModeList = result
          this.LotModeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    InitGtinType() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "InventoryGtinType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.GtinTypeList = result
          this.GtinTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    changeInventoryType() {
      if (this.filterInventoryTypeId != this.formData.InventoryTypeId) {
        this.formData.InventoryPropItem = []
      }
      let arr = this.InventoryTypeList.filter(a => { return a.InventoryTypeId == this.formData.InventoryTypeId })
      if (arr.length > 0) {
        let tmpl = arr[0].InventoryPropTmpl
        if (!tmpl) {
          return
        }
        tmpl.forEach(item => {
          item.PropValue = ""
        })
        this.formData.InventoryPropItem = tmpl
      }
    },
    //设备类型
    getInventoryTypes() {
      return new Promise(resolve => {
        this.$http.post("/api/MasterData/GetInventoryTypeList", "{}").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.InventoryTypeList = result;
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        })
      })
    },
    //设备属性
    getInventoryPropItem(filterInventoryTypeId) {
      return new Promise(resolve => {
        if (!filterInventoryTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "InventoryTypeId",
          FieldValues: [filterInventoryTypeId],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/InventoryPropTmpl/GetInventoryProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            result.forEach(item => {
              item.DataSourceType = item.InventoryPropTemplate ? item.InventoryPropTemplate.DataSourceType : ""
              item.ValueType = item.InventoryPropTemplate ? item.InventoryPropTemplate.ValueType : ""
              item.IsKey = item.InventoryPropTemplate ? item.InventoryPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },
    changeHasShelfLife() {
      if (this.formData.HasShelfLife && this.formData.ShelfLifeDays == 0) {
        this.formData.ShelfLifeDays = 1
      }
    },
    imgUploadUrl() { },
    ChangeHasPackSpec() { },
    refreshPage() {
      this.$refs.form.resetFields()
      this.formData = {
        InventoryPropItem: [],
        InventoryGtin: [],
        InventoryPackSpec: [],
        InventoryTypeId: "",
        ShelfLifeDays: 0,
        GrossWeight: 0,
        NetWeight: 0,
        Depth: 0,
        Width: 0,
        Height: 0,
        Brand: "",
        Origin: "",
        EAN: "",
        InventoryBrand: "",
        InventoryOrigin: "",
        InventoryExtCode: "",
        InventoryModelNo: "",
        GTIN: "",
        UPC: "",
        LeadTime: 0,
        LockingTime: 0,
      }
      this.formData.IsOutsourcing = false
      this.formData.IsSelf = false
      this.formData.IsHalf = false
      this.formData.IsPurchase = false
      this.formData.IsSale = false
      this.formData.HasBatch = false
      this.formData.IsFIFO = false
      this.formData.HasExpDate = false
      this.formData.IsInspection = false
      this.formData.HasSN = false
      this.formData.HasGtin = false
      this.formData.HasPackSpec = false
      this.formData.HasShelfLife = false
      this.formData.IsSelfDisabled = false
      this.formData.IsHalfDisabled = false
      this.formData.IsPurchaseDisabled = false
      this.formData.IsBatchDisabled = false
      this.formData.StartDate = this.$moment().format("YYYY-MM-DD");
      this.formData.EndDate = "9999-12-31";
      this.formData.IsWarning = false
      this.formData.EarlyWarningDays = 0
      this.submitUrl = ""
      this.ImageUrl = ""
      this.formData.InventoryImage = []
      this.activeName = "prop"
    },
    //分类等级
    InitInventoryClassGrade() {
      var doc = this;
      doc.ClassGrade = 1;
      doc.InventoryClassGrade.push({ 'value': 1, 'label': '1级' })
    },
    SelectGrade() {
      var doc = this;
      this.formInventory.ParentId = "";
      if (this.formInventory.InventoryClassGrade == "") {
        this.formInventory.ParentList = [];
        this.formInventory.IsEndpoint = false;
      } else {
        if (this.formInventory.InventoryClassGrade == parseInt(doc.ClassGrade)) {
          this.formInventory.IsEndpoint = true;
        } else {
          this.formInventory.IsEndpoint = false;
        }
        this.formInventory.ParentList = doc.InventoryClassList.filter(function (a) {
          return a.InventoryClassGrade < doc.formInventory.InventoryClassGrade
        })

      }
    },
    addInventory() {
      this.dialogAddInventory = true
      this.edit_loading1 = false
      this.$nextTick(function () {
        this.$refs.formInventory.resetFields()
        this.formInventory = {}
      })
    },
    changeCheckbox(type) {
      // if (type == "IsSelf" || type == "IsPurchase") {
      //   if (this.formData.IsSelf && this.formData.IsPurchase) {
      //     this.formData.IsHalf = true
      //     this.IsHalfDisabled = true
      //   } else {
      //     this.formData.IsHalf = false
      //     this.IsHalfDisabled = false
      //   }
      // }

      // if (type == "IsHalf" && this.formData.IsHalf) {
      //   this.formData.IsSelf = true
      //   this.formData.IsPurchase = true
      //   this.IsSelfDisabled = true
      //   this.IsPurchaseDisabled = true
      // } if (type == "IsHalf" && !this.formData.IsHalf) {
      //   this.formData.IsSelf = false
      //   this.formData.IsPurchase = false
      //   this.IsSelfDisabled = false
      //   this.IsPurchaseDisabled = false
      // }
      if (type == "IsFIFO" && this.formData.IsFIFO) {
        this.formData.HasBatch = true
        this.IsBatchDisabled = true
      } if (type == "IsFIFO" && !this.formData.IsFIFO) {
        this.IsBatchDisabled = false
      }
      if (type == "HasBatch" && !this.formData.HasBatch) {
        this.formData.IsFIFO = false
      }
    },
    changeDate0(val) {
      this.formData.StartDate = this.DateFormat(val)
    },
    changeDate1(val) {
      this.formData.EndDate = this.DateFormat(val)
    },
    //获取详情
    getDetail() {
      var doc = this;
      var url = '/api/MasterData/GetInventoryById';
      this.loading = true
      this.$http.get(url, { 'id': this.formData.InventoryId }).then(res => {
        this.loading = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          // this.filterInventoryTypeId = doc.formData.InventoryTypeId
          // let arr = this.InventoryTypeList.filter(a => { return a.InventoryTypeId == this.formData.InventoryTypeId })
          // if (arr.length > 0) {
          //   let tmpl = arr[0].InventoryPropTmpl
          //   tmpl.forEach(a => {
          //     a.PropId = parseInt(a.PropId)
          //     let obj = tmpl.find(b => {
          //       return a.PropId == b.PropId
          //     })
          //     if (obj) {
          //       a.IsKey = obj.IsKey
          //       a.DataSrcType = obj.DataSrcType
          //       a.ValueType = obj.ValueType
          //       a.PropDict = obj.PropDict
          //     }
          //   })
          //   doc.formData.InventoryPropItem.forEach(a => {
          //     a.PropId = parseInt(a.PropId)
          //     let obj = tmpl.find(b => {
          //       return a.PropId == b.PropId
          //     })
          //     if (obj) {
          //       a.IsKey = obj.IsKey
          //       a.DataSrcType = obj.DataSrcType
          //       a.ValueType = obj.ValueType
          //       a.PropDict = obj.PropDict
          //     }
          //   })
          // }
          if (this.formData.IsSelf && this.formData.IsPurchase) {
            this.formData.IsHalf = true
            this.IsHalfDisabled = true
          }
          doc.InitUnit(doc.formData.UnitGroupId);
          if (doc.formData.ColorGroupId) {
            doc.InitColor(doc.formData.ColorGroupId);
          }
          if (doc.formData.InventoryImage && doc.formData.InventoryImage.length > 0) {
            doc.submitUrl = doc.formData.InventoryImage[0].ServerPath;
            doc.ImageUrl = doc.$getPathByFile(doc.formData.InventoryImage[0])
          }

          // if (doc.formData.InventoryScheduleSetting.length > 0) {
          //   doc.formData.InventoryScheduleSetting.forEach(item => {
          //     if (item.InventoryScheduleSettingName == 'LeadTime') {
          //       doc.formData.LeadTime = parseFloat(item.ParamValue)
          //     }
          //     if (item.InventoryScheduleSettingName == 'LockingTime') {
          //       doc.formData.LockingTime = parseFloat(item.ParamValue)
          //     }
          //   })
          // }
          // if (doc.formData.HasShelfLife && doc.formData.InventoryExpirationWarning.length > 0) {
          //   doc.formData.IsWarning = doc.formData.InventoryExpirationWarning[0].IsWarning
          //   doc.formData.EarlyWarningDays = doc.formData.InventoryExpirationWarning[0].EarlyWarningDays
          // } else {
          //   doc.formData.IsWarning = false
          //   doc.formData.EarlyWarningDays = 0
          // }
          // doc.InitWarehouse().then(() => {
          //   for (let i = 0; i < doc.formData.InventoryWarehouse.length; i++) {
          //     var wh = doc.WarehouseList.filter(function (a) { return a.WarehouseId == doc.formData.InventoryWarehouse[i].WarehouseId });
          //     if (wh.length > 0) {
          //       doc.formData.InventoryWarehouse[i].HasPosition = wh[0].HasPosition;
          //     }
          //     doc.InitPosition(doc.formData.InventoryWarehouse[i].WarehouseId).then(() => {
          //       var position = doc.PositionList.filter(function (item) {
          //         return item.PositionId == doc.formData.InventoryWarehouse[i].InventoryPositions[0].PositionId;
          //       })
          //       if (position.length == 1) {
          //         doc.formData.InventoryWarehouse[i].PositionName = position[0].PositionName;
          //         doc.formData.InventoryWarehouse[i].PositionId = position[0].PositionId;
          //         doc.formData.InventoryWarehouse[i].PositionCode = position[0].PositionCode;
          //         doc.formData.InventoryWarehouse[i].Depth = position[0].Depth;
          //         doc.formData.InventoryWarehouse[i].Width = position[0].Width;
          //         doc.formData.InventoryWarehouse[i].Height = position[0].Height;
          //         doc.formData.InventoryWarehouse[i].Memo = position[0].Memo;
          //       }
          //       doc.formData.InventoryPosition = doc.formData.InventoryWarehouse
          //       if (i == doc.formData.InventoryWarehouse.length) {
          //         delete doc.formData.InventoryWarehouse

          //       }
          //     });

          //   }
          // });


        }
      });
    },
    //分类
    InitInventoryClass: function () {
      var doc = this;
      var url = '/api/MasterData/GetInventoryClassList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.InventoryClassList = JSON.parse(res.data).Collection;
        }
      });
    },
    //单位组
    InitUnitGroup: function () {
      var doc = this;
      var url = '/api/MasterData/GetUnitGroupList';
      var sortFilter = {};
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.UnitGroupList = JSON.parse(res.data).Collection;
            resolve()
          }
        }).catch(e => {
          resolve()
        });
      })
    },
    //单位
    InitUnit: function () {
      var doc = this;
      var url = '/api/MasterData/GetUnitList';
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: 'UnitGroupId', FieldValues: [doc.formData.UnitGroupId], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.UnitList = JSON.parse(res.data).Collection;
            resolve()
          }
        }).catch(e => {
          resolve()
        });
      });
    },
    //选择单位组
    SelectUnitGroup: function () {
      var doc = this;
      doc.formData.MainUnitId = "";
      doc.formData.StockUnitId = "";
      doc.$nextTick(function () {
        this.$refs.form.clearValidate()
      })
      if (doc.formData.UnitGroupId == "") {
        doc.UnitList = [];
      } else {
        doc.InitUnit().then(() => {
          if (doc.UnitList.length == 1) {
            doc.formData.MainUnitId = doc.UnitList[0].UnitId
            doc.formData.StockUnitId = doc.UnitList[0].UnitId
          }
        });
      }
    },
    //色号
    InitColor: function () {
      var doc = this;
      var url = '/api/Color/GetList';
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: 'ColorGroupId', FieldValues: [doc.formData.ColorGroupId], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.ColorList = JSON.parse(res.data).Collection;
        }
      });
    },
    //选择色号组
    SelectColorGroup: function () {
      var doc = this;
      doc.formData.ColorId = "";
      doc.$nextTick(function () {
        this.$refs.form.clearValidate()
      })
      if (doc.formData.ColorGroupId == "") {
        doc.ColorList = [];
      } else {
        doc.InitColor();
      }
    },
    //仓库
    InitWarehouse: function () {
      var doc = this;
      var url = '/api/Warehouse/GetList';
      var sortFilter = {};
      return new Promise(function (resolve, reject) {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          resolve()
          if (res.status == 200) {
            doc.WarehouseList = JSON.parse(res.data).Collection;
          }
        }).catch(e => {
          resolve()
        });
      })

    },

    //货位
    InitPosition: function (WarehouseId) {
      var doc = this;
      return new Promise(function (resolve, reject) {
        var url = '/api/Position/GetList';
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: 'WarehouseId', FieldValues: [WarehouseId], Operator: 'Equals' });
        sortFilter.filterConditions = filters;
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          resolve()
          if (res.status == 200) {
            doc.PositionList = JSON.parse(res.data).Collection;
          }
        }).catch(e => {
          resolve()
        });
      })

    },
    //选择仓库
    SelectWarehouse: function (data, index) {
      this.formData.InventoryPosition[index].PositionName = '';
      this.formData.InventoryPosition[index].PositionId = '';
      this.formData.InventoryPosition[index].PositionCode = '';
      this.formData.InventoryPosition[index].Depth = '';
      this.formData.InventoryPosition[index].Width = '';
      this.formData.InventoryPosition[index].Height = '';
      this.formData.InventoryPosition[index].Memo = '';
      var wh = this.WarehouseList.filter(function (a) { return a.WarehouseId == data });
      if (wh.length > 0) {
        this.formData.InventoryPosition[index].HasPosition = wh[0].HasPosition;
      }
      if (data == '') {
        this.PositionList = [];
      } else {
        this.InitPosition(data);
      }
    },
    //添加仓库货位
    addPosition() {
      var d = {
        WarehouseId: '',
        HasPosition: '',
        PositionCode: '',
        PositionId: '',
        PositionName: '',
        Depth: '',
        Width: '',
        Height: '',
        Memo: '',
      };
      this.formData.InventoryPosition = this.formData.InventoryPosition ? this.formData.InventoryPosition : []
      this.formData.InventoryPosition.push(d);

    },
    //删除仓库货位
    DeletePosition(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.InventoryPosition.splice(index, 1);
      });
    },
    //选择货位
    SelectPosition: function (data, index) {
      var list = this.formData.InventoryPosition.filter(function (a) {
        return a.PositionCode == data;
      });
      if (list.length == 2) {
        this.$message.warning(this.$t("UI.Msg_Inventory_PositionSelect"))
        this.formData.InventoryPosition.splice(index, 1);
        return;
      }
      var PositionCode = this.formData.InventoryPosition[index].PositionCode;
      var position = this.PositionList.filter(function (a) {
        return a.PositionCode == PositionCode;
      });
      this.formData.InventoryPosition[index].PositionName = position[0].PositionName;
      this.formData.InventoryPosition[index].PositionId = position[0].PositionId;
      this.formData.InventoryPosition[index].PositionCode = position[0].PositionCode;
      this.formData.InventoryPosition[index].Depth = position[0].Depth;
      this.formData.InventoryPosition[index].Width = position[0].Width;
      this.formData.InventoryPosition[index].Height = position[0].Height;
      this.formData.InventoryPosition[index].Memo = position[0].Memo;
    },
    //设置默认仓库货位
    changeDefaultPosition(e, index) {
      if (e) {
        this.formData.InventoryPosition.forEach(item => {
          item.IsDefault = false
        })
        this.formData.InventoryPosition[index].IsDefault = true
      } else {
        this.formData.InventoryPosition[index].IsDefault = false
      }

    },
    //新增安全库存

    addStockLimit() {
      var d = {
        WarehouseId: '',
        MinQuantity: 0,
        MaxQuantity: 0,
      };
      this.formData.InventoryStockLimit = this.formData.InventoryStockLimit ? this.formData.InventoryStockLimit : []
      this.formData.InventoryStockLimit.push(d);
    },
    //删除安全库存
    DeleteStockLimit(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.InventoryStockLimit.splice(index, 1);
      });
    },
    //新增Gtin
    AddGtin() {
      var d = {
        GtinCode: '',
        GtinType: '',
      };
      this.formData.InventoryGtin = this.formData.InventoryGtin ? this.formData.InventoryGtin : []
      this.formData.InventoryGtin.push(d);
    },
    //删除安全库存
    DeleteGtin(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.InventoryGtin.splice(index, 1);
      });
    },
    //添加包装规格
    AddPackSpecification() {
      this.dialogPackSpecAddVisible = true;
      this.PackSpec = {
        PackLevel: '',
        PackUnit: '',
        NetQty: 0,
        GrossQty: 0,
        Depth: 0,
        Width: 0,
        Height: 0,
        Memo: ''
      };
      this.$nextTick(function () {
        this.$refs['formSpec'].clearValidate()
      })
    },
    //编辑包装规格
    EditPackSpecification(index, rows) {
      this.dialogPackSpecAddVisible = true;
      this.PackSpec = JSON.parse(JSON.stringify(rows));
      this.PackSpec.index = index;
    },
    //删除包装规格
    DeletePackSpecification(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.InventoryPackSpc.splice(index, 1);
      });
    },
    //保存包装规格
    addPackSpecSubmit() {
      this.$refs['formSpec'].validate(valid => {
        if (valid) {
          this.dialogPackSpecAddVisible = false;
          this.formData.InventoryPackSpc = this.formData.InventoryPackSpc ? this.formData.InventoryPackSpc : []
          if (this.PackSpec.index || this.PackSpec.index == 0) {
            this.formData.InventoryPackSpc[this.PackSpec.index] = this.PackSpec
          } else {
            this.formData.InventoryPackSpc.push(this.PackSpec);

          }
        }
      })
    },
    //选择分类
    selectInventoryClass(classid) {
      var doc = this;
      if (classid) {
        var InvertoryClassList = this.InventoryClassList.filter(function (a) {
          return a.InventoryClassId == classid;
        });
        if (InvertoryClassList[0].InventoryClassName == "产成品") {
          doc.formData.IsSelf = true;
          doc.formData.IsPurchase = false;
          doc.formData.IsHalf = false
          doc.IsSelfDisabled = false
          doc.IsHalfDisabled = false
          doc.IsPurchaseDisabled = false
        }
        if (InvertoryClassList[0].InventoryClassName == "半成品") {
          doc.formData.IsSelf = true;
          doc.formData.IsHalf = false;
          doc.IsSelfDisabled = false
          doc.IsPurchaseDisabled = false
          doc.formData.IsPurchase = true;
        }
        if (InvertoryClassList[0].InventoryClassName == "原材料") {
          doc.formData.IsSelf = false;
          doc.formData.IsHalf = false;
          doc.formData.IsPurchase = true;
          doc.IsSelfDisabled = false
          doc.IsPurchaseDisabled = false
          doc.IsHalfDisabled = false
        }
      }

    },
    guid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
          v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    },

    //删除图片
    handleRemove() {
      let list = [this.submitUrl]
      this.submitUrl = ""
      this.ImageUrl = ""
    },
    //上传图片
    onChange(file, fileList) {
      this.$uploadAttachment(file, "inventory").then(res => {
        this.submitUrl = res
        this.formData.InventoryImage = [{
          FileName: file.raw.name,
          FileType: '.' + file.raw.name.split('.')[1],
          FileSize: file.raw.size,
          FileHash: "",
          ServerFileName: file.raw.name,
          ServerPath: res,
          UploadUserId: this.$store.state.UserId,
          UploadDateTime: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
          OrderTypeId: 5010,
          Memo: ""
        }]
        this.ImageUrl = this.$getPathByServerPath(this.submitUrl)
      }).catch(() => {
        this.$message.error("上传失败，请重新上传");
      })
    },
    //保存
    save() {


      this.$refs['form'].validate(valid => {
        if (valid) {
          var doc = this; let arr = this.formData.InventoryCode.split("")
          if (arr.indexOf(" ") > -1) {
            this.$message.warning('编码不能包含空格')
            return
          }
          // let arr_inventoryWarehouse = []
          // if (this.formData.InventoryPosition) {
          //   this.formData.InventoryPosition.forEach(item => {
          //     let obj = {
          //       WarehouseId: item.WarehouseId,
          //       IsDefault: item.IsDefault ? item.IsDefault : false,
          //       InventoryPositions: []
          //     }
          //     if (item.PositionId) {
          //       let obj1 = {
          //         InventoryPositionId: item.InventoryPositionId ? item.InventoryPositionId : 0,
          //         PositionId: item.PositionId ? item.PositionId : "",
          //         PositionCode: item.PositionCode,
          //         PositionName: item.PositionName,
          //         IsDefault: item.IsDefault ? item.IsDefault : false
          //       }
          //       obj.InventoryPositions.push(obj1)
          //     }
          //     arr_inventoryWarehouse.push(obj)
          //   })
          // }
          // this.formData.InventoryWarehouse = arr_inventoryWarehouse

          // for (let i = 0; i < this.formData.InventoryPropItem.length; i++) {
          //   if (this.formData.InventoryPropItem[i].IsKey && this.formData.InventoryPropItem[i].InventoryPropValue == "") {
          //     this.$message.warning("存货属性第" + (i + 1) + "行属性值不能为空")
          //     return
          //   }
          // }
          if (this.formData.HasGtin) {
            for (let i = 0; i < this.formData.InventoryGtin.length; i++) {
              if (this.formData.InventoryGtin[i].GtinType && this.formData.InventoryGtin[i].GtinType == "") {
                this.$message.warning("Gtin第" + (i + 1) + "行,类型不能为空")
                return
              }
            }
          } else {
            this.formData.InventoryGtin = []
          }
          if (!this.formData.HasPackSpec) {
            this.formData.InventoryPackSpec = []
          }
          doc.formData.InventoryTypeId = 1
          var url = doc.formData.InventoryId ? '/api/MasterData/UpdateInventory' : '/api/MasterData/CreateInventory';
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              bus.$emit('update-inventory', doc.formData.InventoryClassId)
              bus.$emit('refreshAllInventory')
              if (doc.name == "新增") {
                doc.refreshPage()
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"))
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          });
        }
      })
    },
    //保存分类
    saveInventory() {

      let doc = this
      this.$refs['formInventory'].validate(valid => {
        if (valid) {
          if (this.formInventory.ParentId == "" || !this.formInventory.ParentId) {
            this.formInventory.ParentId = 0
          }
          var url = '/api/MasterData/CreateInventoryClass';
          if (this.edit_loading1) {
            return
          }
          this.edit_loading1 = true
          this.$http.post(url, JSON.stringify(this.formInventory)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"))
              bus.$emit('update-inventoryclass', '')
              doc.dialogAddInventory = false;
              doc.InitInventoryClass();
            }
            else {
              doc.edit_loading1 = false
              doc.$message.error(doc.resMessage(res))
            }
          });
        }
      })
    }

  },
}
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
</style>

