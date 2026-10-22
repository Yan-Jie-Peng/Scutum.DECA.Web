<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="Bom" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style='margin-right:10px;display: flex;align-items: center;'>
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem checkItem100">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem checkItem200">{{ $t('UI.审核') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem checkItem300">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem checkItem500">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :filters="InventoryFilters"></inventory-select>
          </div>
          <!-- <div class="t-search-out1">
            <el-input v-model="searchData.BomCode" :placeholder="$t('UI.配方编码')" clearable />
          </div> -->
          <div class="t-search-out1">
            <el-input v-model="searchData.BomName" :placeholder="$t('UI.配方名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.BomVersion" :placeholder="$t('UI.版本')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">
            {{ $t("UI.添加") }}
          </el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <div
                v-if="col.cellType === 'bomStatus'"
                :class="'tag-' + row.BomStatus"
                style="display: inline-block;"
              >{{ getBomStatusText(row.BomStatus) }}</div>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" >{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="OptVisiable(row)" @click="showOpt($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.替代料')}}</el-button> -->
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.BomId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.BomId)" :disabled="DisabledBtn(suffix+'UnAudit')">
                    {{$t('UI.撤审')}}</el-button>
                  <el-button text class="main-operation-button" v-show="PublishVisiable(row)" @click="publish(row.BomId)" :disabled="DisabledBtn(suffix+'Release')">
                    {{$t('UI.发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnPublishVisiable(row)" @click="unpublish(row.BomId)" :disabled="DisabledBtn(suffix+'UnRelease')">
                    {{$t('UI.撤销发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete(row.BomId)" :disabled="DisabledBtn(suffix+'Obsolete')">
                    {{$t('UI.废止')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <!-- <el-button text  class="main-operation-button"  v-show="DefaultVisiable(row)" @click="DefaultRow($index, row)" v-has="suffix+'default'">
                    {{$t('UI.设置默认')}}</el-button> -->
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

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId" :disabled="!canEdit">
              <!-- <el-input :placeholder="$t('UI.请选择')" v-model="formData.ProductName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct(-1)" icon="el-icon-search"></el-button>
                </template>
              </el-input> -->
              <inventory-select :disabled="!canEdit" v-model="formData.ProductId" :filters="InventoryFilters" :name="formData.ProductCode" :placeholder="$t('UI.请选择')" @change="val=>{formData.ProductCode=val.InventoryCode;formData.ProductName=val.InventoryName;formData.UnitName=val.MainUnitName}"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品名称') + ':'" prop="ProductName">
              <el-input placeholder="" v-model="formData.ProductName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单位') + ':'" prop="UnitName">
              <el-input v-model="formData.UnitName" disabled></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item :label="$t('UI.配方编码') + ':'" prop="BomCode">
              <el-input v-model="formData.BomCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="8">
            <el-form-item :label="$t('UI.配方名称') + ':'" prop="BomName">
              <el-input v-model="formData.BomName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设计编号') + ':'" prop="BomDesignNo">
              <el-input v-model="formData.BomDesignNo" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.版本') + ':'" prop="BomVersion">
              <el-input v-model="formData.BomVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeNameDtl">
        <el-tab-pane :label="$t('UI.物料清单明细')" name="detail">
          <el-table :data="formData.BomComponent" ref="demoTable" :empty-text="$t('UI.没有数据')" row-key="Id" :expand-row-keys="expandKeys" :cell-class-name="cellClassName" :max-height="$store.state.maxTableHeight-270">
            <!-- <el-table-column type="expand">
              <template #default="props">
                <el-table :data="props.row.BomOpt" border class="table" ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column :label="$t('UI.物料编码')" prop="MaterialCode"> </el-table-column>
                  <el-table-column :label="$t('UI.物料名称')" prop="MaterialName"> </el-table-column>
                  <el-table-column :label="$t('UI.分子')" prop="NQuantity"> </el-table-column>
                  <el-table-column :label="$t('UI.分母')" prop="DQuantity"> </el-table-column>
                  <el-table-column :label="$t('UI.单位')" prop="UnitName"> </el-table-column>
                  <el-table-column :label="$t('UI.误差控制')" prop="ToleranceCtl">
                    <template #default="{row}">
                      {{ getToleranceCtlType(row) }}
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.上限')" prop="UpperLimit"> </el-table-column>
                  <el-table-column :label="$t('UI.下限')" prop="LowerLimit"> </el-table-column>
                  <el-table-column :label="$t('UI.损耗率')" prop="WastageRate"> </el-table-column>
                  <el-table-column :label="$t('UI.备注')" prop="Memo" header-align="center"> </el-table-column>
                  <el-table-column :label="$t('UI.操作')" align="center" width="120" fixed="right" v-if="canEdit||canOpt">
                    <template #default="{$index,row}">
                      <div class="table-set-btn">
                        <el-button text @click="editOpt($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                        <el-button text @click="deleteOpt($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </template>
            </el-table-column> -->
            <el-table-column :label="$t('UI.物料')" width="160">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.物料') }}</span>
                </div>
              </template>
              <template #default="scope">
                <!-- <newOptionList :ref="'listSelect'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.InventoryId" :filterable="true" :optionData="InventoryList2" value="InventoryId" :inputArray="InventoryLabelList" :labelArray="InventoryLabelList" listPosition="right" :loading="loadingInventory2" @changeSelect="InventoryId=>{scope.row.InventoryId=InventoryId}" :placeholder="$t('UI.请输入产品编码或名称')" :showNumber="100"></newOptionList> -->
                <!-- <el-input :placeholder="$t('UI.请选择')" v-model="scope.row.MaterialCode" readonly :disabled="!canEdit">
                  <template #append>
                    <el-button @click="showProduct(scope.$index,'BomComponent')" icon="el-icon-search"></el-button>
                  </template>
                </el-input> -->
                <div style="height: 28px;">
                  <inventory-select v-model="scope.row.MaterialId" :name="scope.row.MaterialCode" :filters="InventoryFilters1" :placeholder="$t('UI.请选择')" :disabled="!canEdit" @change="val => { scope.row.MaterialCode=val.InventoryCode; scope.row.MaterialName = val.InventoryName; scope.row.UnitName=val.MainUnitName}"></inventory-select>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.物料名称')" width="160">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.物料名称') }}</span>
              </template>
              <template #default="scope">
                <el-input v-model="scope.row.MaterialName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.单位')">
              <template #default="scope">
                <el-input v-model="scope.row.UnitName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.分子')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.分子') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.NQuantity" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.分母')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.分母') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.DQuantity" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.误差控制')" width="140">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.误差控制') }}</span>
              </template>
              <template #default="scope">
                <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ToleranceCtl" clearable :disabled="!canEdit">
                  <el-option v-for="(item) in ToleranceCtlTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.上限')">
              <template #header>
                <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
                <span>{{ $t('UI.上限') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.UpperLimit" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.下限')">
              <template #header>
                <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
                <span>{{ $t('UI.下限') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.LowerLimit" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.损耗率')">
              <template #header>
                <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
                <span>{{ $t('UI.损耗率') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.WastageRate" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <!-- <el-table-column :label="$t('UI.关键物料')">
              <template #default="scope">
                <el-switch v-model="scope.row.IsKeyMaterial" :disabled="!canEdit"></el-switch>
              </template>
            </el-table-column> -->
            <!-- <el-table-column :label="$t('UI.备注')">
              <template #default="scope">
                <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                </el-input>
              </template>
            </el-table-column> -->
            <el-table-column align="center" width="100" fixed="right" v-if="canEdit||canOpt">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addDetail()" v-if="!canOpt"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <!-- <el-tooltip :content="$t('UI.替代料')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-connection" @click="handleOpt(scope.$index, scope.row)" v-if="canOpt||(formData.BomId&&scope.row.BomComponentId)"></el-button>
                </el-tooltip> -->
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)" v-if="!canOpt"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.联副产品')" name="output">
          <el-table :data="formData.BomOutput" ref="demoTable" :empty-text="$t('UI.没有数据')" :max-height="$store.state.maxTableHeight-270">
            <el-table-column :label="$t('UI.产品')" width="160">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.产品') }}</span>
                </div>
              </template>
              <template #default="scope">
                <!-- <el-input :placeholder="$t('UI.请选择')" v-model="scope.row.ProductName" readonly :disabled="!canEdit">
                  <template #append>
                    <el-button @click="showProduct(scope.$index,'BomOutput')" icon="el-icon-search"></el-button>
                  </template>
                </el-input> -->
                <inventory-select :disabled="!canEdit" v-model="scope.row.ProductId" :filters="InventoryFilters" :name="scope.row.ProductCode" :placeholder="$t('UI.请选择')" @change="val=>{scope.row.ProductCode=val.InventoryCode;scope.row.ProductName=val.InventoryName;scope.row.UnitName=val.MainUnitName}"></inventory-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.产品名称')" width="160">
              <template #default="scope">
                <el-input v-model="scope.row.ProductName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.单位')">
              <template #default="scope">
                <el-input v-model="scope.row.UnitName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.产品类型')" width="110">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.产品类型') }}</span>
              </template>
              <template #default="scope">
                <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ProductType" clearable :disabled="!canEdit">
                  <el-option v-for="(item) in ProductTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.分子')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.分子') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :precision="0" :controls="false" v-model="scope.row.NQuantity" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.分母')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.分母') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.DQuantity" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.输出率下限')">
              <template #header>
                <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
                <span>{{ $t('UI.输出率下限') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.OutputRateMinus" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.输出率上限')">
              <template #header>
                <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
                <span>{{ $t('UI.输出率上限') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.OutputRatePlus" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.备注')">
              <template #default="scope">
                <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                </el-input>
              </template>
            </el-table-column>
            <el-table-column align="center" width="100" fixed="right" v-if="canEdit">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addOutput()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="deleteOutput(scope.$index, scope.row)"></el-button>
                </el-tooltip>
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

    <!--替代料-->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.替代料')" v-model="dialogOptVisible" :close-on-click-modal="false">
      <div class="border" style="margin-top: 10px">
        <el-form ref="formOpt" :model="formDataOpt" label-width="100px" :rules="ruleFormOpt">
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.物料') + ':'" prop="MaterialId">
                <el-input :placeholder="$t('UI.请选择')" v-model="formDataOpt.MaterialName" readonly>
                  <template #append>
                    <el-button @click="showProduct(-2)" icon="el-icon-search"></el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.分子') + ':'" prop="NQuantity">
                <el-input-number :min="0" :precision="0" :controls="false" v-model="formDataOpt.NQuantity" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.分母') + ':'" prop="DQuantity">
                <el-input-number :min="0" :controls="false" v-model="formDataOpt.DQuantity" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.单位') + ':'" prop="UnitName">
                <el-input v-model="formDataOpt.UnitName" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.误差控制') + ':'" prop="ToleranceCtl">
                <el-select :placeholder="$t('UI.请选择')" v-model="formDataOpt.ToleranceCtl" clearable :disabled="!canEdit">
                  <el-option v-for="(item) in ToleranceCtlTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.上限') + ':'" prop="UpperLimit">
                <el-input-number :min="0" :controls="false" v-model="formDataOpt.UpperLimit" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.下限') + ':'" prop="LowerLimit">
                <el-input-number :min="0" :controls="false" v-model="formDataOpt.LowerLimit" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.损耗率') + ':'" prop="WastageRate">
                <el-input-number :min="0" :controls="false" v-model="formDataOpt.WastageRate" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.备注') + ':'">
                <el-input type="textarea" autosize v-model="formDataOpt.Memo"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <!--@*明细列表*@-->
        <el-table :data="BomItemOpt" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="dialogOptVisible&&false">
          <el-table-column :label="$t('UI.物料')" width="250">
            <template #header>
              <div style="text-align:center">
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.物料') }}</span>
              </div>
            </template>
            <template #default="scope">
              <!-- <newOptionList :ref="'listSelect'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.InventoryId" :filterable="true" :optionData="InventoryList2" value="InventoryId" :inputArray="InventoryLabelList" :labelArray="InventoryLabelList" listPosition="right" :loading="loadingInventory2" @changeSelect="InventoryId=>{scope.row.InventoryId=InventoryId}" placeholder="$t('UI.请输入产品编码或名称')" :showNumber="100"></newOptionList> -->
              <el-input :placeholder="$t('UI.请选择')" v-model="scope.row.MaterialName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct(scope.$index,'BomItemOpt')" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.分子')">
            <template #header>
              <span style="color:#f56c6c;margin-right:4px">*</span>
              <span>{{ $t('UI.分子') }}</span>
            </template>
            <template #default="scope">
              <el-input-number :min="0" :precision="0" :controls="false" v-model="scope.row.NQuantity" :disabled="!canEdit">
              </el-input-number>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.分母')">
            <template #header>
              <span style="color:#f56c6c;margin-right:4px">*</span>
              <span>{{ $t('UI.分母') }}</span>
            </template>
            <template #default="scope">
              <el-input-number :min="0" :controls="false" v-model="scope.row.DQuantity" :disabled="!canEdit">
              </el-input-number>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.单位')">
            <template #default="scope">
              <el-input v-model="scope.row.UnitName" disabled></el-input>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.误差控制')" width="140">
            <template #header>
              <span style="color:#f56c6c;margin-right:4px">*</span>
              <span>{{ $t('UI.误差控制') }}</span>
            </template>
            <template #default="scope">
              <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ToleranceCtl" clearable :disabled="!canEdit">
                <el-option v-for="(item) in ToleranceCtlTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.上限')">
            <template #header>
              <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
              <span>{{ $t('UI.上限') }}</span>
            </template>
            <template #default="scope">
              <el-input-number :min="0" :controls="false" v-model="scope.row.UpperLimit" :disabled="!canEdit">
              </el-input-number>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.下限')">
            <template #header>
              <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
              <span>{{ $t('UI.下限') }}</span>
            </template>
            <template #default="scope">
              <el-input-number :min="0" :controls="false" v-model="scope.row.LowerLimit" :disabled="!canEdit">
              </el-input-number>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.损耗率')">
            <template #header>
              <!-- <span style="color:#f56c6c;margin-right:4px">*</span> -->
              <span>{{ $t('UI.损耗率') }}</span>
            </template>
            <template #default="scope">
              <el-input-number :min="0" :controls="false" v-model="scope.row.WastageRate" :disabled="!canEdit">
              </el-input-number>
            </template>
          </el-table-column>
            <!-- <el-table-column :label="$t('UI.关键物料')" >
              <template #default="scope">
                <el-switch v-model="scope.row.IsKeyMaterial" :disabled="!canEdit"></el-switch>
              </template>
            </el-table-column> -->
          <el-table-column :label="$t('UI.备注')">
            <template #default="scope">
              <el-input v-model="scope.row.Memo" :disabled="!canEdit">
              </el-input>
            </template>
          </el-table-column>
          <el-table-column width="60" fixed="right">
            <template #header>
              <el-tooltip :content="$t('UI.添加')" placement="right">
                <el-button circle icon="el-icon-plus" @click="addOpt()"></el-button>
              </el-tooltip>
            </template>
            <template #default="scope">
              <el-tooltip :content="$t('UI.删除')" placement="right">
                <el-button circle class="itemBtn" icon="el-icon-delete" @click="deleteOpt(scope.$index, scope.row)"></el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="submitOpt" :loading="edit_loadingO" v-if="canEdit||canOpt" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="dialogOptVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>
<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/bom'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: "Bom",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      InventoryFilters1: [{ FieldName: 'IsPurchase', FieldValues: [true], Operator: 'Equals' }],
      filters: [],
      indexMaterial: "",
      visibleInventory: false,
      loadingInventory: false,
      loadingInventory2: false,
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] "],
      suffix: 'BAS.Bom.',
      InventoryList: [],
      InventoryList2: [],
      CheckListList: ["100", "200", "300"],
      list: [],
      dialogSearch: {},
      activeNameDtl: "detail",
      canEdit: false, //是否可编辑
      loading: false,
      loading0: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "BomCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "BomName"
        },
        {
          label: this.$t('UI.版本'),
          value: "BomVersion"
        }
      ],
      ProductList: [],
      MemberID: "",
      edit_loading: false, //防止重复提交
      edit_loadingO: false,
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        optionValue: "BomCode",
        ProductId: "",
        ProductCode: "",
        BomCode: "",
        BomName: "",
        BomVersion: "",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        BomCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        BomName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        BomDesignNo: [
          { required: true, message: this.$t('UI.请填写设计编号'), trigger: "change" }
        ],
        BomVersion: [
          { required: true, message: this.$t('UI.请填写版本'), trigger: "change" }
        ],
      },
      ruleFormOpt: {
        MaterialId: [
          { required: true, message: this.$t('UI.请选择物料'), trigger: "change" }
        ],
        ToleranceCtl: [
          { required: true, message: this.$t('UI.请选择误差控制'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      formDataOpt: {},
      InventoryDialogList: [],
      InventorySelection: [],
      dialogInventoryVisible: false,
      moLoading: false,
      dialogType: "",
      CoproductList: [],
      ByproductList: [],
      typeInventory: "",
      ProductTypeList: [],
      dialogOptVisible: false,
      BomItemOpt: [],
      optIndex: "",
      canOpt: false,
      expandKeys: [],
      ToleranceCtlTypeList: []
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.InitInventoryList()
    this.InitIsPurchaseList()
    this.getProductTypeList()
    this.getToleranceCtlTypeList()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getBomStatusText(status) {
      if (status == '100' || status == 100) return this.$t('UI.新建')
      if (status == '200' || status == 200) return this.$t('UI.审核')
      if (status == '300' || status == 300) return this.$t('UI.发布')
      if (status == '500' || status == 500) return this.$t('UI.废止')
      return ''
    },
    getToleranceCtlType(row) {
      let arr = this.ToleranceCtlTypeList.filter(a => { return a.EnumValue == row.ToleranceCtl })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    cellClassName({ row, columnIndex }) {
      if (columnIndex === 0 && (row.BomOpt && row.BomOpt.length < 1 || row.BomItemOpt && row.BomItemOpt.length < 1)) {
        return 'displayCellIcon'
      }
      return ''
    },
    setInventory(val) {
      if (val && val.length > 0) {
        if (this.indexMaterial == -1) {
          let arr = this.formData.BomOutput.filter(a => { return a.ProductId == val[0].InventoryId })
          if (arr.length > 0) {
            this.$message.warning(this.$t('UI.产品不能与联副产品中的相同，请重新选择'))
            return
          }
          this.formData.ProductId = val[0].InventoryId
          this.formData.ProductCode = val[0].InventoryCode
          this.formData.ProductName = val[0].InventoryName
          this.formData.UnitName = val[0].MainUnitName
        } if (this.indexMaterial == -2) {
          this.formDataOpt.MaterialId = val[0].InventoryId
          this.formDataOpt.MaterialCode = val[0].InventoryCode
          this.formDataOpt.MaterialName = val[0].InventoryName
          this.formDataOpt.UnitName = val[0].MainUnitName
        } else {
          if (this.typeInventory == "BomComponent") {
            this.formData.BomComponent[this.indexMaterial].MaterialId = val[0].InventoryId
            this.formData.BomComponent[this.indexMaterial].MaterialCode = val[0].InventoryCode
            this.formData.BomComponent[this.indexMaterial].MaterialName = val[0].InventoryName
            this.formData.BomComponent[this.indexMaterial].UnitName = val[0].MainUnitName
          }
          if (this.typeInventory == "BomOutput") {
            if (val[0].InventoryId == this.formData.ProductId) {
              this.$message.warning(this.$t('UI.联副产品不能与产品相同'))
              return
            }
            let arr = this.formData.BomOutput.filter(a => { return a.ProductId == val[0].InventoryId })
            if (arr.length > 0) {
              this.$message.warning(this.$t('UI.该联副产品已添加，请重新选择'))
              return
            }
            this.formData.BomOutput[this.indexMaterial].ProductId = val[0].InventoryId
            this.formData.BomOutput[this.indexMaterial].ProductCode = val[0].InventoryCode
            this.formData.BomOutput[this.indexMaterial].ProductName = val[0].InventoryName
            this.formData.BomOutput[this.indexMaterial].UnitName = val[0].MainUnitName
          }
          if (this.typeInventory == "BomItemOpt") {
            this.BomItemOpt[this.indexMaterial].MaterialId = val[0].InventoryId
            this.BomItemOpt[this.indexMaterial].MaterialCode = val[0].InventoryCode
            this.BomItemOpt[this.indexMaterial].MaterialName = val[0].InventoryName
            this.BomItemOpt[this.indexMaterial].UnitName = val[0].MainUnitName
          }
        }
      }
    },
    showProduct(index, type) {
      if (index == -1 || type == "BomOutput") {
        this.filters = [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }]
      } else {
        this.filters = []
        // this.filters = [{ FieldName: 'IsPurchase', FieldValues: [true], Operator: 'Equals' }]
      }
      this.typeInventory = type
      this.indexMaterial = index
      this.visibleInventory = true
    },
    EditVisiable(row) {
      if (row.BomStatus == "100") return true;
      else return false;
    },
    OptVisiable(row) {
      if (row.BomStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.BomStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.BomStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.BomStatus == "200") return true;
      else return false;
    },
    PublishVisiable(row) {
      if (row.BomStatus == "200") return true;
      else return false;
    },
    UnPublishVisiable(row) {
      if (row.BomStatus == "300") return true;
      else return false;
    },
    ObsoleteVisiable(row) {
      if (row.BomStatus == "300") return true;
      else return false;
    },
    DefaultVisiable(row) {
      if (row.BomStatus == "300") return true;
      else return false;
    },
    getToleranceCtlTypeList() {
      var doc = this;
      var url = "/api/ProcessMgmt/GetToleranceCtlTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = res.data;
          this.ToleranceCtlTypeList = result
        }
      });
    },
    getProductTypeList() {
      var doc = this;
      var url = "/api/ProcessMgmt/GetProductTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = res.data;
          this.ProductTypeList = result
        }
      });
    },
    //产品
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          this.loadingInventory = false;
          if (res.status == 200) {
            doc.InventoryList = res.data.Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },

    //获取需要采购的物料信息
    InitIsPurchaseList: function () {
      this.loadingInventory2 = true;
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      this.loadingDialogInventory = true;
      return new Promise((resolve, reject) => {
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsPurchase", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          doc.loadingDialogInventory = false;
          if (res.status == 200) {
            this.loadingInventory2 = false;
            doc.InventoryList2 = res.data.Collection;
            resolve();
          }
        });
      });
    },
    remoteMethod(query) {
      if (query !== "") {
        this.loading0 = true;
        setTimeout(() => {
          this.loading0 = false;
        }, 200);
        this.list = this.InventoryList.filter((item) => {
          return (
            (
              item.InventoryCode +
              item.InventoryName
            )
              .toLowerCase()
              .indexOf(query.toLowerCase()) > -1
          );
        });
      } else {
        this.list = [];
      }
    },
    addOutput() {
      let d = {
        ProductId: "",
        ProductType: "",
        Memo: "",
      }
      this.formData.BomOutput.push(d)
    },
    deleteOutput(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.BomOutput.splice(index, 1);
      });
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.BomComponent.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        Id: this.guid(),
        MaterialId: "",
        Memo: "",
        BomItemOpt: []
      }
      this.formData.BomComponent.push(d)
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
    handleOpt(index, r) {
      this.dialogOptVisible = true
      this.edit_loadingO = false
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataOpt = {
          BomId: r.BomId,
          BomComponentId: r.BomComponentId,
          BomItemMaterialId: r.MaterialId,
          Memo: "",
        };
        this.$refs.formOpt.resetFields();
      });
      // this.optIndex = index
      // this.BomItemOpt = r.BomItemOpt
    },
    addOpt() {
      let d = {
        MaterialId: "",
        Memo: "",
      }
      this.BomItemOpt.push(d)
    },
    editOpt(index, row) {
      this.dialogOptVisible = true
      this.edit_loadingO = false
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataOpt = JSON.parse(JSON.stringify(row))
      });
    },
    deleteOpt(index, r) {
      var doc = this;
      // doc.$confirmMsg(function () {
      //   doc.BomItemOpt.splice(index, 1);
      // });
      doc.$confirmMsg(function () {
        var url = "/api/ProcessMgmt/DeleteBomOptByID";
        doc.$http.get(url, { id: r.BomOptId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getByID(doc.formData.BomId);
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    submitOpt() {
      this.$refs["formOpt"].validate(valid => {
        if (valid) {
          let doc = this;
          if (doc.formDataOpt.BomItemMaterialId == doc.formDataOpt.MaterialId) {
            this.$message.warning(this.$t('UI.替代料物料不能与明细物料相同'))
            return
          }
          let url1 = doc.formDataOpt.BomOptId
            ? "/api/ProcessMgmt/UpdateBomOpt"
            : "/api/ProcessMgmt/CreateBomOpt";
          if (this.edit_loadingO) {
            return
          }
          this.edit_loadingO = true
          this.$http.post(url1, JSON.stringify(this.formDataOpt)).then(res => {
            doc.edit_loadingO = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.dialogOptVisible = false;
              doc.getByID(doc.formData.BomId)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
      // if (this.BomItemOpt.length == 0) {
      //   this.$message.warning(this.$t('UI.请填写物料清单明细'))
      //   return
      // }
      // for (let i = 0; i < this.BomItemOpt.length; i++) {
      //   if (!this.BomItemOpt[i].MaterialId) {
      //     this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，物料不能为空'))
      //     return
      //   }
      //   if (!this.BomItemOpt[i].NQuantity) {
      //     this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，分子大于0'))
      //     return
      //   }
      //   if (!this.BomItemOpt[i].DQuantity) {
      //     this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，分母大于0'))
      //     return
      //   }
      // }
      // this.formData.BomComponent[this.optIndex].BomItemOpt = this.BomItemOpt
      // this.dialogOptVisible = false
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.CheckListList = ['100', '200', '300'];
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.BomCode = "";
      this.searchData.BomName = "";
      this.searchData.BomVersion = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.CheckListList = [];
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.BomCode = "";
      this.searchData.BomName = "";
      this.searchData.BomVersion = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "BomId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];

      if (
        this.searchData.QuickKeyword &&
        this.searchData.QuickKeyword !== ""
      ) {
      } else {
        // if (this.searchData.BomCode && this.searchData.BomCode != "") {
        //   filters.push({
        //     FieldName: "BomCode",
        //     FieldValues: [this.searchData.BomCode],
        //     Operator: "Contains"
        //   });
        // }
        if (this.searchData.BomName && this.searchData.BomName != "") {
          filters.push({
            FieldName: "BomName",
            FieldValues: [this.searchData.BomName],
            Operator: "Contains"
          });
        }
        if (this.searchData.BomVersion && this.searchData.BomVersion != "") {
          filters.push({
            FieldName: "BomVersion",
            FieldValues: [this.searchData.BomVersion],
            Operator: "Contains"
          });
        }
        if (this.searchData.ProductId && this.searchData.ProductId != "") {
          filters.push({
            FieldName: "ProductId",
            FieldValues: [this.searchData.ProductId],
            Operator: "Equals"
          });
        } else if (this.searchData.ProductCode && this.searchData.ProductCode != "") {
          filters.push({
            FieldName: "ProductCode",
            FieldValues: [this.searchData.ProductCode],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({ FieldName: "BomStatus", FieldValues: this.CheckListList, Operator: "Or" });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/ProcessMgmt/GetBomList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },

    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/ProcessMgmt/CheckBom";
        doc.$http
          .get(url, { id: val, userId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/ProcessMgmt/UnCheckBom";
        doc.$http
          .get(url, { id: val, userId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //发布
    publish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessMgmt/ReleaseBom";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //撤销发布
    unpublish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          let url = "/api/ProcessMgmt/UnReleaseBom";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.撤销发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //废止
    obsolete: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要废止吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessMgmt/ObsoleteBom";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(doc.$t('UI.废止') + doc.$t('UI.成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/ProcessMgmt/DeleteBomByID";
        doc.$http.get(url, { id: row.BomId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    // 编辑操作
    handleShow(index, row) {
      this.canEdit = false
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.查看');
      this.editVisible = true;
      this.edit_loading = false
      this.canOpt = false

      this.getByID(row.BomId)
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.canOpt = false

      this.getByID(row.BomId)
    },
    showOpt(index, row) {
      this.canEdit = false;
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.替代料');
      this.editVisible = true;
      this.edit_loading = false
      this.canOpt = true

      this.getByID(row.BomId)
    },
    getByID(BomId) {
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
      });
      this.$http.get("/api/ProcessMgmt/GetBomById?id=" + BomId).then(res => {
        if (res.status == 200) {
          let result = res.data
          this.formData = result
          let expand = []
          this.formData.BomComponent.forEach(item => {
            item.Id = this.guid()
            if (item.BomOpt && item.BomOpt.length > 0) {
              expand.push(item.Id)
            }
          })
          this.expandKeys = expand
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          if (this.formData.BomComponent.length == 0) {
            this.$message.warning(this.$t('UI.请填写物料清单明细'))
            return
          }
          let arr = this.formData.BomOutput.filter(a => { return a.ProductId == this.formData.ProductId })
          if (arr.length > 0) {
            this.$message.warning(this.$t('UI.产品不能与联副产品中的相同，请重新选择'))
            return
          }
          for (let i = 0; i < this.formData.BomComponent.length; i++) {
            if (!this.formData.BomComponent[i].MaterialId) {
              this.$message.warning(this.$t('UI.物料清单明细第') + (i + 1) + this.$t('UI.行，物料不能为空'))
              return
            }
            if (!this.formData.BomComponent[i].NQuantity) {
              this.$message.warning(this.$t('UI.物料清单明细第') + (i + 1) + this.$t('UI.行，分子大于0'))
              return
            }
            if (!this.formData.BomComponent[i].DQuantity) {
              this.$message.warning(this.$t('UI.物料清单明细第') + (i + 1) + this.$t('UI.行，分母大于0'))
              return
            }
            if (this.formData.BomComponent[i].ToleranceCtl === "" || this.formData.BomComponent[i].ToleranceCtl === null || this.formData.BomComponent[i].ToleranceCtl === undefined) {
              this.$message.warning(this.$t('UI.物料清单明细第') + (i + 1) + this.$t('UI.行，误差控制不能为空'))
              return
            }
          }
          for (let i = 0; i < this.formData.BomOutput.length; i++) {
            if (!this.formData.BomOutput[i].ProductId) {
              this.$message.warning(this.$t('UI.联副产品第') + (i + 1) + this.$t('UI.行，产品不能为空'))
              return
            }
            if (!this.formData.BomOutput[i].ProductType) {
              this.$message.warning(this.$t('UI.联副产品第') + (i + 1) + this.$t('UI.行，产品类型不能为空'))
              return
            }
            if (!this.formData.BomOutput[i].NQuantity) {
              this.$message.warning(this.$t('UI.联副产品第') + (i + 1) + this.$t('UI.行，分子大于0'))
              return
            }
            if (!this.formData.BomOutput[i].DQuantity) {
              this.$message.warning(this.$t('UI.联副产品第') + (i + 1) + this.$t('UI.行，分母大于0'))
              return
            }
          }
          let doc = this;
          let url1 = doc.formData.BomId
            ? "/api/ProcessMgmt/UpdateBom"
            : "/api/ProcessMgmt/CreateBom";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.formData.DesignedBy = this.$store.state.UserId
          this.formData.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          this.$http.post(url1, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.BomId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
                // doc.getByID(res.data);
              } else {
                doc.getData();
                // doc.getByID(this.formData.BomId);
              }
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.canOpt = false;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          BomComponent: [],
          BomOutput: [],
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
.row-tag::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 12px;
}
.row-tag >>> .el-tag__close {
  display: flex;
  align-items: center;
  justify-content: center;
}
.row-tag >>> .el-tag--small {
  font-size: 15px;
  margin-bottom: 4px;
}

.checkItem {
  margin-right: 10px;
}
.checkItem /deep/.el-checkbox__label {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: #fff !important;
  box-sizing: border-box;
  line-height: 23px;
  margin-left: 6px;
}
.checkItem100 /deep/.el-checkbox__label {
  background-color: #32ce7b;
}
.checkItem200 /deep/.el-checkbox__label {
  background-color: #445ff7;
}
.checkItem300 /deep/.el-checkbox__label {
  background-color: var(--color-status-purple);
}
.checkItem500 /deep/.el-checkbox__label {
  background-color: var(--color-status-gray);
}
.tag-100 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #32ce7b;
}
.tag-200 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #445ff7;
}
.tag-300 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-purple);
}
.tag-500 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-gray);
}
:deep(.displayCellIcon) .el-table__expand-icon {
  display: none;
}
</style>
