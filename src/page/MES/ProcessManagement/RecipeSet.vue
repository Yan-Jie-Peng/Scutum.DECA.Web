<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Recipe' }">{{ $t('UI.配方') }}</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <!-- <el-steps :active="active" finish-status="success" align-center>
        <el-step :title="$t('UI.基本信息')"></el-step>
        <el-step :title="$t('UI.单元程式')"></el-step>
        <el-step :title="$t('UI.步骤 3')"></el-step>
      </el-steps> -->
      <div :style="{'margin-top':'10px',height: $store.state.maxTableHeight+38+52-31-10+'px','overflow-y':'auto','overflow-x':'hidden'}">
        <div style="height:calc(100% - 1px);box-sizing:border-box">
          <el-form ref="form" :model="formDataR" label-width="100px" :rules="ruleFormR" v-loading="loading" style="height: 100%;">
            <el-row style="height:40px;line-height:40px;width:100%;font-size:14px;font-weight:bold;position:relative">{{ $t('UI.基本信息') }}<el-button class="save-btn" @click="saveEditR" :loading="edit_loadingR" v-if="canEdit" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存') }}</el-button>
            </el-row>
            <div style="width:400px;margin:20px auto" v-if="!formDataR.RecipeProcedureId">
              <el-col :span="24">
                <el-form-item :label="$t('UI.程式') + ':'" prop="ProcedureId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.ProcedureId" clearable :disabled="!canEdit">
                    <el-option v-for="item in ProcedureList" :key="item.ProcedureId" :value="item.ProcedureId" :label="item.ProcedureName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId" :disabled="!canEdit">
                  <el-input :placeholder="$t('UI.请选择')" v-model="formDataR.ProductName" readonly :disabled="!canEdit">
                    <template #append>
                      <el-button @click="showProduct()" icon="el-icon-search"></el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- <el-col :span="24">
                <el-form-item :label="$t('UI.物料清单') + ':'" prop="BomId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.BomId" clearable :disabled="!canEdit">
                    <el-option v-for="item in BomList" :key="item.BomId" :value="item.BomId" :label="item.BomName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.WorkCenterId" clearable :disabled="!canEdit" @change="selectWorkCenter()">
                    <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.工艺') + ':'" prop="ProcessId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.ProcessId" clearable :disabled="!canEdit">
                    <el-option v-for="item in ProcessList" :key="item.ProcessId" :value="item.ProcessId" :label="item.ProcessName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col> -->
              <el-col :span="24">
                <el-form-item :label="$t('UI.配方版本') + ':'" prop="RecipeVersion">
                  <el-input v-model="formDataR.RecipeVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
            </div>
            <el-row style="border-bottom: 1px solid #f0f0f0;width:100%" v-if="formDataR.RecipeProcedureId">
              <el-col :span="5">
                <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId" :disabled="!canEdit">
                  <el-input :placeholder="$t('UI.请选择')" v-model="formDataR.ProductName" readonly :disabled="!canEdit">
                    <template #append>
                      <el-button @click="showProduct()" icon="el-icon-search"></el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- <el-col :span="5">
                <el-form-item :label="$t('UI.物料清单') + ':'" prop="BomId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.BomId" clearable :disabled="!canEdit">
                    <el-option v-for="item in BomList" :key="item.BomId" :value="item.BomId" :label="item.BomName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.WorkCenterId" clearable :disabled="!canEdit" @change="selectWorkCenter()">
                    <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item :label="$t('UI.工艺') + ':'" prop="ProcessId" :disabled="!canEdit">
                  <el-select :placeholder="$t('UI.请选择')" v-model="formDataR.ProcessId" clearable :disabled="!canEdit">
                    <el-option v-for="item in ProcessList" :key="item.ProcessId" :value="item.ProcessId" :label="item.ProcessName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col> -->
              <el-col :span="4">
                <el-form-item :label="$t('UI.配方版本') + ':'" prop="RecipeVersion">
                  <el-input v-model="formDataR.RecipeVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-tabs style="width:600px;margin:20px auto" v-model="activeName">
              <el-tab-pane name="first" :label="$t('UI.参数')">
                <div class="border" style="margin-top: 10px;">
                  <el-table height="200" :data="formDataR.RecipeParamItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                    <el-table-column prop="ParamId" :label="$t('UI.参数')">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.参数值')">
                      <template #default="scope">
                        <el-input v-model="scope.row.ParamValue" :disabled="!canEdit"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="TagId" :label="$t('UI.点位')">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.TagId" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in TagList" :key="index" :value="item.TagId" :label="item.TagName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" fixed="right">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="right">
                          <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addParamR()"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <el-tooltip :content="$t('UI.删除')" placement="right">
                          <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteParamR(scope.$index, scope.row)"></el-button>
                        </el-tooltip>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
            </el-tabs>
            <el-row style="width:100%;height:calc(100% - 82px - 265px)" v-if="formDataR.RecipeProcedureId">
              <el-col :span="5" style="border-right: 1px solid #f0f0f0;padding:15px 15px 0 0">
                <div class="top-item-content" v-if="formDataR.RecipeProcedureId">{{ $t('UI.单元程式') }}<el-button class="tree-con-btn" size="small" @click.stop="handleAddN('UnitProcedure')" :disabled="DisabledBtn(suffix+'Add')" v-if="canEdit">{{ $t('UI.添加') }}</el-button>
                </div>
                <div :class="tabIndex==index?'tab-item tab-item-current':'tab-item'" v-for="item,index in TableProcessStageList" :key="index" @click="clickTab(item,index)">{{item.ProcessStageName}} </div>
              </el-col>
              <el-col :span="19" style="padding:0 0 0 15px">
                <el-tabs v-model="activeNameU">
                  <template v-for="(item,index) in TableWorkUnitList1" :key="index">
                    <el-tab-pane :name="'first'+index">
                      <template #label>
                        <span>{{item.WorkUnitName}}</span>
                        <span style="margin-left:20px">
                          <el-button text @click.stop="handleEditN('UnitProcedure',item)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')" v-if="canEdit"><i class="el-icon-edit-outline"></i></el-button>
                          <el-button text @click.stop="deleteRowN('UnitProcedure',item)" class="table-btn" :disabled="DisabledBtn(suffix+'Delete')" v-if="canEdit"><i class="el-icon-delete"></i></el-button>
                        </span>
                      </template>
                      <div class="top-item-content">{{ $t('UI.参数') }}</div>
                      <el-table height="200" :data="formDataR.RecipeParamItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                        <el-table-column prop="ParamName" :label="$t('UI.参数')">
                        </el-table-column>
                        <el-table-column prop="ParamValue" :label="$t('UI.参数值')">
                        </el-table-column>
                        <el-table-column prop="TagName" :label="$t('UI.点位')">
                        </el-table-column>
                      </el-table>
                      <!-- <div class="top-item-content">{{ $t('UI.操作') }}
                        <el-button class="tree-con-btn" size="small" @click.stop="handleAddN('Operation',item)" :disabled="DisabledBtn(suffix+'Add')" v-if="canEdit">{{ $t('UI.添加') }}</el-button>
                      </div>
                      <div class="tab-item1" v-for="itemo,indexo in item.RecipeOperation" :key="indexo">
                        <div style="display:flex; justify-content: space-between;margin-bottom:8px">
                          {{itemo.ProcessOperationName}}
                          <span>
                            <el-button text @click.stop="handleAddN('Phase',itemo,item)" class="table-btn" :disabled="DisabledBtn(suffix+'Add')" v-if="canEdit">{{ $t('UI.添加阶段') }}</el-button>
                            <el-button text @click.stop="handleEditN('Operation',itemo)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')" v-if="canEdit">{{ $t('UI.编辑操作') }}</el-button>
                            <el-button text @click.stop="deleteRowN('Operation',itemo)" class="table-btn" :disabled="DisabledBtn(suffix+'Delete')" v-if="canEdit">{{ $t('UI.删除操作') }}</el-button>
                          </span>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;">
                          <div class=" tab-item2" v-for="itemp,indexp in itemo.RecipePhase" :key="indexp">
                            <div style="width:calc(100% - 30px)">
                              <div>{{ $t('UI.工艺动作') }}：<span class="text-grey">{{itemp.ProcessActionName}}</span></div>
                              <div>{{ $t('UI.阶段') }}：<span class="text-grey">{{itemp.PhaseName}}</span></div>
                              <div>{{ $t('UI.物料') }}：<span class="text-grey">{{itemp.RecipeInputItem.map(a => { return a.MaterialName }).join(',')}}</span></div>
                            </div>
                            <div style="width:30px">
                              <div><el-button text @click.stop="handleEditN('Phase',itemp)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')" v-if="canEdit">{{ $t('UI.编辑') }}</el-button></div>
                              <div><el-button text @click.stop="deleteRowN('Phase',itemp)" class="table-btn" :disabled="DisabledBtn(suffix+'Delete')" v-if="canEdit">{{ $t('UI.删除') }}</el-button></div>
                            </div>
                          </div>
                        </div>
                      </div> -->
                    </el-tab-pane>
                  </template>
                </el-tabs>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>
    </div>

    <el-dialog :class="addType=='Phase'?'dialog-medium':'dialog-mini'" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10" v-if="addType=='UnitProcedure'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.工艺阶段') + ':'" prop="ProcessStageId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessStageId" clearable :disabled="!canEdit" @change="selectProcessStage()">
                <el-option v-for="item in ProcessStageList" :key="item.ProcessStageId" :value="item.ProcessStageId" :label="item.ProcessStageName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnitId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.WorkUnitId" clearable :disabled="!canEdit">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-tabs v-model="activeName">
            <el-tab-pane name="first" :label="$t('UI.参数')">
              <div class="border" style="margin-top: 10px;">
                <el-table :data="formData.RecipeParamItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                  <el-table-column prop="ParamId" :label="$t('UI.参数')">
                    <template #default="scope">
                      <el-select :disabled="!canEdit" v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')">
                        <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.参数值')">
                    <template #default="scope">
                      <el-input v-model="scope.row.ParamValue" :disabled="!canEdit"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column prop="TagId" :label="$t('UI.点位')">
                    <template #default="scope">
                      <el-select :disabled="!canEdit" v-model="scope.row.TagId" filterable clearable :placeholder="$t('UI.请选择')">
                        <el-option v-for="(item, index) in TagList" :key="index" :value="item.TagId" :label="item.TagName"></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="100" fixed="right">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加')" placement="right">
                        <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addParam()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteParam(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-row>
        <el-row :gutter="10" v-if="addType=='Operation'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.单元程式') + ':'" prop="RecipeUnitProcedureId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.RecipeUnitProcedureId" clearable :disabled="!canEdit">
                <el-option v-for="item in FormRecipeUnitProcedure" :key="item.RecipeUnitProcedureId" :value="item.RecipeUnitProcedureId" :label="item.ProcessStageName+' '+item.WorkUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工艺操作') + ':'" prop="ProcessOperationId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessOperationId" clearable :disabled="!canEdit">
                <el-option v-for="item in ProcessOperationList" :key="item.ProcessOperationId" :value="item.ProcessOperationId" :label="item.ProcessOperationName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="addType=='Phase'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.操作') + ':'" prop="RecipeOperationId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.RecipeOperationId" :disabled="!canEdit" @change="selectRecipeOperation()">
                <el-option v-for="item in FormRecipeOperation" :key="item.RecipeOperationId" :value="item.RecipeOperationId" :label="item.ProcessStageName+' '+item.WorkUnitName+' '+item.ProcessOperationName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工艺动作') + ':'" prop="ProcessActionId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessActionId" clearable :disabled="!canEdit" @change="selectProcessAction()">
                <el-option v-for="item in ProcessActionList" :key="item.ProcessActionId" :value="item.ProcessActionId" :label="item.ProcessActionName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.阶段') + ':'" prop="PhaseId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.PhaseId" clearable :disabled="!canEdit" @change="selectPhase()">
                <el-option v-for="item in PhaseList" :key="item.PhaseId" :value="item.PhaseId" :label="item.PhaseName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-tabs v-model="activeName">
              <el-tab-pane name="first" :label="$t('UI.物料')">
                <div class="border" style="margin-top: 10px;">
                  <el-table :data="formData.RecipeInputItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                    <el-table-column prop="MaterialId" :label="$t('UI.物料')" width="140px">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.MaterialId" filterable clearable :placeholder="$t('UI.请选择')" @change="selectMaterial(scope.row)">
                          <el-option v-for="(item, index) in MaterialList" :key="index" :value="item.MaterialId" :label="item.MaterialName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.分子')">
                      <template #default="scope">
                        <el-input-number :min="0" :precision="0" :controls="false" v-model="scope.row.NQuantity" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.分母')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.DQuantity" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.固定下限')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.FixedToleranceMinus" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.固定上限')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.FixedTolerancePlus" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.浮动下限')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.RatioToleranceMinus" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.浮动上限')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.RatioTolerancePlus" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.损耗率')">
                      <template #default="scope">
                        <el-input-number :min="0" :controls="false" v-model="scope.row.WastageRate" :disabled="!canEdit">
                        </el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.是否拆包')">
                      <template #default="scope">
                        <el-switch v-model="scope.row.IsSplitPack" :disabled="!canEdit"></el-switch>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.关键物料')">
                      <template #default="scope">
                        <el-switch v-model="scope.row.IsKeyMaterial" :disabled="!canEdit"></el-switch>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.备注')">
                      <template #default="scope">
                        <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                        </el-input>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" fixed="right">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="right">
                          <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addInput()"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <el-tooltip :content="$t('UI.删除')" placement="right">
                          <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteInput(scope.$index, scope.row)"></el-button>
                        </el-tooltip>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              <el-tab-pane name="second" :label="$t('UI.参数')">
                <div class="border" style="margin-top: 10px;">
                  <el-table :data="formData.RecipeParamItem" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                    <el-table-column prop="ParamId" :label="$t('UI.参数')">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.参数值')">
                      <template #default="scope">
                        <el-input v-model="scope.row.ParamValue" :disabled="!canEdit"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="TagId" :label="$t('UI.点位')">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.TagId" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in TagList" :key="index" :value="item.TagId" :label="item.TagName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" fixed="right">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="right">
                          <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addParam()"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <el-tooltip :content="$t('UI.删除')" placement="right">
                          <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteParam(scope.$index, scope.row)"></el-button>
                        </el-tooltip>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
            </el-tabs>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogInventory v-model:visible="visibleInventory" @setInventory="setInventory" :filters="filters"></dialogInventory>
  </div>
