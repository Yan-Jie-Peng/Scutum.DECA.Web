<template>
  <div>
    <div class="container" style="overflow-x:auto">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <!-- <el-button type="primary" @click="handleSchedule" v-has="suffix+'schedule'" v-if="$store.state.EnterpriseCode=='QianHong'">{{ $t('UI.手动排产') }}</el-button> -->
          <!-- <el-button type="primary" @click="handleScheduleAuto" v-has="suffix+'schedule'" v-if="$store.state.EnterpriseCode=='QianHong'">{{ $t('UI.自动排产') }}</el-button> -->
          <!-- <el-button type="primary" @click="K3ERPSync" v-loading.fullscreen="loadingERPSync" element-loading-custom-class="darkLoading" element-loading-background="rgba(0,0,0,0.7)" :element-loading-text="$store.state.ERPSyncLoading" v-has="suffix+'k3sync'" v-if="$store.state.EnterpriseCode=='QianHong'"> {{$t("UI.同步")}} </el-button> -->
          <!-- 查询条件 -->
          <el-row class="t-search-container">
            <div class="t-search-out2" v-show="showType == 'list'">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div v-show="showType == 'chart'" style='margin-right:10px'>
              <!-- <el-date-picker v-model="searchDataChart.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.计划开始时间')" :end-placeholder="$t('UI.计划结束时间')" @change="changeDateChart" :clearable="false">
              </el-date-picker> -->
              <el-date-picker v-model="searchDataChart.DataRangeChartDay" value-format="YYYY-MM-DD" type="date" format="YYYY-MM-DD" :placeholder="$t('UI.选择日期')" @change="changeDateChart" :clearable="false">
              </el-date-picker>
            </div>
            <div v-show="showType == 'chart'" style='margin-right:10px'>
              <newOption v-model="searchDataChart.WorkShiftId" :placeholder="$t('UI.班次')" :optionData="WorkShiftListOption" value="WorkShiftId" label="WorkShiftName" @changeSelect="changeDateChart"></newOption>
            </div>
            <div v-show="showType == 'list'" style='margin-right:10px'>
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.工单开始日期')" :end-placeholder="$t('UI.工单结束日期')" @change="changeDate">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div :class="fullChartVisible?'fullChart':'no-fullchart'">
        <!-- <el-tabs type="border-card" class='tab1' style="margin-top:10px;height:100%" @tab-click="handleClick" v-model="showType">
          <el-tab-pane :label="$t('UI.资源视图')" name="chart"> -->
        <!-- <template #label>
              <span>
                <span>{{ $t('UI.资源视图') }}</span>
              </span>
            </template> -->
        <!-- 甘特图 -->
        <div :style="{width:'100%',height:fullChartVisible?allHeight-44+'px':'100%',background:'#fff','margin-top':'10px'}">
          <!-- <div style="position:relative;z-index:1;display:flex;justify-content:right;width:100%;margin-bottom:10px">
            <el-tooltip effect="light" :content="fullChartVisible?$t('UI.取消全屏'):$t('UI.全屏')" placement="top">
              <i class="s-icon-quanping s-iconfont" style="font-size:20px;cursor:pointer;margin-left:5px" @click="showFullChart" v-if="showType=='chart'"></i>
            </el-tooltip>
          </div> -->
          <!-- <el-tabs class='tab2'>
                <el-tab-pane abel="">
                </el-tab-pane>
              </el-tabs> -->
          <div :style="{width:'100%',height:!fullChartVisible?$store.state.maxTableHeight +'px':'calc(100% )'}" v-loading="loadingChart">
            <fd-gantt :StaffList="StaffList" :dayWidth="112.5" :tdHeight="80" ref="fd-gantt-demo" :end-date="DataRangeChartEnd" :start-date="DataRangeChartStart" :date-type="gantDateType" :data="chartData" :columns="columns" :lineHeight="lineHeight" @updateData="updateData" @lineMouseMove="lineMouseMove" @lineMouseLeave="lineMouseLeave" @lineMouseDown="lineMouseDown" @lineMouseUp="lineMouseUp" @lineMouseEnter="lineMouseEnter" @changeGantDate="changeGantDate0" @changeStarff="changeStarff">
              <!-- 表头列slot。可以不写 -->
              <template #th="{ scope }">
                <!-- <span v-if="scope.index==0">
                      <el-checkbox-group v-model="CheckPUSourceType" @change='InitGantt'>
                        <el-checkbox label="1">{{ $t('UI.设备') }}</el-checkbox>
                        <el-checkbox label="2">{{ $t('UI.产线') }}</el-checkbox>
                      </el-checkbox-group>
                    </span>
                    <span v-else> -->
                {{ scope.item.label }}
                <!-- </span> -->
              </template>
              <!-- 表格列。可以不写 -->
              <template #td="{ scopeTr,scopeTd }">
                <!-- trChildren://一个工单在多个设备上运行 -->
                <!-- <div v-if="scopeTr.item_tr.trChildren&&scopeTr.item_tr.trChildren.length>0&&scopeTd.index_td==0">
                      <div v-for="(item,index) in scopeTr.item_tr.trChildren" :key="index" style="height:30px;line-height:30px;;padding-left:10px" :class="item.PUSourceStatus==200?'PUSourceStatus-200':item.PUSourceStatus==100?'PUSourceStatus-100':item.PUSourceStatus==210?'PUSourceStatus-210':item.PUSourceStatus==300?'PUSourceStatus-300':item.PUSourceStatus==310?'PUSourceStatus-310':item.PUSourceStatus==400?'PUSourceStatus-400':item.PUSourceStatus">
                        <span style="color:#333">{{item.PUSourceCode}}</span> {{ '【'+item.PUSourceStatusName+'】' }}
                      </div>
                    </div>
                    <div v-else> -->
                <!-- 200 运行 -->
                <!-- 100 空闲 -->
                <!-- 210 调机 工单号， 工单号详情  -->
                <!-- 300故障  报警、维修 -->
                <!--310 保养,保养详情 -->
                <!--400停机 -->
                <!-- <div style="padding-left:10px" :class="scopeTr.item_tr.PUSourceStatus==200?'PUSourceStatus-200':scopeTr.item_tr.PUSourceStatus==100?'PUSourceStatus-100':scopeTr.item_tr.PUSourceStatus==210?'PUSourceStatus-210':scopeTr.item_tr.PUSourceStatus==300?'PUSourceStatus-300':scopeTr.item_tr.PUSourceStatus==310?'PUSourceStatus-310':scopeTr.item_tr.PUSourceStatus==400?'PUSourceStatus-400':''"><span style="color:#333">{{ scopeTr.item_tr['PUSourceCode']}}</span>{{ '【'+scopeTr.item_tr.PUSourceStatusName+'】'}}</div>
                    </div> -->
                <div v-if="scopeTd.index_td!=0">{{ scopeTr.item_tr[scopeTd.item_td.prop] }}</div>
                <div v-else style="height:100%">
                  <!-- <span v-show="scopeTr.item_tr.ProductionPlanId||scopeTr.item_tr.SubProductionPlanId" style="width:20px;display: inline-block;"></span>
                      <span v-show="!scopeTr.item_tr.ParentPlanId&&scopeTr.item_tr.PlanId" class="zhuText">{{ $t('UI.主') }}</span> -->
                  <div style="display:flex;align-items: center;justify-content: center;height:100%" class="Equipment-td">
                    <div> {{ scopeTr.item_tr[scopeTd.item_td.prop] }}</div>
                    <!-- <el-icon style="font-size:17px;color:#999;margin-left:4px;cursor: pointer;display:none" @click="chooseWorkOrder(scopeTr.item_tr)">
                          <CirclePlus />
                        </el-icon> -->
                  </div>
                  <!-- <span v-show="scopeTr.item_tr.IsERP" style="fontSize:10px;color:#e6a23c;background:rgba(230, 162, 60,0.1);;padding:2px;border-radius:2px">ERP</span> -->
                </div>
              </template>
              <!-- 表格甘特图的条 -->
              <!-- linePosition用于计划，主计划包裹子计划 。工单的页面不需要linePosition-->
              <!-- <template #linePosition="{ scopeTr,scopeLine }">
                    <div style="position: relative;width:100%;height:100%;display: flex;align-items: center;">
                      <div :class="scopeLine.item_line.OrderStatus==100?'PlanChildOut PlanStatusOpacity-100':scopeLine.item_line.OrderStatus==200?'PlanChildOut PlanStatusOpacity-200':scopeLine.item_line.OrderStatus==300?'PlanChildOut PlanStatusOpacity-300':scopeLine.item_line.OrderStatus==210?'PlanChildOut PlanStatusOpacity-210':scopeLine.item_line.OrderStatus==220?'PlanChildOut PlanStatusOpacity-220':scopeLine.item_line.OrderStatus==230?'PlanChildOut PlanStatusOpacity-230':'PlanChildOut PlanStatusOpacity-'" :style="getPlanChildOutWidthLeft(scopeTr,scopeLine)"></div>
                    </div>
                  </template> -->
              <template #line="{ scopeTr,scopeLine }">
                <div class="scope-line" style="position: relative;width:100%;height:100%;display: flex;align-items: center;" @contextmenu="mouseContextMenuAct($event,scopeTr,scopeLine)">
                  <div style="position: relative;width: 100%;height: calc(100% - 14px);display: flex;align-items: center;" :class="scopeLine.item_line.OrderStatus==100?'PlanStatusOpacity-100':scopeLine.item_line.OrderStatus==200?'PlanStatusOpacity-200':scopeLine.item_line.OrderStatus==300?'PlanStatusOpacity-300':scopeLine.item_line.OrderStatus==210?'PlanStatusOpacity-210':scopeLine.item_line.OrderStatus==220?'PlanStatusOpacity-220':scopeLine.item_line.OrderStatus==230?'PlanStatusOpacity-230':'PlanStatusOpacity-'" @click="showGantDetail(scopeLine.item_line)">
                    <div :isAuto="scopeLine.item_line.IsAuto?'1':'0'" :style="{position: 'relative',width:' 100%',height:lineHeight+'px'}" :class="scopeLine.item_line.OrderStatus==100?'PlanStatus-100':scopeLine.item_line.OrderStatus==200?'PlanStatus-200':scopeLine.item_line.OrderStatus==210?'PlanStatus-210':scopeLine.item_line.OrderStatus==220?'PlanStatus-220':scopeLine.item_line.OrderStatus==230?'PlanStatus-230':scopeLine.item_line.OrderStatus==300?'PlanStatus-300':'PlanStatus-'" :isReapeat="scopeLine.item_line.isReapeat">
                      <!-- 已经完成的进度条 -->
                      <!-- <div :style="{width:getPercentWidth(scopeLine.item_line),height:'100%'}" :class="scopeLine.item_line.PlanStatus==100?'PlanStatusFinished-100':scopeLine.item_line.PlanStatus==200?'PlanStatusFinished-200':scopeLine.item_line.PlanStatus==210?'PlanStatusFinished-210':scopeLine.item_line.PlanStatus==220?'PlanStatusFinished-220':scopeLine.item_line.PlanStatus==230?'PlanStatusFinished-230':scopeLine.item_line.PlanStatus==300?'PlanStatusFinished-300':''"></div> -->
                      <!-- 鼠标悬浮的时候内容,执行的状态显示百分比 -->
                      <div v-if="scopeLine.item_line.show_drag">
                        <div :style="{position:'absolute',right:0,fontSize:'12px',color:'#fff',top:'0px',width:'calc(100% - 8px)',right:'4px', lineHeight:lineHeight+'px'}">
                          <!-- <div style="float:left;width:calc(100% - 60px);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.ProductName }}</div>
                              <div style="float:right;width:50px;overflow: hidden; text-overflow: ellipsis; white-space: nowrap;text-align:right">{{ scopeLine.item_line.CompletionPercent }}%</div> -->
                          <el-popover placement="top-start" title="" :width="200" trigger="hover">
                            <template #reference>
                              <div :style="{'float':'left',width:'100%',overflow: 'hidden', 'text-overflow': 'ellipsis','white-space': 'nowrap','box-sizing':'border-box','padding-left':getLinePaddingLeft(scopeLine.item_line)}">{{ scopeLine.item_line.OrderNO }} / {{ scopeLine.item_line.ProductName }} / {{ scopeLine.item_line.ProductSpc? scopeLine.item_line.ProductSpc:$t('UI.无') }} / {{ scopeLine.item_line.Quantity }} <template v-if="$store.state.EnterpriseCode=='QianHong'"> / {{ scopeLine.item_line.MoldName?scopeLine.item_line.MoldName:$t('UI.无') }} </template> / {{ scopeLine.item_line.IsAuto?$t('UI.自动'):$t('UI.手动') }} / {{ scopeLine.item_line.UserDefine1?scopeLine.item_line.UserDefine1:$t('UI.无')}} / {{ scopeLine.item_line.Memo?scopeLine.item_line.Memo:$t('UI.无') }}</div>
                            </template>
                            <div>
                              <div style="font-size:18px;">{{ $t('UI.工单详情') }}</div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.工单号') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.OrderNO}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.开始时间') }}</div>
                                <div class="popover-item2">{{$moment(scopeLine.item_line.StartDateTime).format("YYYY-MM-DD HH:mm")}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.结束时间') }}</div>
                                <div class="popover-item2">{{$moment(scopeLine.item_line.EndDateTime).format("YYYY-MM-DD HH:mm")}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.产品编码') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.ProductCode}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.产品名称') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.ProductName}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.规格') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.ProductSpc}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.数量') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.Quantity}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.模具') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.MoldName}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.模具LOGO') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.UserDefine1}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.生产模式') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.IsAuto?$t('UI.自动'):$t('UI.手动')}}</div>
                              </div>
                              <div class="popover-item">
                                <div class="popover-item1">{{ $t('UI.备注') }}</div>
                                <div class="popover-item2">{{scopeLine.item_line.Memo}}</div>
                              </div>
                            </div>
                            <!-- {{ scopeLine.item_line.OrderNO }} / {{ scopeLine.item_line.ProductName }} / {{ scopeLine.item_line.ProductSpc? scopeLine.item_line.ProductSpc:$t('UI.无') }} / {{ scopeLine.item_line.Quantity }} <template v-if="$store.state.EnterpriseCode=='QianHong'"> / {{ scopeLine.item_line.MoldName?scopeLine.item_line.MoldName:$t('UI.无') }} </template> / {{ scopeLine.item_line.CycleTime }} / {{ $t('UI.无') }} / {{ $t('UI.无') }} / {{ scopeLine.item_line.Memo?scopeLine.item_line.Memo:$t('UI.无') }} -->
                          </el-popover>

                        </div>
                      </div>
                      <!-- 鼠标不悬浮的时候内容,显示产品和计划数量 -->
                      <div v-else-if="(scopeLine.item_line.PlanStatus==200&&!scopeLine.item_line.show_drag)||(scopeLine.item_line.PlanStatus!=200)" :style="{position:'absolute',width:'calc(100% - 8px)',right:'4px',fontSize:'12px',color:'#fff',top:'0px', lineHeight:lineHeight+'px'}">
                        <!-- <div style="float:left;width:calc(100% - 64px);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.ProductName }}</div>
                            <div style="float:right;width:60px;overflow: hidden; text-overflow: ellipsis; white-space: nowrap;text-align:right">
                              <span>{{ scopeLine.item_line.Quantity }}</span>
                              <span v-if=" scopeLine.item_line.SameMoldOrderIDs">
                                <i class='s-iconfont s-icon-diejia1' style="font-size:10px;margin-left:2px"></i>
                              </span>
                            </div> -->
                        <div :style="{'float':'left',width:'100%',overflow: 'hidden', 'text-overflow': 'ellipsis','white-space': 'nowrap','box-sizing':'border-box','padding-left':getLinePaddingLeft(scopeLine.item_line)}">{{ scopeLine.item_line.OrderNO }} / {{ scopeLine.item_line.ProductName }} / {{ scopeLine.item_line.ProductSpc? scopeLine.item_line.ProductSpc:$t('UI.无') }} / {{ scopeLine.item_line.Quantity }} <template v-if="$store.state.EnterpriseCode=='QianHong'"> / {{ scopeLine.item_line.MoldName?scopeLine.item_line.MoldName:$t('UI.无') }} </template> / {{ scopeLine.item_line.IsAuto?$t('UI.自动'):$t('UI.手动') }} / {{ scopeLine.item_line.UserDefine1?scopeLine.item_line.UserDefine1:$t('UI.无')}} / {{ scopeLine.item_line.Memo?scopeLine.item_line.Memo:$t('UI.无') }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </fd-gantt>
          </div>

        </div>
        <!-- </el-tab-pane> -->
        <!-- <el-tab-pane label="" name="list">
            <template #label>
              <span>
                <span v-if="!fullChartVisible">{{ $t('UI.列表视图') }}</span>
              </span>
            </template>
            <div>
              <WorkOrderSchedulingList :type="CheckListList" v-if="tabClicks.indexOf('0')>-1" @handleEdit0="handleEdit" @handleSplit0="handleSplit" @show0="handleShow" :searchData0="searchData" :inputSearch0="inputSearch" ref="list0" @updateList="toUpdateList" @BindEquip0="BindEquip" @changeMoldRow0="changeMoldRow" @BindEquipAndMold0="BindEquipAndMold"></WorkOrderSchedulingList>

            </div>
          </el-tab-pane> -->
        <!-- </el-tabs> -->
        <div style="position:absolute;right:0;top:0px;height:39px;display:flex;align-items:center" v-show="showType == 'chart'||showType == 'card'">

        </div>
        <div style="position:absolute;right:0;top:0px;height:39px;display:flex;align-items:center" v-show="showType == 'list'">
          <!-- <div v-show="showType == 'list'" style="display:flex;align-items:center">
            <el-checkbox-group v-model="CheckListList" @change="refreshSearch" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check"> <el-checkbox label="100" class="checkItem checkItem4" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem checkItem5" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.等待') }}</el-checkbox>
              <el-checkbox label="210" class="checkItem checkItem6" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.运行') }}</el-checkbox>
              <el-checkbox label="220" class="checkItem checkItem7" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.暂停') }}</el-checkbox>
              <el-checkbox label="230" class="checkItem checkItem8" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.挂起') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem checkItem9" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.完成') }}</el-checkbox>
            </el-checkbox-group>
          </div> -->
        </div>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="handleType=='split'?$t('UI.拆分工单'):$t('UI.生产工单')" v-model="editVisible" :close-on-click-modal="false" top="50px">
      <div :style="{maxHeight:$store.state.maxTableHeight-100+'px',overflow:'auto'}" v-loading="loadingEdit">
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
          <el-row>
            <el-col :span="12" v-if="$store.state.EnterpriseCode=='QianHong'">
              <el-form-item :label="$t('UI.生产订单')" prop="ManufacturingOrderNO">
                <el-input :placeholder="$t('UI.请选择')" v-model="formData.ManufacturingOrderNO" readonly :disabled="!canEdit">
                  <template #append>
                    <el-button @click="showManufacturingOrder" icon="el-icon-search"></el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <!-- <el-col :span="8">
            <el-form-item :label="$t('UI.工单日期')" prop="OrderDate">
              <el-date-picker v-model="formData.OrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col> -->

            <el-col :span="12" v-if="$store.state.EnterpriseCode=='QianHong'">
              <el-form-item :label="$t('UI.工序')" prop="ProcessSegmentId">
                <el-select v-model="formData.ProcessSegmentId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit" @change="selectSegment()">
                  <el-option v-for="(item, index) in ProcessSegmentList" :key="index" :value="item.ProcessSegmentId" :label="item.ProcessFlowName+' - '+item.ProcessFlowVersion + ' - ' + item.ProcessSegmentName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.生产中心')" prop="WorkCenterId">
                <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit||handleType=='split'" @change="changeWorkCenter">
                  <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label=" item.WorkCenterName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.工单号')" prop="OrderNO">
                <el-input v-model="formData.OrderNO" maxlength="50" style="height:30px;line-height:30px;" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <!-- v-if="formData.ProductionUnit==1" -->
              <el-form-item :label="$t('UI.设备')" prop="ProductionUnitId">
                <el-select v-model="formData.ProductionUnitId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="(item, index) in EquipmentList" :key="index" :value="item.EquipmentId" :label="item.EquipmentName">
                  </el-option>
                </el-select>
              </el-form-item>
              <!-- <el-form-item :label="$t('UI.生产单元')" prop="ProductionUnitId" v-else-if="formData.ProductionUnit==2">
                <el-select v-model="formData.ProductionUnitId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="(item, index) in ProductionLineList" :key="index" :value="item.ProductionLineId" :label="item.ProductionLineCode + '    ' + item.ProductionLineName"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('UI.生产单元')" prop="ProductionUnitId" v-else>
                <el-cascader clearable v-model="formData.ProductionUnits" :options="ProductionUnitList" :show-all-levels="true">
                  <template #default="{ node, data }">
                    <span>{{ data.label }}</span>
                  </template>
                </el-cascader>
              </el-form-item> -->
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.模具')" prop="MoldId">
                <el-select v-model="formData.MoldId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item :label="$t('UI.计划开始日期')" prop="StartDateTime">
                <el-date-picker v-model="formData.StartDateTime" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.计划结束日期')" prop="EndDateTime">
                <el-date-picker v-model="formData.EndDateTime" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="$store.state.EnterpriseCode!='QianHong'">
              <el-form-item :label="$t('UI.成型周期(秒)')" prop="CycleTime">
                <el-input-number v-model="formData.CycleTime" :min="0" :precision="0" :disabled="!canEdit"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.备注')">
                <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeNameDtl">
          <!-- 工单详情 -->
          <el-tab-pane :label="$t('UI.工单详情')" name="detail">
            <el-table :data="formData.WorkOrderDetail" ref="demoTable" :empty-text="$t('UI.没有数据')">
              <el-table-column prop="ProductId" :label="$t('UI.产品')" align="center">
                <template #header>
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span @click="InitInventoryList">{{ $t('UI.产品') }}<i class="el-icon-refresh" style="cursor: pointer"></i></span>
                </template>
                <template #default="scope">
                  <newOptionList :ref="'listSelect'+scope.$index" :disabled="!canEdit||handleType=='split'" :modelValue="scope.row.ProductId" placeholder="" :filterable="true" :optionData="InventoryList" value="InventoryId" :inputArray="InventoryInputList" :labelArray="InventoryLabelList" listPosition="right" :loading="loadingInventory" @changeSelect="InventoryId=>{scope.row.ProductId=InventoryId}"></newOptionList>
                </template>
              </el-table-column>
              <!-- <el-table-column prop="CavityCount" label="" v-if="$store.state.EnterpriseCode!='QianHong'">
                <template #header>
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span @click="InitInventoryList">{{ $t('UI.穴数') }}</span>
                </template>
                <template #default="scope">
                  <el-input-number :min="0" :precision="0" :controls="false" v-model="scope.row.CavityCount" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
                  </el-input-number>
                </template>
              </el-table-column> -->
              <el-table-column prop="Quantity" :label="$t('UI.数量')">
                <template #header>
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.数量') }}</span>
                </template>
                <template #default="scope">
                  <el-input-number :min="0" :max="handleType=='split'?scope.row.maxQuantity:999999999" :precision="0" :controls="false" v-model="scope.row.Quantity" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
                  </el-input-number>
                </template>
              </el-table-column>
              <el-table-column prop="CompletionQuantity" :label="$t('UI.完成数量')" v-if="!canEdit">
                <template #default="scope">
                  <el-input-number :min="0" :controls="false" v-model="scope.row.CompletionQuantity" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
                  </el-input-number>
                </template>
              </el-table-column>
              <!-- <el-table-column prop="ProductMaterial" :label="$t('UI.产品材料')">
                <template #default="scope">
                  <el-input v-model="scope.row.ProductMaterial" :placeholder="$t('UI.输入文本')" maxlength="500" :disabled="!canEdit">
                  </el-input>
                </template>
              </el-table-column>
              <el-table-column prop="ProductRequirement" :label="$t('UI.产品要求')">
                <template #default="scope">
                  <el-input v-model="scope.row.ProductRequirement" :placeholder="$t('UI.输入文本')" maxlength="500" :disabled="!canEdit">
                  </el-input>
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.附带任务')">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo" :placeholder="$t('UI.输入文本')" maxlength="500" :disabled="!canEdit">
                  </el-input>
                </template>
              </el-table-column> -->
              <el-table-column align="center" width="100" fixed="right" v-if="canEdit&handleType!='split'">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- 单据日志 -->
          <!-- <el-tab-pane name="orderProcessing" :label="$t('UI.单据日志')" v-if="!canEdit">
            <el-table :data="OrderProcessingRecord" :empty-text="$t('UI.没有数据')">
              <el-table-column prop="OperateDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="OrderProcess" :label="$t('UI.单据进程')">
                <template #default="scope">
                  <el-tag :type="ProcessType(scope.row.OrderProcess)" disable-transitions>{{ ProcessLabel(scope.row.OrderProcess) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="OperatorName" :label="$t('UI.操作人')">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
        </el-tabs>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit('next')" :loading="edit_loading2" v-if="canEdit&&!formData.WorkOrderId&&handleType!='split'&&!loadingEdit" class="dialog-footer-sure" :disabled="edit_loading">{{ $t('UI.保存并添加下一个') }}</el-button>
          <el-button type="info" @click="saveEdit" :loading="edit_loading" :disabled="edit_loading2" v-if="canEdit&&!loadingEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false;" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 引入生产订单 -->
    <el-dialog v-model="dialogMOVisible" :close-on-click-modal="false" class="dialog-large" draggable :append-to-body="true" :title="$t('UI.生产订单')" top="5vh">
      <el-form :model="form" label-width="100px" v-loading="moLoading">
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table :data="ManufacturingOrderList" :height="$store.state.maxTableHeight -100" row-key="OrderNO" @selection-change="ManufacturingOrderChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="OrderNO" :label="$t('UI.订单号')">
            </el-table-column>
            <el-table-column prop="OrderStatus" :label="$t('UI.订单状态')">
              <template v-slot="scope">
                <el-tag :type="
                   scope.row.OrderStatus === '100'
                      ? 'success'
                      : scope.row.OrderStatus === '200'
                      ? 'warning'
                      : scope.row.OrderStatus === '300'
                      ? 'danger'
                      : 'info'
                  " disable-transitions>{{
                    $t(
                      scope.row.OrderStatus === "100"
                        ? "UI.新建"
                        : scope.row.OrderStatus === "200"
                        ? "UI.执行"
                        : scope.row.OrderStatus === "300"
                        ? "UI.完成"
                        : "UI.关闭"
                    )
                  }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')">
            </el-table-column>
            <el-table-column prop="ProcessFlowName" :label="$t('UI.工艺路线')">
            </el-table-column>
            <el-table-column prop="StartDateTime" :label="$t('UI.计划开始日期')" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="EndDateTime" :label="$t('UI.计划结束日期')" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="HandleUserName" :label="$t('UI.制单人')">
            </el-table-column>
            <el-table-column prop="HandleDateTime" :label="$t('UI.制单时间')" :formatter="DateTimeFormat">
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="dialogMOVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!--点击设备后面的加号选工单 -->
    <el-dialog class="dialog-large" draggable :append-to-body="true" :title="$t('UI.选择工单')" v-model="editVisible1" :close-on-click-modal="false" top="50px">
      <div :style="{maxHeight:$store.state.maxTableHeight-100+'px',overflow:'auto'}" :loading="loadingEditVisible1">
        <el-tabs v-model="activeName1">
          <el-tab-pane :label="$t('UI.未指定设备的工单')" name="first">
            <el-table :data="WorkOrderList1" :empty-text="$t('UI.没有数据')">
              <el-table-column prop="SalesOrderNO" :label="$t('UI.销售单号')" width="140px" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column :label="$t('UI.订单号')" prop="ManufacturingOrderNO" width="140px" v-if="$store.state.EnterpriseCode=='QianHong'">

              </el-table-column>
              <el-table-column prop="OrderNO" :label="$t('UI.工单号')" width="130px">
                <template #default="{row,$index}">
                  <span class="show-link" @click="show($index,row)">{{row.OrderNO}}</span>
                </template>
              </el-table-column>
              <el-table-column prop="OrderDate" width="90" :label="$t('UI.工单日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductCode')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.产品名称')" prop="ProductName" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductName')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.产品规格')" prop="ProductSpc" width="190px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductSpc')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.单位')">
                <template #default="{row}">
                  {{getDetailData(row,'UnitName')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.生产进度')" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'CompletionQuantity')}} / {{getDetailData(row,'Quantity')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.生产时间')" width="280">
                <template #default="{row}">
                  {{$moment(row.StartDateTime).format("YYYY-MM-DD HH:mm")}} ~ {{$moment(row.EndDateTime).format("YYYY-MM-DD HH:mm")}}
                </template>
              </el-table-column>
              <el-table-column prop="ProcessSegmentName" :label="$t('UI.工序')" width="80" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column prop="EquipmentCode" :label="$t('UI.设备')" width="80px">
                <template #default="{row,$index}">
                  <div style="display:flex;justify-content: space-between;align-items: center;">
                    <div>{{row.EquipmentName}}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="MoldName" :label="$t('UI.模具')" width="100px" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column prop="HandleUserName" :label="$t('UI.操作人')">
              </el-table-column>
              <el-table-column prop="HandleDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat" width="90px">
              </el-table-column>
              <el-table-column :label="$t('UI.操作')" fixed="right" width="100" align="center">
                <template #default="{row,$index}">
                  <el-button type="primary" @click="sureEquipment(row)">{{ $t('UI.确定') }}</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- 已指定设备的工单-->
          <el-tab-pane name="second" :label="$t('UI.已指定设备的工单')">
            <el-table :data="WorkOrderList2" :empty-text="$t('UI.没有数据')">
              <el-table-column prop="SalesOrderNO" :label="$t('UI.销售单号')" width="140px" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column :label="$t('UI.订单号')" prop="ManufacturingOrderNO" width="140px" v-if="$store.state.EnterpriseCode=='QianHong'">

              </el-table-column>
              <el-table-column prop="OrderNO" :label="$t('UI.工单号')" width="130px">
                <template #default="{row,$index}">
                  <span class="show-link" @click="show($index,row)">{{row.OrderNO}}</span>
                </template>
              </el-table-column>
              <el-table-column prop="OrderDate" width="90" :label="$t('UI.工单日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductCode')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.产品名称')" prop="ProductName" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductName')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.产品规格')" prop="ProductSpc" width="190px">
                <template #default="{row}">
                  {{getDetailData(row,'ProductSpc')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.单位')">
                <template #default="{row}">
                  {{getDetailData(row,'UnitName')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.生产进度')" width="150px">
                <template #default="{row}">
                  {{getDetailData(row,'CompletionQuantity')}} / {{getDetailData(row,'Quantity')}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.生产时间')" width="280">
                <template #default="{row}">
                  {{$moment(row.StartDateTime).format("YYYY-MM-DD HH:mm")}} ~ {{$moment(row.EndDateTime).format("YYYY-MM-DD HH:mm")}}
                </template>
              </el-table-column>
              <el-table-column prop="ProcessSegmentName" :label="$t('UI.工序')" width="80" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column prop="EquipmentCode" :label="$t('UI.设备')" width="80px">
                <template #default="{row,$index}">
                  <div style="display:flex;justify-content: space-between;align-items: center;">
                    <div>{{row.EquipmentName}}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="MoldName" :label="$t('UI.模具')" width="100px" v-if="$store.state.EnterpriseCode=='QianHong'">
              </el-table-column>
              <el-table-column prop="HandleUserName" :label="$t('UI.操作人')">
              </el-table-column>
              <el-table-column prop="HandleDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat" width="90px">
              </el-table-column>

              <el-table-column :label="$t('UI.操作')" fixed="right" width="100" align="center">
                <template #default="{row,$index}">
                  <el-button type="primary" @click="sureEquipmentUnbind(row)">{{ $t('UI.取消') }}</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisible1 = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 鼠标右击的弹出内容 rightClickItem-->
    <div @click.stop v-show="showRightClick" ref="rightPopContent" :style="{top:showRightClickTop+'px',left:showRightClickLeft+'px'}" class="rightPop" @contextmenu="doNothing">{{ $t('UI.鼠标右击') }}</div>

    <!-- 鼠标悬浮的时候弹出的内容 v-show="showMouseOver" -->
    <div class="mouseOverLine" v-loading="loadingMouseOver" @click.stop @mouseleave="mouseOverLineLeave" v-if="false" ref="mouseOverPopContent" :style="{top:showMouseOverTop+'px',left:showouseOverLeft+'px'}" @contextmenu="doNothing">
      <div class="rightPopItem">
        <div style="font-size:12px"> {{mouseOverItem.OrderNO }} / {{ mouseOverItem.ProductName }} / {{ mouseOverItem.ProductSpc?mouseOverItem.ProductSpc:$t('UI.无') }} / {{ mouseOverItem.Quantity }} <template v-if="$store.state.EnterpriseCode=='QianHong'"> / {{ mouseOverItem.MoldName?mouseOverItem.MoldName:$t('UI.无') }} </template> / {{ mouseOverItem.CycleTime }} / {{ mouseOverItem.Memo?mouseOverItem.Memo:$t('UI.无') }}</div>
      </div>
      <!-- <div class="rightPopItem">
        <span class="rightPopItemLabel">{{ $t('UI.工单号') }}：</span>
        <span class="rightPopItemText">{{ mouseOverItem.OrderNO }}</span>
      </div>
      <div>
        <div class="rightPopItem">
          <span class="rightPopItemLabel">{{ $t('UI.产品') }}：</span>
          <span class="rightPopItemText"> {{ mouseOverItem.ProductCode }}-{{ mouseOverItem.ProductName }} </span>
        </div>
        <div class="rightPopItem">
          <span class="rightPopItemLabel">{{ $t('UI.工艺') }}：</span>
          <span class="rightPopItemText">
            <span>{{ mouseOverItem.ProcessSegmentCode }}{{ mouseOverItem.ProcessSegmentName }}</span>
          </span>
        </div>
      </div>
      <div class="rightPopItem">
        <span class="rightPopItemLabel">{{ $t('UI.数量') }}：</span>
        <span class="rightPopItemText">{{ $t('UI.计划') }}{{ mouseOverItem.Quantity }},{{ $t('UI.完成') }}{{ mouseOverItem.CompletionQuantity }}</span>
      </div>
      <div class="rightPopItem">
        <span class="rightPopItemLabel">{{ $t('UI.计划开始') }}：</span>
        <span class="rightPopItemText">{{ $moment(mouseOverItem.startDate).format("YYYY-MM-DD") }}</span>
      </div>
      <div class="rightPopItem">
        <span class="rightPopItemLabel">{{ $t('UI.计划结束') }}：</span>
        <span class="rightPopItemText">{{ $moment(mouseOverItem.endDate).format("YYYY-MM-DD") }}</span>
      </div> -->

    </div>
    <!--工单变更设备弹出 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.更换生产单元')" v-model="bindEquipmentVisible" :close-on-click-modal="false">
      <el-form ref="formEquipmentChange" :model="formDataEquipment" :rules="ruleFormEquipmentChange" label-width="90px">
        <el-row>
          <el-col :span="24">
            <!-- v-if="formDataEquipment.ProductionUnit==1" -->
            <el-form-item :label="$t('UI.生产单元')" prop="ProductionUnitId">
              <el-select v-model="formDataEquipment.ProductionUnitId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in EquipmentList" :key="index" :value="item.EquipmentId" :label="item.EquipmentCode + '    ' + item.EquipmentName"></el-option>
              </el-select>
            </el-form-item>
            <!-- <el-form-item :label="$t('UI.生产单元')" prop="ProductionUnitId" v-else-if="formDataEquipment.ProductionUnit==2">
              <el-select v-model="formDataEquipment.ProductionUnitId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in ProductionLineList" :key="index" :value="item.ProductionLineId" :label="item.ProductionLineCode + '    ' + item.ProductionLineName"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('UI.生产单元')" prop="ProductionUnitId" v-else>
              <el-cascader clearable v-model="formDataEquipment.ProductionUnits" :options="ProductionUnitList" :show-all-levels="true" @change="()=>{handleChange()}">
                <template #default="{ node, data }">
                  <span>{{ data.label }}</span>
                </template>
              </el-cascader>
            </el-form-item> -->
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="changeEquipmentSure" class="dialog-footer-sure" :loading="loading_ChangeEquipment">{{ $t('UI.确定') }}</el-button>
          <el-button @click="bindEquipmentVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 更换模具 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.更换模具')" v-model="ChangeMoldVisible" :close-on-click-modal="false">
      <el-form ref="formChangeMold" :model="formDataChangeMold" label-width="90px" :rules="ruleFormChangeMold">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <el-select v-model="formDataChangeMold.MoldId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldCode + '    ' + item.MoldName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveChangeMold" class="dialog-footer-sure" :loading="loading_ChangeMold">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="ChangeMoldVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 绑定设备、模具 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.绑定设备、模具')" v-model="EquipAndMoldVisible" :close-on-click-modal="false">
      <el-form ref="formEquipAndMold" :model="formDataEquipAndMold" :rules="ruleFormEquipAndMold" label-width="90px">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备')" prop="EquipmentId">
              <el-select v-model="formDataEquipAndMold.EquipmentId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in EquipmentList" :key="index" :value="item.EquipmentId" :label="item.EquipmentCode + '    ' + item.EquipmentName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <el-select v-model="formDataEquipAndMold.MoldId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldCode + '    ' + item.MoldName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEquipAndMold" class="dialog-footer-sure" :loading="loading_EquipAndMold">{{ $t('UI.确定') }}</el-button>
          <el-button @click="EquipAndMoldVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 更换人员班次 -->
    <!-- <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.选择班次人员')" v-model="ChangeStaffVisible" :close-on-click-modal="false">
      <el-form ref="formChangeStaff" :model="formChangeStaff" label-width="90px" :rules="ruleFormChangeStaff">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员')" prop="StaffId">
              <el-select v-model="formChangeStaff.StaffId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in StaffList" :key="index" :value="item.StaffId" :label="item.StaffName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveChangeStaff" class="dialog-footer-sure" :loading="loading_ChangeStaff">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="ChangeStaffVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog> -->
    <!-- 点击甘特图的条，弹出当前工单的详情 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="gantDetailName" v-model="gantDetaiVisible" :close-on-click-modal="false">
      <el-form label-width="90px" :loading="formGantDetailLoading">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.产品编号') + ':'">
              <div>{{formGantDetail.ProductCode?formGantDetail.ProductCode:"-"}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.产品名称') + ':'">
              <div>{{formGantDetail.ProductName?formGantDetail.ProductName:"-"}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.产品规格') + ':'">
              <div>{{formGantDetail.ProductSpc?formGantDetail.ProductSpc:"-"}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.计划数量') + ':'">
              <div>{{formGantDetail.Quantity}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排产时间') + ':'">
              <div style="display:flex;justify-content:space-between">
                <div v-show="!formGantDetailTime">{{formGantDetail.DataRangeList.length==2?formGantDetail.DataRangeList[0]+"~"+formGantDetail.DataRangeList[1]:"-"}}</div>
                <el-date-picker v-model="formGantDetail.DataRangeList" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDateFormGantDetail" :clearable="false" v-if="formGantDetailTime">
                </el-date-picker>
                <el-button style="margin-left:10px" type="primary" v-if="formGantDetail.OrderStatus==100" @click="changeFormGantDetailTime">{{ $t('UI.更改时间') }}</el-button>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <div>{{formGantDetail.Memo?formGantDetail.Memo:"-"}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产设备') + ':'">
              <div style="display:flex;justify-content:space-between">
                <div>{{formGantDetail.EquipmentName?formGantDetail.EquipmentName:"-"}}</div>
                <el-button style="margin-left:10px" type="primary" v-if="formGantDetail.OrderStatus==100&&formGantDetail.EquipmentId" @click="doEquipmentUnbind">{{ $t('UI.点击解绑') }}</el-button>
              </div>

            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="$store.state.EnterpriseCode=='QianHong'">
            <el-form-item :label="$t('UI.指定模具') + ':'">
              <div style="display:flex;justify-content:space-between">
                <div v-show="!formGantDetailMold">{{formGantDetail.MoldCode?formGantDetail.MoldCode:"-"}}</div>
                <el-select v-if="formGantDetailMold" v-model="formGantDetail.MoldId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeMoldFormGantDetail">
                  <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldCode + '    ' + item.MoldName"></el-option>
                </el-select>
                <el-button style="margin-left:10px" type="primary" v-if="formGantDetail.OrderStatus==100" @click="changeFormGantDetailMold">{{ $t('UI.点击更换') }}</el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="gantDetaiVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import fdGantt from "@/components/common/fd-gantt-workorder.vue";
import bus from '@/assets/js/bus'
import moment from 'moment'
let dataStart = moment().add(-1, "days").format("YYYY-MM-DD");
let dataEnd = moment().add(2, "days").format("YYYY-MM-DD");
export default {
  name: 'WorkOrderScheduling',
  data() {
    return {
      loadingERPSync: false,
      handleType: "",
      allHeight: 0,
      tabClicks: ["0"],
      fullChartVisible: false,
      firstLoad: true,
      formGantDetailOld: {},
      formGantDetailTime: false,
      formGantDetailMold: false,
      formGantDetailLoading: false,
      gantDetaiVisible: false,
      gantDetailName: "",
      formGantDetail: {},
      chooseWorkOrderEquipmentId: 0,
      activeName1: "first",
      WorkOrderList1: [],
      WorkOrderList2: [],
      editVisible1: false,
      loadingEditVisible1: false,
      StaffList: [],
      ChangeStaffVisible: false,
      loading_ChangeStaff: false,
      formChangeStaff: {},
      ruleFormChangeStaff: {
        StaffId: [
          { required: false, message: this.$t('UI.请选择人员'), trigger: "change" }
        ]
      },
      WorkShiftList: null,
      WorkShiftListOption: [],
      StaffWorkScheduleList: [],
      edit_loading2: false,
      activeNameCard: "0",
      loadingEdit: false,
      OrderProcessingRecord: [],
      moLoading: false,
      ManufacturingOrderList: [],
      dialogMOVisible: false,
      activeNameDtl: "detail",
      ProcessSegmentList: [],
      ManufacturingOrderSelection: "",
      loadingInventory: true,
      list: [], //搜索出来的产品列表
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] ",
        " [ ",
        "InventoryExternalCode",
        " ] "
      ],
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] "],
      InventoryInputList: ["InventoryName"],
      InventoryList: [],
      showType: "chart", //chart 图表 。list 列表。
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.工单号'),
          value: "OrderNO"
        }
      ],
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.生产工单'),
      importVisible: false, //数据导入
      activeNameList: "0",
      searchData: {
        optionValue: "OrderNO",
        PageIndex: 1,
        PageSize: 50,
        DataRangeList: [],
      },
      searchDataChart: {
        PageIndex: 1,
        PageSize: 20,
        DataRangeChart: [dataStart, dataEnd],
        DataRangeChartDay: this.$moment().format("YYYY-MM-DD")
      },
      DataRangeChartStart: "",
      DataRangeChartEnd: "",
      DetailItems: [],
      tableData: [],
      ruleForm: {
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        ManufacturingOrderNO: [
          { required: true, message: this.$t('UI.请选择生产订单'), trigger: "change" }
        ],
        ProcessSegmentId: [
          { required: true, message: this.$t('UI.请选择工序'), trigger: "change" }
        ],
        // ProductionUnitId: [
        //   { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        // ],
        OrderDate: [
          { required: true, message: this.$t('UI.请填写工单日期'), trigger: "change" }
        ],
        StartDateTime: [
          { required: true, message: this.$t('UI.请选择预投产时间'), trigger: "change" }
        ],
        EndDateTime: [
          { required: true, message: this.$t('UI.请选择预完成时间'), trigger: "change" }
        ]
        , CycleTime: [
          { required: true, message: this.$t('UI.请填写成型周期'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      OrderNO: "",
      ProductId: "",
      inputSearch: "",
      EquipmentList: [],
      AllEquipmentList: [],
      MoldList: [],
      AllMoldList: [],
      ProductionLineList: [],
      ProductionUnitList: [],
      WorkCenterList: [],
      chartData: [],
      InitChartData: null,//用来保存初始的甘特图数据
      resultChartData: [],
      CheckList: ["210", "100"],
      CheckListList: ["210", "100", "200", "220", "230"],
      activeNameWorkCenter: "0",
      gantDateType: 3,//,0：年月日时间（1格子4小时）,1：年月日(一格子一天),2：7天一格,3：一格子一小时
      zoomGantList: [this.$t('UI.时'), this.$t('UI.天')],
      // zoomGantList: [this.$t('UI.时'), this.$t('UI.周'), this.$t('UI.天')],
      choosedZoomGantType: this.$t('UI.时'),
      loadingChart: true,
      newData: [],
      lineHeight: 28,//甘特图条的高度
      columns: [// 可通过此参数配置列。
        { label: this.$t('UI.设备'), prop: "EquipmentName", width: 150 },
        // { label: this.$t('UI.销售单号'), prop: "MOSalesOrderNO", width: 150 },
        // { label: this.$t('UI.产品编码'), prop: "ProductCode", width: 150 },
        // { label: this.$t('UI.产品名称'), prop: "ProductName", width: 150 },
      ],
      CheckPUSourceType: ['1', '2'],//1 设备 ，2 产线
      switchChangePlan: false,
      showRightClickTop: 0,
      showRightClickLeft: 0,
      showRightClick: false,
      rightClickItem: {},
      mouseOverItem: {},
      isMouseDown: false,//鼠标点击在上面
      showMouseOverTop: 0,
      showouseOverLeft: 0,
      showMouseOver: false,
      loadingMouseOver: false,
      ListLoaded: false,
      bindEquipmentVisible: false,
      ChangeMoldVisible: false,
      EquipAndMoldVisible: false,
      formDataEquipment: {},
      formDataChangeMold: {},
      formDataEquipAndMold: {},
      ruleFormEquipmentChange: {
        ProductionUnitId: [
          { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        ],
      },
      ruleFormChangeMold: {
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],
      },
      ruleFormEquipAndMold: {
        EquipmentId: [
          { required: true, message: this.$t('UI.请选择设备'), trigger: "change" }
        ],
      },
      currentRow: {},
      loading_ChangeEquipment: false,
      loading_ChangeMold: false,
      loading_EquipAndMold: false
    }
  },
  components: { fdGantt },
  created() { },
  computed: {},
  watch: {
  },
  async mounted() {
    if (this.$store.state.EnterpriseCode == 'QianHong') {
      this.optionData0.push({
        label: this.$t('UI.销售单号'),
        value: "SalesOrderNO"
      })
      this.optionData0.push({
        label: this.$t('UI.订单号'),
        value: "ManufacturingOrderNO"
      })
    }
    this.allHeight = document.documentElement.clientHeight
    let doc = this
    document.body.onclick = function () {
      doc.showRightClick = false
      doc.showMouseOver = false
    }
    this.$nextTick(function () {
      this.$refs["fd-gantt-demo"].$el.onscroll = function () {
        doc.showRightClick = false
      }
    })

    this.inputSearch = this.$refs.newOptionInput1.inputSearch;
    // this.getData()
    this.InitInventoryList()
      .then(res => {
        this.loadingInventory = false;
      })
      .catch(() => {
        this.loadingInventory = false;
      }); //产品
    this.InitWorkCenterList(); //生产中心
    // this.InitProcessSegment()
    // this.InitProductionUnit()
    this.InitEquipment()
    this.InitMold()
    this.InitStaff()
    this.InitStaffWorkSchedule()
    this.ListLoaded = true

    this.InitWorkShift()
    // this.getData();
    this.$bus.$off("update-moList", this.updateMOList)
    this.$bus.$on("update-moList", this.updateMOList);//刷新新建的工单
    bus.$on("update-scheduling", e => {
      this.InitStaffWorkSchedule()
    });//刷新排班
    bus.$on('refresh-schedule', () => {
      this.$refs.list0.getData();
      this.$refs.list2.getData();
    })
    if (this.showType == "chart") {
      this.$nextTick(function () {
        this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
      })
    }
  },
  methods: {
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeNameList) == -1) {
          this.tabClicks.push(this.activeNameList)
        }
      })
    },
    K3ERPSync() {
      let start = this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0 ? this.searchData.DataRangeList[0] : ""
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.post("/api/K3ERP/SyncWO").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.同步成功'))
            doc.getChart()
            doc.$refs.list0.getData();
          } else {
            doc.getChart()
            doc.$refs.list0.getData();
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getChart()
          doc.$refs.list0.getData();
        })
      })

    },
    changeWorkCenter() {
      if (this.formData.WorkCenterId) {
        this.EquipmentList = this.AllEquipmentList.filter(a => {
          return a.WorkCenterId == this.formData.WorkCenterId
        })
      } else {
        this.EquipmentList = []
      }
      this.formData.ProductionUnitId = ""
    },
    //超出左边日期范围的文字，显示完全
    getLinePaddingLeft(item) {
      if (item.left >= 0) {
        return 0
      } else {
        return -item.left + 'px'
      }

    },
    //资源视图全屏显示 
    showFullChart() {
      this.fullChartVisible = !this.fullChartVisible
    },
    hiddenFullChart() {
      this.fullChartVisible = false
    },
    changeFormGantDetailTime() {
      this.formGantDetailTime = true
      this.formGantDetailOld = JSON.parse(JSON.stringify(this.formGantDetail))
    },
    changeFormGantDetailMold() {
      this.formGantDetailMold = true
      this.formGantDetailOld = JSON.parse(JSON.stringify(this.formGantDetail))
      this.$http.get("/api/ProcessSegment/GetById", { id: this.formGantDetail.ProcessSegmentId }).then((res) => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          if (result.ProcessSegmentProductionMold.length > 0) {
            this.MoldList = result.ProcessSegmentProductionMold
          } else {
            this.MoldList = this.AllMoldList
          }
        }
      });
    },
    //甘特图弹出修改工单时间
    changeDateFormGantDetail() {
      this.formGantDetailLoading = true
      this.$http.get("/api/OrderMgmt/GetById", { id: this.formGantDetail.WorkOrderId }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          result.StartDateTime = this.formGantDetail.DataRangeList[0]
          result.EndDateTime = this.formGantDetail.DataRangeList[1]
          result.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          result.HandleUserId = this.$store.state.UserId
          result.EquipmentId = result.WorkOrderEquipment[0].EquipmentId
          this.$http.post("/api/OrderMgmt/Update", JSON.stringify(result)).then(res => {
            if (res.status == 200) {
              this.$message.success(this.$t('UI.操作成功'))
              this.formGantDetailLoading = false
              this.formGantDetailTime = false
              this.getChart()
              this.$refs.list0.getData();
            } else {
              this.$message.error(this.resMessage(res));
              this.formGantDetailLoading = false
              this.formGantDetail.DataRangeList = this.formGantDetailOld.DataRangeList
            }
          })
        } else {
          this.$message.error(this.resMessage(res));
          this.formGantDetailLoading = false
          this.formGantDetail.DataRangeList = this.formGantDetailOld.DataRangeList
        }
      })
    },

    //甘特图弹出修改模具
    changeMoldFormGantDetail() {
      if (!this.formGantDetail.MoldId) {
        return
      }
      this.formGantDetailLoading = true
      this.$http.get("/api/OrderMgmt/BindMold?id=" + this.formGantDetail.WorkOrderId + "&moldId=" + this.formGantDetail.MoldId + "&operatorId=" + this.$store.state.UserId).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.formGantDetailLoading = false
          this.formGantDetailMold = false
          let obj = this.MoldList.find(a => {
            return a.MoldId == this.formGantDetail.MoldId
          })
          this.formGantDetail.MoldCode = obj.MoldCode
          this.formGantDetail.MoldName = obj.MoldName
          this.getChart()
          this.$refs.list0.getData();
        } else {
          this.$message.error(this.resMessage(res));
          this.formGantDetailLoading = false
          this.formGantDetail.MoldId = this.formGantDetailOld.MoldId
        }
      })
    },
    showGantDetail(item) {
      this.gantDetailName = item.OrderNO
      this.gantDetaiVisible = true

      this.formGantDetailTime = false
      this.formGantDetailMold = false
      this.formGantDetail = item
      this.formGantDetail.DataRangeList = [item.startDate, item.endDate]
    },
    chooseWorkOrder(item) {
      if (item && item.EquipmentId) {
        this.chooseWorkOrderEquipmentId = item.EquipmentId
      }
      this.editVisible1 = true
      this.loadingEditVisible1 = true
      this.activeName1 = "first"
      var sortFilter = {
        sortConditions: [{ FieldName: "OrderDate", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({
        FieldName: 'OrderStatus',
        FieldValues: [100],
        Operator: 'Equals'
      });
      sortFilter.filterConditions = filters
      this.$http.post("/api/OrderMgmt/getList", JSON.stringify(sortFilter)).then(res => {
        this.loadingEditVisible1 = false
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.WorkOrderList1 = result.filter(a => {
            return !a.EquipmentId
          })
          this.WorkOrderList2 = result.filter(a => {
            return a.EquipmentId
          })
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    //绑定设备
    sureEquipment(row) {
      this.loadingEditVisible1 = true
      this.$http.get("/api/OrderMgmt/BindEquipment?id=" + row.WorkOrderId + "&equipmentId=" + this.chooseWorkOrderEquipmentId + "&operatorId=" + this.$store.state.UserId).then(res => {
        this.loadingEditVisible1 = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.editVisible1 = false
          this.getChart()
          this.$refs.list0.getData();
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    //解绑设备
    sureEquipmentUnbind(row) {
      this.loadingEditVisible1 = true
      this.$http.get("/api/OrderMgmt/unBindEquipment?id=" + row.WorkOrderId + "&operatorId=" + this.$store.state.UserId).then(res => {
        this.loadingEditVisible1 = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.getChart()
          this.$refs.list0.getData();
          this.chooseWorkOrder()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    //甘特图弹出框点击解绑设备
    doEquipmentUnbind() {
      this.$confirm(this.$t('UI.确定解绑吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.formGantDetailLoading = true
        this.$http.get("/api/OrderMgmt/unBindEquipment?id=" + this.formGantDetail.WorkOrderId + "&operatorId=" + this.$store.state.UserId).then(res => {
          this.formGantDetailLoading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'));
            this.getChart()
            this.$refs.list0.getData();
            this.formGantDetail.EquipmentId = ""
            this.formGantDetail.EquipmentCode = ""
            this.formGantDetail.EquipmentName = ""
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      }).catch(() => {
      });

    },
    getDetailData(row, label) {
      if (row.WorkOrderDetail && row.WorkOrderDetail[0]) {
        return row.WorkOrderDetail[0][label]
      }
    },
    //人员排班
    changeStarff(item) {
      this.ChangeStaffVisible = true
      this.InitStaff()
      this.formChangeStaff = {
        workShiftId: item.WorkShiftId,
        workDate: this.$moment(item.StartDateTime).format("YYYY-MM-DD"),
        beginDateTime: item.StartDateTime,
        endDateTime: item.EndDateTime,
        staffWorkScheduleEquipment: [{
          equipmentId: item.EquipmentId
        }],
        StaffId: item.StaffId ? item.StaffId : undefined
      }
    },

    saveChangeStaff() {

      this.$refs["formChangeStaff"].validate(valid => {
        if (valid) {
          this.loading_ChangeStaff = true
          let arr = [this.formChangeStaff]
          this.$http.post("/api/staffWorkSchedule/save", JSON.stringify(arr)).then(res => {
            this.loading_ChangeStaff = false
            if (res.status == 200) {
              this.ChangeStaffVisible = false
              this.$message.success(this.$t('UI.操作成功'))
              this.InitStaffWorkSchedule()
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    handleSchedule() {
      let json = this.$refs.list0.multipleSelection.concat(this.$refs.list2.multipleSelection)
      if (json.length == 0) {
        this.$message.warning(this.$t('UI.请先选择需要排产的工单'));
        return
      }
      sessionStorage.setItem(
        "plan",
        JSON.stringify(json)
      );
      this.$refs.list0.$refs.multipleTable.clearSelection();
      this.$refs.list2.$refs.multipleTable.clearSelection();
      this.$refs.list0.multipleSelection = []
      this.$refs.list2.multipleSelection = []
      bus.$emit("ProductionPlanToScheduling", JSON.stringify(json))
      bus.$emit('refreshPath', { path: "/ProductionScheduling" })
    },
    handleScheduleAuto() {
      let json = this.$refs.list0.multipleSelection.concat(this.$refs.list2.multipleSelection)
      if (json.length == 0) {
        this.$message.warning(this.$t('UI.请先选择需要排产的工单'));
        return
      }
      sessionStorage.setItem(
        "plan",
        JSON.stringify(json)
      );
      this.$refs.list0.$refs.multipleTable.clearSelection();
      this.$refs.list2.$refs.multipleTable.clearSelection();
      this.$refs.list0.multipleSelection = []
      this.$refs.list2.multipleSelection = []
      bus.$emit("ProductionPlanToScheduling", JSON.stringify(json))
      bus.$emit('refreshPath', { path: "/ProductionSchedulingAuto" })
    },
    handleChange() {
      if (this.formDataEquipment.ProductionUnits && this.formDataEquipment.ProductionUnits.length > 0) {
        this.formDataEquipment.ProductionUnitId = this.formDataEquipment.ProductionUnits[this.formDataEquipment.ProductionUnits.length - 1]
      } else {
        this.formDataEquipment.ProductionUnitId = ""
      }
    },
    changeEquipmentSure() {
      let doc = this
      this.$refs.formEquipmentChange.validate(valid => {
        if (valid) {
          let type
          let puid
          // if (doc.formDataEquipment.ProductionUnit == 1) {
          type = 1
          puid = doc.formDataEquipment.ProductionUnitId
          // }
          // else if (doc.formDataEquipment.ProductionUnit == 2) {
          //   type = 2
          //   puid = doc.formDataEquipment.ProductionUnitId
          // }
          // else {
          //   if (doc.formDataEquipment.ProductionUnits && this.formDataEquipment.ProductionUnits.length > 0) {
          //     if (this.formDataEquipment.ProductionUnits[0] == 1) {
          //       type = 1
          //       puid = this.formDataEquipment.ProductionUnits[this.formDataEquipment.ProductionUnits.length - 1]
          //     }
          //     if (this.formDataEquipment.ProductionUnits[0] == 2) {
          //       type = 2
          //       puid = this.formDataEquipment.ProductionUnits[this.formDataEquipment.ProductionUnits.length - 1]
          //     }
          //   }
          // }
          this.loading_ChangeEquipment = true
          this.$http.get("/api/OrderMgmt/BoundProductionUnit?id=" + this.currentRow.WorkOrderId + "&type=" + type + "&productionUnitId=" + puid).then(res => {
            this.loading_ChangeEquipment = false
            if (res.status == 200) {
              this.$message.success(this.$t('UI.变更设备成功'))
              this.bindEquipmentVisible = false
              this.toUpdateList(["list0"])
              this.InitGantt()
            } else {
              this.$message.error(this.resMessage(res))
            }
          })
        }
      })
    },
    saveChangeMold() {
      this.$refs["formChangeMold"].validate(valid => {
        if (valid) {
          this.loading_ChangeMold = true
          this.$http.get("/api/OrderMgmt/BoundProductionUnit?id=" + this.currentRow.WorkOrderId + "&type=3&productionUnitId=" + this.formDataChangeMold.MoldId).then(res => {
            this.loading_ChangeMold = false
            if (res.status == 200) {
              this.ChangeMoldVisible = false
              this.$message.success(this.$t('UI.更换模具成功'))
              this.toUpdateList(["list0"])
              this.InitGantt()
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    saveEquipAndMold() {
      this.$refs["formEquipAndMold"].validate(valid => {
        if (valid) {
          this.loading_EquipAndMold = true
          if (!this.formDataEquipAndMold.MoldId || this.formDataEquipAndMold.MoldId == "") {
            this.formDataEquipAndMold.MoldId = 0
          }
          this.$http.get("/api/OrderMgmt/BoundEquipmentAndMold?id=" + this.currentRow.WorkOrderId + "&equipmentId=" + this.formDataEquipAndMold.EquipmentId + "&moldId=" + this.formDataEquipAndMold.MoldId).then(res => {
            this.loading_EquipAndMold = false
            if (res.status == 200) {
              this.EquipAndMoldVisible = false
              this.$message.success(this.$t('UI.绑定设备、模具成功'))
              this.toUpdateList(["list0"])
              this.InitGantt()
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    BindEquip(row) {
      let doc = this
      this.currentRow = row
      this.bindEquipmentVisible = true
      this.formDataEquipment = {}
      this.$nextTick(function () {
        this.$refs.formEquipmentChange.resetFields();
      });
      var url = "/api/OrderMgmt/GetById";
      doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
        if (res.status == 200) {
          this.dialogLoading = false
          let result = JSON.parse(res.data)
          doc.formDataEquipment = result;
          if (doc.formDataEquipment.WorkOrderEquipment.length > 0) {
            doc.formDataEquipment.ProductionUnitId = doc.formDataEquipment.WorkOrderEquipment[0].EquipmentId
            // doc.formDataEquipment.ProductionUnits = [1, doc.formDataEquipment.WorkOrderEquipment[0].EquipmentId]
          }
          // if (doc.formDataEquipment.WorkOrderProductionLine.length > 0) {
          //   doc.formDataEquipment.ProductionUnitId = doc.formDataEquipment.WorkOrderProductionLine[0].ProductionLineId
          //   doc.formDataEquipment.ProductionUnits = [2, doc.formDataEquipment.WorkOrderEquipment[0].ProductionLineId]
          // }
          // if (doc.formDataEquipment.WorkOrderEquipment.length == 0 && doc.formDataEquipment.WorkOrderProductionLine.length == 0) {
          //   doc.formDataEquipment.ProductionUnitId = ""
          //   doc.formDataEquipment.ProductionUnits = []
          // }
          doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataEquipment.ProcessSegmentId }).then((res) => {
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              if (result.ProcessSegmentProductionEquipment.length > 0) {
                // doc.formDataEquipment.ProductionUnit = 1
                doc.EquipmentList = result.ProcessSegmentProductionEquipment
                // doc.ProductionLineList = []
              } else {
                doc.EquipmentList = doc.AllEquipmentList
              }
              // if (result.ProcessSegmentProductionLine.length > 0) {
              //   doc.formDataEquipment.ProductionUnit = 2
              //   doc.ProductionLineList = result.ProcessSegmentProductionLine
              //   doc.EquipmentList = []
              // }
              // if (result.ProcessSegmentProductionEquipment.length == 0 && result.ProcessSegmentProductionLine.length == 0) {
              //   doc.formDataEquipment.ProductionUnit = ""
              //   doc.EquipmentList = []
              //   doc.ProductionLineList = []
              // }
            }
          });
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    changeMoldRow(row) {
      let doc = this
      this.currentRow = row
      this.ChangeMoldVisible = true
      this.formDataChangeMold = {}
      this.$nextTick(function () {
        this.$refs.formChangeMold.resetFields();
      });
      var url = "/api/OrderMgmt/GetById";
      doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
        if (res.status == 200) {
          this.dialogLoading = false
          let result = JSON.parse(res.data)
          doc.formDataChangeMold = result;
          if (doc.formDataChangeMold.WorkOrderMold.length > 0) {
            doc.formDataChangeMold.MoldId = doc.formDataChangeMold.WorkOrderMold[0].MoldId
          }
          doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataChangeMold.ProcessSegmentId }).then((res) => {
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              if (result.ProcessSegmentProductionMold.length > 0) {
                doc.MoldList = result.ProcessSegmentProductionMold
              } else {
                doc.MoldList = doc.AllMoldList
              }
            }
          });
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    BindEquipAndMold(row) {
      let doc = this
      this.currentRow = row
      this.EquipAndMoldVisible = true
      this.formDataEquipAndMold = {}
      this.$nextTick(function () {
        this.$refs.formEquipAndMold.resetFields();
      });
      var url = "/api/OrderMgmt/GetById";
      doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
        if (res.status == 200) {
          this.dialogLoading = false
          let result = JSON.parse(res.data)
          doc.formDataEquipAndMold = result;
          if (doc.formDataEquipAndMold.WorkOrderEquipment.length > 0) {
            doc.formDataEquipAndMold.EquipmentId = doc.formDataEquipAndMold.WorkOrderEquipment[0].EquipmentId
          }
          if (doc.formDataEquipAndMold.WorkOrderMold.length > 0) {
            doc.formDataEquipAndMold.MoldId = doc.formDataEquipAndMold.WorkOrderMold[0].MoldId
          }
          doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataEquipAndMold.ProcessSegmentId }).then((res) => {
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              if (result.ProcessSegmentProductionMold.length > 0) {
                doc.MoldList = result.ProcessSegmentProductionMold
              } else {
                doc.MoldList = doc.AllMoldList
              }
              if (result.ProcessSegmentProductionEquipment.length > 0) {
                doc.EquipmentList = result.ProcessSegmentProductionEquipment
              } else {
                doc.EquipmentList = doc.AllEquipmentList
              }
            }
          });
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //刷新新建的工单
    updateMOList() {
      this.toUpdateList(["list0"])
    },
    showManufacturingOrder: function () {
      this.InitManufacturingOrder();
    },

    InitManufacturingOrder: function () {
      var doc = this;
      doc.dialogMOVisible = true;
      doc.moLoading = true;
      var url = "/api/ManufacturingOrder/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "StartDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({
        FieldName: "OrderStatus",
        FieldValues: ["200"],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.moLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          doc.ManufacturingOrderList = result;
        }
      });
    },

    ManufacturingOrderChange(val) {
      if (val.length > 1) {
        //单选
        this.ManufacturingOrderSelection = [val[val.length - 1]];
        this.$refs.refTable.clearSelection();
        this.$refs.refTable.toggleRowSelection(val.pop());
      } else if (val.length == 1) {
        this.ManufacturingOrderSelection = [val[0]];
      } else if (val.length == 0) {
        this.ManufacturingOrderSelection = [];
      }
    },
    ReferenceSubmit() {
      var doc = this;
      if (doc.ManufacturingOrderSelection.length > 1) {
        this.$message.warning(this.$t("UI.只能选择一条记录"));
        return;
      }
      if (doc.ManufacturingOrderSelection.length == 1) {
        doc.formData.ManufacturingOrderId = doc.ManufacturingOrderSelection[0].ManufacturingOrderId ? doc.ManufacturingOrderSelection[0].ManufacturingOrderId : null
        doc.formData.ManufacturingOrderNO = doc.ManufacturingOrderSelection[0].OrderNO
        doc.InitProcessSegment(doc.ManufacturingOrderSelection[0].ProcessFlowId);
        doc.formData.ProcessSegmentId = ""
        doc.selectSegment()
        doc.formData.StartDateTime = this.$moment(
          doc.ManufacturingOrderSelection[0].StartDateTime
        ).format("YYYY-MM-DD HH:mm:ss");
        doc.formData.EndDateTime = this.$moment(
          doc.ManufacturingOrderSelection[0].EndDateTime
        ).format("YYYY-MM-DD HH:mm:ss");
        let json = []
        doc.ManufacturingOrderSelection[0].ManufacturingOrderDetail.forEach(item => {
          let d = {
            ProductId: item.ProductId,
            ProductCode: item.ProductCode,
            ProductName: item.ProductName,
            Quantity: item.Quantity,
            Memo: ""
          }
          json.push(d)
        })
        this.formData.WorkOrderDetail = json
        doc.dialogMOVisible = false;
      }
    },
    selectSegment() {
      let doc = this
      var url = "/api/ProcessSegment/GetById";
      this.formData.ProductionUnitId = ""
      this.formData.ProductionUnit = ""
      this.formData.MoldId = ""
      this.formData.ProductionUnits = []
      if (this.formData.ProcessSegmentId == "") {
        this.EquipmentList = this.AllEquipmentList
        this.ProductionLineList = []
        this.MoldList = this.AllMoldList
      } else {
        doc.$http.get(url, { id: this.formData.ProcessSegmentId }).then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (result.ProcessSegmentProductionEquipment.length > 0) {
              this.EquipmentList = result.ProcessSegmentProductionEquipment
              // this.ProductionLineList = []
              // this.formData.ProductionUnit = 1
            } else {
              this.EquipmentList = this.AllEquipmentList
            }
            if (this.EquipmentList.length == 1) {
              this.formData.ProductionUnitId = this.EquipmentList[0].EquipmentId
            }
            // if (result.ProcessSegmentProductionLine.length > 0) {
            //   this.ProductionLineList = result.ProcessSegmentProductionLine
            //   this.EquipmentList = []
            //   this.formData.ProductionUnit = 2
            // }
            // if (result.ProcessSegmentProductionEquipment.length == 0 && result.ProcessSegmentProductionLine.length == 0) {
            //   this.EquipmentList = []
            //   this.ProductionLineList = []
            //   this.formData.ProductionUnit = ""
            // }
            if (result.ProcessSegmentProductionMold.length > 0) {
              this.MoldList = result.ProcessSegmentProductionMold
            } else {
              this.MoldList = this.AllMoldList
            }

            if (this.MoldList.length == 1) {
              this.formData.MoldId = this.MoldList[0].MoldId
            }
          }
        });
      }
    },
    //获取工艺
    InitProcessSegment: function (ProcessFlowId) {
      var doc = this;
      return new Promise((resolve, reject) => {
        if (ProcessFlowId) {
          let sortFilter = {
            filterConditions: [{ FieldName: 'ProcessFlowId', FieldValues: [ProcessFlowId], Operator: 'Equals' }, { FieldName: 'ProcessFlowStatus', FieldValues: [200], Operator: 'Equals' }]
          };
          let url = "/api/ProcessSegment/GetList"
          this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
            if (res.status == 200) {
              doc.ProcessSegmentList = JSON.parse(res.data).Collection;
            } else {
              doc.$message.error(doc.resMessage(res))
            }
            resolve();
          });
        } else {
          let sortFilter = {
            filterConditions: [{ FieldName: 'ProcessFlowStatus', FieldValues: [200], Operator: 'Equals' }]
          };
          let url = "/api/ProcessSegment/GetList"
          this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
            if (res.status == 200) {
              doc.ProcessSegmentList = JSON.parse(res.data).Collection;
            } else {
              doc.$message.error(doc.resMessage(res))
            }
            resolve();
          });
        }
      });
    },
    InitEquipment() {
      let doc = this
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      // filters.push({ FieldName: "ProductionAttr", FieldValues: [1], Operator: "Equals" }); //只能选择主机
      // filters.push({ FieldName: "EquipmentStatus", FieldValues: ["500"], Operator: "DoesNotEqual" })
      sortFilter.filterConditions = filters;
      let url = "/api/Equipment/GetList"
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            doc.AllEquipmentList = JSON.parse(res.data).Collection;
            this.setChartData()
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      })
    },
    InitProductionLine() {
      let doc = this
      let sortFilter = {}
      let url = "/api/ProductionLine/GetList"
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      })
    },
    InitProductionUnit() {
      Promise.all([this.InitEquipment(), this.InitProductionLine()]).then(([r1, r2]) => {
        let arr = []
        if (r1.length > 0) {
          let child = []
          r1.forEach(item => {
            let a = {
              value: item.EquipmentId,
              label: item.EquipmentCode,
              children: []
            }
            child.push(a)
          })
          arr.push({
            value: 1,
            label: this.$t('UI.设备'),
            children: child
          })
        }
        if (r2.length > 0) {
          let child = []
          r2.forEach(item => {
            let a = {
              value: item.ProductionLineId,
              label: item.ProductionLineCode,
              children: []
            }
            child.push(a)
          })
          arr.push({
            value: 2,
            label: this.$t('UI.产线'),
            children: child
          })
        }
        this.ProductionUnitList = arr
      })
    },
    InitMold() {
      let doc = this
      let sortFilter = {}
      let url = "/api/Mold/GetList"
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.AllMoldList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res))
        }
      });
    },
    InitWorkShift() {
      let doc = this
      var sortFilter = { sortConditions: [{ FieldName: "StartTime", Operator: "ASC" }], };
      let url = "/api/MasterData/GetWorkShiftList"
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.WorkShiftList = JSON.parse(res.data).Collection;
            doc.WorkShiftListOption = JSON.parse(res.data).Collection;
            if (doc.WorkShiftListOption.length > 0) {
              doc.searchDataChart.WorkShiftId = doc.WorkShiftListOption[0].WorkShiftId
            }
            resolve()
            if (doc.WorkShiftList.length == 1) {
              doc.WorkShiftList[0].color = "white"//白班
            }
            if (doc.WorkShiftList.length == 2) {
              doc.WorkShiftList[0].color = "white"//白班
              doc.WorkShiftList[1].color = "black"//夜班
            }
            if (doc.WorkShiftList.length == 3) {
              doc.WorkShiftList[0].color = "white"//白班
              doc.WorkShiftList[1].color = "gray"//中班
              doc.WorkShiftList[2].color = "black"//白班
            }
            this.changeChartStartEnd()
            this.setChartData()
            this.InitGantt()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      })

    },
    InitStaff() {
      let doc = this
      var sortFilter = {};
      let filters = []
      filters.push({
        FieldName: "IsEnable",
        FieldValues: [true],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "IsDelete",
        FieldValues: [false],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      let url = "/api/Staff/getList"
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.StaffList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res))
        }
      });
    },
    //人员排班
    InitStaffWorkSchedule() {
      let doc = this
      var sortFilter = {};
      // sortFilter.sortConditions =[{ FieldName: "StartTime", Operator: "ASC" }];
      let url = "/api/StaffWorkSchedule/getList"
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.StaffWorkScheduleList = JSON.parse(res.data).Collection;
          doc.StaffWorkScheduleList.forEach(a => {
            let EquipmentIDs = []
            a.StaffWorkScheduleEquipment.forEach(b => {
              EquipmentIDs.push(b.EquipmentId)
            })
            a.EquipmentIDs = EquipmentIDs
          })
          this.setChartData()
        } else {
          doc.$message.error(doc.resMessage(res))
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
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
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
    //修改列表的查询时间
    changeDate() {
      if (this.searchData.DataRangeList == null) {
        this.$message.warning(this.$t('UI.请选择开始时间和结束时间'));
        return;
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    changeSelect0() {
      if (this.showType == 'list') {
        this.searchData.PageIndex = 1;
        this.getData();
      } else {
        this.InitGantt()
      }
    },
    //搜索
    refreshSearch() {
      if (this.showType == 'list') {
        this.searchData.PageIndex = 1;
        this.getData();
      } else if (this.showType == 'chart') {
        this.InitGantt()
        this.InitStaffWorkSchedule()
      }
    },
    //重置
    resetSearch() {
      if (this.showType == 'list') {
        this.searchData = {
          optionValue: "OrderNO",
          PageIndex: 1,
          PageSize: 50,
          ProductId: "",
          WorkCenterId: "",
          CustomerId: "",
          DataRangeList: [],
        };

        this.searchData.DataRangeList = [dataStart, dataEnd];
        this.$refs.newOptionInput1.deleteInput();
      } else if (this.showType == 'chart') {
        this.searchDataChart = {
          PageIndex: 1,
          PageSize: 20,
          ProductId: "",
          WorkCenterId: "",
          CustomerId: "",
          DataRangeChart: [],
        };
        let data0 = dataStart
        let data1 = dataEnd
        this.searchDataChart.DataRangeChart = [data0, data1];
        this.changeChartStartEnd()
        this.InitGantt()
      }
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //查询所有状态下的列表数据
    getData() {
      this.inputSearch = this.$refs.newOptionInput1.inputSearch;
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      if (this.activeNameList == "0")
        this.$refs["list" + this.activeNameList].searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs["list" + this.activeNameList].getData();
    },
    toUpdateList(arr) {
      this.$refs['list0'].getData();
      this.InitGantt();
    },

    //添加
    handleAdd() {
      this.handleType = "add"
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeNameDtl = "detail"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.DetailItems = []
      this.MoldList = this.AllMoldList
      this.EquipmentList = this.AllEquipmentList
      this.formData = {
        OrderDate: this.$moment().format("YYYY-MM-DD"),
        Memo: "",
        WorkOrderDetail: [],
        ProductionUnits: [],
        ProductionUnit: ""
      };

      var url = "/api/SystemMgmt/GetOrderNo";
      this.$http.get(url, { businessType: "WorkOrder" }).then(res => {
        if (res.status == 200) {
          this.formData.OrderNO = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    //拆分
    handleSplit(index, row) {
      this.handleType = "split"
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = true
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeNameDtl = "detail"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.DetailItems = []
      this.MoldList = this.AllMoldList
      this.$http.get("/api/OrderMgmt/GetById", { id: row.WorkOrderId }).then(res => {
        this.loadingEdit = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = JSON.parse(JSON.stringify(result))
          this.EquipmentList = this.AllEquipmentList.filter(a => {
            return a.WorkCenterId == this.formData.WorkCenterId
          })
          this.formData.OrderNO = ""
          this.formData.OrderDate = this.$moment().format("YYYY-MM-DD")
          if (this.formData.WorkOrderEquipment.length > 0) {
            this.formData.ProductionUnitId = this.formData.WorkOrderEquipment[0].EquipmentId
          }

          if (this.formData.WorkOrderMold.length > 0) {
            this.formData.MoldId = this.formData.WorkOrderMold[0].MoldId
          }
          if (!this.formData.MoldId) {
            this.formData.MoldId = ""
          }
          this.formData.WorkOrderDetail.forEach(item => {
            delete item.WorkOrderDetailId
            delete item.WorkOrderId
            let Quantity = item.Quantity - item.CompletionQuantity >= 0 ? item.Quantity - item.CompletionQuantity : 0
            item.Quantity = Quantity
            item.maxQuantity = Quantity
          })
          var url = "/api/SystemMgmt/GetOrderNo";
          this.$http.get(url, { businessType: "WorkOrder" }).then(res => {
            if (res.status == 200) {
              this.formData.OrderNO = JSON.parse(res.data);
            } else {
              this.$message.error(this.resMessage(res));
            }
          });
        }
      })
    },
    //查看
    handleShow(index, row) {
      this.canEdit = false;
      this.IsSplit = false
      this.loadingEdit = true
      // this.activeNameDtl = "orderProcessing";
      // this.GetOrderProcessingRecord(row.WorkOrderId);
      this.getById(index, row, "show");
    },
    GetOrderProcessingRecord(WorkOrderId) {
      var doc = this;
      var url = "/api/OrderProcessingRecord/GetList";
      var sortFilter = {};
      sortFilter.sortConditions = [{ FieldName: "OperateDateTime", Operator: "DESC" }]
      var filters = [];
      filters.push({
        FieldName: "OrderId",
        FieldValues: [WorkOrderId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "OrderType",
        FieldValues: ["WorkOrder"],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = JSON.parse(res.data).Collection;
        }
      });
    },
    // // 编辑操作
    handleEdit(index, row) {
      this.loadingEdit = true
      this.handleType = "edit"
      this.formData.WorkOrderId = row.WorkOrderId
      this.canEdit = true;
      this.activeNameDtl = "detail"
      this.getById(index, row, "edit");
    },
    //获取详情
    getById(index, row, actionType) {
      this.edit_loading = false
      this.edit_loading2 = false
      this.editVisible = true;
      this.$nextTick(function () {
        this.$refs.form.resetFields();
        this.dialogLoading = true
      });

      var doc = this;
      var url = "/api/OrderMgmt/GetById";
      doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
        this.loadingEdit = false
        if (res.status == 200) {
          this.dialogLoading = false
          let result = JSON.parse(res.data)
          doc.formData = result;
          doc.formData.ManufacturingOrderId = result.ManufacturingOrderId ? result.ManufacturingOrderId : null
          doc.formData.ManufacturingOrderNO = result.SubManufacturingOrderNO ? result.SubManufacturingOrderNO : result.ManufacturingOrderNO ? result.ManufacturingOrderNO : "";
          doc.formData.StartDateTime = doc
            .$moment(doc.formData.StartDateTime)
            .format("YYYY-MM-DD HH:mm:ss");
          doc.formData.EndDateTime = doc
            .$moment(doc.formData.EndDateTime)
            .format("YYYY-MM-DD HH:mm:ss");
          doc.InitProcessSegment(doc.formData.ProcessFlowId)
          if (doc.formData.WorkOrderEquipment.length > 0) {
            doc.formData.ProductionUnitId = doc.formData.WorkOrderEquipment[0].EquipmentId
            // doc.formData.ProductionUnits = [1, doc.formData.WorkOrderEquipment[0].EquipmentId]
          }
          if (actionType == "edit") {
            this.EquipmentList = this.AllEquipmentList.filter(a => {
              return a.WorkCenterId == this.formData.WorkCenterId
            })
          }
          // if (doc.formData.WorkOrderProductionLine.length > 0) {
          //   doc.formData.ProductionUnitId = doc.formData.WorkOrderProductionLine[0].ProductionLineId
          //   doc.formData.ProductionUnits = [2, doc.formData.WorkOrderEquipment[0].ProductionLineId]
          // }
          // if (doc.formData.WorkOrderEquipment.length == 0 && doc.formData.WorkOrderProductionLine.length == 0) {
          //   doc.formData.ProductionUnitId = ""
          //   doc.formData.ProductionUnits = []
          // }
          if (doc.formData.WorkOrderMold.length > 0) {
            doc.formData.MoldId = doc.formData.WorkOrderMold[0].MoldId
          }
          doc.$http.get("/api/ProcessSegment/GetById", { id: this.formData.ProcessSegmentId }).then((res) => {
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              if (result.ProcessSegmentProductionEquipment.length > 0) {
                // doc.formData.ProductionUnit = 1
                doc.EquipmentList = result.ProcessSegmentProductionEquipment
                // doc.ProductionLineList = []
              } else {
                doc.EquipmentList = doc.AllEquipmentList.filter(a => {
                  return a.WorkCenterId == doc.formData.WorkCenterId
                })
              }
              // if (result.ProcessSegmentProductionLine.length > 0) {
              //   doc.formData.ProductionUnit = 2
              //   doc.ProductionLineList = result.ProcessSegmentProductionLine
              //   doc.EquipmentList = []
              // }
              // if (result.ProcessSegmentProductionEquipment.length == 0 && result.ProcessSegmentProductionLine.length == 0) {
              //   doc.formData.ProductionUnit = ""
              //   doc.EquipmentList = []
              //   doc.ProductionLineList = []
              // }
              if (result.ProcessSegmentProductionMold.length > 0) {
                doc.MoldList = result.ProcessSegmentProductionMold
              } else {
                doc.MoldList = doc.AllMoldList
              }
            }
          });
        } else {
          this.canEdit = false
          this.$refs.form.resetFields()
          this.dialogLoading = false
          this.OrderProcessingRecord = []
          this.$message.error(this.resMessage(res))
        }
      });
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (
            this.$moment(doc.formData.StartDateTime).format(
              "YYYY-MM-DD HH:mm:ss"
            ) >=
            this.$moment(doc.formData.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
          ) {
            doc.$message.warning(this.$t('UI.预投产时间必须小于预完成时间'));
            return false;
          }
          if (this.formData.WorkOrderDetail.length == 0) {
            doc.$message.warning(this.$t('UI.请添加产品'));
            return
          }
          let allNum = 0
          for (let i = 0; i < this.formData.WorkOrderDetail.length; i++) {
            if (!this.formData.WorkOrderDetail[i].ProductId) {
              doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行产品不能为空'));
              return
            }
            if (!this.formData.WorkOrderDetail[i].Quantity) {
              this.formData.WorkOrderDetail[i].Quantity = 0
              // doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行数量不能小于0'));
              // return
            }
            allNum = allNum + this.formData.WorkOrderDetail[i].Quantity
          }
          if (allNum == 0) {
            doc.$message.warning(this.$t('UI.工单数量不能为0'));
            return
          }
          let arr = []
          for (let i = 0; i < this.formData.WorkOrderDetail.length; i++) {
            if (arr.indexOf(this.formData.WorkOrderDetail[i].ProductId) > -1) {
              doc.$message.warning(this.$t('UI.不可以添加重复的产品'));
              return
            }
            arr.push(this.formData.WorkOrderDetail[i].ProductId)
          }
          if (this.$store.state.EnterpriseCode != 'QianHong') {
            if (this.ProcessSegmentList.length == 0) {
              doc.$message.warning(this.$t('UI.没有工序'));
              return
            }
            if (this.WorkCenterList.length == 0) {
              doc.$message.warning(this.$t('UI.没有生产中心'));
              return
            }
          }
          donext(type)
        }

      });
      function donext(type) {
        doc.saveSure(type)
      }
    },
    async saveSure(type) {
      let doc = this
      // if (doc.formData.ProductionUnit == 1) {
      if (doc.formData.ProductionUnitId && doc.formData.ProductionUnitId != "") {
        doc.formData.WorkOrderEquipment = [{ EquipmentId: doc.formData.ProductionUnitId }]
        doc.formData.WorkOrderProductionLine = []
      } else {
        doc.formData.WorkOrderEquipment = []
        doc.formData.WorkOrderProductionLine = []
      }
      // }
      // else if (doc.formData.ProductionUnit == 2) {
      //   if (doc.formData.ProductionUnitId && doc.formData.ProductionUnitId != "") {
      //     doc.formData.WorkOrderEquipment = []
      //     doc.formData.WorkOrderProductionLine = [{ ProductionLineId: doc.formData.ProductionUnitId }]
      //   } else {
      //     doc.formData.WorkOrderEquipment = []
      //     doc.formData.WorkOrderProductionLine = []
      //   }
      // }
      // else {
      //   if (doc.formData.ProductionUnits && this.formData.ProductionUnits.length > 0) {
      //     if (this.formData.ProductionUnits[0] == 1) {
      //       doc.formData.WorkOrderEquipment = [{ EquipmentId: this.formData.ProductionUnits[this.formData.ProductionUnits.length - 1] }]
      //     }
      //     if (this.formData.ProductionUnits[0] == 2) {
      //       doc.formData.WorkOrderProductionLine = [{ ProductionLineId: this.formData.ProductionUnits[this.formData.ProductionUnits.length - 1] }]
      //     }
      //   }
      // }
      if (doc.formData.MoldId && doc.formData.MoldId != "") {
        doc.formData.WorkOrderMold = [{ MoldId: doc.formData.MoldId }]
      } else {
        doc.formData.WorkOrderMold = []
      }
      if (doc.$store.state.EnterpriseCode == 'QianHong') {
        doc.formData.MOToWO = [{ ManufacturingOrderId: doc.formData.ManufacturingOrderId }]
      }
      doc.formData.HandleUserId = doc.$store.state.UserId;
      doc.formData.HandleDateTime = this.$moment().format(
        "YYYY-MM-DD HH:mm:ss"
      );
      doc.formData.OrderStatus = ""
      if (doc.formData.WorkOrderId) {
        if (type == 'next') {
          if (doc.edit_loading2) {
            return
          }
          doc.edit_loading2 = true
        } else {
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
        }

        let url = this.handleType == "split" ? "/api/OrderMgmt/split?id=" + this.formData.WorkOrderId : "/api/OrderMgmt/Update"
        if (this.handleType == "split") {
          delete this.formData.WorkOrderId
        }
        let saveData = this.handleType == "split" ? [this.formData] : this.formData
        doc.$http.post(url, JSON.stringify(saveData)).then(res => {
          doc.edit_loading = false
          doc.edit_loading2 = false
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            this.$refs.list0.InitData();
            doc.InitGantt()
            doc.editVisible = false;
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      } else {
        let formData = JSON.parse(JSON.stringify(this.formData))
        saveSingle(formData)
      }

      //新建保存
      function saveSingle(formData) {
        let url = "/api/OrderMgmt/Create"
        if (type == 'next') {
          if (doc.edit_loading2) {
            return
          }
          doc.edit_loading2 = true
        } else {
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
        }
        if (doc.$store.state.EnterpriseCode != 'QianHong') {
          formData.ProcessSegmentId = doc.ProcessSegmentList[0].ProcessSegmentId
          // formData.WorkCenterId = doc.WorkCenterList[0].WorkCenterId
        }
        doc.$http.post(url, JSON.stringify(formData)).then(res => {
          doc.edit_loading = false
          doc.edit_loading2 = false
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.$refs.list0.searchData.PageIndex = 1;
            doc.$refs.list0.InitData();
            doc.InitGantt()
            if (type == 'next') {
              doc.handleAdd()
            } else {
              doc.editVisible = false;
            }
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })

      }
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.WorkOrderDetail.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        ProductId: "",
        Quantity: null,
        CavityCount: "",
        ProductMaterial: '',
        ProductRequirement: '',
        Memo: ""
      }
      this.formData.WorkOrderDetail.push(d)
    },

    //生产中心
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
          if (doc.WorkCenterList.length > 0) {
            // this.getChart(doc.WorkCenterList[0].WorkCenterId)
          }
        }
      });
    },
    //获取甘特图数据
    getChart() {
      if (!this.DataRangeChartStart) {
        return
      }
      this.loadingChart = true
      this.$http.post('/api/OrderMgmt/GetWorkOrderBySchedule?startDateTime=' + this.DataRangeChartStart + "&&endDateTime=" + this.DataRangeChartEnd).then(res => {
        this.loadingChart = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.InitChartData = result
          this.resultChartData = result
          this.setChartData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    setChartData() {
      if (!this.InitChartData || !this.WorkShiftList || !this.StaffWorkScheduleList) {
        return
      }
      // console.log("---人员排班")
      // console.log(this.StaffWorkScheduleList)
      let EquipmentList = []
      let EquipmentIDs = []
      this.resultChartData.forEach(a => {
        if (a.WorkOrderEquipment[0] && EquipmentIDs.indexOf(a.WorkOrderEquipment[0].EquipmentId) == -1) {
          EquipmentIDs.push(a.WorkOrderEquipment[0].EquipmentId)
          EquipmentList.push(a.WorkOrderEquipment[0])
        }
      })
      // let enumerateDaysBetweenDates;
      // if (this.WorkShiftList.length > 0 && this.WorkShiftList[this.WorkShiftList.length - 1].IsCrossDay) {//最后一个班次跨天
      //   enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.$moment(this.searchDataChart.DataRangeChart[0]).add(0, "days"), this.$moment(this.searchDataChart.DataRangeChart[1]).add(0, "days"))
      // } else {
      //   enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.$moment(this.searchDataChart.DataRangeChart[0]).add(0, "days"), this.$moment(this.searchDataChart.DataRangeChart[1]).add(1, "days"))
      // }
      // enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.DataRangeChartStart, this.DataRangeChartEnd)
      let arr1 = []
      EquipmentList.forEach((item, index) => {
        let obj0 = {
          EquipmentId: item.EquipmentId,
          EquipmentCode: item.EquipmentCode,
          EquipmentName: item.EquipmentName,
          name: item.EquipmentName,
          PId: "0",
          id: index + 1,
          lineChildren: [],
          lineChildren1: []
        }
        //工单
        let arr = this.resultChartData.filter(a => {
          return a['WorkOrderEquipment'][0] && a['WorkOrderEquipment'][0].EquipmentId == item.EquipmentId
        })
        console.log(arr)
        arr.sort((a, b) => a.StartDateTime.localeCompare(b.StartDateTime));//日期排序
        if (arr.length > 1) {
          for (let i = 0; i < arr.length; i++) {
            for (let j = i + 1; j < arr.length; j++) {
              let timestampStart1 = Date.parse(arr[i].StartDateTime)
              let timestampEnd1 = Date.parse(arr[i].EndDateTime)
              let timestampStart2 = Date.parse(arr[j].StartDateTime)
              let timestampEnd2 = Date.parse(arr[j].EndDateTime)
              if (timestampStart1 >= timestampEnd2 || timestampStart2 >= timestampEnd1) {
                // 没有重叠
              } else { // 存在重叠
                arr[i].isReapeat = true
                arr[j].isReapeat = true
              }
            }
          }
        }

        let lineChildren = []
        arr.forEach(item0 => {
          let WorkOrderDetail = item0.WorkOrderDetail ? item0.WorkOrderDetail : [item0]
          let MainProduct;
          let objProduct = WorkOrderDetail.find(a => {
            return a.IsMainProduct
          })
          if (objProduct) {
            MainProduct = objProduct
          } else {
            MainProduct = WorkOrderDetail[0] ? WorkOrderDetail[0] : {}
          }
          lineChildren.push({
            IsAuto: item0.IsAuto,
            CycleTime: item0.CycleTime,
            isReapeat: item0.isReapeat,
            disabled: !this.switchChangePlan || (item0.OrderStatus != 100),
            startDate: this.$moment(item0.StartDateTime).format("YYYY-MM-DD HH:mm:ss"),
            endDate: this.$moment(item0.EndDateTime).format("YYYY-MM-DD HH:mm:ss"),
            WorkOrderId: item0.WorkOrderId,
            StartDateTime: item0.StartDateTime,
            EndDateTime: item0.EndDateTime,
            OrderNO: item0.OrderNO,
            // MOSalesOrderNO: item0.MOSalesOrderNO,
            Quantity: MainProduct.Quantity,
            CompletionQuantity: MainProduct.CompletionQuantity,
            OrderStatus: item0.OrderStatus,
            ProductCode: MainProduct.ProductCode,
            ProductId: MainProduct.ProductId,
            ProductName: MainProduct.ProductName,
            ProcessSegmentCode: item0.ProcessSegmentCode,
            ProcessSegmentName: item0.ProcessSegmentName,
            ProcessSegmentId: item0.ProcessSegmentId,
            ProductSpc: MainProduct.ProductSpc,
            Memo: item0.Memo,
            EquipmentId: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentId : "",
            EquipmentName: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentName : "",
            EquipmentCode: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentCode : "",
            MoldName: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldName : "",
            MoldCode: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldCode : "",
            MoldId: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldId : "",

          })

          obj0.lineChildren = lineChildren
          //人员排班

          let lineChildren1 = []
          let item2 = this.WorkShiftList.find(a => {
            return a.WorkShiftId == this.searchDataChart.WorkShiftId
          })
          let date1 = new Date(this.DataRangeChartStart) > new Date(this.$moment(item0.StartDateTime).format("YYYY-MM-DD HH:mm:ss")) ? this.DataRangeChartStart : this.$moment(item0.StartDateTime).format("YYYY-MM-DD HH:mm:ss")

          let date2 = new Date(this.DataRangeChartEnd) < new Date(this.$moment(item0.EndDateTime).format("YYYY-MM-DD HH:mm:ss")) ? this.$moment(this.DataRangeChartEnd).format("YYYY-MM-DD HH:mm:ss") : this.$moment(item0.EndDateTime).format("YYYY-MM-DD HH:mm:ss")

          let obj1 = {
            color: item2.color,
            WorkShiftId: item2.WorkShiftId,
            WorkShiftCode: item2.WorkShiftCode,
            WorkShiftName: item2.WorkShiftName,
            IsCrossDay: item2.IsCrossDay,
            EquipmentId: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentId : "",
            EquipmentName: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentName : "",
            EquipmentCode: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentCode : "",
            // startDate: date1,//画图的开始时间
            // endDate: date2,//画图的结束时间
            startDate: this.DataRangeChartStart,//画图的开始时间
            endDate: this.DataRangeChartEnd,//画图的结束时间
            workShiftDate1: this.DataRangeChartStart,//班次的开始时间
            workShiftDate2: this.DataRangeChartEnd,//班次结束时间
            // StartDateTime: item0.StartDateTime,//工单的开始时间
            // EndDateTime: item0.EndDateTime,//工单的结束
            StartDateTime: this.DataRangeChartStart,//工单的开始时间
            EndDateTime: this.DataRangeChartEnd,//工单的结束
          }
          // let obj = this.StaffWorkScheduleList.find(a => {
          //   return a.EquipmentIDs && a.EquipmentIDs.indexOf(item.EquipmentId) > -1 && a.WorkShiftId == item2.WorkShiftId && this.$moment(date1).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.BeginDateTime).format("YYYY-MM-DD HH:mm:ss") && this.$moment(date2).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
          // }
          let obj = this.StaffWorkScheduleList.find(a => {
            return a.EquipmentIDs && a.EquipmentIDs.indexOf(item.EquipmentId) > -1 && a.WorkShiftId == item2.WorkShiftId && this.$moment(this.DataRangeChartStart).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.BeginDateTime).format("YYYY-MM-DD HH:mm:ss") && this.$moment(this.DataRangeChartEnd).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
          })

          if (obj) {
            obj1.StaffWorkScheduleId = obj.StaffWorkScheduleId ? obj.StaffWorkScheduleId : 0
            obj1.StaffId = obj.StaffId
            obj1.StaffName = obj.StaffName
            obj1.Memo = obj.StaffWorkScheduleEquipment[0] ? obj.StaffWorkScheduleEquipment[0].Memo : ""
          }
          lineChildren1.push(obj1)
          obj0.lineChildren1 = lineChildren1
        })


        //人员排班
        // let arr2 = []
        // enumerateDaysBetweenDates.forEach(item1 => {
        //   this.WorkShiftList.forEach(item2 => {
        //     let start = item1 + " " + item2.StartTime
        //     let end = !item2.IsCrossDay ? item1 + " " + item2.EndTime : this.$moment(item1 + " " + item2.EndTime).add(1, "days").format("YYYY-MM-DD HH:mm:ss")
        //     let obj0 = {
        //       color: item2.color,
        //       WorkShiftId: item2.WorkShiftId,
        //       WorkShiftCode: item2.WorkShiftCode,
        //       WorkShiftName: item2.WorkShiftName,
        //       IsCrossDay: item2.IsCrossDay,
        //       EquipmentId: item.EquipmentId,
        //       EquipmentCode: item.EquipmentCode,
        //       EquipmentName: item.EquipmentName,
        //       startDate: start,
        //       endDate: end,
        //       StartDateTime: start,
        //       EndDateTime: end,
        //     }
        //     let obj = this.StaffWorkScheduleList.find(a => {
        //       return a.EquipmentIDs && a.EquipmentIDs.indexOf(item.EquipmentId) > -1 && a.WorkShiftId == item2.WorkShiftId && this.$moment(start).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.BeginDateTime).format("YYYY-MM-DD HH:mm:ss") && this.$moment(end).format("YYYY-MM-DD HH:mm:ss") == this.$moment(a.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
        //     })
        //     if (obj) {
        //       obj0.StaffWorkScheduleId = obj.StaffWorkScheduleId ? obj.StaffWorkScheduleId : 0
        //       obj0.StaffId = obj.StaffId
        //       obj0.StaffName = obj.StaffName
        //       obj0.Memo = obj.StaffWorkScheduleEquipment[0] ? obj.StaffWorkScheduleEquipment[0].Memo : ""
        //     }
        //     arr2.push(obj0)
        //   })
        // })
        // obj0.lineChildren1 = arr2
        arr1.push(obj0)
      })
      this.chartData = arr1

    },
    //两个日期之间的所有日期
    enumerateDaysBetweenDates(startDate, endDate) { // 假定你已经保证了startDate 小于endDate，且二者不相等
      let daysList = [];
      let SDate = this.$moment(startDate);
      let EDate = this.$moment(endDate);
      let xt;
      if (this.$moment(startDate).format("YYYY-MM-DD") == this.$moment(endDate).format("YYYY-MM-DD")) {
        daysList.push(SDate.format("YYYY-MM-DD"));
      } else {
        daysList.push(SDate.format("YYYY-MM-DD"));
        while (SDate.add(1, "days").isBefore(EDate)) {  // 注意这里add方法处理后SDate对象已经改变。      
          daysList.push(SDate.format("YYYY-MM-DD"));
        }
        daysList.push(EDate.format("YYYY-MM-DD"));
      }
      return daysList;
    },
    handleSizeChange(val) {
      this.searchDataChart.PageSize = val
      this.searchDataChart.PageIndex = 1
      let n = parseInt(this.activeNameWorkCenter)
      this.getChart(this.WorkCenterList[n].WorkCenterId)
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchDataChart.PageIndex = val
      let n = parseInt(this.activeNameWorkCenter)
      this.getChart(this.WorkCenterList[n].WorkCenterId)
    },
    //改变甘特图状态
    handleCheckedChange(value) {
      this.$nextTick(function () {
        this.InitGantt();
      })
    },
    //修改甘特图的查询时间
    changeDateChart() {
      // if (this.searchDataChart.DataRangeChart == null) {
      //   this.$message.warning(this.$t('UI.请选择开始时间和结束时间'));
      //   return;
      // }
      // let start = this.searchDataChart.DataRangeChart[0]
      // let end = this.searchDataChart.DataRangeChart[1]
      // let diff = this.$moment(end).diff(start, "days")
      // if (diff > 31) {
      //   this.$message.warning(this.$t('UI.最多查询30天'));
      //   return;
      // }
      this.changeChartStartEnd()
      this.$nextTick(function () {
        this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
      })
      this.InitGantt();
    },
    changeChartStartEnd() {
      let start = this.searchDataChart.DataRangeChartDay
      let end = this.searchDataChart.DataRangeChartDay
      if (this.searchDataChart.WorkShiftId) {
        let obj = this.WorkShiftList.find(a => {
          return a.WorkShiftId == this.searchDataChart.WorkShiftId
        })
        this.DataRangeChartStart = start + " " + obj.StartTime
        this.DataRangeChartEnd = obj.IsCrossDay ? this.$moment(end).add(1, "days").format("YYYY-MM-DD") + " " + obj.EndTime : end + " " + obj.EndTime
      }
      // else {
      //   this.DataRangeChartStart = start
      //   this.DataRangeChartEnd = end
      // }
    },
    //甘特图初始化数据
    InitGantt() {
      // if (this.WorkCenterList.length == 0) {
      //   return
      // }
      this.$nextTick(function () {
        // this.searchDataChart.PageIndex = 1
        this.getChart()
      })
    },
    //修改甘特图的表头时间
    handleCommandGant(command) {
      this.choosedZoomGantType = this.zoomGantList[command]
      if (this.choosedZoomGantType == this.$t('UI.时')) {
        this.gantDateType = 0
      } else if (this.choosedZoomGantType == this.$t('UI.天')) {
        this.gantDateType = 1
      } else if (this.choosedZoomGantType == this.$t('UI.周')) {
        this.gantDateType = 2
      }
      this.$refs['fd-gantt-demo'].setGantType(this.gantDateType)
    },
    //拖动改变时间
    changeGantDate0(item, isDragCover, callBack) {
      let doc = this
      let formData = JSON.parse(this.$jsonToString(item));
      formData.StartDateTime = item.newStartDate
      formData.EndDateTime = item.newEndDate
      formData.HandleUserId = this.$store.state.UserId
      formData.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
      if (formData) {
        this.$http.get('/api/OrderMgmt/GetById?id=' + formData.WorkOrderId).then(res1 => {
          if (res1.status == 200) {
            let result1 = JSON.parse(res1.data)
            if (this.$store.state.EnterpriseCode == 'QianHong') {
              result1.MOToWO = [{ ManufacturingOrderId: result1.ManufacturingOrderId }]
            }
            result1.StartDateTime = formData.StartDateTime
            result1.EndDateTime = formData.EndDateTime
            result1.HandleUserId = formData.HandleUserId
            result1.HandleDateTime = formData.HandleDateTime
            tosave(result1)
          } else {
            this.$message.error(this.resMessage(res1.message))
            callBack(false)
          }
        })
      }
      function tosave(arr) {
        // 编辑
        doc.loadingChart = true
        let url = "/api/OrderMgmt/Update";
        doc.$http.post(url, JSON.stringify(arr)).then(res => {
          if (res.status == 200) {
            callBack(true)
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.$refs.list0.InitData();
            doc.InitGantt();
          } else {
            callBack(false)
            doc.$message.error(doc.resMessage(res));
          }
        });
      }
    },
    //禁掉浏览器的右键菜单
    doNothing() {
      window.event.returnValue = false;
      return false;
    },
    mouseOverLineLeave() {
      this.showMouseOver = false
    },
    //鼠标进入
    lineMouseEnter(e, item) {
      this.showMouseOver = true
      if (this.switchChangePlan) {
        return
      }
      this.loadingMouseOver = false
      this.mouseOverItem = []
      let doc = this
      if (this.showRightClick || this.isMouseDown) {
        return
      }
      this.mouseOverItem = item
      doc.showRightClick = false
      doc.$nextTick(function () {
        // doc.showMouseOverTop = e.pageY + 5
        // doc.showouseOverLeft = e.pageX + 5
        // let offsetWidth = doc.$refs.mouseOverPopContent.offsetWidth
        // let offsetHeight = doc.$refs.mouseOverPopContent.offsetHeight
        // let clientWidth = document.documentElement.clientWidth
        // let clientHeight = document.documentElement.clientHeight
        // if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
        //   doc.showouseOverLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
        // }
        // if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
        //   doc.showMouseOverTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
        // }
      })
    },
    //鼠标悬浮
    lineMouseMove(e, item) {
      let doc = this
      if (doc.showMouseOver) {
        doc.$nextTick(function () {
          // doc.showMouseOverTop = e.pageY + 5
          // doc.showouseOverLeft = e.pageX + 5
          // let offsetWidth = doc.$refs.mouseOverPopContent.offsetWidth
          // let offsetHeight = doc.$refs.mouseOverPopContent.offsetHeight
          // let clientWidth = document.documentElement.clientWidth
          // let clientHeight = document.documentElement.clientHeight
          // if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
          //   doc.showouseOverLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
          // }
          // if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
          //   doc.showMouseOverTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
          // }
        })
      }

    },
    //鼠标悬浮移除
    lineMouseLeave() {
      this.isMouseDown = false
      this.showMouseOver = false
    },
    //鼠标点击了条形
    lineMouseDown() {
      this.isMouseDown = true
      this.showMouseOver = false
    },
    //鼠标抬起
    lineMouseUp() {
      this.isMouseDown = false
    },
    //鼠标右键 暂时用不到
    mouseContextMenuAct(e, scopeTr, scopeLine) {
      return
      let doc = this
      doc.rightClickItem = scopeLine.item_line
      doc.showRightClick = true
      doc.showMouseOver = false
      doc.$nextTick(function () {
        doc.showRightClickTop = e.pageY + 5
        doc.showRightClickLeft = e.pageX + 5
        let offsetWidth = doc.$refs.rightPopContent.offsetWidth
        let offsetHeight = doc.$refs.rightPopContent.offsetHeight
        let clientWidth = document.documentElement.clientWidth
        let clientHeight = document.documentElement.clientHeight
        if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
          doc.showRightClickLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
        }
        if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
          doc.showRightClickTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
        }
      })
    },
    //甘特图
    updateData(data) {
      if (data) {
        this.newData = data
      }
    },//调整生产计划
    changeSwitch() {
      this.$nextTick(function () {
        this.setChartData()
      })
    },
    //执行的计划，已完成的百分比
    getPercentWidth(item) {
      let num = item.CompletionQuantity / item.Quantity
      item.CompletionPercent = parseFloat((num * 100).toFixed(1))
      return num * 100 + '%'
    },
    //获取时间间隔天数
    getDurationDays(start, end) {
      start = this.$moment(start).format("YYYY-MM-DD HH:mm:ss")
      end = this.$moment(end).format("YYYY-MM-DD HH:mm:ss")
      let hours = this.$moment(end).diff(this.$moment(start), 'hours')
      let days = parseFloat(parseFloat(hours / 24).toFixed(1))
      return days
    },
    handleClick(tab, event) {
      this.$nextTick(function () {
        this.setShowType(this.showType)
        if (this.showType == 'chart' && this.firstLoad) {
          this.$nextTick(function () {
            this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
          })
        }
        this.firstLoad = false
      })
    },
    //点击图标或列表
    setShowType(type) {
      this.showType = type;
      if (type == "list" && !this.ListLoaded) {
        this.$nextTick(function () {
          this.ListLoaded = true
          this.getData();
        })
      }
    },
  },
}
</script>

<style scoped lang="less">
// 工单的状态颜色
@color200: rgba(170, 118, 227, 1); ///审核等待
@colorOpacity200: (rgba(170, 118, 227, 0.2)); ///审核等待
@colorFinished200: (rgb(170, 118, 227)); ///审核等待

@color100: (rgb(68, 95, 247)); //审核等待
@colorOpacity100: (rgba(68, 95, 247, 0.2)); //审核
@colorFinished100: (rgb(68, 95, 247)); //审核

@colorOpacity210: (rgba(50, 206, 123, 0.2)); //执行
@color210: (rgba(50, 206, 123, 1)); //执行
@colorFinished210: (rgb(50, 206, 123)); //审核

@color220: (rgba(255, 191, 99, 1)); //暂停
@colorOpacity220: (rgba(255, 191, 99, 0.2)); //暂停
@colorFinished220: (rgb(255, 191, 99)); //审核

@color230: (rgba(255, 111, 111, 1)); //停止
@colorOpacity230: (rgba(255, 111, 111, 0.2)); //停止
@colorFinished230: (rgb(255, 111, 111)); //审核

@color300: (rgba(56, 53, 83, 1)); //完成
@colorOpacity300: (rgba(56, 53, 83, 0.2)); //完成
@colorFinished300: (rgb(56, 53, 83)); //审核

// 设备的状态颜色
// <!-- 200 运行 -->
//  <!-- 100 空闲 -->
// <!-- 210 调机 工单号， 工单号详情  -->
// <!-- 300故障  报警、维修 -->
// <!--310 保养,保养详情 -->
//<!--400停机 -->

@devicecolor200: (rgba(92, 124, 255, 1)); //运行
@devicecolor100: (rgba(229, 229, 229, 1)); //空闲
@devicecolor210: (rgba(255, 179, 226, 1)); //调机
@devicecolor300: (rgba(165, 177, 225, 1)); //故障
@devicecolor310: (rgba(211, 236, 171, 1)); //保养
@devicecolor400: (rgba(255, 111, 111, 1)); //停机
/deep/ .tab1 .el-tabs__content {
  padding-top: 0;
}
.labelno /deep/ .el-form-item__content {
  margin-left: 0px !important;
}
.chart-check /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
  color: #333333 !important;
}
/deep/ .el-tabs__nav-wrap {
  width: 100%;
}
/deep/ .dialog-medium .el-dialog__body {
  padding-top: 20px;
}
.reference /deep/ .el-table__header-wrapper .el-checkbox {
  display: none;
}
.zhuText {
  position: relative;
  font-size: 10px;
  padding: 0 2px;
  color: #fff;
  margin-right: 4px;
  background: #ea5b5b;
}
.ziText {
  position: relative;
  font-size: 10px;
  padding: 0 2px;
  color: #fff;
  margin-right: 4px;
  background: #57d1ba;
}
.ziTextBefore:before {
  position: absolute;
  content: "";
  width: 1px;
  top: -28px;
  bottom: 15px;
  left: 7px;
  background: #57d1ba;
}
/* //主计划包裹子计划的透明背景 */
.PlanChildOut {
  position: absolute;
  height: calc(100% + 2px);
  top: -1px;
}
.mouseOverLine {
  position: fixed;
  // min-width: 300px;
  // min-height: 90px;
  height: 24px;
  line-height: 24px;
  padding: 0 4px;
  background: #fff;
  border: 1px solid #ededed;
  z-index: 10;
  // padding: 10px;
  border-radius: 2px;
  box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.2), -1px -1px 2px rgba(0, 0, 0, 0.1);
}
.rightPop {
  position: fixed;
  width: 179px;
  height: 100px;
  background: #fff;
  border: 1px solid #ededed;
  z-index: 10;
  padding: 10px;
  border-radius: 2px;
  box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.2), -1px -1px 2px rgba(0, 0, 0, 0.1);
}
.rightPopItemLabel {
  font-size: 13px;
  line-height: 24px;
  color: #333;
}
.rightPopItemText {
  font-size: 13px;
  line-height: 24px;
  color: #333;
}
/* 条颜色 */

.PlanStatus- {
  background: #666;
}
.PlanStatusOpacity- {
  background: rgba(255, 255, 255, 0.2);
}
.PlanStatus-100 {
  background: @color100;
}
.PlanStatusOpacity-100 {
  background: @colorOpacity100;
}
.PlanStatus-200 {
  background: @color200;
}
.PlanStatusOpacity-200 {
  background: @colorOpacity200;
}
.PlanStatusFinished-200 {
  background: @colorFinished200;
}
.PlanStatus-300 {
  background: @color300;
}
.PlanStatusOpacity-300 {
  background: @colorOpacity300;
}
.PlanStatus-210 {
  background: @color210;
}
.PlanStatusOpacity-210 {
  background: @colorOpacity210;
}

.PlanStatus-220 {
  background: @color220;
}
.PlanStatusOpacity-220 {
  background: @colorOpacity220;
}
.PlanStatus-230 {
  background: @color230;
}
.PlanStatusOpacity-230 {
  background: @colorOpacity230;
}

.checkItem:after {
  position: absolute;
  content: "";
  width: 12px;
  height: 8px;
  top: 9px;
  border-radius: 2px;
  right: -10px;
  background-color: blueviolet;
}
.checkItem /deep/ .el-checkbox__label {
  padding-left: 7px;
}
.checkItem0:after {
  background-color: @devicecolor200;
}
.checkItem1:after {
  background-color: @devicecolor100;
}
.checkItem2:after {
  background-color: @devicecolor300;
}
.checkItem3:after {
  background-color: @devicecolor400;
}
.checkItem4:after {
  background-color: @color100;
}
.checkItem5:after {
  background-color: @color200;
}
.checkItem6:after {
  background-color: @color210;
}
.checkItem7:after {
  /* background-color: #f16d6d; */
  background-color: @color220;
}
.checkItem8:after {
  background-color: @color230;
}
.checkItem9:after {
  background-color: @color300;
}
/* //设备状态 */
.PUSourceStatus-200 {
  color: #5ace71;
}
.PUSourceStatus-100 {
  color: #959299;
}
.PUSourceStatus-210 {
  color: #949df9;
}
.PUSourceStatus-300 {
  color: #dc3040;
}
.PUSourceStatus-310 {
  color: #ffcb5b;
}
.PUSourceStatus-400 {
  color: #a24fff;
}
/deep/ .Equipment-td:hover .el-icon {
  display: block !important;
}
/deep/ .el-cascader {
  width: 100%;
}
div[isreapeat="true"] {
  // border: 2px solid red;
}
.no-fullchart {
  height: calc(100% - 29px - 10px);
  position: relative;
}
.fullChart {
  position: fixed;
  height: 100%;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
}
.fullChart /deep/.tab1 .el-tabs__header .el-tabs__item:last-child,
.fullChart /deep/.tab1 .el-tabs__header .el-tabs__item:nth-child(2) {
  display: none;
}
.fullChart /deep/.tab2 .el-tabs__header .el-tabs__item:last-child,
.fullChart /deep/.tab2 .el-tabs__header .el-tabs__item:nth-child(2) {
  display: flex;
}
.fullChart /deep/.el-tabs {
  margin-top: 0 !important;
}
</style>
<style  lang="less">
.dialog-full-chart {
  width: 100%;
  height: 100%;
  margin: 0;
  max-height: 100%;
  .el-dialog__header {
    display: none;
  }
}
.popover-item {
  display: flex;
  width: 300px;
  justify-content: left;
  font-size: 13px;
  color: #606266;
  margin-top: 10px;
}
.popover-item1 {
  width: 80px;
}
.popover-item2 {
  width: 220px;
}
.scope-line div[isAuto="1"] {
  background: #cbcbcb !important;
}
</style>
