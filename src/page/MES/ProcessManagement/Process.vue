<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd('Process')" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-checkbox-group v-model="CheckListList" @change="refreshSearch" style="display:inline-block" class="chart-check">
                <el-checkbox label="100" class="checkItem checkItem1" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.新建') }}</el-checkbox>
                <el-checkbox label="200" class="checkItem checkItem2" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.审核') }}</el-checkbox>
                <!-- <el-checkbox label="300" class="checkItem checkItem3" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">发布</el-checkbox> -->
                <!-- <el-checkbox label="500" class="checkItem checkItem5" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">失效</el-checkbox> -->
              </el-checkbox-group>
            </div>
            <div class="t-search-out1">
              <newOption v-model="searchData.ProductId" :placeholder="$t('UI.产品')" :optionData="InventoryList" value="InventoryId" label="InventoryName" @changeSelect="refreshSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ProductName" :label="$t('UI.产品名称')">
          </el-table-column>
          <el-table-column prop="ProcessCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="ProcessName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="ProcessDesignNo" :label="$t('UI.设计编号')">
          </el-table-column>
          <el-table-column prop="ProcessVersion" :label="$t('UI.版本')">
          </el-table-column>
          <el-table-column prop="ProcessStatus" :label="$t('UI.状态')" min-width="80">
            <template #default="{row}">
              <el-tag v-if="row.ProcessStatus=='100'" class="el-tag--100">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.ProcessStatus=='200'" class="el-tag--200">{{ $t('UI.审核') }}</el-tag>
              <el-tag v-if="row.ProcessStatus=='300'" class="el-tag--300">{{ $t('UI.发布') }}</el-tag>
              <el-tag v-if="row.ProcessStatus=='500'" class="el-tag--500">{{ $t('UI.失效') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <!-- <el-button text class="main-operation-button" @click="design($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    流程设计</el-button> -->
                  <el-button text class="main-operation-button" @click="handleShow('Process', row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit('Process', row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.ProcessId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.ProcessId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="PublishVisiable(row)" @click="publish(row.ProcessId)" :disabled="DisabledBtn(suffix+'Publish')">
                    发布</el-button>
                  <el-button text class="main-operation-button" v-show="UnPublishVisiable(row)" @click="unpublish(row.ProcessId)" :disabled="DisabledBtn(suffix+'Publish')">
                    撤销发布</el-button> -->
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow('Process', row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <!-- <el-button text  class="main-operation-button"  v-show="DefaultVisiable(row)" @click="DefaultRow($index, row)" v-has="suffix+'default'">
                    设置默认</el-button> -->
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" top="5vh" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formDataP" :model="formDataP" label-width="120px" :rules="ruleFormP">
        <el-row :gutter="10" v-if="addType=='Process'">
          <el-col :span="8">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formDataP.WorkCenterId" clearable :disabled="!canEdit">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品')+':'" prop="ProductId" :disabled="!canEdit">
              <el-input :placeholder="$t('UI.请选择')" v-model="formDataP.ProductName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct(-1)" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.编码') + ':'" prop="ProcessCode">
              <el-input v-model="formDataP.ProcessCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessName">
              <el-input v-model="formDataP.ProcessName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设计编号') + ':'" prop="ProcessDesignNo">
              <el-input v-model="formDataP.ProcessDesignNo" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.版本') + ':'" prop="ProcessVersion">
              <el-input v-model="formDataP.ProcessVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formDataP.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="addType=='Stage'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnits" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.WorkUnits" multiple clearable collapse-tags collapse-tags-tooltip :disabled="!canEdit">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessStageName">
              <el-input v-model="formData.ProcessStageName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.序号') + ':'" prop="ProcessStageSN">
              <el-input-number v-model="formData.ProcessStageSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="addType=='Operation'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessOperationName">
              <el-input v-model="formData.ProcessOperationName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.序号') + ':'" prop="ProcessOperationSN">
              <el-input-number v-model="formData.ProcessOperationSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="addType=='Action'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型') + ':'" prop="ProcessActionType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessActionType" clearable :disabled="!canEdit">
                <el-option v-for="item in ProcessActionTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessActionName">
              <el-input v-model="formData.ProcessActionName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.序号') + ':'" prop="ProcessActionSN">
              <el-input-number v-model="formData.ProcessActionSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-tabs v-model="activeName" v-if="addType=='Action'">
          <el-tab-pane name="first" :label="$t('UI.参数')">
            <div class="border" style="margin-top: 10px;">
              <el-table :max-height="$store.state.maxTableHeight -400" :data="formData.ProcessParam" highlight-current-row :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                <el-table-column prop="ParamId" :label="$t('UI.参数')" width="140px">
                  <template #default="scope">
                    <el-select :disabled="!canEdit" v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')" @change="selectParam(scope.row)">
                      <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="DataSrcType" :label="$t('UI.数据源类型')">
                  <template #default="scope">
                    <span v-if="scope.row.DataSrcType=='Input'">{{ $t('UI.文本') }}</span>
                    <span v-if="scope.row.DataSrcType=='Enum'">{{ $t('UI.枚举') }}</span>
                    <span v-if="scope.row.DataSrcType=='Range'">{{ $t('UI.范围') }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="ValueType" :label="$t('UI.值类型')">
                  <template #default="scope">
                    {{getValueType(scope.row)}}
                  </template>
                </el-table-column>
                <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')">
                </el-table-column>
                <el-table-column prop="ValueDefault" :label="$t('UI.默认值')">
                  <template #default="scope">
                    {{getValueDefault(scope.row)}}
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
      </el-form>
      <div style="text-align:center;margin-top:10px">
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </div>

      <div v-if="addType=='Process'&&formDataP.ProcessId" style="margin-top:20px;">
        <div style="display:flex;height:620px">
          <div style="position: relative;width:calc(100% - 300px);border-right: 1px solid #dfe3e8;">
            <div style="height: 40px;width: 100%;border-bottom: 1px solid #dfe3e8;padding-left:12px ">
              <el-breadcrumb separator="/">
                <el-breadcrumb-item><span class="el-breadcrumb-item-bold">{{DesignData.ProcessName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Stage'">{{ $t('UI.工艺阶段') }}</el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Operation'||configType=='Action'"><span class="el-breadcrumb-item-bold" @click="clickBreadCrumb('Stage')">{{StageData.ProcessStageName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Operation'">{{ $t('UI.工艺操作') }}</el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Action'"><span class="el-breadcrumb-item-bold" @click="clickBreadCrumb('Operation')">{{OperationData.ProcessOperationName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Action'">{{ $t('UI.工艺动作') }}</el-breadcrumb-item>
              </el-breadcrumb>
            </div>
            <div style="height: calc(100% - 40px);overflow: scroll;">
              <div style="display:flex;align-items: center;padding:12px;box-sizing:border-box;flex-direction: column;justify-content: center;" @click="clickEmpty">
                <div class="node-box-out">
                  <div class="node-box node-box1">
                    <div class="node-box-label">{{ $t('UI.开始') }}</div>
                    <div class="node-btn" v-if="configType=='Stage'&&!canAdd('Stage')&&canEdit">
                      <el-tooltip :content="$t('UI.添加工艺阶段')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,'top-top')"></el-button>
                      </el-tooltip>
                    </div>
                    <div class="node-btn" v-if="configType=='Operation'&&!canAdd('Operation')&&canEdit">
                      <el-tooltip :content="$t('UI.添加工艺操作')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Operation',StageData,'top-top')"></el-button>
                      </el-tooltip>
                    </div>
                    <div class="node-btn" v-if="configType=='Action'&&!canAdd('Action')&&canEdit">
                      <el-tooltip :content="$t('UI.添加工艺动作')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddAction(0,OperationData)"></el-button>
                      </el-tooltip>
                    </div>
                  </div>
                  <div class="node-line-con">
                    <div class="line"></div>
                  </div>
                </div>
                <div class="node-box-out" v-if="configType=='Stage'">
                  <template v-for="item,index in StageList" :key="index">
                    <NodeBoxOutBatch :list="item" :data="DesignData" :currentNode="currentNode" :upList="StageList" :upIndex="index" :canAdd="!canAdd('Stage')&&canEdit" lastChild="''" type="Stage" next="Operation" label="ProcessStageName" id="ProcessStageId" @clickNode="clickNode" @handleAddC="handleAddC" @toNextLevel="toNextLevel">
                    </NodeBoxOutBatch>
                  </template>
                </div>
                <div class="node-box-out" v-if="configType=='Operation'">
                  <template v-for="item,index in OperationList" :key="index">
                    <NodeBoxOutBatch :list="item" :data="StageData" :currentNode="currentNode" :upList="OperationList" :upIndex="index" :canAdd="!canAdd('Operation')&&canEdit" lastChild="''" type="Operation" next="Action" label="ProcessOperationName" id="ProcessOperationId" @clickNode="clickNode" @handleAddC="handleAddC" @toNextLevel="toNextLevel">
                    </NodeBoxOutBatch>
                  </template>
                </div>
                <div class="node-box-out" v-if="configType=='Action'">
                  <div class="node-box-out-batch" v-for="item1,index1 in ActionList" :key="index1">
                    <div class="node-box-out1">
                      <!-- <div class="line-leftTop-hide" v-if="index1==0"></div>
                      <div class="line-leftBottom-hide" v-if="index1==0"></div>
                      <div class="line-rightTop-hide" v-if="index1==0"></div>
                      <div class="line-rightBottom-hide" v-if="index1==0"></div> -->
                      <div class="line"></div>
                      <div :class="currentNode==item1.ProcessActionId&&item1.isNew?'node-box-current node-box-new node-box':currentNode==item1.ProcessActionId&&!item1.isNew?'node-box-current node-box':currentNode!=item1.ProcessActionId&&item1.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(item1,'Action')">
                        <div class="node-box-label">{{item1.ProcessActionName}}</div>
                        <div class="node-btn" v-if="!canAdd('Action')&&canEdit">
                          <el-tooltip :content="$t('UI.添加工艺动作')" placement='right' :teleported="false">
                            <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddAction(index1+1,OperationData)"></el-button>
                          </el-tooltip>
                        </div>
                        <!-- <div class="node-btn-right">
                            <el-tooltip content='添加工艺动作' placement='top' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Action',OperationData,item1.ProcessActionSN+1)"></el-button>
                            </el-tooltip>
                          </div> -->
                      </div>
                      <div class="node-line-con">
                      </div>
                    </div>
                  </div>
                </div>
                <div class="node-box-out">
                  <div class="line"></div>
                  <div class="node-box node-box1">
                    <div class="node-box-label">{{ $t('UI.结束') }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style="width:300px;position:relative">
            <div class="config-head">
              <div class="config-head-title" v-if="configType=='Stage'">{{ $t('UI.工艺阶段配置') }}</div>
              <div class="config-head-title" v-if="configType=='Operation'">{{ $t('UI.工艺操作配置') }}</div>
              <div class="config-head-title" v-if="configType=='Action'">{{ $t('UI.工艺动作配置') }}</div>
              <div>
                <el-button type="info" @click="saveEditC" v-if="canConfig&&canEdit" :loading="edit_loadingC" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
                <!-- <el-button @click="handleAddC('Stage',DesignData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Stage'&&!currentNode">添加工艺阶段</el-button> -->
                <el-button class="save-btn" @click="deleteRowC('Stage')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Stage'&&currentNode&&canEdit">{{ $t('UI.删除') }}</el-button>
                <!-- <el-button @click="handleAddC('Operation',StageData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Operation'&&!currentNode">添加工艺操作</el-button> -->
                <el-button class="save-btn" @click="deleteRowC('Operation')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Operation'&&currentNode&&canEdit">{{ $t('UI.删除') }}</el-button>
                <!-- <el-button @click="handleAddC('Action',OperationData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Action'&&!currentNode">添加工艺动作</el-button> -->
                <el-button class="save-btn" @click="deleteRowC('Action')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Action'&&currentNode&&canEdit">{{ $t('UI.删除') }}</el-button>
              </div>
            </div>
            <div class="config-con">
              <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
                <el-row :gutter="10" v-if="configType=='Stage'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnits">
                      <el-select :placeholder="$t('UI.请选择')" v-model="formData.WorkUnits" multiple clearable collapse-tags collapse-tags-tooltip :disabled="!canEdit">
                        <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessStageName">
                      <el-input v-model="formData.ProcessStageName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessStageSN">
                      <el-input-number v-model="formData.ProcessStageSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="configType=='Operation'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessOperationName">
                      <el-input v-model="formData.ProcessOperationName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessOperationSN">
                      <el-input-number v-model="formData.ProcessOperationSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="configType=='Action'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.类型') + ':'" prop="ProcessActionType">
                      <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessActionType" clearable :disabled="!canEdit">
                        <el-option v-for="item in ProcessActionTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessActionName">
                      <el-input v-model="formData.ProcessActionName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessActionSN">
                      <el-input-number v-model="formData.ProcessActionSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-tabs v-model="activeName" v-if="configType=='Action'&&canConfig">
                  <el-tab-pane name="first" :label="$t('UI.参数')">
                    <div class="border" style="margin-top: 10px;">
                      <el-table :max-height="$store.state.maxTableHeight -400" :data="formData.ProcessParam" highlight-current-row :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                        <el-table-column prop="ParamId" :label="$t('UI.参数')" width="140px">
                          <template #default="scope">
                            <el-select v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')" @change="selectParam(scope.row)" :disabled="!canEdit">
                              <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="DataSrcType" :label="$t('UI.数据源类型')" width="100px">
                          <template #default="scope">
                            <span v-if="scope.row.DataSrcType=='Input'">{{ $t('UI.文本') }}</span>
                            <span v-if="scope.row.DataSrcType=='Enum'">{{ $t('UI.枚举') }}</span>
                            <span v-if="scope.row.DataSrcType=='Range'">{{ $t('UI.范围') }}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="ValueType" :label="$t('UI.值类型')">
                          <template #default="scope">
                            {{getValueType(scope.row)}}
                          </template>
                        </el-table-column>
                        <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')">
                        </el-table-column>
                        <el-table-column prop="ValueDefault" :label="$t('UI.默认值')">
                          <template #default="scope">
                            {{getValueDefault(scope.row)}}
                          </template>
                        </el-table-column>
                        <el-table-column align="center" width="60" fixed="right" v-if="canEdit">
                          <template #header>
                            <el-tooltip :content="$t('UI.添加')" placement="right">
                              <el-button circle icon="el-icon-plus" @click="addParam()"></el-button>
                            </el-tooltip>
                          </template>
                          <template #default="scope">
                            <el-tooltip :content="$t('UI.删除')" placement="right">
                              <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteParam(scope.$index, scope.row)"></el-button>
                            </el-tooltip>
                          </template>
                        </el-table-column>
                      </el-table>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </el-form>
            </div>
            <!-- <div class="config-bottom">
              <el-button type="info" @click="saveEditC" v-if="canConfig&&canEdit" :loading="edit_loadingC" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
            </div> -->
          </div>
        </div>
      </div>
    </el-dialog>
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.流程设计')" top="5vh" v-model="dialogDesignVisible" :close-on-click-modal="false">
      <!-- <div style="margin-bottom:20px;margin-left:20px">
        <span style="margin-right:20px;line-height:28px;font-weight:bold;font-size:18px">{{DesignData.ProcessName}}</span>
        <el-button size="small" @click="handleAdd('Stage',DesignData)" :disabled="DisabledBtn(suffix+'Add')">添加阶段</el-button>
      </div> -->
      <el-card>
        <div style="display:flex;height:620px">
          <div style="position: relative;width:calc(100% - 300px);border-right: 1px solid #dfe3e8;">
            <div style="height: 40px;width: 100%;border-bottom: 1px solid #dfe3e8;">
              <el-breadcrumb separator="/">
                <el-breadcrumb-item><span class="el-breadcrumb-item-bold">{{DesignData.ProcessName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Stage'">{{ $t('UI.工艺阶段') }}</el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Operation'||configType=='Action'"><span class="el-breadcrumb-item-bold" @click="clickBreadCrumb('Stage')">{{StageData.ProcessStageName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Operation'">{{ $t('UI.工艺操作') }}</el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Action'"><span class="el-breadcrumb-item-bold" @click="clickBreadCrumb('Operation')">{{OperationData.ProcessOperationName}}</span></el-breadcrumb-item>
                <el-breadcrumb-item v-if="configType=='Action'">{{ $t('UI.工艺动作') }}</el-breadcrumb-item>
              </el-breadcrumb>
            </div>
            <div style="height: calc(100% - 40px);overflow: scroll;">
              <div style="display:flex;align-items: center;padding:12px;box-sizing:border-box;flex-direction: column;justify-content: center;" @click="clickEmpty">
                <div class="node-box-out">
                  <div class="node-box node-box1">
                    <div class="node-box-label">{{ $t('UI.开始') }}</div>
                    <div class="node-btn" v-if="configType=='Stage'&&!canAdd('Stage')">
                      <el-tooltip :content="$t('UI.添加工艺阶段')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,'top-top')"></el-button>
                      </el-tooltip>
                    </div>
                    <div class="node-btn" v-if="configType=='Operation'&&!canAdd('Operation')">
                      <el-tooltip :content="$t('UI.添加工艺操作')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Operation',StageData,'top-top')"></el-button>
                      </el-tooltip>
                    </div>
                    <div class="node-btn" v-if="configType=='Action'&&!canAdd('Action')">
                      <el-tooltip :content="$t('UI.添加工艺动作')" placement='right' :teleported="false">
                        <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddAction(0,OperationData)"></el-button>
                      </el-tooltip>
                    </div>
                  </div>
                  <div class="node-line-con">
                    <div class="line"></div>
                  </div>
                </div>
                <div class="node-box-out" v-if="configType=='Stage'">
                  <template v-for="item,index in StageList" :key="index">
                    <NodeBoxOutBatch :list="item" :data="DesignData" :currentNode="currentNode" :upList="StageList" :upIndex="index" :canAdd="!canAdd('Stage')" lastChild="''" type="Stage" next="Operation" label="ProcessStageName" id="ProcessStageId" @clickNode="clickNode" @handleAddC="handleAddC" @toNextLevel="toNextLevel">
                    </NodeBoxOutBatch>
                    <div class="node-box-out-batch" v-if="item.length>0&&false">
                      <div :class="item.length==1?'node-box-out1':'node-box-out'" v-for="item1,index1 in item" :key="index1">
                        <div class="line-leftTop-hide" v-if="index1==0"></div>
                        <div class="line-leftBottom-hide" v-if="index1==0"></div>
                        <div class="line-rightTop-hide" v-if="index1==item.length-1"></div>
                        <div class="line-rightBottom-hide" v-if="index1==item.length-1"></div>
                        <div class="line"></div>
                        <div :class="currentNode==item1.ProcessStageId&&item1.isNew?'node-box-current node-box-new node-box':currentNode==item1.ProcessStageId&&!item1.isNew?'node-box-current node-box':currentNode!=item1.ProcessStageId&&item1.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(item1,'Stage')">
                          <div class="node-box-label">{{item1.ProcessStageName}}</div>
                          <div class="node-btn">
                            <el-tooltip :content="$t('UI.添加工艺阶段')" placement='right' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,item1.ProcessStageSN+1)"></el-button>
                            </el-tooltip>
                          </div>
                          <div class="node-btn-right">
                            <el-tooltip :content="$t('UI.添加工艺阶段')" placement='top' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,item1.ProcessStageSN+1)"></el-button>
                            </el-tooltip>
                          </div>
                          <el-tooltip :content="$t('UI.进入工艺操作')" placement='top' :teleported="false">
                            <i class='el-icon-search node-btn-leftTop' @click.stop="toNextLevel(item1,'Operation')" v-if="!item1.isNew"></i>
                          </el-tooltip>
                        </div>
                        <div class="node-line-con">
                        </div>
                        <!-- <div class="node-box-out-batch" v-if="item1.children.length>0">
                          <div :class="item1.length==1?'node-box-out1':'node-box-out'" v-for="itemc,indexc in item1.children" :key="indexc">
                            <div class="line-leftTop-hide" v-if="indexc==0"></div>
                            <div class="line-leftBottom-hide" v-if="indexc==0"></div>
                            <div class="line-rightTop-hide" v-if="indexc==item1.children.length-1"></div>
                            <div class="line-rightBottom-hide" v-if="indexc==item1.children.length-1"></div>
                            <div class="line"></div>
                            <div :class="currentNode==itemc.ProcessStageId&&itemc.isNew?'node-box-current node-box-new node-box':currentNode==itemc.ProcessStageId&&!itemc.isNew?'node-box-current node-box':currentNode!=itemc.ProcessStageId&&itemc.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(itemc,'Stage')">
                              <div class="node-box-label">{{itemc.ProcessStageName}}</div>
                              <div class="node-btn">
                                <el-tooltip content='添加工艺阶段' placement='right' :teleported="false">
                                  <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,itemc.ProcessStageSN+1)"></el-button>
                                </el-tooltip>
                              </div>
                              <div class="node-btn-right">
                                <el-tooltip content='添加工艺阶段' placement='top' :teleported="false">
                                  <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,itemc.ProcessStageSN+1)"></el-button>
                                </el-tooltip>
                              </div>
                              <el-tooltip content='进入工艺操作' placement='top' :teleported="false">
                                <i class='el-icon-search node-btn-leftTop' @click.stop="toNextLevel(itemc,'Operation')" v-if="!itemc.isNew"></i>
                              </el-tooltip>
                            </div>
                            <div class="node-line-con">
                            </div>
                          </div>
                          <div class="node-btn-all" v-if="item1.children.length>1">
                            <el-tooltip content='添加工艺阶段' placement='right' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,item.children[0].ProcessStageSN+1)"></el-button>
                            </el-tooltip>
                          </div>
                        </div>
                        <div class="batch-batch-line-con" v-if="item1.children.length>1">
                          <div class="line"></div>
                        </div> -->

                      </div>
                      <div class="node-btn-all" v-if="item.length>1">
                        <el-tooltip :content="$t('UI.添加工艺阶段')" placement='right' :teleported="false">
                          <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Stage',DesignData,item[0].ProcessStageSN+1)"></el-button>
                        </el-tooltip>
                      </div>
                    </div>
                    <div class="batch-batch-line-con" v-if="item.length>1&&false">
                      <div class="line"></div>
                    </div>
                  </template>
                </div>
                <div class="node-box-out" v-if="configType=='Operation'">
                  <template v-for="item,index in OperationList" :key="index">
                    <NodeBoxOutBatch :list="item" :data="StageData" :currentNode="currentNode" :upList="OperationList" :upIndex="index" :canAdd="!canAdd('Operation')" lastChild="''" type="Operation" next="Action" label="ProcessOperationName" id="ProcessOperationId" @clickNode="clickNode" @handleAddC="handleAddC" @toNextLevel="toNextLevel">
                    </NodeBoxOutBatch>
                    <div class="node-box-out-batch" v-if="item.length>0&&false">
                      <div :class="item.length==1?'node-box-out1':'node-box-out'" v-for="item1,index1 in item" :key="index1">
                        <div class="line-leftTop-hide" v-if="index1==0"></div>
                        <div class="line-leftBottom-hide" v-if="index1==0"></div>
                        <div class="line-rightTop-hide" v-if="index1==item.length-1"></div>
                        <div class="line-rightBottom-hide" v-if="index1==item.length-1"></div>
                        <div class="line"></div>
                        <div :class="currentNode==item1.ProcessOperationId&&item1.isNew?'node-box-current node-box-new node-box':currentNode==item1.ProcessOperationId&&!item1.isNew?'node-box-current node-box':currentNode!=item1.ProcessOperationId&&item1.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(item1,'Operation')">
                          <div class="node-box-label">{{item1.ProcessOperationName}}</div>
                          <div class="node-btn">
                            <el-tooltip :content="$t('UI.添加工艺操作')" placement='right' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Operation',StageData,item1.ProcessOperationSN+1)"></el-button>
                            </el-tooltip>
                          </div>
                          <div class="node-btn-right">
                            <el-tooltip :content="$t('UI.添加工艺操作')" placement='top' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Operation',StageData,item1.ProcessOperationSN+1)"></el-button>
                            </el-tooltip>
                          </div>
                          <el-tooltip :content="$t('UI.进入工艺动作')" placement='top' :teleported="false">
                            <i class='el-icon-search node-btn-leftTop' @click.stop="toNextLevel(item1,'Action')" v-if="!item1.isNew"></i>
                          </el-tooltip>
                        </div>
                        <div class="node-line-con">
                        </div>
                      </div>
                    </div>
                    <div class="batch-batch-line-con" v-if="item.length>1&&false">
                      <div class="line"></div>
                    </div>
                  </template>
                </div>
                <div class="node-box-out" v-if="configType=='Action'">
                  <div class="node-box-out-batch" v-for="item1,index1 in ActionList" :key="index1">
                    <div class="node-box-out1">
                      <!-- <div class="line-leftTop-hide" v-if="index1==0"></div>
                      <div class="line-leftBottom-hide" v-if="index1==0"></div>
                      <div class="line-rightTop-hide" v-if="index1==0"></div>
                      <div class="line-rightBottom-hide" v-if="index1==0"></div> -->
                      <div class="line"></div>
                      <div :class="currentNode==item1.ProcessActionId&&item1.isNew?'node-box-current node-box-new node-box':currentNode==item1.ProcessActionId&&!item1.isNew?'node-box-current node-box':currentNode!=item1.ProcessActionId&&item1.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(item1,'Action')">
                        <div class="node-box-label">{{item1.ProcessActionName}}</div>
                        <div class="node-btn" v-if="!canAdd('Action')">
                          <el-tooltip :content="$t('UI.添加工艺动作')" placement='right' :teleported="false">
                            <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddAction(index1+1,OperationData)"></el-button>
                          </el-tooltip>
                        </div>
                        <!-- <div class="node-btn-right">
                            <el-tooltip content='添加工艺动作' placement='top' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Action',OperationData,item1.ProcessActionSN+1)"></el-button>
                            </el-tooltip>
                          </div> -->
                      </div>
                      <div class="node-line-con">
                      </div>
                    </div>
                  </div>
                  <template v-for="item,index in ActionList" :key="index">
                    <div class="node-box-out-batch" v-if="item.length>0&&false">
                      <div :class="item.length==1?'node-box-out1':'node-box-out'" v-for="item1,index1 in item" :key="index1">
                        <div class="line-leftTop-hide" v-if="index1==0"></div>
                        <div class="line-leftBottom-hide" v-if="index1==0"></div>
                        <div class="line-rightTop-hide" v-if="index1==item.length-1"></div>
                        <div class="line-rightBottom-hide" v-if="index1==item.length-1"></div>
                        <div class="line"></div>
                        <div :class="currentNode==item1.ProcessActionId&&item1.isNew?'node-box-current node-box-new node-box':currentNode==item1.ProcessActionId&&!item1.isNew?'node-box-current node-box':currentNode!=item1.ProcessActionId&&item1.isNew?'node-box-new node-box':'node-box'" @click.stop="clickNode(item1,'Action')">
                          <div class="node-box-label">{{item1.ProcessActionName}}</div>
                          <div class="node-btn" v-if="!canAdd('Action')">
                            <el-tooltip :content="$t('UI.添加工艺动作')" placement='right' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddAction(index1+1,OperationData)"></el-button>
                            </el-tooltip>
                          </div>
                          <!-- <div class="node-btn-right">
                            <el-tooltip content='添加工艺动作' placement='top' :teleported="false">
                              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAddC('Action',OperationData,item1.ProcessActionSN+1)"></el-button>
                            </el-tooltip>
                          </div> -->
                        </div>
                        <div class="node-line-con">
                        </div>
                      </div>
                    </div>
                    <div class="batch-batch-line-con" v-if="item.length>1">
                      <div class="line"></div>
                    </div>
                  </template>
                </div>
                <div class="node-box-out">
                  <div class="line"></div>
                  <div class="node-box node-box1">
                    <div class="node-box-label">{{ $t('UI.结束') }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style="width:300px;position:relative">
            <div class="config-head">
              <div class="config-head-title" v-if="configType=='Stage'">{{ $t('UI.工艺阶段配置') }}</div>
              <div class="config-head-title" v-if="configType=='Operation'">{{ $t('UI.工艺操作配置') }}</div>
              <div class="config-head-title" v-if="configType=='Action'">{{ $t('UI.工艺动作配置') }}</div>
              <!-- <el-button @click="handleAddC('Stage',DesignData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Stage'&&!currentNode">添加工艺阶段</el-button> -->
              <el-button type="info" @click="saveEditC" v-if="canConfig" :loading="edit_loadingC" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
              <el-button @click="deleteRowC('Stage')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Stage'&&currentNode">{{ $t('UI.删除工艺阶段') }}</el-button>
              <!-- <el-button @click="handleAddC('Operation',StageData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Operation'&&!currentNode">添加工艺操作</el-button> -->
              <el-button @click="deleteRowC('Operation')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Operation'&&currentNode">{{ $t('UI.删除工艺操作') }}</el-button>
              <!-- <el-button @click="handleAddC('Action',OperationData)" :disabled="DisabledBtn(suffix+'Add')" v-if="configType=='Action'&&!currentNode">添加工艺动作</el-button> -->
              <el-button @click="deleteRowC('Action')" :disabled="DisabledBtn(suffix+'Delete')" v-if="configType=='Action'&&currentNode">{{ $t('UI.删除工艺动作') }}</el-button>
            </div>
            <div class="config-con">
              <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
                <el-row :gutter="10" v-if="configType=='Stage'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnits">
                      <el-select :placeholder="$t('UI.请选择')" v-model="formData.WorkUnits" multiple clearable collapse-tags collapse-tags-tooltip>
                        <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessStageName">
                      <el-input v-model="formData.ProcessStageName" :placeholder="$t('UI.输入文本')"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessStageSN">
                      <el-input-number v-model="formData.ProcessStageSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="configType=='Operation'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessOperationName">
                      <el-input v-model="formData.ProcessOperationName" :placeholder="$t('UI.输入文本')"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessOperationSN">
                      <el-input-number v-model="formData.ProcessOperationSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="configType=='Action'&&canConfig">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.类型') + ':'" prop="ProcessActionType">
                      <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessActionType" clearable>
                        <el-option v-for="item in ProcessActionTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.名称') + ':'" prop="ProcessActionName">
                      <el-input v-model="formData.ProcessActionName" :placeholder="$t('UI.输入文本')"></el-input>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="24">
                    <el-form-item label="序号:" prop="ProcessActionSN">
                      <el-input-number v-model="formData.ProcessActionSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注') + ':'">
                      <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-tabs v-model="activeName" v-if="configType=='Action'&&canConfig">
                  <el-tab-pane name="first" :label="$t('UI.参数')">
                    <div class="border" style="margin-top: 10px;">
                      <el-table :max-height="$store.state.maxTableHeight -400" :data="formData.ProcessParam" highlight-current-row :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                        <el-table-column prop="ParamId" :label="$t('UI.参数')" width="140px">
                          <template #default="scope">
                            <el-select v-model="scope.row.ParamId" filterable clearable :placeholder="$t('UI.请选择')" @change="selectParam(scope.row)">
                              <el-option v-for="(item, index) in ParamList" :key="index" :value="item.ParamId" :label="item.ParamName"></el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="DataSrcType" :label="$t('UI.数据源类型')">
                          <template #default="scope">
                            <span v-if="scope.row.DataSrcType=='Input'">{{ $t('UI.文本') }}</span>
                            <span v-if="scope.row.DataSrcType=='Enum'">{{ $t('UI.枚举') }}</span>
                            <span v-if="scope.row.DataSrcType=='Range'">{{ $t('UI.范围') }}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="ValueType" :label="$t('UI.值类型')">
                          <template #default="scope">
                            {{getValueType(scope.row)}}
                          </template>
                        </el-table-column>
                        <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')">
                        </el-table-column>
                        <el-table-column prop="ValueDefault" :label="$t('UI.默认值')">
                          <template #default="scope">
                            {{getValueDefault(scope.row)}}
                          </template>
                        </el-table-column>
                        <el-table-column align="center" width="60" fixed="right">
                          <template #header>
                            <el-tooltip :content="$t('UI.添加')" placement="right">
                              <el-button circle icon="el-icon-plus" @click="addParam()"></el-button>
                            </el-tooltip>
                          </template>
                          <template #default="scope">
                            <el-tooltip :content="$t('UI.删除')" placement="right">
                              <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteParam(scope.$index, scope.row)"></el-button>
                            </el-tooltip>
                          </template>
                        </el-table-column>
                      </el-table>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </el-form>
            </div>
            <!-- <div class="config-bottom">
              <el-button type="info" @click="saveEditC" v-if="canConfig" :loading="edit_loadingC" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
            </div> -->
          </div>
        </div>
      </el-card>
    </el-dialog>
    <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory>
  </div>
</template>
<script>
import NodeBoxOutBatch from "./NodeBoxOutBatch"
export default {
  name: "Process",
  data() {
    return {
      filters: [],
      indexMaterial: "",
      visibleInventory: false,
      loadingInventory: false,
      loadingInventory2: false,
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] "],
      suffix: 'PRC.Process.',
      InventoryList: [],
      InventoryList2: [],
      CheckListList: ["100", "200", "300"],
      list: [],
      dialogSearch: {},
      canEdit: false, //是否可编辑
      loading: false,
      loading0: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "ProcessCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "ProcessName"
        },
        {
          label: this.$t('UI.版本'),
          value: "ProcessVersion"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      edit_loadingC: false,
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "ProcessCode",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleFormP: {
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        ProcessCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        ProcessName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        ProcessDesignNo: [
          { required: true, message: this.$t('UI.请填写设计编号'), trigger: "change" }
        ],
        ProcessVersion: [
          { required: true, message: this.$t('UI.请填写版本'), trigger: "change" }
        ],
      },
      ruleForm: {
        ProcessStageName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        ProcessStageSN: [
          { required: true, message: this.$t('UI.请填写序号'), trigger: "change" }
        ],

        ProcessOperationName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        ProcessOperationSN: [
          { required: true, message: this.$t('UI.请填写序号'), trigger: "change" }
        ],

        ProcessActionName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        ProcessActionSN: [
          { required: true, message: this.$t('UI.请填写序号'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      formDataP: {},
      InventoryDialogList: [],
      InventorySelection: [],
      dialogInventoryVisible: false,
      moLoading: false,
      dialogType: "",
      CoproductList: [],
      ByproductList: [],
      typeInventory: "",
      ExecModeList: [],
      dialogOptVisible: false,
      ProcessItemOpt: [],
      optIndex: "",
      DesignData: [],
      WorkCenterList: [],
      WorkUnitList: [],
      dialogDesignVisible: false,
      addType: "",
      ParamList: [],
      ValueTypeList: [],
      ProcessActionTypeList: [],
      currentNode: "",
      configType: "",
      canConfig: false,
      StageList: [],
      OperationList: [],
      ActionList: [],
      StageData: {},
      OperationData: {}
    };
  },
  created() { },
  components: { NodeBoxOutBatch },
  mounted() {
    this.getData();
    this.InitInventoryList()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getExecModeList()
    this.InitValueType()
    this.getParam()
    this.getProcessActionTypeList()
    // this.getStageList()
  },
  methods: {
    canAdd(type) {
      let canAdd
      if (type == "Stage") {
        this.StageList.forEach(item1 => {
          item1.forEach(item11 => {
            if (item11.isNew) {
              canAdd = true
            }
            if (item11.nodeList && item11.nodeList.length > 0) {
              if (this.getCanAdd(item11.nodeList, canAdd)) {
                canAdd = true
              }
            }
          })
        })
      }
      if (type == "Operation") {
        this.OperationList.forEach(item1 => {
          item1.forEach(item11 => {
            if (item11.isNew) {
              canAdd = true
            }
            if (item11.nodeList && item11.nodeList.length > 0) {
              if (this.getCanAdd(item11.nodeList, canAdd)) {
                canAdd = true
              }
            }
          })
        })
      }
      if (type == "Action") {
        this.ActionList.forEach(item1 => {
          if (item1.isNew) {
            canAdd = true
          }
        })
      }
      console.log(canAdd)
      return canAdd
    },
    getCanAdd(nodeList, canAdd) {
      nodeList.forEach(item => {
        item.forEach(item1 => {
          if (item1.isNew) {
            canAdd = true
          }
          if (item1.nodeList && item1.nodeList.length > 0) {
            if (this.getCanAdd(item1.nodeList, canAdd)) {
              canAdd = true
            }
          }
        })
      })
      return canAdd
    },
    clickBreadCrumb(type) {
      this.configType = type
    },
    toNextLevel(item, type) {
      this.configType = type
      this.currentNode = ""
      this.canConfig = false
      if (type == "Operation") {
        this.StageData = item
        this.getOperationList()
      }
      if (type == "Action") {
        this.OperationData = item
        this.getActionList()
      }
    },
    getOperationList() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessStageId", FieldValues: [this.StageData.ProcessStageId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post("/api/Process/GetProcessOperationList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          let sn1 = []
          let narr1 = []
          this.getNextNodeJson("", result, narr1, "Operation")
          console.log(narr1)
          // result.ProcessOperation.sort((a, b) => { return a.ProcessOperationSN - b.ProcessOperationSN })
          // result.ProcessOperation.forEach(item1 => {
          //   if (!sn1.includes(item1.ProcessOperationSN)) {
          //     sn1.push(item1.ProcessOperationSN)
          //     let json1 = result.ProcessOperation.filter(a => { return a.ProcessOperationSN == item1.ProcessOperationSN })
          //     narr1.push(json1)
          //   }
          // })
          this.OperationList = narr1
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    getActionList() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessOperationId", FieldValues: [this.OperationData.ProcessOperationId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post("/api/Process/GetProcessActionList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.ActionList = result.sort((a, b) => { return a.ProcessActionSN - b.ProcessActionSN })
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    refreshData(type) {
      if (type == "Stage") {
        this.getStageList()
      }
      if (type == "Operation") {
        this.getOperationList()
      }
      if (type == "Action") {
        this.getActionList()
      }
    },
    clickEmpty() {
      this.currentNode = ""
      this.canConfig = false
    },
    clickNode(item, type) {
      if (type == 'Stage') {
        this.currentNode = item.ProcessStageId
      }
      if (type == 'Operation') {
        this.currentNode = item.ProcessOperationId
      }
      if (type == 'Action') {
        this.currentNode = item.ProcessActionId
      }
      this.canConfig = true
      if (!item.isNew) {
        this.getById(item, type)
      } else {
        this.formData = item
      }
    },
    getProcessActionType(type) {
      let obj = this.ProcessActionTypeList.find(a => {
        return a.Key == type
      })
      if (obj) {
        return obj.Description
      }
    },
    getProcessActionTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ProcessActionType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ProcessActionTypeList = result
          this.ProcessActionTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    selectParam(row) {
      let obj = this.ParamList.find(a => { return a.ParamId == row.ParamId })
      if (obj) {
        row.DataSrcType = obj.DataSrcType
        row.ValueType = obj.ValueType
        row.ValuePrecision = obj.ValuePrecision
        row.ValueDefault = obj.ValueDefault
      }
    },
    addParam() {
      this.formData.ProcessParam.push({})
    },
    deleteParam(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.ProcessParam.splice(index, 1);
      });
    },
    getParam: function () {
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
    },
    InitValueType: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ValueType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ValueTypeList = result
        }
      });
    },
    getValueType(row) {
      let obj = this.ValueTypeList.find(a => {
        return a.Key == row.ValueType
      })
      if (obj) {
        return obj.Description
      }
    },
    getValueDefault(row) {
      if (row.DataSrcType == 'Enum' && row.ValueDefault) {
        let obj = row.ParamDict.find(a => {
          return a.ParamKey == row.ValueDefault
        })
        if (obj) {
          return obj.ParamValue
        }
      } else if (row.ValueType == '1210' && row.ValueDefault) {
        if (row.ValueDefault == "0") {
          return this.$t('UI.否')
        } else if (row.ValueDefault == "1") {
          return this.$t('UI.是')
        } else {
          return row.ValueDefault
        }
      } else {
        return row.ValueDefault
      }
    },
    design(index, row) {
      this.dialogDesignVisible = true
      this.canConfig = false
      this.configType = "Stage"
      this.currentNode = ""
      this.DesignData = JSON.parse(JSON.stringify(row))
      this.getStageList()
    },
    getStageList() {
      let doc = this
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcessId", FieldValues: [this.DesignData.ProcessId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post("/api/Process/GetProcessStageList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          // let result = {
          //   ProcessStage: [{
          //     "ProcessStageId": 2,
          //     "ProcessId": 2,
          //     "ProcessStageName": "阶段1-1",
          //     // "ProcessStageSN": 1,
          //     "ExecMode": 0,
          //     "Memo": "",
          //     "Process": null,
          //     ProcessStageNodeParent: []
          //   }, {
          //     "ProcessStageId": 3,
          //     "ProcessId": 2,
          //     "ProcessStageName": "阶段2-1",
          //     // "ProcessStageSN": 1,
          //     "ExecMode": 0,
          //     "Memo": "",
          //     "Process": null,
          //     ProcessStageNodeParent: [{ ParentId: 2 }]
          // }, {
          //   "ProcessStageId": 8,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段2-1-1",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 3 }]
          // }, {
          //   "ProcessStageId": 9,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段2-1-2",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 3 }]
          // }, {
          //   "ProcessStageId": 10,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段2-1-3",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 3 }]
          // }, {
          //   "ProcessStageId": 4,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段2-2",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 2 }]
          // }, {
          //   "ProcessStageId": 5,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段3-1",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 8 }, { ParentId: 9 }, { ParentId: 10 }, { ParentId: 4 }]
          // }, {
          //   "ProcessStageId": 6,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段1-2",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: []
          // }, {
          //   "ProcessStageId": 7,
          //   "ProcessId": 2,
          //   "ProcessStageName": "阶段4-1",
          //   // "ProcessStageSN": 1,
          //   "ExecMode": 0,
          //   "Memo": "",
          //   "Process": null,
          //   ProcessStageNodeParent: [{ ParentId: 5 }, { ParentId: 6 }]
          //   },]
          // }
          let narr1 = []
          this.getNextNodeJson("", result, narr1, "Stage")
          // let json1 = result.ProcessStage.filter(a => { return a.ProcessStageNodeParent.length == 0 })
          // let json1_lastChild = []
          // json1.forEach(item2 => {
          //   let children = this.getChildren(result.ProcessStage, item2.ProcessStageId)
          //   item2.children = children
          //   if (item2.children.length > 0) {
          //     let childrenIds = item2.children.map(a => { return a.ProcessStageId })
          //     let childrenIdsStr = childrenIds.join(',')
          //     let arr = result.ProcessStage.filter(a => { return a.ProcessStageNodeParent.map(p => { return p.ParentId }).join(',') == childrenIdsStr })
          //     if (arr.length > 0) {
          //       item2.nodeList = arr
          //     } else {
          //       json1_lastChild = json1_lastChild.concat(childrenIds)
          //     }
          //   } else {
          //     json1_lastChild = json1_lastChild.concat([item2.ProcessStageId])
          //   }
          // })
          // narr1.push(json1)
          // if (json1_lastChild.length > 0) {
          //   let json1_lastChildStr = json1_lastChild.join(',')
          //   let json2 = this.getNextNodeJson(json1_lastChildStr, result.ProcessStage)
          //   if (json2.length) {
          //     narr1.push(json2)
          //   }
          // }
          console.log(narr1)
          this.StageList = narr1
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    getNextNodeJson(lastChildStr, list, narr1, type) {
      // this.getLastChild("", list)
      // console.log(this.getLastChild("", list))
      // return
      // let json2 = list.filter(a => { return a.ProcessStageNodeParent.map(p => { return p.ParentId }).join(',') == lastChildStr })
      // let newJson = []
      // json2.forEach(item2 => {
      //   let newJson2 = [[item2]]
      //   let item2_lastChildStr = item2.ProcessStageId
      //   let nextJson = this.getNextNodeJson(item2_lastChildStr, list, newJson2)
      //   newJson2.concat(nextJson)
      //   newJson.push(newJson2)
      // })
      // if (newJson.length > 0) {
      //   narr1.push(newJson)
      // }
      // let newLastChild = this.getLastChild(lastChildStr, list)
      // console.log(this.getLastChild("", list))
      // if (newLastChild.length > 0) {
      //   let newLastChildStr = newLastChild.join(',')
      //   this.getNextNodeJson(newLastChildStr, list, narr1)
      // }
      // return narr1
      if (type == "Stage") {
        let json2 = list.filter(a => { return a.ProcessStageNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == lastChildStr })
        let newJson = []
        json2.forEach(item2 => {
          let item2_lastChildStr = item2.ProcessStageId
          let nextJson = this.getNextNodeJson(item2_lastChildStr, list, [], type)
          item2.nodeList = nextJson
          item2.lastChildStr = lastChildStr
          newJson.push(item2)
        })
        if (newJson.length > 0) {
          narr1.push(newJson)
        }
        let newLastChild = this.getLastChild(lastChildStr, list, type)
        //如果查到这一块整体子节点数量大于1，则再往下添加块
        if (newLastChild.length > 1) {
          let newLastChildStr = newLastChild.join(',')
          newLastChildStr = newLastChildStr.split(',').sort((a, b) => { return a - b }).join(',')
          this.getNextNodeJson(newLastChildStr, list, narr1, type)
        }
      }
      if (type == "Operation") {
        let json2 = list.filter(a => { return a.ProcessOperationNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == lastChildStr })
        let newJson = []
        json2.forEach(item2 => {
          let item2_lastChildStr = item2.ProcessOperationId
          let nextJson = this.getNextNodeJson(item2_lastChildStr, list, [], type)
          item2.nodeList = nextJson
          item2.lastChildStr = lastChildStr
          newJson.push(item2)
        })
        if (newJson.length > 0) {
          narr1.push(newJson)
        }
        let newLastChild = this.getLastChild(lastChildStr, list, type)
        console.log(this.getLastChild(lastChildStr, list, type))
        if (newLastChild.length > 1) {
          let newLastChildStr = newLastChild.join(',')
          newLastChildStr = newLastChildStr.split(',').sort((a, b) => { return a - b }).join(',')
          this.getNextNodeJson(newLastChildStr, list, narr1, type)
        }
      }
      return narr1
    },
    getLastChild(childStr, list, type) {
      if (type == "Stage") {
        let json1_lastChild = []
        let arr = list.filter(a => { return a.ProcessStageNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == childStr })
        arr.forEach(item => {
          let children = this.getChildren(list, item.ProcessStageId, type)
          if (children.length > 0) {
            if (children.length > 1) {
              let childrenIds = children.map(a => { return a.childLast }).sort((a, b) => { return a - b })
              let childrenIdsStr = childrenIds.sort((a, b) => { return a - b }).join(',')
              let arr = list.filter(a => { return a.ProcessStageNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == childrenIdsStr })
              if (arr.length > 0) {
                json1_lastChild = json1_lastChild.concat(this.getLastChild(childrenIdsStr, list, type))
              } else {
                json1_lastChild = json1_lastChild.concat(childrenIds)
              }
            } else {
              let childrenIds = children.map(a => { return a.ProcessStageId }).sort((a, b) => { return a - b })
              json1_lastChild = json1_lastChild.concat(childrenIds)
            }
          } else {
            json1_lastChild = json1_lastChild.concat([item.ProcessStageId])
          }
        })
        return json1_lastChild
      }
      if (type == "Operation") {
        let json1_lastChild = []
        let arr = list.filter(a => { return a.ProcessOperationNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == childStr })
        arr.forEach(item => {
          let children = this.getChildren(list, item.ProcessOperationId, type)
          if (children.length > 0) {
            if (children.length > 1) {
              let childrenIds = children.map(a => { return a.childLast }).sort((a, b) => { return a - b })
              let childrenIdsStr = childrenIds.join(',')
              let arr = list.filter(a => { return a.ProcessOperationNodeParent.map(p => { return p.ParentId }).sort((a, b) => { return a - b }).join(',') == childrenIdsStr })
              if (arr.length > 0) {
                json1_lastChild = json1_lastChild.concat(this.getLastChild(childrenIdsStr, list, type))
              } else {
                json1_lastChild = json1_lastChild.concat(childrenIds)
              }
            } else {
              let childrenIds = children.map(a => { return a.ProcessOperationId }).sort((a, b) => { return a - b })
              json1_lastChild = json1_lastChild.concat(childrenIds)
            }
          } else {
            json1_lastChild = json1_lastChild.concat([item.ProcessOperationId])
          }
        })
        return json1_lastChild
      }
    },
    getChildren(list, id, type) {
      if (type == "Stage") {
        let children = list.filter(a => { return a.ProcessStageNodeParent.some(p => p.ParentId == id) && a.ProcessStageNodeParent.length == 1 })
        children.forEach(item => {
          item.childLast = item.ProcessStageId
          let children1 = this.getChildren(list, item.ProcessStageId, type)
          item.children = children1
          if (children1.length > 0) {
            item.childLast = children1.map(a => { return a.ProcessStageId }).sort((a, b) => { return a - b }).join(',')
          }
        })
        return children
      }
      if (type == "Operation") {
        let children = list.filter(a => { return a.ProcessOperationNodeParent.some(p => p.ParentId == id) && a.ProcessOperationNodeParent.length == 1 })
        children.forEach(item => {
          item.childLast = item.ProcessOperationId
          let children1 = this.getChildren(list, item.ProcessOperationId, type)
          item.children = children1
          if (children1.length > 0) {
            item.childLast = children1.map(a => { return a.ProcessOperationId }).sort((a, b) => { return a - b }).join(',')
          }
        })
        return children
      }
    },
    getDesignData() {
      let doc = this
      this.$http.get("/api/Process/GetProcessById?id=" + this.DesignData.ProcessId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          let sn1 = []
          let narr1 = []
          result.ProcessStage.sort((a, b) => { return a.ProcessStageSN - b.ProcessStageSN })
          result.ProcessStage.forEach(item1 => {
            if (!sn1.includes(item1.ProcessStageSN)) {
              sn1.push(item1.ProcessStageSN)
              let json1 = result.ProcessStage.filter(a => { return a.ProcessStageSN == item1.ProcessStageSN })
              json1.forEach(j1 => {
                let arr2 = j1.ProcessOperation.filter(a2 => { return a2.ProcessStageId == j1.ProcessStageId }).sort((a, b) => { return a.ProcessOperationSN - b.ProcessOperationSN })
                let sn2 = []
                let narr2 = []
                arr2.forEach(item2 => {
                  if (!sn2.includes(item2.ProcessOperationSN)) {
                    sn2.push(item2.ProcessOperationSN)
                    let json2 = arr2.filter(a => { return a.ProcessOperationSN == item2.ProcessOperationSN })
                    json2.forEach(j2 => {
                      let arr3 = j2.ProcessAction.filter(a2 => { return a2.ProcessOperationId == j2.ProcessOperationId }).sort((a, b) => { return a.ProcessActionSN - b.ProcessActionSN })
                      let sn3 = []
                      let narr3 = []
                      arr3.forEach(item3 => {
                        if (!sn3.includes(item3.ProcessActionSN)) {
                          sn3.push(item3.ProcessActionSN)
                          let json3 = arr3.filter(a => { return a.ProcessActionSN == item3.ProcessActionSN })
                          narr3.push(json3)
                        }
                      })
                      j2.children = narr3
                    })
                    narr2.push(json2)
                  }
                })
                j1.children = narr2
              })
              narr1.push(json1)
            }
          })
          this.DesignData.children = narr1
          console.log(this.DesignData)
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    getProcessStage() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ProcessStageSN", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Process/GetProcessStageList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getProcessOperation() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ProcessOperationSN", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Process/GetProcessOperationList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getProcessAction() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ProcessActionSN", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Process/GetProcessActionList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    setInventory(val) {
      if (val && val.length > 0) {
        this.formDataP.ProductId = val[0].InventoryId
        this.formDataP.ProductName = val[0].InventoryName
      }
    },
    showProduct() {
      this.filters = [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }]
      this.visibleInventory = true
    },
    EditVisiable(row) {
      if (row.ProcessStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.ProcessStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.ProcessStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.ProcessStatus == "200") return true;
      else return false;
    },
    PublishVisiable(row) {
      if (row.ProcessStatus == "200") return true;
      else return false;
    },
    UnPublishVisiable(row) {
      if (row.ProcessStatus == "300") return true;
      else return false;
    },
    DefaultVisiable(row) {
      if (row.ProcessStatus == "300") return true;
      else return false;
    },
    getWorkCenter() {
      var doc = this
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getWorkUnit() {
      var doc = this
      var url = "/api/FactoryModel/GetWorkUnitList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          doc.WorkUnitList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getExecModeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ExecMode" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ExecModeList = result
          this.ExecModeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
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
            doc.InventoryList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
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
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "ProcessId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.ProcessCode &&
        this.searchData.ProcessCode != ""
      ) {
        filters.push({
          FieldName: "ProcessCode",
          FieldValues: [this.searchData.ProcessCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.ProcessName &&
        this.searchData.ProcessName != ""
      ) {
        filters.push({
          FieldName: "ProcessName",
          FieldValues: [this.searchData.ProcessName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.ProcessVersion &&
        this.searchData.ProcessVersion != ""
      ) {
        filters.push({
          FieldName: "ProcessVersion",
          FieldValues: [this.searchData.ProcessVersion],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.ProductId &&
        this.searchData.ProductId != ""
      ) {
        filters.push({
          FieldName: "ProductId",
          FieldValues: [this.searchData.ProductId],
          Operator: "Equals"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'ProcessStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/Process/GetProcessList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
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
    },

    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/Process/CheckProcess";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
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
        let url = "/api/Process/UnCheckProcess";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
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
          var url = "/api/Process/PublishProcess";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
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
          let url = "/api/Process/UnPublishProcess";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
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

    deleteRow(type, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (type == "Process") {
          var url = "/api/Process/DeleteProcessById";
          doc.$http.get(url, { id: row.ProcessId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Stage") {
          var url = "/api/Process/DeleteProcessStageById";
          doc.$http.get(url, { id: row.ProcessStageId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDesignData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Operation") {
          var url = "/api/Process/GetProcessOperationById";
          doc.$http.get(url, { id: row.ProcessOperationId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDesignData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Action") {
          var url = "/api/Process/DeleteProcessActionById";
          doc.$http.get(url, { id: row.ProcessActionId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getDesignData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    deleteNode(nodeList, type) {
      let doc = this
      if (type == "Stage") {
        nodeList.forEach(item => {
          let newIndex = item.findIndex(a => a.isNew == true && a.ProcessStageId == doc.formData.ProcessStageId)
          if (newIndex > -1) {
            item.splice(newIndex, 1)
            doc.currentNode = ""
            doc.canConfig = false
          }
          item.forEach(item1 => {
            if (item1.nodeList && item1.nodeList.length > 0) {
              this.deleteNode(item1.nodeList, type)
            }
          })
        })
      }
      if (type == "Operation") {
        nodeList.forEach(item => {
          let newIndex = item.findIndex(a => a.isNew == true && a.ProcessOperationId == doc.formData.ProcessOperationId)
          if (newIndex > -1) {
            item.splice(newIndex, 1)
            doc.currentNode = ""
            doc.canConfig = false
          }
          item.forEach(item1 => {
            if (item1.nodeList && item1.nodeList.length > 0) {
              this.deleteNode(item1.nodeList, type)
            }
          })
        })
      }
    },
    //初始化的时候节点都是放在第一个节点的nodelist下，没有放到batch，特殊处理
    deleteNode1(nodeList, type) {
      let doc = this
      if (type == "Stage") {
        nodeList.forEach(item => {
          let newIndex = item.findIndex(a => a.ProcessStageId == doc.formData.ProcessStageId)
          if (newIndex > -1) {
            if (item[newIndex].nodeList && item[newIndex].nodeList.length > 0) {
              nodeList = nodeList.concat(item[newIndex].nodeList)
            }
            item.splice(newIndex, 1)
          }
          item.forEach(item1 => {
            if (item1.nodeList && item1.nodeList.length > 0) {
              item1.nodeList = this.deleteNode1(item1.nodeList, type)
            }
          })
        })
        nodeList = nodeList.filter(a => { return a.length != 0 })
      }
      if (type == "Operation") {
        nodeList.forEach(item => {
          let newIndex = item.findIndex(a => a.ProcessOperationId == doc.formData.ProcessOperationId)
          if (newIndex > -1) {
            if (item[newIndex].nodeList && item[newIndex].nodeList.length > 0) {
              nodeList = nodeList.concat(item[newIndex].nodeList)
            }
            item.splice(newIndex, 1)
          }
          item.forEach(item1 => {
            if (item1.nodeList && item1.nodeList.length > 0) {
              item1.nodeList = this.deleteNode1(item1.nodeList, type)
            }
          })
        })
        nodeList = nodeList.filter(a => { return a.length != 0 })
      }
      return nodeList
    },
    deleteRowC(type) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (type == "Stage") {
          if (doc.formData.isNew) {
            doc.StageList.forEach(item1 => {
              let newIndex = item1.findIndex(a => a.isNew == true && a.ProcessStageId == doc.formData.ProcessStageId)
              if (newIndex > -1) {
                item1.splice(newIndex, 1)
                doc.currentNode = ""
                doc.canConfig = false
              }
              item1.forEach(item11 => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  doc.deleteNode(item11.nodeList, type)
                }
              })
            })
          } else {
            let json = JSON.parse(JSON.stringify(doc.StageList))
            json.forEach(item1 => {
              let newIndex = item1.findIndex(a => a.ProcessStageId == doc.formData.ProcessStageId)
              if (newIndex > -1) {
                item1.splice(newIndex, 1)
              }
              item1.forEach(item11 => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  item11.nodeList = doc.deleteNode1(item11.nodeList, type)
                }
              })
            })
            json = doc.getSaveJson(json, type)
            console.log(json)
            var url = "/api/Process/SaveProcessStage?processId=" + doc.DesignData.ProcessId
            doc.$http.post(url, JSON.stringify(json)).then(res => {
              doc.edit_loadingC = false
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.refreshData(doc.configType)
                doc.currentNode = ""
                doc.canConfig = false
              } else {
                doc.edit_loadingC = false
                doc.$message.error(doc.resMessage(res));
              }
            });
            // var url = "/api/Process/DeleteProcessStageById";
            // doc.$http.get(url, { id: doc.currentNode }).then(res => {
            //   if (res.status == 200) {
            //     doc.$message.success(doc.$t("UI.删除成功"));
            //     doc.currentNode = ""
            //     doc.canConfig = false
            //     doc.getStageList();
            //   } else {
            //     doc.$message.error(doc.resMessage(res));
            //   }
            // });
          }
        }
        if (type == "Operation") {
          if (doc.formData.isNew) {
            doc.OperationList.forEach(item1 => {
              let newIndex = item1.findIndex(a => a.isNew == true && a.ProcessOperationId == doc.formData.ProcessOperationId)
              if (newIndex > -1) {
                item1.splice(newIndex, 1)
                doc.currentNode = ""
                doc.canConfig = false
              }
              item1.forEach(item11 => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  doc.deleteNode(item11.nodeList, type)
                }
              })
            })
          } else {
            let json = JSON.parse(JSON.stringify(doc.OperationList))
            json.forEach(item1 => {
              let newIndex = item1.findIndex(a => a.ProcessOperationId == doc.formData.ProcessOperationId)
              if (newIndex > -1) {
                item1.splice(newIndex, 1)
              }
              item1.forEach(item11 => {
                if (item11.nodeList && item11.nodeList.length > 0) {
                  item11.nodeList = doc.deleteNode1(item11.nodeList, type)
                }
              })
            })
            json = doc.getSaveJson(json, type)
            console.log(json)
            var url = "/api/Process/SaveProcessOperation?processStageId=" + doc.StageData.ProcessStageId
            doc.$http.post(url, JSON.stringify(json)).then(res => {
              doc.edit_loadingC = false
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.refreshData(doc.configType)
                doc.currentNode = ""
                doc.canConfig = false
              } else {
                doc.edit_loadingC = false
                doc.$message.error(doc.resMessage(res));
              }
            });
            // var url = "/api/Process/GetProcessOperationById";
            // doc.$http.get(url, { id: doc.currentNode }).then(res => {
            //   if (res.status == 200) {
            //     doc.$message.success(doc.$t("UI.删除成功"));
            //     doc.currentNode = ""
            //     doc.canConfig = false
            //     doc.getOperationList();
            //   } else {
            //     doc.$message.error(doc.resMessage(res));
            //   }
            // });
          }
        }
        if (type == "Action") {
          if (doc.formData.isNew) {
            let newIndex = doc.ActionList.findIndex(a => a.isNew == true && a.ProcessActionId == doc.formData.ProcessActionId)
            if (newIndex > -1) {
              doc.ActionList.splice(newIndex, 1)
              doc.currentNode = ""
              doc.canConfig = false
            }
          } else {
            let newArr = JSON.parse(JSON.stringify(doc.ActionList))
            let newIndex = newArr.findIndex(a => a.ProcessActionId == doc.formData.ProcessActionId)
            if (newIndex > -1) {
              newArr.splice(newIndex, 1)
              newArr.forEach((item, index) => {
                if (item.ProcessActionId.length > 20) {
                  delete item.ProcessActionId
                }
                item.ProcessActionSN = index + 1
              })
              var url = "/api/Process/SaveProcessAction?processOperationId=" + doc.OperationData.ProcessOperationId
              doc.$http.post(url, JSON.stringify(newArr)).then(res => {
                doc.edit_loadingC = false
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.refreshData(doc.configType)
                  doc.currentNode = ""
                  doc.canConfig = false
                } else {
                  doc.edit_loadingC = false
                  doc.$message.error(doc.resMessage(res));
                }
              });
              // var url = "/api/Process/DeleteProcessActionById";
              // doc.$http.get(url, { id: doc.currentNode }).then(res => {
              //   if (res.status == 200) {
              //     doc.$message.success(doc.$t("UI.删除成功"));
              //     doc.currentNode = ""
              //     doc.canConfig = false
              //     doc.getActionList();
              //   } else {
              //     doc.$message.error(doc.resMessage(res));
              //   }
              // });
            }
          }
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    // 编辑操作
    handleShow(type, row) {
      this.canEdit = false
      this.dialogName = this.$t('UI.查看');
      this.editVisible = true;
      this.edit_loading = false
      this.addType = type
      this.getById(row, type)
    },
    // 编辑操作
    handleEdit(type, row) {
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑工艺')
      this.editVisible = true;
      this.edit_loading = false
      this.addType = type
      this.$nextTick(() => {
        this.formDataP = {}
        this.$refs.formDataP.resetFields();
        this.getById(row, type)
      })
    },
    getById(row, type) {
      let doc = this
      if (type == "Process") {
        this.$http.get("/api/Process/GetProcessById?id=" + row.ProcessId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formDataP = result
            this.canConfig = false
            this.configType = "Stage"
            this.currentNode = ""
            this.DesignData = JSON.parse(JSON.stringify(this.formDataP))
            this.getStageList()
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Stage") {
        this.$http.get("/api/Process/GetProcessStageById?id=" + row.ProcessStageId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.formData.WorkUnits = this.formData.ProcessStageWorkUnit.map(a => { return a.WorkUnitId })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Operation") {
        this.$http.get("/api/Process/GetProcessOperationById?id=" + row.ProcessOperationId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == "Action") {
        this.$http.get("/api/Process/GetProcessActionById?id=" + row.ProcessActionId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.formData.ProcessParam.forEach(item => {
              let obj = this.ParamList.find(a => { return a.ParamId == item.ParamId })
              if (obj) {
                item.DataSrcType = obj.DataSrcType
                item.ValueType = obj.ValueType
                item.ValuePrecision = obj.ValuePrecision
                item.ValueDefault = obj.ValueDefault
              }
            })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formDataP"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1
          if (this.addType == "Process") {
            url1 = doc.formDataP.ProcessId
              ? "/api/Process/UpdateProcess"
              : "/api/Process/CreateProcess";
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(this.formDataP)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              if (this.addType == "Process") {
                if (!doc.formDataP.ProcessId) {//新增
                  doc.searchData.PageIndex = 1;
                  doc.getData();
                  doc.formDataP.ProcessId = JSON.parse(res.data)
                  doc.DesignData = JSON.parse(JSON.stringify(this.formDataP))
                } else {
                  doc.getData();
                  doc.DesignData = JSON.parse(JSON.stringify(this.formDataP))
                }
                this.getById(doc.DesignData, "Process")
              } else {
                this.getDesignData()
              }
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
    getParentNode(nodeList, nodeParentList, type) {
      if (type == "Stage") {
        nodeList.forEach((item, index) => {
          item.forEach((item1, index1) => {
            if (item1.nodeList) {
              this.getParentNode(item1.nodeList, [{ ParentId: item1.ProcessStageId, ParentName: item1.ProcessStageName }], type)
            }
            if (item1.nodeList && item1.nodeList.length > 0) {
              let list = []
              item1.nodeList[item1.nodeList.length - 1].forEach(node => {
                list = list.concat(node.lastChildList)
              })
              item1.lastChildList = list
            } else {
              item1.lastChildList = [{ ParentId: item1.ProcessStageId, ParentName: item1.ProcessStageName }]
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
      }
      if (type == "Operation") {
        nodeList.forEach((item, index) => {
          item.forEach((item1, index1) => {
            if (item1.nodeList) {
              this.getParentNode(item1.nodeList, [{ ParentId: item1.ProcessOperationId, ParentName: item1.ProcessOperationName }], type)
            }
            if (item1.nodeList && item1.nodeList.length > 0) {
              let list = []
              item1.nodeList[item1.nodeList.length - 1].forEach(node => {
                list = list.concat(node.lastChildList)
              })
              item1.lastChildList = list
            } else {
              item1.lastChildList = [{ ParentId: item1.ProcessOperationId, ParentName: item1.ProcessOperationName }]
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
      }
    },
    getSaveJson(dataList, type) {
      let json = []
      if (type == "Stage") {
        dataList.forEach((item, index) => {
          item.forEach((item1, index1) => {
            if (item1.nodeList) {
              this.getParentNode(item1.nodeList, [{ ParentId: item1.ProcessStageId, ParentName: item1.ProcessStageName }], type)
            }
            if (item1.nodeList && item1.nodeList.length > 0) {
              let list = []
              item1.nodeList[item1.nodeList.length - 1].forEach(node => {
                list = list.concat(node.lastChildList)
              })
              item1.lastChildList = list
            } else {
              item1.lastChildList = [{ ParentId: item1.ProcessStageId, ParentName: item1.ProcessStageName }]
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
          if (item.ProcessStageId.length > 20) {
            delete item.ProcessStageId
            let arr = []
            item.WorkUnits.forEach(item => {
              let d = { WorkUnitId: item }
              arr.push(d)
            })
            item.ProcessStageWorkUnit = arr
          }
          item.ParentNode.forEach(item1 => {
            if (item1.ParentId.length > 20) {
              delete item1.ParentId
            }
            item1.CurrentName = item.ProcessStageName
          })
          item.ProcessStageNodeParent = item.ParentNode
          delete item.ParentNode
          delete item.lastChildList
          delete item.nodeList
        })
      }
      if (type == "Operation") {
        dataList.forEach((item, index) => {
          item.forEach((item1, index1) => {
            if (item1.nodeList) {
              this.getParentNode(item1.nodeList, [{ ParentId: item1.ProcessOperationId, ParentName: item1.ProcessOperationName }], type)
            }
            if (item1.nodeList && item1.nodeList.length > 0) {
              let list = []
              item1.nodeList[item1.nodeList.length - 1].forEach(node => {
                list = list.concat(node.lastChildList)
              })
              item1.lastChildList = list
            } else {
              item1.lastChildList = [{ ParentId: item1.ProcessOperationId, ParentName: item1.ProcessOperationName }]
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
          if (item.ProcessOperationId.length > 20) {
            delete item.ProcessOperationId
          }
          item.ParentNode.forEach(item1 => {
            if (item1.ParentId.length > 20) {
              delete item1.ParentId
            }
            item1.CurrentName = item.ProcessOperationName
          })
          item.ProcessOperationNodeParent = item.ParentNode
          delete item.ParentNode
          delete item.lastChildList
          delete item.nodeList
        })
      }
      return json
    },
    // 保存编辑
    saveEditC() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1
          let formData = JSON.parse(JSON.stringify(this.formData))
          let type
          let json = []
          if (this.configType == "Stage") {
            console.log(this.StageList)
            let arr = []
            formData.WorkUnits.forEach(item => {
              let d = { WorkUnitId: item }
              arr.push(d)
            })
            formData.ProcessStageWorkUnit = arr
            if (formData.isNew) {
              delete formData.ProcessStageId
              //按格式生成ParentNode
              json = this.getSaveJson(this.StageList, "Stage")
              console.log(json)
            }
            url1 = formData.ProcessStageId ? "/api/Process/UpdateProcessStage" : "/api/Process/SaveProcessStage?processId=" + this.DesignData.ProcessId
            type = formData.ProcessStageId ? 2 : 1
          }
          if (this.configType == "Operation") {
            if (formData.isNew) {
              delete formData.ProcessOperationId
              //按格式生成ParentNode
              json = this.getSaveJson(this.OperationList, "Operation")
              console.log(json)
            }
            url1 = formData.ProcessOperationId
              ? "/api/Process/UpdateProcessOperation"
              : "/api/Process/SaveProcessOperation?processStageId=" + this.StageData.ProcessStageId
            type = formData.ProcessOperationId ? 2 : 1
          }
          if (this.configType == "Action") {
            if (formData.isNew) {
              delete formData.ProcessActionId
              doc.ActionList.forEach((item, index) => {
                if (item.ProcessActionId.length > 20) {
                  delete item.ProcessActionId
                }
                item.ProcessActionSN = index + 1
              })
              json = doc.ActionList
            }
            url1 = formData.ProcessActionId
              ? "/api/Process/UpdateProcessAction"
              : "/api/Process/SaveProcessAction?processOperationId=" + doc.OperationData.ProcessOperationId
            type = formData.ProcessActionId ? 2 : 1
          }
          if (this.edit_loadingC) {
            return
          }
          this.edit_loadingC = true
          this.$http.post(url1, type == 1 ? JSON.stringify(json) : JSON.stringify(formData)).then(res => {
            doc.edit_loadingC = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.formData.isNew = false
              // if (this.configType == "Stage") {
              //   doc.formData.ProcessStageId = JSON.parse(res.data)
              // }
              // if (this.configType == "Operation") {
              //   doc.formData.ProcessOperationId = JSON.parse(res.data)
              // }
              // if (this.configType == "Action") {
              //   doc.formData.ProcessActionId = JSON.parse(res.data)
              // }
              this.refreshData(this.configType)
              // if (type == 1) {
              //   this.refreshForm(this.configType)
              // }
              // this.currentNode = JSON.parse(res.data)
              this.currentNode = ""
              this.canConfig = false
            } else {
              doc.edit_loadingC = false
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
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd(type, item) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.addType = type
      this.dialogName = this.$t('UI.新增工艺')
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataP = {
          Memo: "",
        };
        this.$refs.formDataP.resetFields();
      });
    },
    handleAddC(type, data, position, item, list, upIndex, upList, lastChild) {
      this.edit_loadingC = false
      this.activeName = "first";
      this.canConfig = true
      this.currentNode = ""
      this.$forceUpdate();
      this.$nextTick(function () {
        // this.formData = {
        //   Memo: "",
        // };
        if (type == "Stage") {
          //开始下方的按钮top-top,右侧right,下方bottom,合并节点all
          if (position == "top-top") {
            if (this.StageList.length > 0) {
              this.currentNode = this.guid()
              this.StageList[0].push({ ProcessStageId: this.currentNode, ProcessId: data.ProcessId, ExecMode: 0, Memo: "", WorkUnits: [], ProcessStageNodeParent: [], isNew: true })
            } else {
              this.currentNode = this.guid()
              this.StageList = [[{ ProcessStageId: this.currentNode, ProcessId: data.ProcessId, ExecMode: 0, Memo: "", WorkUnits: [], ProcessStageNodeParent: [], isNew: true }]]
            }
            console.log(this.StageList)
          } else if (position == "right") {
            let index = list.findIndex(a => { return a.ProcessStageId == item.ProcessStageId })
            this.currentNode = this.guid()
            list.splice(index + 1, 0, { ProcessStageId: this.currentNode, ProcessId: data.ProcessId, ExecMode: 0, Memo: "", WorkUnits: [], ProcessStageNodeParent: item.ProcessStageNodeParent, isNew: true })
          } else if (position == "bottom") {
            this.currentNode = this.guid()
            item.nodeList = item.nodeList ? item.nodeList : []
            item.nodeList.unshift([{ ProcessStageId: this.currentNode, ProcessId: data.ProcessId, ExecMode: 0, Memo: "", WorkUnits: [], ProcessStageNodeParent: [{ ParentId: item.ProcessStageId }], isNew: true }])
            this.StageList = JSON.parse(JSON.stringify(this.StageList))
            console.log(this.StageList)
          } else if (position == "all") {
            console.log(list)
            this.currentNode = this.guid()
            let str = upList[upIndex].map(a => { return a.childLast }).sort((a, b) => { return a - b }).join(',')
            let arr = str.split(',')
            let parent = []
            arr.forEach(up => {
              let obj = { ParentId: up }
              parent.push(obj)
            })
            upList.splice(upIndex + 1, 0, [{ ProcessStageId: this.currentNode, ProcessId: data.ProcessId, ExecMode: 0, Memo: "", WorkUnits: [], ProcessStageNodeParent: parent, isNew: true }])
          }
          this.StageList.forEach(item1 => {
            item1.forEach(item11 => {
              if (item11.ProcessStageId == this.currentNode) {
                this.formData = item11
              }
              if (item11.nodeList) {
                this.getFormData(item11.nodeList, type)
              }
            })
          })
        }
        if (type == "Operation") {
          if (position == "top-top") {
            if (this.OperationList.length > 0) {
              this.currentNode = this.guid()
              this.OperationList[0].push({ ProcessOperationId: this.currentNode, ProcessStageId: data.ProcessStageId, ExecMode: 0, Memo: "", ProcessOperationNodeParent: [], isNew: true })
            } else {
              this.currentNode = this.guid()
              this.OperationList = [[{ ProcessOperationId: this.currentNode, ProcessStageId: data.ProcessStageId, ExecMode: 0, Memo: "", ProcessOperationNodeParent: [], isNew: true }]]
            }
            console.log(this.OperationList)
          } else if (position == "right") {
            let index = list.findIndex(a => { return a.ProcessOperationId == item.ProcessOperationId })
            this.currentNode = this.guid()
            list.splice(index + 1, 0, { ProcessOperationId: this.currentNode, ProcessStageId: data.ProcessStageId, ExecMode: 0, Memo: "", ProcessOperationNodeParent: item.ProcessOperationNodeParent, isNew: true })
          } else if (position == "bottom") {
            this.currentNode = this.guid()
            item.nodeList = item.nodeList ? item.nodeList : []
            item.nodeList.unshift([{ ProcessOperationId: this.currentNode, ProcessStageId: data.ProcessStageId, ExecMode: 0, Memo: "", ProcessOperationNodeParent: [{ ParentId: item.ProcessOperationId }], isNew: true }])
            this.OperationList = JSON.parse(JSON.stringify(this.OperationList))
            console.log(this.OperationList)
          } else if (position == "all") {
            console.log(list)
            this.currentNode = this.guid()
            let str = upList[upIndex].map(a => { return a.childLast }).sort((a, b) => { return a - b }).join(',')
            let arr = str.split(',')
            let parent = []
            arr.forEach(up => {
              let obj = { ParentId: up }
              parent.push(obj)
            })
            upList.splice(upIndex + 1, 0, [{ ProcessOperationId: this.currentNode, ProcessStageId: data.ProcessStageId, ExecMode: 0, Memo: "", ProcessOperationNodeParent: parent, isNew: true }])
          }
          this.OperationList.forEach(item1 => {
            item1.forEach(item11 => {
              if (item11.ProcessOperationId == this.currentNode) {
                this.formData = item11
              }
              if (item11.nodeList) {
                this.getFormData(item11.nodeList, type)
              }
            })
          })
        }
        if (type == "Action") {
          // // this.formData.ProcessOperationId = item.ProcessOperationId
          // // this.formData.ProcessParam = []
          // let filter = this.ActionList.filter(a => { return a[0] && a[0].ProcessActionSN == sn })
          // if (filter.length > 0) {
          //   this.ActionList.forEach(item1 => {
          //     if (item1[0] && sn == item1[0].ProcessActionSN) {
          //       this.currentNode = this.guid()
          //       item1.push({ ProcessActionId: this.currentNode, ProcessOperationId: item.ProcessOperationId, ProcessActionSN: sn, Memo: "", ProcessParam: [], isNew: true })
          //       // this.formData = { ProcessActionId: this.currentNode, ProcessOperationId: item.ProcessOperationId, ProcessActionSN: sn,  Memo: "", ProcessParam: [], isNew: true }
          //     }
          //   })
          // } else {
          //   this.currentNode = this.guid()
          //   let arr1 = this.ActionList.filter(a => { return a[0] && a[0].ProcessActionSN < sn })
          //   let arr2 = this.ActionList.filter(a => { return a[0] && a[0].ProcessActionSN > sn })
          //   let newarr = [[{ ProcessActionId: this.currentNode, ProcessOperationId: item.ProcessOperationId, ProcessActionSN: sn, Memo: "", ProcessParam: [], isNew: true }]]
          //   this.ActionList = arr1.concat(newarr).concat(arr2)
          //   // this.formData = { ProcessActionId: this.currentNode, ProcessOperationId: item.ProcessOperationId, ProcessActionSN: sn, Memo: "", ProcessParam: [], isNew: true }
          // }
          // this.ActionList.forEach(item1 => {
          //   item1.forEach(item11 => {
          //     if (item11.ProcessActionId == this.currentNode) {
          //       this.formData = item11
          //     }
          //   })
          // })
        }
        this.$refs.formData.resetFields();
      });
    },
    handleAddAction(index, item) {
      this.edit_loadingC = false
      this.activeName = "first";
      this.canConfig = true
      this.currentNode = ""
      this.$forceUpdate();
      this.$nextTick(function () {
        this.currentNode = this.guid()
        let obj = { ProcessActionId: this.currentNode, ProcessOperationId: item.ProcessOperationId, Memo: "", ProcessParam: [], isNew: true }
        this.ActionList.splice(index, 0, obj)
        this.ActionList.forEach(item1 => {
          if (item1.ProcessActionId == this.currentNode) {
            this.formData = item1
          }
        })
        this.$refs.formData.resetFields();
      });
    },
    getFormData(nodeList, type) {
      if (type == "Stage") {
        nodeList.forEach(item => {
          item.forEach(item1 => {
            if (item1.ProcessStageId == this.currentNode) {
              this.formData = item1
            }
            if (item1.nodeList) {
              this.getFormData(item1.nodeList, type)
            }
          })
        })
      }
      if (type == "Operation") {
        nodeList.forEach(item => {
          item.forEach(item1 => {
            if (item1.ProcessOperationId == this.currentNode) {
              this.formData = item1
            }
            if (item1.nodeList) {
              this.getFormData(item1.nodeList, type)
            }
          })
        })
      }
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
    refreshForm(type) {
      this.edit_loadingC = false
      this.activeName = "first";
      this.canConfig = true
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
        };
        if (type == "Stage") {
          this.formData.ProcessId = this.DesignData.ProcessId
          this.formData.ExecMode = 0
          this.formData.WorkUnits = []
        }
        if (type == "Operation") {
          this.formData.ProcessStageId = this.StageData.ProcessStageId
          this.formData.ExecMode = 0
        }
        if (type == "Action") {
          this.formData.ProcessOperationId = this.OperationData.ProcessOperationId
          this.formData.ProcessParam = []
        }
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

.checkItem:after {
  position: absolute;
  content: "";
  width: 12px;
  height: 8px;
  top: 10px;
  border-radius: 2px;
  right: -10px;
  background-color: blueviolet;
}
.checkItem >>> .el-checkbox__label {
  padding-left: 7px;
}
.checkItem1:after {
  background-color: rgba(52, 210, 122, 1);
}
.checkItem2:after {
  background-color: rgba(54, 98, 236, 1);
}
.checkItem3:after {
  background-color: rgba(245, 177, 145, 1);
}
.checkItem5:after {
  background-color: rgba(245, 60, 77, 1);
}
.content {
  position: relative;
  width: 100%;
  min-height: 400px;
  overflow: scroll;
  display: flex;
  flex-wrap: wrap;
}
.content-top {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex;
}
.content-top-item {
  width: 25%;
}
.content-item-title {
  font-size: 20px;
  font-weight: bold;
  text-align: center;
}
.content-main {
  position: relative;
  width: 100%;
  max-height: 560px;
  display: flex;
  align-items: center;
  overflow: scroll;
}
.content-main-item {
  width: 25%;
}
.content-node-items {
  background: #99a9bf;
  margin: 10px 20px;
}
.content-node-item {
  min-width: 180px;
  font-size: 16px;
  text-align: center;
  line-height: 24px;
  background: #cbdded;
  padding: 12px;
  margin: 12px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
}
.content-node-item-main {
  width: 100%;
  display: flex;
  /* flex-wrap: wrap; */
  justify-content: space-between;
  align-items: center;
}
.content-node-item-children {
  width: 100%;
  background: #ffffff;
  margin-top: 10px;
  display: flex;
}
.content-node {
  position: relative;
  display: flex;
  align-items: center;
}
.content-node + .content-node::after {
}
.content-node + .content-node::before {
  content: "";
  position: absolute;
  left: -20px;
  top: 50%;
  width: 40px;
  height: 2px;
  background-color: #cbdded;
}
.content-main .el-button--small {
  padding: 2px;
  width: 20px;
  height: 20px !important;
  min-height: unset;
}
.el-button + .el-button {
  margin-left: 6px;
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
  padding: 0px 20px;
  height: 40px;
  line-height: 40px;
  border: 1px solid #8076a3;
  border-radius: 6px;
  z-index: 1;
  background: #e9e9f9;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  margin: 0 auto;
}
.node-box1 {
  background: #8076a3;
  color: #ffffff;
  border-radius: 20px;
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
  height: 40px;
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
.el-breadcrumb {
  line-height: 40px;
}
.el-breadcrumb-item-bold {
  font-weight: bold;
  font-size: 16px;
}
>>> .el-breadcrumb__inner {
  cursor: pointer;
}
.config-head {
  position: relative;
  height: 40px;
  line-height: 40px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #dfe3e8;
  display: flex;
  justify-content: space-between;
}
.config-head-title {
  font-size: 16px;
  font-weight: bold;
}
.config-con {
  padding: 12px;
  padding: 12px;
  height: calc(100% - 40px);
  box-sizing: border-box;
  padding-bottom: 40px;
}
.config-bottom {
  position: absolute;
  bottom: 0;
  text-align: center;
  width: 100%;
}
</style>