</template>

<script>
import bus from '@/assets/js/bus'
export default {
  name: 'RecipeSet',
  data() {
    return {
      filters: [],
      visibleInventory: false,
      suffix: 'PRC.Recipe.',
      loading: false,
      active: 0,
      edit_loading: false,
      edit_loadingR: false,
      name: "",
      formData: {},
      formDataR: { RecipeParamItem: [] },
      ruleFormR: {
        ProcedureId: [
          { required: true, message: this.$t('UI.请选择程式'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        BomId: [
          { required: true, message: this.$t('UI.请选择物料清单'), trigger: "change" }
        ],
        RecipeVersion: [
          { required: true, message: this.$t('UI.请填写配方版本'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        ProcessId: [
          { required: true, message: this.$t('UI.请选择工艺'), trigger: "change" }
        ],
      },
      ruleForm: {
        ProcessStageId: [
          { required: true, message: this.$t('UI.请选择工艺阶段'), trigger: "change" }
        ],
        WorkUnitId: [
          { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        ],
        ProcessOperationId: [
          { required: true, message: this.$t('UI.请选择工艺操作'), trigger: "change" }
        ],
        PhaseId: [
          { required: true, message: this.$t('UI.请选择阶段'), trigger: "change" }
        ],
        ProcessActionId: [
          { required: true, message: this.$t('UI.请选择工艺动作'), trigger: "change" }
        ],
        RecipeOperationId: [
          { required: true, message: this.$t('UI.请选择操作'), trigger: "change" }
        ],
        RecipeUnitProcedureId: [
          { required: true, message: this.$t('UI.请选择单元程式'), trigger: "change" }
        ],
      },
      canEdit: false,
      BomList: [],
      addType: "",
      WorkCenterList: [],
      WorkUnitList: [],
      ProcessList: [],
      ProcessStageList: [],
      ProcessOperationList: [],
      ProcessActionList: [],
      PhaseList: [],
      tabIndex: 0,
      tabIndexo: 0,
      RecipePhaseList: [],
      RecipeUnitProcedure: [],
      TableProcessStageList: [],
      TableWorkUnitList: [],
      FormRecipeUnitProcedure: [],
      FormRecipeOperation: [],
      activeName: "first",
      activeNameU: "first0",
      dialogName: "",
      editVisible: false,
      TableWorkUnitList1: []
    }
  },
  created() { },
  mounted() {
    if (this.$route.query.id) {
      if (this.$route.query.show) {
        this.canEdit = false
        this.name = this.$t('UI.查看')
      } else {
        this.canEdit = true
        this.name = this.$t('UI.编辑')

      }
      this.formDataR.RecipeProcedureId = this.$route.query.id
      this.getDetail()
    } else {
      this.canEdit = true
      this.name = this.$t('UI.新增')
    }
    // this.getWorkCenterList()
    // this.getProcess()
    this.getParamList()
  },
  methods: {
    //查询工序下的WorkUnit
    getTableWorkUnit() {
      this.TableWorkUnitList1 = []
      this.$nextTick(() => {
        let arr = []
        arr = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == this.TableProcessStageList[this.tabIndex].ProcessStageId })
        this.TableWorkUnitList1 = arr
        this.$forceUpdate()
      })
    },
    //查询工序下所有的操作
    // getTableRecipeOperation(ProcessStageId) {
    //   let OperationList = []
    //   let OperationIds = []
    //   let arr = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == ProcessStageId })
    //   arr.forEach(item => {
    //     item.RecipeOperation.forEach(item1 => {
    //       if (!OperationIds.includes(item1.ProcessOperationId)) {
    //         OperationIds.push(item1.ProcessOperationId)
    //         OperationList.push({ ProcessOperationId: item1.ProcessOperationId, ProcessOperationName: item1.ProcessOperationName })
    //       }
    //     })
    //   })
    //   return OperationList
    // },
    clickTab(item, index) {
      this.tabIndex = index
      this.activeNameU = "first0"
      this.getTableWorkUnit()
    },
    //添加
    handleAddN(type, item, item1) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.addType = type
      this.$forceUpdate();
      this.$nextTick(function () {
        if (type == 'UnitProcedure') {
          this.dialogName = this.$t('UI.新增配方单元程式');
          this.formData = {
            RecipeProcedureId: this.formDataR.RecipeProcedureId,
            Memo: ""
          }
          this.ProcessList = []
          this.ProcessStageList = []
          this.getProcessStageList(this.formDataR.ProcessId)
        }
        if (type == "Operation") {
          this.dialogName = this.$t('UI.新增配方操作');
          this.FormRecipeUnitProcedure = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == item.ProcessStageId })
          this.formData = {
            RecipeUnitProcedureId: item.RecipeUnitProcedureId,
            Memo: ""
          }
          this.ProcessOperationList = []
          this.getProcessOperationList(item.ProcessStageId)
        }
        if (type == "Phase") {
          this.dialogName = this.$t('UI.新增配方阶段');
          let arr = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == item1.ProcessStageId })
          let json = []
          arr.forEach(a1 => {
            let arr1 = a1.RecipeOperation.filter(a2 => { return a2.ProcessOperationId == item.ProcessOperationId })
            arr1.forEach(a2 => {
              a2.ProcessStageId = a1.ProcessStageId
              a2.ProcessStageName = a1.ProcessStageName
              a2.WorkUnitId = a1.WorkUnitId
              a2.WorkUnitCode = a1.WorkUnitCode
              a2.WorkUnitName = a1.WorkUnitName
            })
            json = json.concat(arr1)
          })
          this.FormRecipeOperation = json
          this.addType = "Phase"
          this.formData = {
            RecipeOperationId: "",
            Memo: "",
            RecipeParamItem: [],
            RecipeInputItem: []
          }
          if (this.FormRecipeOperation.length > 0) {
            this.formData.RecipeOperationId = this.FormRecipeOperation[0].RecipeOperationId
            this.getPhaseList(this.FormRecipeOperation[0].WorkUnitId)
          }
          this.ParamList = []
          this.TagList = []
          this.ProcessActionList = []
          this.PhaseList = []
          this.getMaterialList()
          this.getProcessActionList(item.ProcessOperationId)
          // this.getPhaseList(item.WorkUnitId)
        }
        this.$refs.formData.resetFields();
      });
    },
    handleEditN(type, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = type == "UnitProcedure" ? this.$t('UI.编辑配方单元程式') : type == "Operation" ? this.$t('UI.编辑配方操作') : type == "Phase" ? this.$t('UI.编辑配方阶段') : "";
      this.editVisible = true;
      this.edit_loading = false
      this.addType = type
      this.$nextTick(function () {
        this.formData = {}
        this.$refs.formData.resetFields();
        this.getByID(row, type)
      });
    },
    getByID(row, type) {
      let doc = this
      if (type == "Procedure") {
        this.$http.get("/api/ProcessMgmt/GetRecipeProcedureById?id=" + row.RecipeProcedureId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formDataR = result
            this.getBom(this.formDataR.ProductId)
            this.getProcess()
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "UnitProcedure") {
        this.$http.get("/api/ProcessMgmt/GetRecipeUnitProcedureById?id=" + row.RecipeUnitProcedureId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.getProcessStageList(this.formDataR.ProcessId).then(() => {
              this.getWorkUnitList()
            })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Operation") {
        this.$http.get("/api/RecipeOperation/getByID?id=" + row.RecipeOperationId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.ProcessOperationList = []
            this.getProcessOperationList(row.ProcessStageId)
            this.FormRecipeUnitProcedure = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == row.ProcessStageId })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Phase") {
        this.$http.get("/api/RecipePhase/getByID?id=" + row.RecipePhaseId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.getParamList()
            this.getTagList()
            this.getMaterialList()
            this.ProcessActionList = []
            this.PhaseList = []
            this.getProcessActionList(row.ProcessOperationId)
            this.getPhaseList(row.WorkUnitId)
            let arr = this.RecipeUnitProcedure.filter(a => { return a.ProcessStageId == row.ProcessStageId })
            let json = []
            arr.forEach(a1 => {
              let arr1 = a1.RecipeOperation.filter(a2 => { return a2.ProcessOperationId == row.ProcessOperationId })
              arr1.forEach(a2 => {
                a2.ProcessStageId = a1.ProcessStageId
                a2.ProcessStageName = a1.ProcessStageName
                a2.WorkUnitId = a1.WorkUnitId
                a2.WorkUnitCode = a1.WorkUnitCode
                a2.WorkUnitName = a1.WorkUnitName
              })
              json = json.concat(arr1)
            })
            this.FormRecipeOperation = json
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1
          if (this.addType == "UnitProcedure") {
            for (let i = 0; i < this.formData.RecipeParamItem.length; i++) {
              if (!this.formData.RecipeParamItem[i].ParamId) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数不能为空'))
                return
              }
              if (!this.formData.RecipeParamItem[i].ParamValue) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数值不能为空'))
                return
              }
              if (!this.formData.RecipeParamItem[i].TagId) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，点位不能为空'))
                return
              }
            }
            url1 = doc.formData.RecipeUnitProcedureId
              ? "/api/ProcessMgmt/UpdateRecipeUnitProcedure"
              : "/api/ProcessMgmt/CreateRecipeUnitProcedure";
          }
          if (this.addType == "Operation") {
            url1 = doc.formData.RecipeOperationId
              ? "/api/RecipeOperation/Update"
              : "/api/RecipeOperation/Create";
          }
          if (this.addType == "Phase") {
            for (let i = 0; i < this.formData.RecipeParamItem.length; i++) {
              if (!this.formData.RecipeParamItem[i].ParamId) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数不能为空'))
                return
              }
              if (!this.formData.RecipeParamItem[i].ParamValue) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数值不能为空'))
                return
              }
              if (!this.formData.RecipeParamItem[i].TagId) {
                this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，点位不能为空'))
                return
              }
            }
            for (let i = 0; i < this.formData.RecipeInputItem.length; i++) {
              if (!this.formData.RecipeInputItem[i].MaterialId) {
                this.$message.warning(this.$t('UI.配方投料第') + (i + 1) + this.$t('UI.行，物料不能为空'))
                return
              }
              if (!this.formData.RecipeInputItem[i].NQuantity) {
                this.$message.warning(this.$t('UI.配方投料第') + (i + 1) + this.$t('UI.行，分子大于0'))
                return
              }
              if (!this.formData.RecipeInputItem[i].DQuantity) {
                this.$message.warning(this.$t('UI.配方投料第') + (i + 1) + this.$t('UI.行，分母大于0'))
                return
              }
            }
            url1 = doc.formData.RecipePhaseId
              ? "/api/RecipePhase/Update"
              : "/api/RecipePhase/Create";
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getDetail()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    setInventory(val) {
      if (val && val.length > 0) {
        this.formDataR.ProductId = val[0].InventoryId
        this.formDataR.ProductName = val[0].InventoryName
      }
      // this.selectProduct(this.formDataR.ProductId)
    },
    showProduct() {
      this.filters = [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }]
      this.visibleInventory = true
    },
    selectProduct(val) {
      var doc = this
      this.formDataR.BomId = ""
      this.BomList = []
      this.formDataR.ProcessId = ""
      this.ProcessList = []
      this.getBom(val)
      this.getProcess()
    },
    getBom(val) {
      var doc = this
      var url = "/api/ProcessMgmt/GetBomList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProductId", FieldValues: [val], Operator: "Equals" });
      // filters.push({ FieldName: "BomStatus", FieldValues: ["200"], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.BomList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    selectWorkCenter() {
      // this.ProcessList = []
      // this.formDataR.ProcessId = ""
      // if (this.formDataR.WorkCenterId) {
      //   this.getProcess()
      // }
    },
    getProcess() {
      var sortFilter = {};
      var filters = [];
      // filters.push({ FieldName: "ProductId", FieldValues: [this.formDataR.ProductId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Process/GetProcessList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.ProcessList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
      // this.$http.get("/api/Process/GetByWorkCenterID?id=" + this.formData.WorkCenterId).then(res => {
      //   if (res.status == 200) {
      //     let result = JSON.parse(res.data)
      //     this.ProcessList = result
      //   } else {
      //     this.$message.error(doc.resMessage(res));
      //   }
      // })
    },
    selectProcessStage() {
      this.WorkUnitList = []
      this.formData.WorkUnitId = ""
      this.getWorkUnitList()
    },
    getWorkUnitList() {
      let arr = this.ProcessStageList.filter(a => { return a.ProcessStageId == this.formData.ProcessStageId })
      if (arr.length > 0) {
        this.WorkUnitList = arr[0].ProcessStageWorkUnit
      }
    },
    selectProcessAction() {
      this.formData.RecipeParamItem.forEach(item => {
        item.ParamId = ""
      })
      this.getParamList()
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
          var result = JSON.parse(res.data).Collection;
          this.ParamList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
      // let arr = this.ProcessActionList.filter(a => { return a.ProcessActionId == this.formData.ProcessActionId })
      // if (arr.length > 0) {
      //   this.ParamList = arr[0].ProcessParam
      // } else {
      //   this.ParamList = []
      // }
    },
    selectPhase() {
      this.formData.RecipeParamItem.forEach(item => {
        item.TagId = ""
      })
      if (this.formData.PhaseId) {
        this.getTagList()
      } else {
        this.TagList = []
      }
    },
    getTagList() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcedureModelType", FieldValues: [1040], Operator: "Equals" });
      filters.push({ FieldName: "ProcedureModelId", FieldValues: [this.formData.PhaseId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/ProcessMgmt/GetProcedureTagList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TagList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    selectMaterial(row) {
      let arr = this.MaterialList.filter(a => { return a.MaterialId == row.MaterialId })
      if (arr.length > 0) {
        row.NQuantity = arr[0].NQuantity
        row.DQuantity = arr[0].DQuantity
        row.FixedToleranceMinus = arr[0].FixedToleranceMinus
        row.FixedTolerancePlus = arr[0].FixedTolerancePlus
        row.RatioToleranceMinus = arr[0].RatioToleranceMinus
        row.RatioTolerancePlus = arr[0].RatioTolerancePlus
        row.WastageRate = arr[0].WastageRate
        row.Memo = arr[0].Memo
      } else {
        row.NQuantity = ""
        row.DQuantity = ""
        row.FixedToleranceMinus = ""
        row.FixedTolerancePlus = ""
        row.RatioToleranceMinus = ""
        row.RatioTolerancePlus = ""
        row.WastageRate = ""
        row.Memo = ""
      }
    },
    getWorkCenterList() {
      this.$http
        .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.WorkCenterList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getProcessStageList(ProcessId) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessId", FieldValues: [ProcessId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Process/GetProcessStageList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              this.ProcessStageList = result.Collection;
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
              reject()
            }
          })
          .catch(e => {
          });
      })
    },
    getProcessOperationList(ProcessStageId) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessStageId", FieldValues: [ProcessStageId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Process/GetProcessOperationList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.ProcessOperationList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getProcessActionList(ProcessOperationId) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessOperationId", FieldValues: [ProcessOperationId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Process/GetProcessActionList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.ProcessActionList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getPhaseList(WorkUnitId) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "PhysicalModelId", FieldValues: [WorkUnitId], Operator: "Equals" });
      filters.push({ FieldName: "PhysicalModelType", FieldValues: [2], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Phase/GetList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhaseList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getMaterialList() {
      this.$http.get("/api/ProcessMgmt/GetBomById?id=" + this.formDataR.BomId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.MaterialList = result.BomItem
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    addParam() {
      this.formData.RecipeParamItem.push({})
    },
    deleteParam(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.RecipeParamItem.splice(index, 1);
      });
    },
    addParamR() {
      this.formDataR.RecipeParamItem.push({})
    },
    deleteParamR(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formDataR.RecipeParamItem.splice(index, 1);
      });
    },
    addInput() {
      this.formData.RecipeInputItem.push({})
    },
    deleteInput(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.RecipeInputItem.splice(index, 1);
      });
    },
    refreshPage() {
      this.$refs.form.resetFields()
      this.formDataR = {
        RecipeParamItem: []
      }
    },
    //获取详情
    getDetail() {
      var doc = this;
      var url = '/api/ProcessMgmt/GetRecipeProcedureById';
      this.loading = true
      this.RecipePhaseList = []
      this.RecipeUnitProcedure = []
      this.$http.get(url, { 'id': this.formDataR.RecipeProcedureId }).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formDataR = result
          this.getBom(this.formDataR.ProductId)
          this.getProcess()
          this.RecipeUnitProcedure = result.RecipeUnitProcedure
          this.RecipeUnitProcedure.forEach(item2 => {
            item2.RecipeOperation.forEach(item3 => {
              item3.WorkUnitId = item2.WorkUnitId
              item3.WorkUnitName = item2.WorkUnitName
              item3.ProcessStageId = item2.ProcessStageId
              item3.RecipePhase.forEach(item4 => {
                item4.WorkUnitId = item2.WorkUnitId
                item4.WorkUnitName = item2.WorkUnitName
                item4.ProcessStageId = item2.ProcessStageId
                item4.ProcessOperationId = item3.ProcessOperationId
              })
            })
          })
          let ProcessStageIds = []
          let ProcessStageList = []
          let WorkUnitIds = []
          let WorkUnitList = []
          this.RecipeUnitProcedure.forEach(item => {
            if (!ProcessStageIds.includes(item.ProcessStageId)) {
              ProcessStageIds.push(item.ProcessStageId)
              // ProcessStageList.push(item)
              ProcessStageList.push({ ProcessStageId: item.ProcessStageId, ProcessStageName: item.ProcessStageName })
            }
            if (!WorkUnitIds.includes(item.WorkUnitId)) {
              WorkUnitIds.push(item.WorkUnitId)
              WorkUnitList.push({ WorkUnitId: item.WorkUnitId, WorkUnitCode: item.WorkUnitCode, WorkUnitName: item.WorkUnitName })
            }
          })
          this.TableProcessStageList = ProcessStageList
          this.TableWorkUnitList = WorkUnitList
          this.getTableWorkUnit()
          console.log(this.TableProcessStageList, this.TableWorkUnitList)
          // this.treeData = [{ "ProductId": 1, "ProductCode": 1, "ProductName": this.$t('UI.产品1'), "BomId": 1, "BomCode": 1, "BomName": "Bom1", "RecipeProcedureStatus": 100, "RecipeVersion": "A", "Bom": null, "Product": null, "RecipeProcedureId": 2, "WorkCenterId": 2, "WorkCenterCode": 2, "WorkCenterName": this.$t('UI.生产中心2'), "ProcessId": 1, "ProcessCode": 1, "ProcessName": this.$t('UI.工艺1'), "Process": null, "Recipe": null, "RecipeUnitProcedure": [{ "RecipeUnitProcedureId": 1, "RecipeProcedureId": 2, "ProcessStageId": 1, "ProcessStageCode": 1, "ProcessStageName": this.$t('UI.工艺阶段1'), "WorkUnitId": 2, "WorkUnitName": this.$t('UI.生产单元2'), "ProcessStage": null, "RecipeOperation": [{ "RecipeOperationId": 1, "RecipeUnitProcedureId": 1, "ProcessOperationId": 4, "ProcessOperationName": this.$t('UI.工艺操作1'), "ProcessOperation": null, "RecipePhase": [{ "RecipePhaseId": 1, "RecipeOperationId": 1, "PhaseId": 2, "PhaseName": this.$t('UI.阶段1'), "ProcessActionId": 4, "ProcessActionName": this.$t('UI.动作4'), "Phase": null, "ProcessAction": null, "RecipeInputItem": [{ "RecipeinputItemId": 1, "RecipePhaseId": 1, "MaterialId": 1, "MaterialName": this.$t('UI.物料1'), "NQuantity": 1.000000, "DQuantity": 1.000000, "FixedToleranceMinus": 0.000000, "FixedTolerancePlus": 0.000000, "RatioToleranceMinus": 0.000000, "RatioTolerancePlus": 0.000000, "WastageRate": 0.000000, "IsSplitPack": true, "IsKeyMaterial": true, "Memo": "", "Material": null, "RecipePhase": null }], "RecipeOperation": null, "RecipeParamItem": [{ "RecipeParamItemId": 1, "RecipePhaseId": 1, "ParamId": 3, "TagId": 3, "ParamName": this.$t('UI.参数3'), "TagName": this.$t('UI.点位2'), "ParamValue": "111", "Param": null, "RecipePhase": null, "Tag": null }] }], "RecipeUnitProcedure": null }], "RecipeProcedure": null, "WorkUnit": null }], "WorkCenter": null }]
          this.treeData = [result]
          this.treeData.forEach(item0 => {
            item0.id = "RecipeProcedure" + item0.RecipeProcedureId + "Product" + item0.ProductId
            item0.RecipeUnitProcedure.forEach(item2 => {
              item2.id = "RecipeUnitProcedure" + item2.RecipeUnitProcedureId + "WorkUnit" + item2.WorkUnitId
              item2.RecipeOperation.forEach(item3 => {
                item3.id = "RecipeOperation" + item3.RecipeOperationId
                item3.ProcessStageId = item2.ProcessStageId
                item3.WorkUnitId = item2.WorkUnitId
                item3.RecipePhase.forEach(item4 => {
                  item4.ProcessOperationId = item3.ProcessOperationId
                  item4.WorkUnitId = item2.WorkUnitId
                  item4.id = "RecipePhase" + item4.RecipePhaseId
                })
                // item3.children = item3.RecipePhase
              })
              item2.children = item2.RecipeOperation
            })
            item0.children = item0.RecipeUnitProcedure
          })
        }
      });
    },
    //保存
    saveEditR() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          var doc = this;
          for (let i = 0; i < this.formDataR.RecipeParamItem.length; i++) {
            if (!this.formDataR.RecipeParamItem[i].ParamId) {
              this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数不能为空'))
              return
            }
            if (!this.formDataR.RecipeParamItem[i].ParamValue) {
              this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，参数值不能为空'))
              return
            }
            if (!this.formDataR.RecipeParamItem[i].TagId) {
              this.$message.warning(this.$t('UI.配方参数第') + (i + 1) + this.$t('UI.行，点位不能为空'))
              return
            }
          }
          var url = doc.formDataR.RecipeProcedureId ? '/api/ProcessMgmt/UpdateRecipeProcedure' : '/api/ProcessMgmt/CreateRecipeProcedure';
          if (doc.edit_loadingR) {
            return
          }
          doc.edit_loadingR = true
          doc.$http.post(url, JSON.stringify(doc.formDataR)).then(res => {
            doc.edit_loadingR = false
            if (res.status == 200) {
              bus.$emit('refreshRecipe')
              if (!doc.formDataR.RecipeProcedureId) {//新增
                doc.formDataR.RecipeProcedureId = JSON.parse(res.data)
              }
              doc.getDetail()
              doc.$message.success(doc.$t("UI.保存成功"))
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          });
        }
      })
    },
    deleteRowN(type, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (type == "UnitProcedure") {
          let url = "/api/ProcessMgmt/DeleteRecipeUnitProcedureById";
          doc.$http.get(url, { id: row.RecipeUnitProcedureId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDetail();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Operation") {
          let url = "/api/RecipeOperation/DeleteByID";
          doc.$http.get(url, { id: row.RecipeOperationId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDetail();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Phase") {
          let url = "/api/RecipePhase/DeleteByID";
          doc.$http.get(url, { id: row.RecipePhaseId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDetail();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
  },
}
</script>
<style scoped>
.save-btn {
  position: absolute;
  right: 0px;
  top: 2px;
  z-index: 1;
}
.el-steps {
  margin-top: 10px;
}
.el-step__title {
  font-size: 14px;
}
.top-item-content {
  display: flex;
  justify-content: space-between;
  /* height: 60px;
  line-height: 60px; */
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 12px;
}
.tab-item {
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  padding: 12px;
  line-height: 30px;
  margin-bottom: 16px;
  font-size: 14px;
  box-sizing: border-box;
}
.tab-item-current {
  border: 1px solid var(--color-theme2);
  background: #f2f1f7;
  border-radius: 4px;
  padding: 12px;
  line-height: 30px;
  margin-bottom: 16px;
  box-sizing: border-box;
}
.tab-item1 {
  border: 1px solid #f0f0f0;
  background: #f2f1f7;
  border-radius: 4px;
  padding: 12px;
  line-height: 30px;
  margin-bottom: 16px;
  font-size: 14px;
  box-sizing: border-box;
}
.tab-item2 {
  border: 1px solid #f0f0f0;
  background: #ffffff;
  border-radius: 4px;
  padding: 12px;
  line-height: 30px;
  margin-right: 16px;
  width: calc(25% - 12px);
  font-size: 14px;
  box-sizing: border-box;
  display: flex;
}
.tab-item2:nth-child(4n) {
  margin-right: 0;
}
.text-grey {
  color: #878787;
}
.table-btn {
  color: var(--color-theme2);
}
</style>

