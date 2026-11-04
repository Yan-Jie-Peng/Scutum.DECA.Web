<template>
    <div class="gantt-container container" @click="handleBackgroundClick">
      <!-- <div class="t-search-box" style="margin-bottom:10px;overflow: auto;">
          <div class="t-search-input-box t-search-input-box-2-btn " style="min-width:1280px;"> -->
      <SearchToolbar
        :title="$t('UI.排产排程')"
        :show-quick="false"
        :show-query="false"
        :show-refresh="false"
        :showColumnSetting="page === 'PlanScheduling' && showType === 'list'"
        style="margin-bottom: 10px;"
        @column-setting="openColumnSetting"
      >
        <template #title>
          <div class="view-switch" style="margin-left:12px;">
            <div @click="changeType('chart')" :class="['view-switch__item', { 'is-active': showType=='chart' }]">
              {{ $t('UI.图表视图') }}
            </div>
            <div @click="changeType('list')" :class="['view-switch__item', { 'is-active': showType=='list' }]">
              {{ $t('UI.列表视图') }}
            </div>
          </div>
          <template v-if="showType=='chart'">
            <div class='split-line'>|</div>
            <div @click="toggleSidebar('manual')" v-show="sidebarMode != 'auto'" :type="sidebarMode === 'manual' ? 'danger' : ''" class=" t-refresh-out t-refresh-out0" :disabled="DisabledBtn(suffix+'Add')?'1':'0'"> {{ sidebarMode === 'manual' ?  $t('UI.退出') : $t('UI.排产')}}</div>
  
            <!-- <el-popover trigger="hover" :disabled="sidebarMode === 'auto'||DisabledBtn(suffix+'Add')">
              <template #reference>
                <div v-show="sidebarMode != 'manual'" @click="toggleSidebar('auto',1)" :type="sidebarMode === 'auto' ? 'danger' : ''" class=" t-refresh-out t-refresh-out0" :disabled="DisabledBtn(suffix+'Add')?'1':'0'"> {{ sidebarMode === 'auto' ? $t('UI.退出自动排产') : $t('UI.自动排产') }}</div>
              </template>
              <div style="margin-bottom:10px">
                <el-button link @click="toggleSidebar('auto')">{{ $t('UI.新增排产') }}</el-button>
              </div>
              <div>
                <el-button link @click="showProPlan()">{{ $t('UI.排产历史') }}</el-button>
              </div>
            </el-popover> -->
            <!-- <div v-if="sidebarMode === 'manual'" @click="resetWorkOrder" class=" t-refresh-out t-refresh-out0" :disabled="DisabledBtn(suffix+'Add')?'1':'0'"> {{ $t('UI.一键重排') }}</div> -->
            <div v-if="sidebarMode === 'manual'" @click="saveChangedWorkOrder" :type="Object.keys(changedWorkOrdersMap || {}).length > 0 ? 'danger' : ''" class=" t-refresh-out t-refresh-out0" :disabled="DisabledBtn(suffix+'Add')?'1':'0'"> {{ $t('UI.保存') }}</div>
          </template>
  
        </template>
        <template #actions>
          <el-row class="t-search-container" v-if="showType=='chart'">
            <div style='display: flex;    align-items: center;'>
              <el-checkbox-group class="chart-check">
                <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.等待中') }}<span class="status-legend-count">{{ chartStatusCounts['100'] }}</span></el-checkbox>
                <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.待生产') }}<span class="status-legend-count">{{ chartStatusCounts['200'] }}</span></el-checkbox>
                <el-checkbox label="210" class="checkItem-status checkItem-status-green">{{ $t('UI.进行中') }}<span class="status-legend-count">{{ chartStatusCounts['210'] }}</span></el-checkbox>
                <el-checkbox label="220" class="checkItem-status checkItem-status-yellow">{{ $t('UI.已挂起') }}<span class="status-legend-count">{{ chartStatusCounts['220'] }}</span></el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="split-line">|</div>
            <div class="time-scales-wrapper">
              <div class="time-scales">
                <button v-for="scale in scales" :key="scale" :class="{ active: currentScale === scale }" @click="changeScale(scale)">
                  {{ scale }}
                </button>
              </div>
            </div>
            <div class="split-line">|</div>
  
            <div class="zoom-controls">
              <i class="s-icon-fangdasuoxiao_Y s-iconfont btn-icon" :disabled="colWidth <= minColWidth?'1':'0'" @click="zoomOut"></i>
              <i class="s-icon-fangdasuoxiao_X s-iconfont btn-icon" @click="zoomIn" :disabled="colWidth >= 1800?'1':'0'"></i>
            </div>
            <div class="split-line">|</div>
  
            <!-- <label class="filter-toggle">
              <input type="checkbox" v-model="limitCurrentTime"> 限制当前时间
            </label> -->
  
            <label class="filter-toggle">
              <input type="checkbox" v-model="showAllLines"> {{ $t('UI.显示全部产线') }}
            </label>
  
            <div class="t-search-out2 date-range-split">
              <el-date-picker
                style="width:140px"
                v-model="rangeStartDate"
                type="date"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                :placeholder="$t('UI.开始日期')"
                :clearable="false"
                :disabled-date="disabledStartDate"
                @change="onDateChange"
              />
              <span class="date-range-sep">{{ $t('UI.至') }}</span>
              <el-date-picker
                style="width:140px"
                v-model="rangeEndDate"
                type="date"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                :placeholder="$t('UI.结束日期')"
                :clearable="false"
                :disabled-date="disabledEndDate"
                @change="onDateChange"
              />
            </div>
            <div class="t-refresh-out" @click="refreshData">{{ $t('UI.查询') }}</div>
          </el-row>
          
          <el-select
            v-else-if="showType=='list'"
            v-model="selectedAreaId"
            :placeholder="$t('UI.区域 / 生产中心')"
            clearable
            filterable
            style="width: 300px;margin-right:10px;"
            @change="onAreaChange"
          >
            <el-option
              v-for="region in productionRegions"
              :key="region.id"
              :label="region.name"
              :value="region.id"
            />
          </el-select>
        </template>
      </SearchToolbar>
      <!-- </div>
        </div> -->
      <div class="main-content" v-show="showType=='chart'">
        <!-- 图表视图 -->
        <div class="gantt-area" ref="ganttArea" :style="{ '--line-name-width': lineNameWidth + 'px' }">
          <div class="gantt-header">
            <div class="line-header">
              <el-select
                v-model="selectedAreaId"
                :placeholder="$t('UI.区域 / 生产中心')"
                clearable
                size="small"
                class="area-select"
                @change="onAreaChange"
              >
                <el-option
                  v-for="region in productionRegions"
                  :key="region.id"
                  :label="region.name"
                  :value="region.id"
                />
              </el-select>
            </div>
  
            <div class="time-header-container">
              <div class="time-header-top">
                <div class="top-time-col" :class="{ 'is-today': tCol.isToday, 'is-rest-day': tCol.isWorkDay === false }" v-for="(tCol, index) in topTimeColumns" :key="'top-'+index" :style="{ width: (tCol.colSpan * colWidth) + 'px', minWidth: (tCol.colSpan * colWidth) + 'px' }">
                  <span class="sticky-text">{{ tCol.label }}</span>
                </div>
              </div>
              <div class="time-header-bottom">
                <div class="time-col" :class="{ 'is-today': col.isToday, 'is-rest-day': col.isWorkDay === false }" v-for="(col, index) in timeColumns" :key="index" :style="{ width: colWidth + 'px', minWidth: colWidth + 'px' }">
                  {{ col.label }}
                </div>
              </div>
            </div>
          </div>
  
          <div class="gantt-body" v-loading="loadingGantt">
            <template v-for="region in filteredRegions" :key="region.id">
              <div class="gantt-row region-row" @click="toggleRegion(region)">
                <div class="line-name region-name">
                  <span class="folder-icon">{{ region.expanded ? '▼' : '▶' }}</span>
                  {{ region.name }}
                </div>
                <div class="line-track region-track" :style="{
                    '--col-width': colWidth + 'px',
                    width: (timeColumns.length * colWidth) + 'px',
                    minWidth: (timeColumns.length * colWidth) + 'px'
                  }">
                  <div v-if="todayColumnRange" class="today-column-mark" :style="{
                    left: todayColumnRange.left + 'px',
                    width: todayColumnRange.width + 'px'
                  }"></div>
                </div>
              </div>
  
              <template v-if="region.expanded">
                <div class="gantt-row" :class="{ 'drag-hover-row': hoverLineId === line.id && !dragWorkCenterMismatch, 'drag-hover-row-invalid': hoverLineId === line.id && dragWorkCenterMismatch }" v-for="line in region.children" :key="line.id" @dragover.prevent="onDragOver($event, line.id)" @drop.stop.prevent="onDrop($event,region.id, line.id,region.name,line.name)">
                  <div class="line-name line-child-name">{{ line.name }} <span v-show="line.WorkCenterSpec && String(line.WorkCenterSpec).trim()">【{{line.WorkCenterSpec}}】</span></div>
  
                  <div class="line-track" :style="{ 
                      '--col-width': colWidth + 'px', 
                      width: (timeColumns.length * colWidth) + 'px', 
                      minWidth: (timeColumns.length * colWidth) + 'px' 
                    }">
                    <div v-if="todayColumnRange" class="today-column-mark" :style="{
                      left: todayColumnRange.left + 'px',
                      width: todayColumnRange.width + 'px'
                    }"></div>

                    <div v-for="task in getTasksByLine(line.id)" :key="task.id" class="task-block" :class="{ 'is-active': hoveredTask && hoveredTask.id === task.id, 'is-readonly': task.draggable === false||sidebarMode != 'manual', 'is-snap': resizeSnapActive && resizeState.task && resizeState.task.id === task.id }" :style="getTaskStyle(task)" :draggable="task.draggable !== false&&sidebarMode === 'manual'" @dragstart="onDragStart($event, task, 'gantt')" @dragend="onDragEnd" @click.stop="toggleTooltip($event, task)">
  
                      <div class="task-segments">
                        <div class="segment-setup" :style="{ width: getSegmentWidth(task, 'setup') + '%', background: getTaskColor(task) }"></div>
                        <div class="segment-product" :style="{ width: getSegmentWidth(task, 'product') + '%', background: getTaskColor(task) }"></div>
                        <div class="segment-teardown" :style="{ width: getSegmentWidth(task, 'teardown') + '%', background: getTaskColor(task) }"></div>
                      </div>
  
                      <div v-if="enableTaskResize && task.draggable !== false&&sidebarMode === 'manual'" class="task-handle left-handle" @mousedown.stop.prevent="onResizeStart($event, task, 'left')" @click.stop="() => {}">⋮</div>
  
                      <div class="task-content">
                        <!-- <span v-if="task.draggable === false">🔒 </span> -->
                        {{ task.originalData?.MfgOrderNo }} | {{ task.name }} | {{ task.qty }}
                      </div>
  
                      <div v-if="enableTaskResize && task.draggable !== false&&sidebarMode === 'manual'" class="task-handle right-handle" @mousedown.stop.prevent="onResizeStart($event, task, 'right')" @click.stop="() => {}">⋮</div>
                    </div>
  
                    <div v-show="hoverLineId === line.id && dragIndicatorVisible" class="drag-indicator" :style="dragIndicatorStyle"></div>
                  </div>
                </div>
              </template>
            </template>
          </div>
        </div>
  
        <div class="sidebar" v-if="sidebarMode !== ''">
  
          <div class="sidebar-inner" v-if="sidebarMode === 'manual'">
            <!-- 待排任务（待排工单 + 待排订单合并） -->
            <div class="section-title">
              <div class="title-left" style="cursor:pointer" @click="showPendingTask">
                <span class="title-bar"></span>
                <span>{{ $t('UI.待排任务') }}</span>
                <i class="scutumfont scutum-xiala2" v-if="visiblePendingTask !== false" style="margin-left:5px;font-size:10px;color: #999;"></i>
                <i class="scutumfont scutum-xiala1" v-else style="margin-left:5px;font-size:10px;color: #999;"></i>
              </div>
            </div>
            <div class="sidebar-search" v-if="visiblePendingTask !== false">
              <el-input :placeholder="$t('UI.ERP工单号 | 产品')" v-model="searchInputTask" clearable> </el-input>
              <el-button class="btn-search" @click="searchUnscheduledTasks">{{ $t('UI.搜索') }}</el-button>
            </div>
            <div
              class="task-list auto-order-list"
              v-show="visiblePendingTask !== false"
              v-loading="loadingPendingTask"
              ref="pendingTaskList"
            >
              <div
                v-for="order in visiblePendingTasks"
                :key="order._taskKey"
                class="auto-order-card"
                :class="{ 'is-suspended': order.isWorkOrder }"
              >
                <div class="card-header" :class="{ 'card-header--suspended': order.isWorkOrder }">
                  <template v-if="order.isWorkOrder">
                    {{ order.MfgOrderNo || '-' }} ({{ $t('UI.挂起') }})
                  </template>
                  <template v-else>
                  {{ order.MfgOrderNo }}
                  </template>
                </div>
                <div class="card-body">
                  <div class="row">{{ $t('UI.产品编码') }}：{{ order.ProductCode || '-' }}</div>
                  <div class="row">{{ $t('UI.产品名称') }}：{{ order.ProductName || '-' }}</div>
                  <div class="row">{{ $t('UI.产品规格') }}：{{ order.ProductModelNo || '-' }}</div>
                  <div class="row plan-date-row">{{ $t('UI.订单日期') }}：{{ formatPlanDateRange(order) }}</div>
                  <div class="process-grid">
                    <el-popover
                      v-for="(process,index) in (order.WorkOrderUnscheduledList || [])"
                      :key="index"
                      v-show="order.isWorkOrder || !isItemScheduled(process, order)"
                      class="process-popover-wrap"
                      trigger="hover"
                      placement="bottom"
                      teleported
                      :width="processPopoverWidth"
                      :popper-style="processPopoverStyle"
                      :popper-options="processPopoverOptions"
                      popper-class="process-detail-popover"
                    >
                      <template #reference>
                        <div
                          class="grid-item draggable-item"
                          :class="{
                            'is-dragged': isItemScheduled(process, order),
                            'grid-item--suspended': order.isWorkOrder
                          }"
                          :draggable="order.isWorkOrder ? !isItemScheduled(process, order) : true"
                          @dragstart="onDragStart($event, process, 'sidebar', order)"
                          @dragend="onDragEnd"
                        >
                          <div class="process-row-content">
                            <span class="process-name">{{ process.OperationName || '-' }}</span>
                            <span class="process-qty">{{ order.isWorkOrder ? process.UnscheduledQty : getRemainingQty(process, order) }}</span>
                          </div>
                        </div>
                      </template>
                      <div class="process-popover-body">
                        <div class="process-popover-item">
                          <span class="label">{{ $t('UI.生产前准备时间') }}</span>
                          <span class="value">{{ getDHM(process.SetupTime) }}</span>
                        </div>
                        <div class="process-popover-item">
                          <span class="label">{{ $t('UI.生产所需时间') }}</span>
                          <span class="value">{{ getProcessProductionTime(process) }}</span>
                        </div>
                        <div class="process-popover-item">
                          <span class="label">{{ $t('UI.生产后处理时间') }}</span>
                          <span class="value">{{ getDHM(process.TeardownTime) }}</span>
                        </div>
                        <div class="process-popover-item process-popover-machines">
                          <span class="label">{{ $t('UI.适用生产中心') }}</span>
                          <div class="machine-list" v-if="getApplicableWorkCenterNames(process).length">
                            <div class="machine-item" v-for="(name, machineIndex) in getApplicableWorkCenterNames(process)" :key="machineIndex">{{ name }}</div>
                          </div>
                          <span class="value" v-else>{{ $t('UI.未设置') }}</span>
                        </div>
                      </div>
                    </el-popover>
                  </div>
                </div>
              </div>
              <div
                v-if="hasMorePendingTasks"
                class="sidebar-load-more"
                @click="loadMorePendingTasks"
              >{{ $t('UI.查看更多') }}</div>
              <div v-show="filteredPendingTasks.length==0" class="no-data">{{ $t('UI.暂无数据') }}</div>
            </div>
          </div>
  
          <div class="sidebar-inner auto-schedule-sidebar" v-if="sidebarMode === 'auto'">
  
            <div class="section-title">
              <div class="title-left"><span class="title-bar"></span>{{ $t('UI.排产订单') }}</div>
              <div class="title-right">
                <el-tooltip placement="top" effect="dark" :content="$t('UI.选择订单')">
                  <i class="scutum-tianjia scutumfont" style="cursor:pointer;font-size: 20px;font-weight: normal;" @click="showMO"></i>
                </el-tooltip>
              </div>
            </div>
            <div class="sidebar-search">
              <el-input :placeholder="$t('UI.排产计划号')" v-model="ProdPlanNo"> </el-input>
            </div>
  
            <div class="task-list auto-order-list">
              <div class="auto-order-card" v-for="order in unscheduledOrders" :key="'auto-'+order.id">
                <div class="card-header">{{ $t('UI.订单号') }}: {{ order.MfgOrderNo }}</div>
                <div class="card-body">
                  <div class="row">{{ $t('UI.产品名称') }}: {{ order.ProductName }}</div>
                  <div class="row">{{ $t('UI.产品规格') }}: {{ order.ProductModelNo }}</div>
                  <div class="row" style="color:#666; margin-bottom: 5px;">{{ $moment(order.PlanStartAt).format("YYYY-MM-DD") }} ~ {{  $moment(order.PlanEndAt).format("YYYY-MM-DD")  }}</div>
  
                  <div class="process-grid" v-if="order.processes">
                    <div class="grid-item" v-for="(process,index) in order.processes" :key="index">
                      <span>{{ process.name }}</span>
                      <span >{{ process.qty }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-show="unscheduledOrders.length==0" class="no-data">{{ $t('UI.暂无数据') }}</div>
            </div>
  
            <div class="section-title">
              <div class="title-left"><span class="title-bar"></span>{{ $t('UI.排产因子') }}</div>
            </div>
            <div class="factor-list">
              <div v-for="factor in scheduleFactors" :key="factor.id" class="factor-item" :class="{ 'is-selected': factor.selected }" @click="toggleFactor(factor)">
                <i class="scutumfont scutum-gouxuan1" v-if="factor.selected"></i>
                {{ factor.name }}
                <span v-if="factor.selected" class="factor-badge">{{ factor.order }}</span>
              </div>
            </div>
  
            <div class="bottom-actions">
              <div @click="cancelAutoSchedule" class="t-refresh-out0" style="margin-right: 0;width:50%;">{{ $t('UI.撤销') }}</div>
              <div class="t-refresh-out" @click="doAutoSchedule" style="width:50%">{{ $t('UI.排产') }}</div>
            </div>
          </div>
  
        </div>
      </div>
      <!-- 列表视图 -->
      <div class="main-content" v-show="showType=='list'">
        <el-table class="el-table" :height="$store.state.maxTableHeight+50" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header">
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
              <template v-if="col.cellType === 'workOrderStatus'">
                <div v-show="row.WorkOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
                <div v-show="row.WorkOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.待生产') }}</div>
                <div v-show="row.WorkOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
                <div v-show="row.WorkOrderStatus=='220'" class="tag-status tag-status-yellow">{{ $t('UI.已挂起') }}</div>
                <div v-show="row.WorkOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
              </template>
              <span v-else-if="col.cellType === 'workOrderType'">{{ getWorkOrderType(row) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="hoveredTask" class="gantt-tooltip" :style="{ left: tooltipPos.x + 'px', top: tooltipPos.y + 'px' }" @click.stop>
        <div class="tooltip-header">
          <span class="tooltip-order-no">{{ hoveredTask.orderNo }}</span>
          <span class="status-badge" :style="{ background: taskStatuses[hoveredTask.status]?.color || taskStatuses['100'].color }">
            {{ taskStatuses[hoveredTask.status]?.statusName || hoveredTask.status }}
          </span>
        </div>
        <div class="tooltip-body">
          <div class="tip-row">
            <span>{{ $t('UI.订单号') }}</span>
            <span class="tip-value">{{ hoveredTask.originalData?.MfgOrderNo || '-' }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.产品编码') }}</span>
            <span class="tip-value">{{ hoveredTask.originalData?.ProductCode || '-' }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.产品名称') }}</span>
            <span class="tip-value">{{ hoveredTask.originalData?.ProductName || '-' }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.产品规格') }}</span>
            <span class="tip-value">{{ hoveredTask.originalData?.ProductModelNo || '-' }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.工序') }}</span>
            <span class="tip-value">{{ hoveredTask.originalData?.OperationName || '-' }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.数量') }}</span>
            <span class="tip-value">{{ hoveredTask.qty }}</span>
          </div>
          <div class="tip-row" v-if="showTooltipProgress(hoveredTask.status)">
            <span>{{ $t('UI.生产进度') }}</span>
            <div class="tip-progress">
              <div class="tip-progress-bar">
                <div class="tip-progress-fill" :style="{ width: getTooltipProgressPercent(hoveredTask) + '%' }"></div>
              </div>
              <span class="tip-progress-qty">{{ getTooltipProgressQty(hoveredTask) }}</span>
            </div>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.开始时间') }}</span>
            <span class="tip-value">{{ formatTooltipDateTime(hoveredTask.startTime) }}</span>
          </div>
          <div class="tip-row">
            <span>{{ $t('UI.结束时间') }}</span>
            <span class="tip-value">{{ formatTooltipDateTime(hoveredTask.endTime) }}</span>
          </div>
        </div>
        <div class="tooltip-actions" v-show="sidebarMode != 'manual'">
          <!-- <button v-for="action in dropdownActions" :key="action.key" class="action-btn" @click="handleAction(action)">
            {{ action.label }}
          </button> -->
          <button class="action-btn" v-show="DeleteVisiable(hoveredTask.originalData)" @click="deleteRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="checkVisiable(hoveredTask.originalData)" @click="checkRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="uncheckVisiable(hoveredTask.originalData)" @click="uncheckRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</button>
          <button class="action-btn" v-if="page=='PlanScheduling'" v-show="setUnscheduledVisiable(hoveredTask.originalData)" @click="setUnscheduledRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Unschedule')">{{ $t('UI.取消排程') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="StartupVisiable(hoveredTask.originalData)" @click="startupRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Start')">{{ $t('UI.启动') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="stopVisiable(hoveredTask.originalData)" @click="toStopRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Suspend')">{{ $t('UI.挂起') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="continueVisiable(hoveredTask.originalData)" @click="resumeRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Resume')">{{ $t('UI.恢复') }}</button>
          <button class="action-btn" v-if="page!='PlanScheduling'" v-show="CancelVisiable(hoveredTask.originalData)" @click="CancelRow(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Close')">{{ $t('UI.关闭') }}</button>
          <!-- <button class="action-btn" v-show="SplitVisiable(hoveredTask.originalData)" @click="handleSplit(hoveredTask.originalData)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.拆分') }}</button> -->
        </div>
        <div class="tooltip-actions" v-show="sidebarMode === 'manual' && hoveredTask.isNewInsert">
          <button class="action-btn" style="color: #f56c6c; border-color: #fbc4c4; background: #fef0f0;" @click="cancelInsertTask(hoveredTask)">
            {{ $t('UI.取消') }}
          </button>
        </div>
      </div>
  
      <div v-if="actionTooltip.show" class="action-tooltip-overlay">
        <div v-if="actionTooltip.isOverlap" class="action-tip" :style="{ left: actionTooltip.centerPx + 'px', top: actionTooltip.topPx + 'px', textAlign: 'left' }">
          <div v-if="actionTooltip.leftText" style="margin-bottom: 3px; color: #38c8aa;">{{ $t('UI.起') }}: {{ actionTooltip.leftText }}</div>
          <div v-if="actionTooltip.rightText" style="color: #f39c42;">{{ $t('UI.止') }}: {{ actionTooltip.rightText }}</div>
        </div>
        <template v-else>
          <div v-if="actionTooltip.leftText" class="action-tip" :style="{ left: actionTooltip.leftPx + 'px', top: actionTooltip.topPx + 'px' }">
            {{ actionTooltip.leftText }}
          </div>
          <div v-if="actionTooltip.rightText" class="action-tip" :style="{ left: actionTooltip.rightPx + 'px', top: actionTooltip.topPx + 'px' }">
            {{ actionTooltip.rightText }}
          </div>
        </template>
      </div>
  
      <div class="modal-overlay" v-if="showInsertDialog">
        <div class="modal-box">
          <div class="modal-title">{{ $t('UI.排产信息确认') }}</div>
          <div class="modal-body">
            <!-- 不是待排工单的排产 -->
            <template v-if="!isWorkOrder">
              <div class="info-row"><span>{{ $t('UI.订单号') }}</span> {{ pendingInsertData.order.MfgOrderNo }}</div>
              <div class="info-row"><span>{{ $t('UI.计划时间') }}</span> {{$moment(pendingInsertData.order.PlanStartAt).format("YYYY-MM-DD HH:mm")}} ~ {{ $moment(pendingInsertData.order.PlanEndAt).format("YYYY-MM-DD HH:mm") }}</div>
              <div class="info-row"><span>{{ $t('UI.工序') }}</span> {{ pendingInsertData.process?pendingInsertData.process.OperationName:'-' }}</div>
              <div class="info-row"><span>{{ $t('UI.产品名称') }}</span> {{ pendingInsertData.process?.ProductName }}</div>
              <div class="info-row"><span>{{ $t('UI.产品规格') }}</span> {{ pendingInsertData.process?.ProductModelNo }}</div>
              <div class="info-row"><span>{{ $t('UI.区域/生产中心') }}:</span> {{ pendingInsertData.areaName }}/{{ pendingInsertData.lineName }}</div>
              <div class="info-row" style=" border-bottom: none;">
                <span style="margin-bottom: 6px;">{{ $t('UI.工单日期') }}</span>
                <el-date-picker
                  v-model="planTimeRange"
                  type="datetimerange"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                      :clearable="false"
                  :range-separator="$t('UI.至')"
                  :start-placeholder="$t('UI.开始时间')"
                  :end-placeholder="$t('UI.结束时间')"
                  style="width: 300px;"
                  @change="onPlanTimeRangeChange"
                />
              </div>
              <div class="info-row">
                <span>{{ $t('UI.理论工时/排产工时') }}</span>
                {{ formatWorkDuration(insertTheoreticalWorkSeconds) }} / {{ formatWorkDuration(insertScheduleWorkSeconds) }}
              </div>
              <div class="info-row">
                <span>{{ $t('UI.工单号') }}</span>
                <el-input v-model="pendingInsertData.WorkOrderNo" style="width:150px" :clearable="false"></el-input>
              </div>
              <div class="info-row">
                <span>{{ $t('UI.工单类型') }}</span>
                <el-select style="width:150px" v-model="pendingInsertData.WorkOrderType" filterable :clearable="false" :placeholder="$t('UI.请选择')" @change="changeWorkOrderType">
                  <el-option v-for="item in WorkOrderTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </div>
              <div class="input-row">
                <span>{{ $t('UI.排产数量') }}</span>
                <el-input-number :min="0" :max="pendingInsertData.UnscheduledQty" :controls="false" class="qty-input" v-model="pendingInsertData.inputQty" @change="changeUnscheduledQty"></el-input-number>
              </div>
            </template>
            <!-- 是待排工单的排产 -->
            <template v-else>
              <div class="info-row"><span>{{ $t('UI.订单号') }}</span> {{ pendingInsertData.order?.MfgOrderNo || pendingInsertData.process?.MfgOrderNo || '-' }}</div>
              <div class="info-row"><span>{{ $t('UI.工单号') }}</span> {{ pendingInsertData.WorkOrderNo }}</div>
              <div class="info-row"><span>{{ $t('UI.计划时间') }}</span> {{ formatInsertPlanTime(pendingInsertData) }}</div>
              <div class="info-row"><span>{{ $t('UI.工序') }}</span> {{ pendingInsertData.process?.OperationName }}</div>
              <div class="info-row"><span>{{ $t('UI.产品名称') }}</span> {{ pendingInsertData.process?.ProductName }}</div>
              <div class="info-row"><span>{{ $t('UI.产品规格') }}</span> {{ pendingInsertData.process?.ProductModelNo }}</div>
              <div class="info-row"><span>{{ $t('UI.区域/生产中心') }}:</span> {{ pendingInsertData.areaName }}/{{ pendingInsertData.lineName }}</div>
              <div class="info-row" style="border-bottom: none;">
                <span style="margin-bottom: 6px;">{{ $t('UI.工单日期') }}</span>
                <el-date-picker
                  v-model="planTimeRange"
                  :clearable="false"
                  type="datetimerange"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  :range-separator="$t('UI.至')"
                  :start-placeholder="$t('UI.开始时间')"
                  :end-placeholder="$t('UI.结束时间')"
                  style="width: 300px;"
                  @change="onPlanTimeRangeChange"
                />
              </div>
              <div class="info-row">
                <span>{{ $t('UI.理论工时/排产工时') }}</span>
                {{ formatWorkDuration(insertTheoreticalWorkSeconds) }} / {{ formatWorkDuration(insertScheduleWorkSeconds) }}
              </div>
              <div class="input-row">
                <span>{{ $t('UI.排产数量') }}</span>
                <el-input-number :min="1" :max="pendingInsertData.UnscheduledQty" :controls="false" class="qty-input" v-model="pendingInsertData.inputQty" @change="changeUnscheduledQty"></el-input-number>
              </div>
            </template>
          </div>
          <div class="modal-footer">
            <el-button class="btn-cancel" @click="cancelInsert">{{ $t('UI.取消') }}</el-button>
            <el-button class="btn-confirm" @click="confirmInsert" :loading='loadingSave'>{{ $t('UI.确认') }}</el-button>
          </div>
        </div>
      </div>
      <!-- 编辑弹出框 -->
      <el-dialog class="dialog-small" draggable :append-to-body="true" :title="handleType=='split'?$t('UI.拆分工单'):$t('UI.生产工单')" v-model="editVisible" :close-on-click-modal="false" top="50px">
        <div :style="{maxHeight:$store.state.maxTableHeight+'px',overflow:'auto'}" v-loading="loadingEdit">
          <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
            <el-row>
              <el-col :span="12">
                <el-form-item :label="$t('UI.工单类型')" prop="WorkOrderType">
                  <el-select :disabled="!canEdit" v-model="formData.WorkOrderType" filterable clearable :placeholder="$t('UI.请选择')" @change="changeWorkOrderType">
                    <el-option v-for="item in WorkOrderTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.工单号')" prop="WorkOrderNo">
                  <el-input v-model="formData.WorkOrderNo" maxlength="50" style="height:30px;line-height:30px;" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.工单日期')" prop="WorkOrderDate">
                  <el-date-picker v-model="formData.WorkOrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.数量')" prop="Qty">
                  <el-input-number :min="0" :max="handleType=='split'?formData.maxQuantity:999999999" :controls="false" v-model="formData.Qty" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.生产订单')" prop="MfgOrderId">
                  <UnscheduledMfgOrderSelect :width="1100" @change="SelectMfgOrder" v-model="formData.MfgOrderId" :name='formData.MfgOrderNo' :disabled="!canEdit||handleType=='split'"></UnscheduledMfgOrderSelect>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.生产中心')" prop="WorkCenterId">
                  <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                    <el-option v-for="(item, index) in filterWorkCenter()" :key="index" :value="item.WorkCenterId" :label=" item.WorkCenterName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
  
              <el-col :span="12">
                <el-form-item :label="$t('UI.产品编码')">
                  <el-input v-model="formData.ProductName" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.产品编码')">
                  <el-input v-model="formData.ProductName" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.产品规格')">
                  <el-input v-model="formData.ProductModelNo" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.工序')" prop="OperationId">
                  <el-select v-model="formData.OperationId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                    <el-option v-for="(item, index) in OperationList" :key="index" :value="item.OperationId" :label=" item.OperationName"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.开始日期')" prop="PlanStartAt">
                  <el-date-picker v-model="formData.PlanStartAt" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.结束日期')" prop="PlanEndAt">
                  <el-date-picker v-model="formData.PlanEndAt" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.备注')">
                  <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
                </el-form-item>
              </el-col>
  
            </el-row>
          </el-form>
          <el-tabs v-model="activeNameDtl" v-if="formData.WorkOrderPropItem&&formData.WorkOrderPropItem.length>0">
            <!-- 工单类型下的属性 -->
            <el-tab-pane :label="$t('UI.属性')" name="first">
              <el-table :data="formData.WorkOrderPropItem" :max-height="$store.state.maxTableHeight-400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :loading="loadingTab1">
                <el-table-column prop="WorkOrderPropId" :label="$t('UI.属性名称')">
                  <template #default="scope">
                    <el-input v-model="scope.row.WorkOrderPropName" disabled></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="WorkOrderPropValue" :label="$t('UI.属性值')">
                  <template #default="scope">
                    <el-select :disabled="!canEdit" v-model="scope.row.WorkOrderPropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="scope.row.DataSourceType=='SelectItem'" style="width:100%">
                      <el-option v-for="item in scope.row.WorkOrderPropDict" :key="item.WorkOrderPropDictValue" :value="item.WorkOrderPropDictValue" :label="item.WorkOrderPropDictValue"></el-option>
                    </el-select>
                    <div v-else>
                      <!-- 布尔类型 -->
                      <el-checkbox :disabled="!canEdit" v-model="scope.row.WorkOrderPropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                      <!-- Int,Int16,UInt -->
                      <el-input-number v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222" :precision="0"></el-input-number>
                      <!-- Float -->
                      <el-input-number v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230"></el-input-number>
                      <!-- String 1290-->
                      <el-input v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else></el-input>
  
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </div>
  
        <template #footer>
          <span class="dialog-footer">
            <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit&&!loadingEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
            <el-button @click="editVisible = false;" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
          </span>
        </template>
      </el-dialog>
      <chooseMO v-model:visible="visibleMO" @setData="setMO" :checkedRightData="unscheduledOrders"></chooseMO>
      <chooseProPlan v-model:visible="visibleProPlan" @reProPlan="reProPlan"></chooseProPlan>
      <UiColumnSettingDialog
        v-if="page === 'PlanScheduling'"
        ref="colSetting"
        :ui-table-code="UI_TABLE_CODE"
        :default-columns="DEFAULT_COLUMNS"
        :has-db-config="hasDbConfig"
        @saved="onColumnSettingSaved"
      />
    </div>
  </template>
  
  <script>
import moment from 'moment';
import chooseMO from './chooseMO.vue';
import chooseProPlan from './chooseProPlan.vue';
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue';
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/planScheduling'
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
import { h, reactive } from 'vue'
import { ElMessageBox, ElMessage, ElRadio, ElRadioGroup, ElDatePicker } from 'element-plus';
export default {
  name: "PlanScheduling",
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      showType: 'chart',
      activeNameDtl: "first",
      handleType: "",
      canEdit: "",
      editVisible: false,
      loadingEdit: "",
      edit_loading: "",
      formData: {},
      // ===== UI 状态变量 =====
      WorkOrderTypeList: [],
      loadingGantt: false,
      loadingPendingTask: false,
      searchInputTask: "",
      // 右侧待排任务是否已手动搜索过（未搜索过则保存/刷新时不调列表接口）
      hasSearchedPendingTask: false,
      ProdPlanNo: "",
      ProdPlanId: "",
      visibleMO: false,
      visibleProPlan: false,

      // ★ 核心规则配置变量
      limitCurrentTime: false, // 控制甘特图内部的拖拽/拉伸是否受限于当前时间

      // 侧边栏模式：'' (关闭) | 'manual' (手动拖拽排产) | 'auto' (自动排产)
      sidebarMode: '',
      scales: [this.$t('UI.日'), this.$t('UI.时')], // 视图层级选项
      currentScale: this.$t('UI.日'), // 当前视图层级

      // 甘特图整体时间范围控制，决定了画布的绝对边界
      DataRangeList: [moment().format('YYYY-MM-DD'), moment().add(10, 'days').format('YYYY-MM-DD')],

      // ===== 缩放引擎变量 =====
      lineNameWidth: 300, // 左侧区域/生产中心固定列宽
      colWidth: 40,      // 单个时间列的当前宽度
      minColWidth: 40,   // 计算出的防白边（撑满屏幕）的安全最小宽度
      enableTaskResize: true, // 全局控制是否允许任务条拉伸
      showAllLines: true, // 全局控制是否过滤掉没有任务的空产线
      snapToDay: false, // 是否开启按天吸附（大颗粒度排产）
      enableNeighborSnap: true, // 邻块边界吸附（拖拽/拉伸贴齐前后任务）
      snapNeighborThresholdPx: 14, // 时视图邻块吸附像素阈值
      snapNeighborThresholdPxDay: 6, // 日视图阈值更小，避免过粘
      resizeSnapActive: false, // 拉伸吸附成功时的视觉反馈
      _neighborCacheKey: null,
      _neighborCacheList: null,

      // ===== 核心业务：状态字典 =====
      // blockOverlap：决定该状态的订单是否作为物理障碍物（阻止其他订单重叠）
      taskStatuses: {
        '100': { status: '100', statusName: this.$t('UI.等待中'), color: 'var(--color-status-orange)', blockOverlap: true },     // 橙色
        '200': { status: '200', statusName: this.$t('UI.待生产'), color: 'var(--color-status-purple)', blockOverlap: true },    // 紫色
        '210': { status: '210', statusName: this.$t('UI.进行中'), color: 'var(--color-status-green)', blockOverlap: true },     // 绿色 (绝对占用机台)
        '220': { status: '220', statusName: this.$t('UI.已挂起'), color: 'var(--color-status-yellow)', blockOverlap: true },     // 黄色 (绝对占用机台)
        '400': { status: '400', statusName: this.$t('UI.已关闭'), color: 'var(--color-status-gray)', blockOverlap: false }     // 灰色
      },

      // 产线树形结构数据源
      productionRegions: [
        // { id: 'region-1', name: '总装车间A区', expanded: true, children: Array.from({ length: 15 }, (_, i) => ({ id: `line-A${i + 1}`, name: `产线-A${(i + 1).toString().padStart(2, '0')}` })) },
        // { id: 'region-2', name: '总装车间B区', expanded: true, children: Array.from({ length: 15 }, (_, i) => ({ id: `line-B${i + 1}`, name: `产线-B${(i + 1).toString().padStart(2, '0')}` })) }
      ],
      selectedAreaId: null, // 当前筛选的区域ID，null 表示显示全部
      lastAppliedAreaId: null, // 最近一次生效的区域ID，用于取消切换时回滚下拉选择
      hasInitAreaSelection: false, // 是否已完成首次默认区域选中（仅进页面时选一次）
      ganttRequestSeq: 0, // 甘特数据请求序号，防止快速切换区域时旧响应覆盖新数据
      timeColumns: [], // 用于渲染底层列网格的数据
      topTimeColumns: [], // 用于渲染顶层合并表头的数据
      calendarDayMap: {}, // 工作日历数据，key 为 YYYY-MM-DD

      // ==================== 测试数据源 ====================
      scheduledTasks: [
        // { id: 't1', lineId: 'line-A1', orderNo: 'PO-001', startTime: moment().add(-3, 'days').format('YYYY-MM-DD 08:30:00'), endTime: moment().add(2, 'days').format('YYYY-MM-DD 12:00:00'), name: '装配-批次1', qty: 3000, status: '300', draggable: true, setupTime: 120, teardownTime: 60 },
        // { id: 't2', lineId: 'line-A1', orderNo: 'PO-002', startTime: moment().add(3, 'days').format('YYYY-MM-DD 08:15:00'), endTime: moment().add(6, 'days').format('YYYY-MM-DD 18:00:00'), name: '装配-批次2', qty: 8000, status: '210', draggable: true, setupTime: 240, teardownTime: 120 },
        // { id: 't3', lineId: 'line-A1', orderNo: 'PO-003', startTime: moment().add(7, 'days').format('YYYY-MM-DD 09:00:00'), endTime: moment().add(11, 'days').format('YYYY-MM-DD 17:00:00'), name: '装配-批次3', qty: 15000, status: '200', draggable: true, setupTime: 180, teardownTime: 90 },
        // { id: 't4', lineId: 'line-A2', orderNo: 'PO-004', startTime: moment().add(1, 'days').format('YYYY-MM-DD 08:45:00'), endTime: moment().add(3, 'days').format('YYYY-MM-DD 18:00:00'), name: '外壳组装-黑', qty: 12000, status: '400', draggable: false, setupTime: 150, teardownTime: 60 },
        // { id: 't5', lineId: 'line-A2', orderNo: 'PO-005', startTime: moment().add(4, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(6, 'days').format('YYYY-MM-DD 12:00:00'), name: '外壳组装-白', qty: 9000, status: '220', draggable: true, setupTime: 60, teardownTime: 30 },
        // { id: 't6', lineId: 'line-A2', orderNo: 'PO-006', startTime: moment().add(7, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(10, 'days').format('YYYY-MM-DD 18:00:00'), name: '外壳组装-银', qty: 4500, status: '100', draggable: true, setupTime: 60, teardownTime: 30 },
        // { id: 't7', lineId: 'line-B1', orderNo: 'PO-007', startTime: moment().add(2, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(5, 'days').format('YYYY-MM-DD 18:00:00'), name: '打包-国内款', qty: 20000, status: '210', draggable: true, setupTime: 180, teardownTime: 60 },
        // { id: 't8', lineId: 'line-B1', orderNo: 'PO-008', startTime: moment().add(7, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(12, 'days').format('YYYY-MM-DD 18:00:00'), name: '打包-海外款', qty: 25000, status: '100', draggable: true, setupTime: 180, teardownTime: 90 },
        // { id: 't9', lineId: 'line-B2', orderNo: 'PO-009', startTime: moment().add(1, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(4, 'days').format('YYYY-MM-DD 18:00:00'), name: '全检-A类', qty: 5000, status: '300', draggable: false, setupTime: 60, teardownTime: 30 },
        // { id: 't10', lineId: 'line-B2', orderNo: 'PO-010', startTime: moment().add(6, 'days').format('YYYY-MM-DD 08:00:00'), endTime: moment().add(11, 'days').format('YYYY-MM-DD 18:00:00'), name: '抽检-B类', qty: 15000, status: '200', draggable: true, setupTime: 120, teardownTime: 60 }
      ],
      allUnscheduledWorkOrders: [], // 手动排产源数据-工单
      allUnscheduledMfgOrders: [], // 手动排产源数据-订单
      sidebarPageSize: 20,
      pendingTaskDisplayCount: 20,
      // 侧边栏的待排产工单数据
      // unscheduledOrders: [
      //   { id: 'o1', orderNo: 'PO-202602-001', productName: '智能手机 旗舰版', productSpec: '256GB 钛合金', deliveryDate: moment().add(20, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p1-1', name: 'SMT贴片', qty: 3000, estHours: 48, setupTime: 120, teardownTime: 60 }, { id: 'p1-2', name: '主板测试', qty: 3000, estHours: 12, setupTime: 60, teardownTime: 30 }, { id: 'p1-3', name: '整机组装', qty: 3000, estHours: 48, setupTime: 180, teardownTime: 90 }] },
      //   { id: 'o2', orderNo: 'PO-202602-002', productName: '无线降噪耳机', productSpec: '入耳式 白色', deliveryDate: moment().add(30, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p2-1', name: 'CNC加工', qty: 8000, estHours: 72, setupTime: 240, teardownTime: 120 }, { id: 'p2-2', name: '外壳阳极氧化', qty: 8000, estHours: 36, setupTime: 120, teardownTime: 60 }] },
      //   { id: 'o3', orderNo: 'PO-202602-003', productName: '智能手表', productSpec: '运动版 黑', deliveryDate: moment().add(25, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p3-1', name: '屏幕贴合', qty: 5000, estHours: 24, setupTime: 60, teardownTime: 30 }, { id: 'p3-2', name: '整机组装', qty: 5000, estHours: 36, setupTime: 120, teardownTime: 60 }] }
      // ],
      // 侧边栏的待排产工单数据
      unscheduledOrders: [],

      // 自动排产算法因子配置模型
      scheduleFactors: [],
      selectedFactorsOrder: [], // 记录点击因子的顺序

      // 插单弹窗使用的数据模型
      showInsertDialog: false,
      // pendingInsertData: { lineId: '', newStartMoment: null, newEndMoment: null, order: null, process: null, inputQty: 0 },
      pendingInsertData: {},

      // 排产时间范围（用于 el-date-picker 双向绑定）
      planTimeRange: [],
      planTimeRangeUpdating: false,  // 防止程序化更新 planTimeRange 时循环触发 @change
      planTimeManuallyEdited: false, // 用户手动改过日期后，改数量不再自动重算结束时间

      // ==================== 拖拽与交互引擎变量 ====================
      dragState: { item: null, source: null, mouseOffsetX: 0, parentOrder: null, exactStart: null, exactEnd: null, originalTasks: null, snapRejected: false, snapped: false },
      isWorkOrder: false,
      hoverLineId: null, // 当前悬浮的产线 ID
      _pendingHoverLineId: null,
      dragWorkCenterMismatch: false, // 拖拽目标生产中心与工序适用中心不匹配
      _pendingDragWorkCenterMismatch: false,
      dragIndicatorVisible: false,
      dragIndicatorStyle: { left: '0px', width: '0px', background: 'rgba(90, 129, 230, 0.15)', border: '2px dashed #5a81e6' },
      lastDragOverTime: 0, // 防抖控制

      actionTooltip: { show: false, leftText: '', rightText: '', leftPx: 0, rightPx: 0, topPx: 0, isOverlap: false, centerPx: 0 },
      hoveredTask: null, // 当前点击选中的任务
      tooltipPos: { x: 0, y: 0 },

      // 操作下拉菜单项
      dropdownActions: [
        { key: '100', label: this.$t('UI.设为创建') },
        { key: '200', label: this.$t('UI.设为待生产') },
        { key: '210', label: this.$t('UI.设为进行中') },
        { key: '220', label: this.$t('UI.设为已挂起') },
        { key: '300', label: this.$t('UI.设为已完成') },
        { key: '400', label: this.$t('UI.设为关闭') }
      ],

      resizeState: { isResizing: false, direction: null, task: null, startX: 0, originalStartTime: null, originalEndTime: null, startTrackLeft: 0, trackTop: 0, originalTasks: null },

      scrollEdgeZone: 30, // 距离边缘多少像素触发滚屏
      scrollSpeed: 15, // 滚屏速度
      scrollAnimationId: null,
      scrollDirection: 0,
      GantAreaWidth: 0,
      visiblePendingTask: true,
      processPopoverWidth: 200,
      loadingSave: false,
      WorkCenterList: [],
      OperationList: [],
      filterWorkOrderType: "",
      oldFormData: {},
      tableData: [],
      ruleForm: {
        WorkOrderType: [
          { required: true, message: this.$t('UI.请选择工单类型'), trigger: "change" }
        ],
        MfgOrderId: [
          { required: true, message: this.$t('UI.请选择生产订单'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        AreaId: [
          { required: true, message: this.$t('UI.请选择区域'), trigger: "change" }
        ],
        WorkOrderDate: [
          { required: true, message: this.$t('UI.请填写工单日期'), trigger: "change" }
        ],
        PlanStartAt: [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "change" }
        ],
        PlanEndAt: [
          { required: true, message: this.$t('UI.请选择结束时间'), trigger: "change" }
        ]
      },
      // 用于在本地暂存所有被拖拽/拉伸修改过的数据，键名为 WorkOrderId
      changedWorkOrdersMap: {},
      // 工艺路线工序适用生产中心缓存：`${RoutingId}_${OperationId}` -> RoutingCenterAsgmt[]
      routingCenterCache: {},
    };
  },
  components: { chooseMO, chooseProPlan, UiColumnSettingDialog },

  computed: {
    // 图表顶部状态图例：当前已加载工单按状态计条数
    chartStatusCounts() {
      const counts = { '100': 0, '200': 0, '210': 0, '220': 0 };
      (this.scheduledTasks || []).forEach(task => {
        const status = String(task.status);
        if (Object.prototype.hasOwnProperty.call(counts, status)) {
          counts[status] += 1;
        }
      });
      return counts;
    },
    // 根据 showAllLines 过滤产线
    filteredRegions() {
      let regions = this.productionRegions;
      // 按区域下拉筛选项过滤
      if (this.selectedAreaId) {
        regions = regions.filter(region => region.id === this.selectedAreaId);
      }
      if (this.showAllLines) return regions;
      return regions.map(region => {
        const activeLines = region.children.filter(line => this.scheduledTasks.some(task => task.lineId === line.id));
        return { ...region, children: activeLines };
      }).filter(region => region.children.length > 0);
    },

    filteredUnscheduledWorkOrders() {
      const list = this.allUnscheduledWorkOrders || [];
      return list.filter(order => {
        const process = order.WorkOrderUnscheduledList && order.WorkOrderUnscheduledList[0];
        if (!process) return false;
        if (this.isItemScheduled(process, order)) return false;
        return true;
      });
    },

    filteredUnscheduledMfgOrders() {
      const source = this.allUnscheduledMfgOrders || [];
      return source
        .map(order => {
          const list = (order.WorkOrderUnscheduledList || [])
            .filter(p => !this.isItemScheduled(p, order));
          if (list.length === 0) return null;
          return { ...order, WorkOrderUnscheduledList: list };
        })
        .filter(Boolean);
    },

    // 待排工单 + 待排订单合并，按计划开始日期升序
    filteredPendingTasks() {
      const workOrders = this.filteredUnscheduledWorkOrders.map(o => ({
        ...o,
        isWorkOrder: true,
        _taskKey: `wo-${o.WorkOrderId || o.id || o.WorkOrderNo || 'unknown'}`,
        _sortAt: o.PlanStartAt || o.WorkOrderDate || '',
      }));
      const mfgOrders = this.filteredUnscheduledMfgOrders.map(o => ({
        ...o,
        isWorkOrder: false,
        _taskKey: `mo-${o.MfgOrderId || o.id || o.MfgOrderNo || 'unknown'}`,
        _sortAt: o.PlanStartAt || o.MfgOrderDate || '',
      }));
      return [...workOrders, ...mfgOrders].sort((a, b) => {
        const ta = a._sortAt ? this.$moment(a._sortAt).valueOf() : Number.MAX_SAFE_INTEGER;
        const tb = b._sortAt ? this.$moment(b._sortAt).valueOf() : Number.MAX_SAFE_INTEGER;
        if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
        if (Number.isNaN(ta)) return 1;
        if (Number.isNaN(tb)) return -1;
        return ta - tb;
      });
    },
    visiblePendingTasks() {
      const count = this.pendingTaskDisplayCount || this.sidebarPageSize || 20;
      return this.filteredPendingTasks.slice(0, count);
    },
    hasMorePendingTasks() {
      const count = this.pendingTaskDisplayCount || this.sidebarPageSize || 20;
      return count < this.filteredPendingTasks.length;
    },

    processPopoverStyle() {
      const width = `${this.processPopoverWidth}px`;
      return {
        '--process-popover-width': width,
        width,
        minWidth: width,
        maxWidth: width,
        boxSizing: 'border-box',
      };
    },

    processPopoverOptions() {
      return {
        placement: 'bottom',
        modifiers: [
          { name: 'offset', options: { offset: [0, 8] } },
          { name: 'flip', options: { fallbackPlacements: ['top', 'bottom'] } },
        ],
      };
    },

    insertTheoreticalWorkSeconds() {
      const qty = Number(this.pendingInsertData.inputQty) || 0;
      const LaborStandardTime = Number(this.pendingInsertData.StandardTime + this.pendingInsertData.LaborTime) || 0;
      const setup = Number(this.pendingInsertData.SetupTime) || 0;
      const teardown = Number(this.pendingInsertData.TeardownTime) || 0;
      return qty * LaborStandardTime + setup + teardown;
    },
    insertScheduleWorkSeconds() {
      if (this.planTimeRange && this.planTimeRange.length === 2) {
        return this.$moment(this.planTimeRange[1]).diff(this.$moment(this.planTimeRange[0]), 'seconds');
      }
      const start = this.pendingInsertData.newStartStr;
      const end = this.pendingInsertData.newEndStr;
      if (start && end) {
        return this.$moment(end).diff(this.$moment(start), 'seconds');
      }
      return 0;
    },
    todayColumnRange() {
      const indices = this.timeColumns
        .map((col, index) => (col.isToday ? index : -1))
        .filter(i => i >= 0);
      if (!indices.length) return null;
      const start = indices[0];
      return {
        left: start * this.colWidth,
        width: indices.length * this.colWidth
      };
    },
    // 已排工单覆盖的最小/最大日期；开始日不能晚于此，结束日不能早于此（否则包络会拉回去）
    taskDateBounds() {
      let minStart = null
      let maxEnd = null
      ;(this.scheduledTasks || []).forEach(t => {
        if (!t.startTime || !t.endTime) return
        const tS = this.$moment(t.startTime).startOf('day')
        const tE = this.$moment(t.endTime).startOf('day')
        if (!minStart || tS.isBefore(minStart)) minStart = tS
        if (!maxEnd || tE.isAfter(maxEnd)) maxEnd = tE
      })
      if (!minStart || !maxEnd) return null
      return {
        min: minStart.format('YYYY-MM-DD'),
        max: maxEnd.format('YYYY-MM-DD'),
      }
    },
    rangeStartDate: {
      get() {
        return this.DataRangeList && this.DataRangeList[0] ? this.DataRangeList[0] : ''
      },
      set(val) {
        const end = this.DataRangeList && this.DataRangeList[1] ? this.DataRangeList[1] : val
        this.DataRangeList = [val, end]
      },
    },
    rangeEndDate: {
      get() {
        return this.DataRangeList && this.DataRangeList[1] ? this.DataRangeList[1] : ''
      },
      set(val) {
        const start = this.DataRangeList && this.DataRangeList[0] ? this.DataRangeList[0] : val
        this.DataRangeList = [start, val]
      },
    },
    suffix() {
      return this.page === 'ProductionDispatch'
        ? 'APS.ProductionDispatch.'
        : 'APS.PlanScheduling.'
    },
  },
  props: {
    page: {
      type: String,
      default: ''
    }
  },
  created() {
    this.changeScale(this.currentScale);
    this.$bus.$on("refreshWorkOrder", this.toRefreshWorkOrder)
    this.$bus.$on("refreshMfgOrder", this.refreshUnscheduledMfgOrder)
    this.$bus.$on('collapse', this.refreshCollapse)
  },
  mounted() {
    this.applyColumnConfig([])
    if (this.page === 'PlanScheduling') {
      this.loadColumns()
    }
    this.getWorkOrderTypes()
    this.refreshData()
    // 监听系统视口大小变化，自适应重绘网格
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
    this.GantAreaWidth = this.$refs.ganttArea.clientWidth
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize);
    this.$bus.$off("refreshWorkOrder", this.toRefreshWorkOrder)
    this.$bus.$off("refreshMfgOrder", this.refreshUnscheduledMfgOrder)
    this.$bus.$off('collapse', this.refreshCollapse)
  },
  beforeRouteLeave(to, from, next) {
    if (Object.keys(this.changedWorkOrdersMap || {}).length > 0) {
      this.$confirm(this.$t('UI.您有修改的数据未保存，是否保存？'), this.$t('UI.提示'), {
        distinguishCancelAndClose: true,
        confirmButtonText: this.$t('UI.保存并离开'),
        cancelButtonText: this.$t('UI.不保存并离开'),
        type: "warning"
      }).then(() => {
        // 点击“保存并离开”
        this.saveChangedWorkOrder().then(() => {
          next(); // 接口保存成功后，放行离开页面
        }).catch(() => {
          next(false); // 接口报错则阻止离开
        });
      }).catch(action => {
        if (action === 'cancel') {
          this.changedWorkOrdersMap = {}; // 1. 显式清空暂存的改变数据
          this.doRefresh();               // 2. 触发刷新数据（重置视图状态）
          next();
        } else {
          // 点击右上角叉或按 ESC，取消离开操作
          next(false);
        }
      });
    } else {
      next(); // 没有未保存数据，直接离开
    }
  },
  methods: {
    refreshComponentData() {
      if (this.sidebarMode != 'manual') { // 手动排产模式
        this.getWorkOrderData()
      }
    },
    changeType(type) {
      this.showType = type
      if (type == "list") {
        this.buildListTableData()
      }
    },
    buildListTableData() {
      let data0 = []
      if (this.showAllLines) {
        data0 = this.productionRegions
      } else {
        data0 = this.productionRegions.map(region => {
          const activeLines = region.children.filter(line => this.scheduledTasks.some(task => task.lineId === line.id));
          return { ...region, children: activeLines };
        }).filter(region => region.children.length > 0);
      }
      if (this.selectedAreaId) {
        data0 = data0.filter(region => region.id === this.selectedAreaId)
      }
      let AreaObj = []
      let WorkCenterObj = []
      let AreaWorkCenterObj = {}
      const allowedLineIds = new Set()
      data0.forEach(item0 => {
        AreaObj[item0.id] = item0.name
        item0.children.forEach(item1 => {
          WorkCenterObj[item1.id] = item1.name
          AreaWorkCenterObj[item1.id] = item0.name //根据workcenter的id查找属于哪个area
          allowedLineIds.add(item1.id)
        })
      })
      let arr = []
      this.scheduledTasks.forEach(item => {
        if (this.selectedAreaId && !allowedLineIds.has(item.lineId)) return
        let obj = JSON.parse(JSON.stringify(item.originalData))
        obj.PlanStartAt = item.startTime
        obj.PlanEndAt = item.endTime
        obj.WorkCenterId = item.lineId
        obj.WorkCenterName = WorkCenterObj[item.lineId]
        obj.AreaName = AreaWorkCenterObj[item.lineId]
        arr.push(obj)
      })
      arr.sort((a, b) => {
        // 1. 根据 AreaName 正序排 (字符串比较)
        if (a.AreaName !== b.AreaName) {
          return a.AreaName.localeCompare(b.AreaName);
        }

        // 2. 如果 AreaName 相同，根据 WorkCenterName 正序排
        if (a.WorkCenterName !== b.WorkCenterName) {
          return a.WorkCenterName.localeCompare(b.WorkCenterName);
        }

        // 3. 如果前两者都相同，根据 PlanStartAt 正序排
        // 直接将日期字符串或对象转为时间戳进行减法运算
        return new Date(a.PlanStartAt) - new Date(b.PlanStartAt);
      });
      this.tableData = arr
    },
    getScheduledQtyForProcess(mfgId, opId, opSn, onlyNewInsert = false) {
      let qty = 0;
      this.scheduledTasks.forEach(t => {
        if (onlyNewInsert && !t.isNewInsert) return;
        const od = t.originalData;
        if (!od) return;
        if (String(od.MfgOrderId) !== String(mfgId)) return;
        if (String(od.OperationId) !== String(opId)) return;
        if (String(od.OperationSn) !== String(opSn)) return;
        qty += Number(t.qty) || 0;
      });
      return qty;
    },
    getRemainingQty(process, order) {
      if (!process || !order) return 0;

      // 如果是待排工单，数量不拆分，直接返回原数量
      if (process.isWorkOrder || order.WorkOrderId) {
        return process.UnscheduledQty;
      }

      const mfgId = order.MfgOrderId;
      const opId = process.OperationId;
      const opSn = process.OperationSn;

      if (!mfgId || !opId) return process.UnscheduledQty;

      const pendingQty = this.getScheduledQtyForProcess(mfgId, opId, opSn, true);
      return Math.max(0, Number(process.UnscheduledQty) - pendingQty);
    },
    isItemScheduled(process, order) {
      if (!process || !order) return false;

      // 情况 A: 待排工单 (依靠 WorkOrderId 判断，它们不拆分，一次性排完)
      if (process.isWorkOrder || order.WorkOrderId) {
        const workOrderId = process.WorkOrderId || order.WorkOrderId;
        if (!workOrderId) return false;

        const inGantt = this.scheduledTasks.some(t => String(t.id) === String(workOrderId) || (t.originalData && String(t.originalData.WorkOrderId) === String(workOrderId)));
        if (inGantt) return true;

        const inMap = Object.values(this.changedWorkOrdersMap).some(item => String(item.WorkOrderId) === String(workOrderId));
        return inMap;
      }

      // 情况 B: 待排订单 (依靠剩余数量判断，只要剩余数量 <= 0 才隐藏)
      else {
        return this.getRemainingQty(process, order) <= 0;
      }
    },
    // ★ 新增：判断订单下是否还有未排产的工序
    hasUnscheduledProcesses(order) {
      if (!order || !order.WorkOrderUnscheduledList || order.WorkOrderUnscheduledList.length === 0) return false;
      // 只要该订单下有任意一个工序没有被排产（isItemScheduled 返回 false），整个卡片就继续显示
      return order.WorkOrderUnscheduledList.some(process => !this.isItemScheduled(process, order));
    },
    getRoutingCenterAsgmt(process) {
      return (process && process.RoutingCenterAsgmt) ? process.RoutingCenterAsgmt : [];
    },
    // 待排任务请求头 Area：选中区域传单个，未选则传下拉数据源全部区域
    getPendingTaskAreaHeader() {
      if (this.selectedAreaId) {
        return String(this.selectedAreaId);
      }
      const ids = (this.productionRegions || [])
        .map(r => r.id)
        .filter(id => id != null && Number(id) > 0);
      return ids.length ? ids.join(',') : '0';
    },
    isWorkCenterAllowed(process, workCenterId) {
      const list = this.getRoutingCenterAsgmt(process);
      if (list.length === 0) return true;
      return list.some(a => Number(a.WorkCenterId) === Number(workCenterId));
    },
    isWorkCenterInAsgmt(asgmtList, workCenterId) {
      if (!asgmtList || asgmtList.length === 0) return true;
      return asgmtList.some(a => Number(a.WorkCenterId) === Number(workCenterId));
    },
    flattenRoutingOperations(operations) {
      const result = [];
      const seen = new Set();
      const walk = (items) => {
        if (!items || !items.length) return;
        items.forEach(item => {
          if (Array.isArray(item)) {
            walk(item);
            return;
          }
          if (item && item.OperationId && !seen.has(item.OperationId)) {
            seen.add(item.OperationId);
            result.push(item);
          }
          if (item && item.nodeList && item.nodeList.length) {
            item.nodeList.forEach(batch => walk(batch));
          }
        });
      };
      walk(operations);
      return result;
    },
    getRoutingCenterAsgmtByIds(routingId, operationId) {
      if (!routingId || !operationId) {
        return Promise.resolve([]);
      }
      const cacheKey = `${routingId}_${operationId}`;
      if (Object.prototype.hasOwnProperty.call(this.routingCenterCache, cacheKey)) {
        return Promise.resolve(this.routingCenterCache[cacheKey]);
      }
      return this.$http.get('/api/ProcessMgmt/GetRoutingById', { id: routingId }).then(res => {
        if (res.status != 200) {
          this.$message.error(this.resMessage(res));
          return null;
        }
        const ops = this.flattenRoutingOperations((res.data && res.data.RoutingOperation) || []);
        const op = ops.find(o => Number(o.OperationId) === Number(operationId));
        const list = (op && op.RoutingCenterAsgmt) ? op.RoutingCenterAsgmt : [];
        this.routingCenterCache[cacheKey] = list;
        return list;
      }).catch(() => null);
    },
    formatPlanDateRange(order) {
      if (!order) return '-';
      if (order.PlanStartAt && order.PlanEndAt) {
        const start = this.$moment(order.PlanStartAt).format('YYYY-MM-DD');
        const end = this.$moment(order.PlanEndAt).format('YYYY-MM-DD');
        return start === end ? start : `${start} ~ ${end}`;
      }
      if (order.MfgOrderDate) {
        return this.$moment(order.MfgOrderDate).format('YYYY-MM-DD');
      }
      if (order.WorkOrderDate) {
        return this.$moment(order.WorkOrderDate).format('YYYY-MM-DD');
      }
      return '-';
    },
    formatInsertPlanTime(data) {
      if (!data) return '-';
      const start = data.order?.PlanStartAt || data.process?.PlanStartAt;
      const end = data.order?.PlanEndAt || data.process?.PlanEndAt;
      if (start && end) {
        return this.$moment(start).format('YYYY-MM-DD HH:mm') + ' ~ ' + this.$moment(end).format('YYYY-MM-DD HH:mm');
      }
      return '-';
    },
    getProcessProductionTime(process) {
      const total = (process.LaborTotalTime || 0) + (process.StandardTotalTime || 0);
      return this.getDHM(total);
    },
    getApplicableWorkCenterNames(process) {
      return this.getRoutingCenterAsgmt(process)
        .map(a => a.WorkCenterName)
        .filter(Boolean);
    },
    showPendingTask() {
      // 明确在 true/false 间切换，避免热更新后字段为 undefined 时表现异常
      this.visiblePendingTask = this.visiblePendingTask === false
    },
    resetSidebarPaging() {
      this.pendingTaskDisplayCount = this.sidebarPageSize
    },
    scrollSidebarListToTop() {
      this.$nextTick(() => {
        const el = this.$refs.pendingTaskList
        if (el) el.scrollTop = 0
      })
    },
    loadMorePendingTasks() {
      this.pendingTaskDisplayCount += this.sidebarPageSize
    },
    searchUnscheduledTasks() {
      this.hasSearchedPendingTask = true
      this.resetSidebarPaging()
      this.loadPendingTasks()
    },
    // 并行拉取待排工单 + 待排订单
    loadPendingTasks() {
      this.loadingPendingTask = true
      const qs = encodeURIComponent(this.searchInputTask || '')
      const pWo = this.GetUnscheduledWorkOrder(qs)
      const pMo = this.page === 'PlanScheduling'
        ? this.GetUnscheduledMfgOrder(qs)
        : Promise.resolve().then(() => { this.allUnscheduledMfgOrders = [] })
      return Promise.all([pWo, pMo]).catch(() => {
        // 接口异常时仍结束 loading，避免侧栏一直遮罩空白
      }).finally(() => {
        this.loadingPendingTask = false
        this.resetSidebarPaging()
        this.scrollSidebarListToTop()
      })
    },
    // 仅刷新已手动搜索过的待排任务列表
    refreshUnscheduledListsIfSearched() {
      if (this.sidebarMode !== 'manual') return;
      if (this.hasSearchedPendingTask) {
        this.loadPendingTasks();
      }
    },
    toRefreshWorkOrder() {
      this.getWorkOrderData()
      this.refreshUnscheduledListsIfSearched()
    },
    getDHM(totalSeconds) {
      // 确保输入为有效数字，且不为负数
      if (typeof totalSeconds !== 'number' || totalSeconds < 0) {
        return '';
      }

      // 计算天、时、分
      const days = Math.floor(totalSeconds / 86400);           // 1天 = 24 * 60 * 60 = 86400秒
      const hours = Math.floor((totalSeconds % 86400) / 3600); // 1小时 = 3600秒
      const minutes = Math.floor((totalSeconds % 3600) / 60);  // 1分钟 = 60秒

      // 使用数组收集需要显示的单位
      const parts = [];

      if (days > 0) {
        parts.push(`${days}d`);
      }
      if (hours > 0) {
        parts.push(`${hours}h`);
      }
      if (minutes > 0) {
        parts.push(`${minutes}m`);
      }

      // 如果传入的秒数不足1分钟（且为正数），默认返回 '0m' 以防返回空字符串
      return parts.length > 0 ? parts.join(' ') : '0m';
    },
    formatWorkDuration(totalSeconds) {
      const sec = Number(totalSeconds);
      if (!Number.isFinite(sec) || sec < 0) return '-';

      const days = Math.floor(sec / 86400);
      const hours = Math.floor((sec % 86400) / 3600);
      const minutes = Math.floor((sec % 3600) / 60);
      const seconds = Math.floor(sec % 60);

      const parts = [];
      if (days > 0) parts.push(`${days}${this.$t('UI.天')}`);
      if (hours > 0) parts.push(`${hours}${this.$t('UI.时')}`);
      if (minutes > 0) parts.push(`${minutes}${this.$t('UI.分')}`);
      if (seconds > 0 || parts.length === 0) parts.push(`${seconds}${this.$t('UI.秒')}`);

      return parts.join('');
    },
    refreshCollapse() {
      this.$nextTick(function () {
        this.GantAreaWidth = this.$refs.ganttArea.clientWidth
        this.generateTimeColumns(true)
      })
    },
    refreshUnscheduledMfgOrder() {
      this.refreshUnscheduledListsIfSearched()
    },

    filterWorkCenter() {
      if (this.formData.AreaId) {
        let arr = this.WorkCenterList.filter(a => {
          return a.AreaId == this.formData.AreaId
        })
        return arr
      } else {
        return this.WorkCenterList
      }
    },
    //工单号
    getOrderNo() {
      return new Promise(resolve => {
        var url = "/api/SystemMgmt/GetOrderNo";
        this.$http.get(url, { orderType: 1020 }).then(res => {
          if (res.status == 200) {
            resolve(res.data)
          }
        });
      })

    },

    getWorkOrderType(row) {
      let obj = this.WorkOrderTypeList.find(a => {
        return a.EnumValue == row.WorkOrderType
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment || moment)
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
      } catch (_e) {
        // 接口失败时使用前端默认列
      }
    },
    openColumnSetting() {
      if (this.page !== 'PlanScheduling') return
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
    changeWorkOrderType() {
      if (this.filterWorkOrderType != this.formData.WorkOrderType) {
        this.formData.WorkOrderPropItem = []
      }
      this.filterWorkOrderType = this.formData.WorkOrderType
      this.getWorkOrderPropItem(this.filterWorkOrderType).then(result => {
        result.forEach(item => {
          item.WorkOrderPropValue = ""
        })
        this.formData.WorkOrderPropItem = result
      })
    },
    //工单类型
    getWorkOrderTypes() {
      this.$http.post("/api/OrderMgmt/GetWorkOrderTypeList", "{}").then(res => {
        if (res.status == 200) {
          this.WorkOrderTypeList = res.data;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    // ===== 任务块视觉渲染引擎 =====

    // 获取指定状态的业务颜色
    getTaskColor(task) {
      return this.taskStatuses[task.status]?.color || this.taskStatuses['100'].color;
    },

    // 三段式渲染：计算 安装 / 生产 / 卸装 各自的百分比宽度
    getSegmentWidth(task, type) {
      const start = moment(task.startTime);
      const end = moment(task.endTime);
      const totalMins = Math.max(1, end.diff(start, 'minutes'));

      const setupMins = task.setupTime || 0;
      const teardownMins = task.teardownTime || 0;

      // 弹性保护：防止缩放过小导致首尾加起来超出了总长
      let safeSetup = setupMins;
      let safeTeardown = teardownMins;
      if (safeSetup + safeTeardown > totalMins) {
        const ratio = totalMins / (safeSetup + safeTeardown);
        safeSetup *= ratio;
        safeTeardown *= ratio;
      }

      const productMins = totalMins - safeSetup - safeTeardown;

      if (type === 'setup') return (safeSetup / totalMins) * 100;
      if (type === 'teardown') return (safeTeardown / totalMins) * 100;
      if (type === 'product') return (productMins / totalMins) * 100;
      return 0;
    },

    // 计算纯生产时间（扣除安装和卸装）
    getProductTime(task) {
      const start = moment(task.startTime);
      const end = moment(task.endTime);
      const totalMins = Math.max(0, end.diff(start, 'minutes'));
      const setupMins = task.setupTime || 0;
      const teardownMins = task.teardownTime || 0;
      return Math.max(0, totalMins - setupMins - teardownMins);
    },

    // ===== 侧边栏与交互模式控制 =====

    // 切换侧边栏状态，重置相关的业务数据
    // ===== 侧边栏与交互模式控制 =====

    // 切换侧边栏状态，重置相关的业务数据
    toggleSidebar(mode, type) {
      if (this.DisabledBtn(this.suffix + 'Add')) {
        return;
      }
      if (this.sidebarMode != 'auto' && type == 1) {
        return;
      }

      // ★ 核心拦截：如果当前处于手动模式，且准备退出或切换到其他模式
      if (this.sidebarMode === 'manual' && (mode !== 'manual' || this.sidebarMode === mode)) {
        if (Object.keys(this.changedWorkOrdersMap || {}).length > 0) {
          this.$confirm(this.$t('UI.您有修改的数据未保存，是否保存？'), this.$t('UI.提示'), {
            distinguishCancelAndClose: true,
            confirmButtonText: this.$t('UI.保存并退出'),
            cancelButtonText: this.$t('UI.不保存并退出'),
            type: "warning"
          }).then(() => {
            // 1. 点击“保存并退出”：先调统一保存，成功后再关闭侧边栏
            this.saveChangedWorkOrder().then(() => {
              this.executeToggle(mode);
            });
          }).catch(action => {
            if (action === 'cancel') {
              // 2. 点击“不保存并退出”：清空修改缓存，刷新整个页面数据，然后关闭侧边栏
              this.changedWorkOrdersMap = {};
              this.getWorkOrderData(); // 重新向后端请求真实的甘特图数据
              this.$bus.$emit("refreshWorkOrderPlanScheduling", this.page); // 触发其他关联组件刷新
              this.executeToggle(mode);
            }
            // 点击右上角叉或取消，停留在当前状态，不执行退出
          });
          return; // 拦截结束
        }
      }

      // 如果没有待保存的数据，直接执行切换逻辑
      this.executeToggle(mode);
    },

    // 抽离出来的真正的侧边栏状态切换与初始化逻辑
    executeToggle(mode) {
      if (this.sidebarMode === 'out') {
        this.sidebarMode = '';
      } else if (this.sidebarMode === mode) {
        this.sidebarMode = '';
      } else {
        this.sidebarMode = mode;
      }

      // 根据进入的模式初始化数据
      if (this.sidebarMode == 'auto') { // 自动排产模式
        this.unscheduledOrders = [];
        this.ProdPlanNo = "";
        this.ProdPlanId = ""
        this.getApsFactor(); // 获取排产因子
      } else if (this.sidebarMode == 'manual') { // 手动排产模式
        this.searchInputTask = '';
        this.allUnscheduledWorkOrders = [];
        this.allUnscheduledMfgOrders = [];
        this.hasSearchedPendingTask = false;
        this.resetSidebarPaging();
        // 不在此处自动查询，由右侧「搜索」按钮手动触发
      } else {
        this.hasSearchedPendingTask = false;
      }
      // 侧边栏显隐会改变可用屏幕宽度，触发重新计算防白边自适应宽度
      this.$nextTick(() => { this.handleResize(); });
    },

    // 手动排产：获取待排产订单 API（返回 Promise，供合并加载）
    GetUnscheduledMfgOrder(qs) {
      if (this.page != 'PlanScheduling') {
        this.allUnscheduledMfgOrders = [];
        return Promise.resolve();
      }
      const query = qs !== undefined ? qs : encodeURIComponent(this.searchInputTask || '');
      const areaHeader = { Area: this.getPendingTaskAreaHeader() };
      return this.$http.post(`/api/Aps/GetUnscheduledMfgOrder?queryString=${query}`, null, areaHeader).then(res => {
        if (res.status == 200) {
          let result = Array.isArray(res.data) ? res.data : [];
          let arr = []
          result.forEach(item => {
            const processes = Array.isArray(item.WorkOrderUnscheduledList) ? item.WorkOrderUnscheduledList : [];
            item.WorkOrderUnscheduledList = processes.filter(a => {
              return a.UnscheduledQty > 0
            })
            if (item.WorkOrderUnscheduledList.length > 0) {
              item.WorkOrderUnscheduledList.forEach(a => {
                a.LaborTotalTime = a.LaborTime * a.UnscheduledQty
                a.StandardTotalTime = a.StandardTime * a.UnscheduledQty
              })
              item.isWorkOrder = false
              arr.push(item)
            }
          })
          this.allUnscheduledMfgOrders = arr;
        } else {
          this.allUnscheduledMfgOrders = [];
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.allUnscheduledMfgOrders = [];
      });
    },
    // 待排工单-没有设备的工单（返回 Promise，供合并加载）
    GetUnscheduledWorkOrder(qs) {
      const query = qs !== undefined ? qs : encodeURIComponent(this.searchInputTask || '');
      const areaHeader = { Area: this.getPendingTaskAreaHeader() };
      return this.$http.post(`/api/Aps/GetUnscheduledWorkOrder?queryString=${query}`, null, areaHeader).then(res => {
        if (res.status == 200) {
          let result = Array.isArray(res.data) ? res.data : [];
          result.forEach(a => {
            a.isWorkOrder = true
            a.LaborTotalTime = a.LaborTime * a.UnscheduledQty
            a.StandardTotalTime = a.StandardTime * a.UnscheduledQty
            a.WorkOrderUnscheduledList = [{
              LaborTotalTime: a.LaborTotalTime,
              StandardTotalTime: a.StandardTotalTime,
              TeardownTime: a.TeardownTime,
              SetupTime: a.SetupTime,
              LaborTime: a.LaborTime,
              StandardTime: a.StandardTime,
              UnscheduledQty: a.UnscheduledQty,
              OperationName: a.OperationName,
              OperationId: a.OperationId,
              OperationSn: a.OperationSn,
              WorkOrderNo: a.WorkOrderNo,
              WorkOrderId: a.WorkOrderId,
              ProductId: a.ProductId,
              ProductCode: a.ProductCode,
              ProductName: a.ProductName,
              ProductModelNo: a.ProductModelNo,
              RoutingCenterAsgmt: a.RoutingCenterAsgmt || [],
              isWorkOrder: true//是待排工单
            }]
          })
          this.allUnscheduledWorkOrders = result
        } else {
          this.allUnscheduledWorkOrders = [];
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      }).catch(() => {
        this.allUnscheduledWorkOrders = [];
      });
    },
    // 撤销自动排产
    cancelAutoSchedule() {
      this.unscheduledOrders = [];
      this.ProdPlanNo = "";
      this.ProdPlanId = ""
      this.selectedFactorsOrder = [];
      this.scheduleFactors.forEach(item => {
        item.selected = false;
        item.order = null;
      });
    },

    // 点击排产因子，处理先后排序逻辑
    toggleFactor(factor) {
      if (factor.selected) {
        // 取消选中，清空排序，剩余元素顺位提升
        factor.selected = false;
        factor.order = null;
        this.selectedFactorsOrder = this.selectedFactorsOrder.filter(f => f.id !== factor.id);
        this.selectedFactorsOrder.forEach((f, index) => {
          f.order = index + 1;
        });
      } else {
        // 新增选中，排在最后
        factor.selected = true;
        this.selectedFactorsOrder.push(factor);
        factor.order = this.selectedFactorsOrder.length;
      }
    },

    // 执行自动排产 API
    doAutoSchedule() {
      if (!this.ProdPlanNo) {
        this.$message.warning(this.$t('UI.请输入排产计划号'));
        return;
      }
      if (this.unscheduledOrders.length == 0) {
        this.$message.warning(this.$t('UI.请选择排产订单'));
        return;
      }
      if (this.selectedFactorsOrder.length === 0) {
        this.$message.warning(this.$t('UI.请至少选择一个排产因子'));
        return;
      }

      let ProdPlanInputItems = [];
      let unscheduledOrders = JSON.parse(JSON.stringify(this.unscheduledOrders));
      unscheduledOrders.forEach(item => {
        delete item.WorkOrderUnscheduledList;
        let obj = {
          MfgOrderId: item.MfgOrderId,
          Priority: item.Priority,
        };
        ProdPlanInputItems.push(obj);
      });

      let ApsFactorItems = this.selectedFactorsOrder.map(a => {
        return {
          ApsFactor: a.id,
          Priority: a.order
        };
      });

      let saveData = {
        ProdPlanNo: this.ProdPlanNo,
        ProdPlanDate: this.$moment().format("YYYY-MM-DD"),
        LastUpdatedDateTime: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
        Memo: "",
        LastUpdatedBy: this.$store.state.UserId,
        ProdPlanInputItems: ProdPlanInputItems,
        ApsFactorItems: ApsFactorItems
      };
      if (this.ProdPlanId) {
        saveData.ProdPlanId = this.ProdPlanId
      }
      this.$http.post("/api/Aps/GenerateProdPlan", JSON.stringify(saveData)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.排产成功'));
          this.getWorkOrderData()
          this.cancelAutoSchedule()

        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    //重排
    reProPlan(item) {
      this.sidebarMode = 'auto'
      this.unscheduledOrders = item.ProdPlanInputItems
      this.ProdPlanNo = item.ProdPlanNo
      this.ProdPlanId = item.ProdPlanId

      let ApsIds = item.ApsFactorItems.map(a => {
        return a.ApsFactor
      })
      this.getApsFactor().then(res => {
        this.selectedFactorsOrder = item.ApsFactorItems.map(a => {
          return {
            id: a.ApsFactor,
            name: "",
            order: a.Priority,
            selected: true
          }
        })
        this.scheduleFactors.forEach(a => {
          if (ApsIds.indexOf(a.id) > -1) {
            a.selected = true
            a.order = a.Priority
          }
        })
      })
    },
    //查询数据
    refreshData() {
      if (Object.keys(this.changedWorkOrdersMap || {}).length > 0) {
        this.$confirm(this.$t('UI.您有修改的数据未保存，是否保存？'), this.$t('UI.提示'), {
          distinguishCancelAndClose: true,
          confirmButtonText: this.$t('UI.保存并刷新'),
          cancelButtonText: this.$t('UI.不保存并刷新'),
          type: "warning"
        }).then(() => {
          // 点击“保存并刷新” -> 调用保存接口，接口成功后会自动执行 doRefresh
          this.saveChangedWorkOrder();
        }).catch(action => {
          if (action === 'cancel') {
            // 点击“不保存” -> 清空本地改动缓存，直接强刷数据
            this.changedWorkOrdersMap = {};
            this.doRefresh();
          }
        });
      } else {
        // 没有未保存的数据，直接查询
        this.doRefresh();
      }
    },
    doRefresh() {
      // 区域元数据先行：首次加载会默认选中第一个区域，确保工单请求带上 AreaId
      const areaReady = this.getAreaWorkCenter().catch(() => [])
      let ganttAreaId
      const fetchGantt = () => {
        ganttAreaId = this.selectedAreaId
        this.getWorkOrderData()
      }
      // 区域接口异常时最多等 5 秒，避免甘特图一直不加载
      Promise.race([areaReady, new Promise(resolve => setTimeout(resolve, 5000))]).then(fetchGantt)
      areaReady.then(() => {
        // 默认区域在工单请求发出之后才确定（区域接口晚到）时补拉一次，保证数据与下拉一致
        if (ganttAreaId !== undefined && ganttAreaId !== this.selectedAreaId) {
          this.getWorkOrderData()
        }
      })
      this.refreshUnscheduledListsIfSearched();
    },
    onDateChange() {
      if (!this.DataRangeList || this.DataRangeList.length < 2) return
      const start = this.$moment(this.DataRangeList[0])
      const end = this.$moment(this.DataRangeList[1])
      if (start.isAfter(end, 'day')) {
        this.DataRangeList = [end.format('YYYY-MM-DD'), start.format('YYYY-MM-DD')]
      }
      // 日期组件改变时，强行重绘时间列，并强行充满屏幕防白边
      this.generateTimeColumns(true)
    },
    disabledStartDate(time) {
      // 有工单时：开始日只能选「最早工单日」及更早，晚于该日会被包络拉回
      if (this.taskDateBounds) {
        return time.getTime() > this.$moment(this.taskDateBounds.min).endOf('day').valueOf()
      }
      if (!this.DataRangeList || !this.DataRangeList[1]) return false
      return time.getTime() > this.$moment(this.DataRangeList[1]).endOf('day').valueOf()
    },
    disabledEndDate(time) {
      // 有工单时：结束日只能选「最晚工单日」及更晚
      if (this.taskDateBounds) {
        return time.getTime() < this.$moment(this.taskDateBounds.max).startOf('day').valueOf()
      }
      if (!this.DataRangeList || !this.DataRangeList[0]) return false
      return time.getTime() < this.$moment(this.DataRangeList[0]).startOf('day').valueOf()
    },
    getDefaultDateRange() {
      return [
        this.$moment().format('YYYY-MM-DD'),
        this.$moment().add(10, 'days').format('YYYY-MM-DD'),
      ]
    },
    resetDateRange() {
      this.DataRangeList = this.getDefaultDateRange()
    },
    scrollGanttToToday() {
      this.$nextTick(() => {
        const container = this.$refs.ganttArea
        const range = this.todayColumnRange
        if (!container || !range) return
        const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth)
        container.scrollLeft = Math.min(Math.max(0, range.left), maxScroll)
      })
    },

    // ===== 自适应防白边宽度计算器 =====
    updateMinColWidth() {
      if (!this.timeColumns.length) {
        this.minColWidth = 40; return;
      }
      let availableWidth = 0;
      if (this.$refs.ganttArea) {
        availableWidth = this.GantAreaWidth - this.lineNameWidth; // 减去左侧固定列宽
      } else {
        availableWidth = window.innerWidth - (this.sidebarMode !== '' ? 296 : 0) - this.lineNameWidth;
      }
      if (availableWidth > 0) {
        // 如果均分后小于 40px，强行锁定在 40px（此时允许出现系统滚动条）
        this.minColWidth = Math.max(40, availableWidth / this.timeColumns.length);
      } else {
        this.minColWidth = 40;
      }
    },

    handleResize() {
      // API调用及其他自适应逻辑
      // this.refreshData()
      this.updateMinColWidth();
      if (this.colWidth < this.minColWidth) {
        this.colWidth = this.minColWidth;
      }
    },

    zoomIn() {
      if (this.colWidth < 1800) this.colWidth = Math.min(1800, this.colWidth + 40);
    },
    zoomOut() {
      // 缩小的极限由动态的 minColWidth 把控，绝不允许出现屏幕白边
      if (this.colWidth > this.minColWidth) this.colWidth = Math.max(this.minColWidth, this.colWidth - 40);
    },

    // ===== 物理引擎：时间<=>像素 映射器 =====

    // 将 Moment 时间转化为相对于甘特图轨道的 X 轴偏移量(px)
    timeToPx(timeMoment) {
      if (!this.timeColumns.length) return 0;
      const ts = timeMoment.valueOf();
      let colIndex = this.timeColumns.findIndex(c => ts >= c.startTs && ts < c.endTs);

      if (colIndex !== -1) {
        const col = this.timeColumns[colIndex];
        const ratio = (ts - col.startTs) / (col.endTs - col.startTs);
        return (colIndex * this.colWidth) + (ratio * this.colWidth);
      }

      if (ts < this.timeColumns[0].startTs) {
        const col = this.timeColumns[0];
        const ratio = (ts - col.startTs) / (col.endTs - col.startTs);
        return ratio * this.colWidth;
      } else {
        const lastIdx = this.timeColumns.length - 1;
        const col = this.timeColumns[lastIdx];
        const ratio = (ts - col.startTs) / (col.endTs - col.startTs);
        return (lastIdx * this.colWidth) + (ratio * this.colWidth);
      }
    },

    // 将屏幕上的 X 像素偏移量转化为真实的 Moment 时间对象
    pxToTime(px) {
      if (!this.timeColumns.length) return moment();
      const colIndex = Math.floor(px / this.colWidth);

      if (colIndex >= 0 && colIndex < this.timeColumns.length) {
        const col = this.timeColumns[colIndex];
        const ratio = (px % this.colWidth) / this.colWidth;
        return moment(col.startTs + ratio * (col.endTs - col.startTs));
      }

      if (colIndex < 0) {
        const col = this.timeColumns[0];
        const ratio = px / this.colWidth;
        return moment(col.startTs + ratio * (col.endTs - col.startTs));
      } else {
        const lastIdx = this.timeColumns.length - 1;
        const col = this.timeColumns[lastIdx];
        const ratio = (px - (lastIdx * this.colWidth)) / this.colWidth;
        return moment(col.startTs + ratio * (col.endTs - col.startTs));
      }
    },

    // ===== 碰撞检测引擎 =====
    // 遍历同一产线上的其他任务，如果碰到了设置了 blockOverlap=true 的占位任务，则阻挡操作
    checkOverlap(lineId, startStr, endStr, excludeTaskId = null) {
      const newStart = moment(startStr); const newEnd = moment(endStr);
      return this.scheduledTasks.some(task => {
        if (excludeTaskId && task.id === excludeTaskId) return false; // 不与自己碰撞
        if (task.lineId !== lineId) return false; // 不同产线不碰撞

        const statusConfig = this.taskStatuses[task.status];
        if (!statusConfig || !statusConfig.blockOverlap) return false; // 状态配置为不阻挡的，忽略碰撞

        const tStart = moment(task.startTime); const tEnd = moment(task.endTime);
        return newStart.isBefore(tEnd) && newEnd.isAfter(tStart); // 判断两段时间是否有交集
      });
    },

    // ===== 邻块吸附 =====
    getSnapGapMs() {
      // 与排产弹窗 HH:mm 精度对齐，贴齐邻块时错开 1 分钟，避免截秒后重叠
      return 60 * 1000;
    },
    invalidateNeighborCache() {
      this._neighborCacheKey = null;
      this._neighborCacheList = null;
    },
    getNeighborSnapThresholdMs() {
      if (!this.timeColumns.length || !this.colWidth) return 5 * 60 * 1000;
      const col = this.timeColumns[0];
      const colDuration = col.endTs - col.startTs;
      if (colDuration <= 0) return 5 * 60 * 1000;
      const px = this.currentScale === this.$t('UI.日')
        ? this.snapNeighborThresholdPxDay
        : this.snapNeighborThresholdPx;
      let ms = (px / this.colWidth) * colDuration;
      if (this.currentScale === this.$t('UI.日')) {
        ms = Math.min(ms, 2 * 60 * 60 * 1000);
      }
      return ms;
    },
    getLineNeighborEdges(lineId, excludeTaskId = null) {
      const key = `${lineId}__${excludeTaskId == null ? '' : excludeTaskId}`;
      if (this._neighborCacheKey === key && this._neighborCacheList) {
        return this._neighborCacheList;
      }
      const list = this.scheduledTasks || [];
      const edges = [];
      for (let i = 0; i < list.length; i++) {
        const task = list[i];
        if (excludeTaskId != null && task.id === excludeTaskId) continue;
        if (task.lineId !== lineId) continue;
        const statusConfig = this.taskStatuses[task.status];
        if (!statusConfig || !statusConfig.blockOverlap) continue;
        const startTs = +new Date(task.startTime);
        const endTs = +new Date(task.endTime);
        if (!Number.isFinite(startTs) || !Number.isFinite(endTs) || endTs <= startTs) continue;
        edges.push({ id: task.id, startTs, endTs });
      }
      this._neighborCacheKey = key;
      this._neighborCacheList = edges;
      return edges;
    },
    rangeOverlapsNeighbors(neighbors, startTs, endTs) {
      for (let i = 0; i < neighbors.length; i++) {
        const n = neighbors[i];
        if (startTs < n.endTs && endTs > n.startTs) return true;
      }
      return false;
    },
    isSnapRangeInBounds(startTs, endTs, bounds) {
      if (!bounds) return true;
      if (bounds.chartStartTs != null && startTs < bounds.chartStartTs) return false;
      if (bounds.minStartTs != null && startTs < bounds.minStartTs) return false;
      if (bounds.clampEnd && bounds.chartEndTs != null && endTs > bounds.chartEndTs) return false;
      return true;
    },
    snapEdgeToNeighbors(lineId, edgeTs, excludeTaskId, fixedOtherTs, side) {
      if (!this.enableNeighborSnap) return { edgeTs, snapped: false };
      const threshold = this.getNeighborSnapThresholdMs();
      const gap = this.getSnapGapMs();
      const neighbors = this.getLineNeighborEdges(lineId, excludeTaskId);
      let bestTs = edgeTs;
      let bestDist = Infinity;

      for (let i = 0; i < neighbors.length; i++) {
        const n = neighbors[i];
        const candidate = side === 'end'
          ? { raw: n.startTs, adjusted: n.startTs - gap }
          : { raw: n.endTs, adjusted: n.endTs + gap };
        const dist = Math.abs(edgeTs - candidate.raw);
        if (dist > threshold || dist >= bestDist) continue;

        let startTs; let endTs;
        if (side === 'end') {
          if (candidate.adjusted <= fixedOtherTs) continue;
          startTs = fixedOtherTs;
          endTs = candidate.adjusted;
        } else {
          if (candidate.adjusted >= fixedOtherTs) continue;
          startTs = candidate.adjusted;
          endTs = fixedOtherTs;
        }
        if (this.rangeOverlapsNeighbors(neighbors, startTs, endTs)) continue;

        bestDist = dist;
        bestTs = candidate.adjusted;
      }
      return bestDist <= threshold
        ? { edgeTs: bestTs, snapped: true }
        : { edgeTs, snapped: false };
    },
    applyNeighborSnapForMove(lineId, startTs, endTs, excludeTaskId, isFromSidebar = false, bounds = null) {
      const empty = { startTs, endTs, snapped: false, indicatorTs: null, snapSide: null, snapRejected: false };
      if (!this.enableNeighborSnap) return empty;
      const duration = endTs - startTs;
      if (duration <= 0) return empty;

      const threshold = this.getNeighborSnapThresholdMs();
      const gap = this.getSnapGapMs();
      const neighbors = this.getLineNeighborEdges(lineId, excludeTaskId);
      let best = null;
      let rejectedPreview = null;

      const tryCandidate = (score, nextStart, nextEnd, indicatorTs, snapSide) => {
        if (score > threshold) return;
        const invalid =
          nextEnd <= nextStart ||
          !this.isSnapRangeInBounds(nextStart, nextEnd, bounds) ||
          this.rangeOverlapsNeighbors(neighbors, nextStart, nextEnd);

        if (invalid) {
          if (isFromSidebar && (snapSide === 'before' || snapSide === 'after')) {
            if (!rejectedPreview || score < rejectedPreview.score) {
              rejectedPreview = {
                score,
                startTs: nextStart,
                endTs: nextEnd,
                indicatorTs,
                snapSide,
              };
            }
          }
          return;
        }
        if (!best || score < best.score) {
          best = { score, startTs: nextStart, endTs: nextEnd, indicatorTs, snapSide };
        }
      };

      for (let i = 0; i < neighbors.length; i++) {
        const n = neighbors[i];
        if (isFromSidebar) {
          tryCandidate(Math.abs(startTs - n.startTs), n.startTs - gap - duration, n.startTs - gap, n.startTs, 'before');
          tryCandidate(Math.abs(startTs - n.endTs), n.endTs + gap, n.endTs + gap + duration, n.endTs, 'after');
        } else {
          tryCandidate(Math.abs(startTs - n.endTs), n.endTs + gap, n.endTs + gap + duration, n.endTs, 'after');
          tryCandidate(Math.abs(endTs - n.startTs), n.startTs - gap - duration, n.startTs - gap, n.startTs, 'before');
        }
      }

      if (best) {
        return {
          startTs: best.startTs,
          endTs: best.endTs,
          snapped: true,
          indicatorTs: best.indicatorTs,
          snapSide: best.snapSide,
          snapRejected: false,
        };
      }
      if (rejectedPreview) {
        return {
          startTs: rejectedPreview.startTs,
          endTs: rejectedPreview.endTs,
          snapped: true,
          indicatorTs: rejectedPreview.indicatorTs,
          snapSide: rejectedPreview.snapSide,
          snapRejected: true,
        };
      }
      return empty;
    },

    updateDragIndicatorStyle(leftPx, widthPx, isFromSidebar, hide, snapped = false, mismatch = false) {
      if (hide) {
        this.dragIndicatorVisible = false;
        return;
      }
      const style = this.dragIndicatorStyle;
      style.left = `${leftPx}px`;
      if (isFromSidebar) {
        style.width = snapped && !mismatch ? '4px' : '2px';
        style.background = mismatch ? '#f56c6c' : (snapped ? '#13ce66' : '#5a81e6');
        style.border = 'none';
      } else {
        style.width = `${Math.max(widthPx, 16)}px`;
        style.background = snapped && !mismatch ? 'rgba(19, 206, 102, 0.18)' : 'rgba(90, 129, 230, 0.15)';
        style.border = snapped && !mismatch ? '2px dashed #13ce66' : '2px dashed #5a81e6';
      }
      this.dragIndicatorVisible = true;
    },

    updateActionTooltip(fields) {
      const tip = this.actionTooltip;
      tip.show = fields.show;
      tip.leftText = fields.leftText;
      tip.rightText = fields.rightText;
      tip.leftPx = fields.leftPx;
      tip.rightPx = fields.rightPx;
      tip.topPx = fields.topPx;
      tip.isOverlap = fields.isOverlap;
      tip.centerPx = fields.centerPx;
    },

    resolveDragWorkCenterMismatch(lineId) {
      const isFromSidebarDrag = this.dragState.source === 'sidebar';
      if (isFromSidebarDrag && this.dragState.item) {
        return !this.isWorkCenterAllowed(this.dragState.item, lineId);
      }
      if (this.dragState.source === 'gantt' && this.dragState.item) {
        const od = this.dragState.item.originalData || {};
        const cacheKey = `${od.RoutingId}_${od.OperationId}`;
        if (Object.prototype.hasOwnProperty.call(this.routingCenterCache, cacheKey)) {
          return !this.isWorkCenterInAsgmt(this.routingCenterCache[cacheKey], lineId);
        }
      }
      return false;
    },

    toggleRegion(regionData) {
      const originalRegion = this.productionRegions.find(r => r.id === regionData.id);
      if (originalRegion) originalRegion.expanded = !originalRegion.expanded;
    },

    onAreaChange(val) {
      const prevAreaId = this.lastAppliedAreaId
      if (prevAreaId === val) return
      // 有未保存的拖拽/插入改动时先确认，避免切区域静默丢弃改动
      if (Object.keys(this.changedWorkOrdersMap || {}).length > 0) {
        this.$confirm(this.$t('UI.您有修改的数据未保存，是否保存？'), this.$t('UI.提示'), {
          distinguishCancelAndClose: true,
          confirmButtonText: this.$t('UI.保存并切换'),
          cancelButtonText: this.$t('UI.不保存并切换'),
          type: "warning"
        }).then(() => {
          // 保存成功后按新区域重拉；saveChangedWorkOrder 内部已重拉过数据，这里不再重复请求
          return this.saveChangedWorkOrder().then(() => {
            this.applyAreaSelection(val, { fetchGantt: false })
          })
        }).catch(action => {
          if (action === 'cancel') {
            this.changedWorkOrdersMap = {};
            this.applyAreaSelection(val)
          } else {
            // 点右上角叉 / ESC / 保存失败：回滚下拉选择到切换前的区域
            this.selectedAreaId = prevAreaId
          }
        })
        return
      }
      this.applyAreaSelection(val)
    },

    // 应用区域筛选：展开区域、重置侧栏分页，并按新区域从后端重拉数据
    applyAreaSelection(val, { fetchGantt = true } = {}) {
      this.lastAppliedAreaId = val
      // 切换区域后恢复默认时间窗，再由包络算法按新区域工单扩围
      this.resetDateRange()
      if (val) {
        const region = this.productionRegions.find(r => r.id === val)
        if (region && !region.expanded) {
          region.expanded = true
        }
      }
      this.resetSidebarPaging()
      this.scrollSidebarListToTop()
      // 已搜索过则按当前区域重拉；未搜索过则等用户点搜索后再请求
      if (this.sidebarMode === 'manual' && this.hasSearchedPendingTask) {
        this.loadPendingTasks()
      }
      if (!fetchGantt) {
        // 数据已由 saveChangedWorkOrder 重拉，列表视图直接重建即可
        this.generateTimeColumns(true)
        if (this.showType === 'list') this.buildListTableData()
        return
      }
      // 图表/列表视图的数据源都来自后端区域过滤后的 scheduledTasks，两者同步刷新
      const p = this.getWorkOrderData()
      if (this.showType === 'list') {
        p.then(ok => { if (ok) this.buildListTableData() })
      }
    },

    changeScale(scale) {
      this.currentScale = scale;
      this.generateTimeColumns(true);
    },

    pickRow(row, pascalKey, camelKey) {
      if (!row) return undefined
      if (row[pascalKey] !== undefined && row[pascalKey] !== null) {
        return row[pascalKey]
      }
      return row[camelKey]
    },
    formatDay(dateVal) {
      return this.$moment(dateVal).format('YYYY-MM-DD')
    },
    getDayInfo(day) {
      const record = this.calendarDayMap[day] || null
      if (record) {
        const isLegalHoliday = !!this.pickRow(record, 'IsLegalHoliday', 'isLegalHoliday')
        const rawWorkDay = this.pickRow(record, 'IsWorkDay', 'isWorkDay')
        const isWorkDay = rawWorkDay !== undefined && rawWorkDay !== null ? !!rawWorkDay : !isLegalHoliday
        return { isWorkDay, hasRecord: true }
      }
      return { isWorkDay: true, hasRecord: false }
    },
    getIsWorkDay(day) {
      return this.getDayInfo(day).isWorkDay
    },
    getWorkingCalendar() {
      if (!this.DataRangeList || this.DataRangeList.length < 2) return

      const startDate = this.$moment(this.DataRangeList[0]).format('YYYY-MM-DD')
      const endDate = this.$moment(this.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')
      const sortFilter = {
        filterConditions: [
          { FieldName: 'TargetDate', FieldValues: [startDate], Operator: 'IsGreaterThanOrEqaulTo' },
          { FieldName: 'TargetDate', FieldValues: [endDate], Operator: 'IsLessThan' },
        ],
      }

      this.$http.post('/api/Aps/GetWorkingCalendar', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const result = res.data
          const list = result.Collection || result || []
          const map = {}
          list.forEach(item => {
            const day = this.formatDay(this.pickRow(item, 'TargetDate', 'targetDate'))
            map[day] = item
          })
          this.calendarDayMap = map
          this.applyWorkDayFlags()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    applyWorkDayFlags() {
      this.timeColumns = this.timeColumns.map(col => ({
        ...col,
        isWorkDay: col.dateKey ? this.getIsWorkDay(col.dateKey) : true,
      }))
      const isHourScale = this.currentScale === this.$t('UI.时')
      this.topTimeColumns = this.topTimeColumns.map(col => ({
        ...col,
        isWorkDay: isHourScale ? this.getIsWorkDay(col.label) : true,
      }))
    },

    // 生成底层的渲染网格基准数据，并带有自动包络算法    
    generateTimeColumns(forceFit = false) {
      // ★ 自动包络算法：检查现有排产任务，如果超过当前 DataRangeList，则自动扩大日期范围
      if (this.scheduledTasks && this.scheduledTasks.length > 0) {
        let minStart = moment(this.DataRangeList[0]).startOf('day');
        let maxEnd = moment(this.DataRangeList[1]).endOf('day');
        let isChanged = false;

        for (const t of this.scheduledTasks) {
          if (!t.startTime || !t.endTime) continue;
          const tS = moment(t.startTime).startOf('day');
          const tE = moment(t.endTime).endOf('day');

          if (tS.isBefore(minStart)) {
            minStart = tS;
            isChanged = true;
          }
          if (tE.isAfter(maxEnd)) {
            maxEnd = tE;
            isChanged = true;
          }
        }
        if (isChanged) {
          // 更新顶部日期选择器，保证数据都在显示范围内
          this.DataRangeList = [minStart.format('YYYY-MM-DD'), maxEnd.format('YYYY-MM-DD')];
        }
      }

      let start = moment(this.DataRangeList[0]).startOf('day');
      let end = moment(this.DataRangeList[1]).endOf('day');

      const bottomCols = []; let current = start.clone();
      const todayStr = moment().format('YYYY-MM-DD');
      switch (this.currentScale) {
        case this.$t('UI.日'):
          while (current.isSameOrBefore(end, 'day')) {
            const dateKey = current.format('YYYY-MM-DD')
            bottomCols.push({ label: current.format('DD'), dateKey, startTs: current.valueOf(), endTs: current.clone().add(1, 'day').valueOf(), parentLabel: current.format(this.$t('UI.YYYY年 MM月')), isToday: current.isSame(moment(), 'day'), isWorkDay: this.getIsWorkDay(dateKey) });
            current.add(1, 'day');
          }
          break;
        case this.$t('UI.时'):
          while (current.isSameOrBefore(end, 'hour')) {
            const dateKey = current.format('YYYY-MM-DD')
            bottomCols.push({ label: current.format('HH'), dateKey, startTs: current.valueOf(), endTs: current.clone().add(1, 'hour').valueOf(), parentLabel: dateKey, isToday: dateKey === todayStr, isWorkDay: this.getIsWorkDay(dateKey) });
            current.add(1, 'hour');
          }
          break;
      }
      this.timeColumns = bottomCols;

      const topCols = []; let currentParent = null; let span = 0;
      const isHourScale = this.currentScale === this.$t('UI.时');
      bottomCols.forEach((col, index) => {
        if (currentParent !== col.parentLabel) {
          if (currentParent !== null) topCols.push({ label: currentParent, colSpan: span, isToday: isHourScale && currentParent === todayStr, isWorkDay: isHourScale ? this.getIsWorkDay(currentParent) : true });
          currentParent = col.parentLabel;
          span = 1;
        } else span++;
        if (index === bottomCols.length - 1) topCols.push({ label: currentParent, colSpan: span, isToday: isHourScale && currentParent === todayStr, isWorkDay: isHourScale ? this.getIsWorkDay(currentParent) : true });
      });
      this.topTimeColumns = topCols;

      this.getWorkingCalendar();

      // 重新生成格子后，通知防白边系统自适应计算
      this.$nextTick(() => {
        this.updateMinColWidth();
        if (forceFit || this.colWidth < this.minColWidth) {
          this.colWidth = this.minColWidth;
        }
        if (forceFit) {
          this.scrollGanttToToday()
        }
      });
    },

    getTasksByLine(lineId) { return this.scheduledTasks.filter(t => t.lineId === lineId); },
    getTaskStyle(task) {
      if (!this.timeColumns.length) return { display: 'none' };
      const leftPx = this.timeToPx(moment(task.startTime));
      const widthPx = this.timeToPx(moment(task.endTime)) - leftPx;
      // 利用绝对定位和物理映射引擎输出具体样式的 left 和 width
      return { left: `${leftPx}px`, width: `${Math.max(widthPx, 16)}px` };
    },

    // ==================== 拖拽移动核心引擎 (Drag & Drop) ====================
    onDragStart(e, item, source, parentOrder = null) {
      // 非手动排产模式下，严禁任何拖拽操作
      if (this.sidebarMode !== 'manual') {
        e.preventDefault();
        return;
      }
      if (item.draggable === false || this.resizeState.isResizing) return e.preventDefault();

      this.invalidateNeighborCache();

      let mouseOffsetX = 0;
      if (source === 'gantt') mouseOffsetX = e.clientX - e.currentTarget.getBoundingClientRect().left;

      // ★ 性能优化 1：预计算拖拽常量
      const isFromSidebar = source === 'sidebar';
      const chartStartMoment = this.$moment(this.DataRangeList[0]).startOf('day');
      const chartEndMoment = this.$moment(this.DataRangeList[1]).endOf('day');
      const ganttRect = this.$refs.ganttArea ? this.$refs.ganttArea.getBoundingClientRect() : null;

      let durationMs = 0;

      if (isFromSidebar) {
        // 与 onDrop 一致：按剩余可排数量计算预览时长，避免吸附与落点不一致
        const remainQty = this.getRemainingQty(item, parentOrder);
        const labor = Number(item.LaborTime) || 0;
        const standard = Number(item.StandardTime) || 0;
        const setup = Number(item.SetupTime) || 0;
        const teardown = Number(item.TeardownTime) || 0;
        const totalSeconds = remainQty * labor + remainQty * standard + setup + teardown;
        durationMs = Math.max(0, totalSeconds) * 1000;
      } else {
        durationMs = this.$moment(item.endTime).diff(this.$moment(item.startTime), 'milliseconds');
      }

      this.dragState = {
        item: item,
        source: source,
        mouseOffsetX: mouseOffsetX,
        parentOrder: parentOrder,
        exactStart: null,
        exactEnd: null,
        originalTasks: this.scheduledTasks.map(t => ({ ...t })),

        isFromSidebar,
        durationMs,
        chartStartTs: chartStartMoment.valueOf(),
        chartEndTs: chartEndMoment.valueOf(),
        ganttRectLeft: ganttRect ? ganttRect.left : 0,
        ganttRectRight: ganttRect ? ganttRect.right : 0,
        snapRejected: false,
        snapped: false,
      };

      e.dataTransfer.effectAllowed = 'move';
      this.handleBackgroundClick();
    },

    onDragOver(e, lineId) {
      // template里已经有 .prevent 这里无需再次 preventDefault()
      e.dataTransfer.dropEffect = 'move';
      // 行高亮延后到 RAF，避免每条 dragover 都重绘 class
      this._pendingHoverLineId = lineId;
      this._pendingDragWorkCenterMismatch = this.resolveDragWorkCenterMismatch(lineId);

      // ★ 性能优化 2：使用 requestAnimationFrame 进行渲染节流 (保证 60fps)
      if (this._isDraggingFrame) return;
      this._isDraggingFrame = true;

      const clientX = e.clientX;
      const targetTop = e.currentTarget.getBoundingClientRect().top;

      requestAnimationFrame(() => {
        this._isDraggingFrame = false;
        this.lastDragOverTime = Date.now();

        if (this._pendingHoverLineId !== this.hoverLineId) {
          this.hoverLineId = this._pendingHoverLineId;
        }
        this.dragWorkCenterMismatch = this._pendingDragWorkCenterMismatch;

        if (this.dragState.source === 'gantt') this.checkAutoScroll(clientX);
        if (!this.dragState.item || !this.timeColumns.length) return;

        const ganttArea = this.$refs.ganttArea;
        const trackLeft = this.dragState.ganttRectLeft + this.lineNameWidth - (ganttArea ? ganttArea.scrollLeft : 0);
        let offsetX = Math.max(0, clientX - trackLeft - this.dragState.mouseOffsetX);

        let hypotheticalStart = this.pxToTime(offsetX);
        let startTs = hypotheticalStart.valueOf();
        const nowTs = Date.now();

        const { chartStartTs, chartEndTs, isFromSidebar, durationMs } = this.dragState;

        // 1. 左边界时间限制
        if (startTs < chartStartTs) startTs = chartStartTs;

        // 2. 禁止拖入过去时间（防穿透）
        if ((isFromSidebar || this.limitCurrentTime) && startTs < nowTs) {
          startTs = this.$moment().startOf('minute').valueOf();
        }

        // 3. 大颗粒度吸附（按天）
        if (this.snapToDay && this.currentScale !== this.$t('UI.时')) {
          let hm = this.$moment(startTs);
          if (hm.hour() >= 12) hm.add(1, 'day');
          hm.startOf('day');
          if (!isFromSidebar) {
            const origStart = this.$moment(this.dragState.item.startTime);
            hm.hour(origStart.hour()).minute(origStart.minute()).second(origStart.second());
          } else {
            hm.hour(8).minute(0).second(0);
          }
          startTs = hm.valueOf();
        }

        // 4. 吸附后再次防穿透效验
        if ((isFromSidebar || this.limitCurrentTime) && startTs < nowTs) {
          startTs = this.$moment().startOf('minute').valueOf();
        }

        let endTs = startTs + durationMs;

        // 5. 右边界触顶反推
        if (!isFromSidebar && endTs > chartEndTs) {
          endTs = chartEndTs;
          startTs = endTs - durationMs;
          if ((isFromSidebar || this.limitCurrentTime) && startTs < nowTs) {
            startTs = this.$moment().startOf('minute').valueOf();
          } else if (startTs < chartStartTs) {
            startTs = chartStartTs;
          }
        }

        // 6. 邻块吸附
        const snapLineId = this.hoverLineId || lineId;
        const excludeId = isFromSidebar ? null : (this.dragState.item && this.dragState.item.id);
        const minStartTs = (isFromSidebar || this.limitCurrentTime)
          ? this.$moment().startOf('minute').valueOf()
          : null;
        const snapped = this.applyNeighborSnapForMove(
          snapLineId, startTs, endTs, excludeId, isFromSidebar,
          { chartStartTs, chartEndTs, minStartTs, clampEnd: !isFromSidebar }
        );
        this.dragState.snapRejected = !!snapped.snapRejected;
        this.dragState.snapped = !!snapped.snapped;
        startTs = snapped.startTs;
        endTs = snapped.endTs;

        hypotheticalStart = this.$moment(startTs);
        let hypotheticalEnd = this.$moment(endTs);

        const indicatorTs = (isFromSidebar && snapped.snapped && snapped.indicatorTs != null)
          ? snapped.indicatorTs
          : startTs;
        const leftPx = this.timeToPx(indicatorTs);
        const blockLeftPx = this.timeToPx(startTs);
        const widthPx = this.timeToPx(endTs) - blockLeftPx;
        const snappedVisual = !!snapped.snapped && !this.dragWorkCenterMismatch;

        this.updateDragIndicatorStyle(
          isFromSidebar ? leftPx : blockLeftPx,
          widthPx,
          isFromSidebar,
          false,
          snappedVisual,
          this.dragWorkCenterMismatch
        );

        this.dragState.exactStart = hypotheticalStart;
        this.dragState.exactEnd = hypotheticalEnd;

        const tipLeftPx = isFromSidebar ? leftPx : blockLeftPx;
        const rawLeftTip = trackLeft + tipLeftPx;
        const maxW = document.documentElement.clientWidth;
        const margin = 85;

        if (isFromSidebar) {
          let tipLeftText = hypotheticalStart.format('YYYY-MM-DD HH:mm:ss');
          if (snapped.snapped && snapped.snapSide === 'before') {
            tipLeftText = hypotheticalEnd.format('YYYY-MM-DD HH:mm:ss');
          }
          this.updateActionTooltip({
            show: true,
            leftText: tipLeftText,
            rightText: '',
            leftPx: Math.max(margin, Math.min(maxW - margin, rawLeftTip)),
            rightPx: 0,
            topPx: targetTop - 5,
            isOverlap: false,
            centerPx: 0
          });
        } else {
          const rawRightTip = trackLeft + blockLeftPx + widthPx;
          const isEndOut = endTs > chartEndTs;
          const hideRightText = isEndOut;

          this.updateActionTooltip({
            show: true,
            leftText: hypotheticalStart.format('YYYY-MM-DD HH:mm:ss'),
            rightText: hideRightText ? '' : hypotheticalEnd.format('YYYY-MM-DD HH:mm:ss'),
            leftPx: Math.max(margin, Math.min(maxW - margin, rawLeftTip)),
            rightPx: Math.max(margin, Math.min(maxW - margin, rawRightTip)),
            topPx: targetTop - 5,
            isOverlap: !hideRightText && widthPx < 160,
            centerPx: Math.max(margin, Math.min(maxW - margin, trackLeft + blockLeftPx + widthPx / 2))
          });
        }
      });
    },

    onDrop(e, areaId, lineId, areaName, lineName) {
      this.isWorkOrder = this.dragState.item.isWorkOrder;
      this.stopAutoScroll();
      this.actionTooltip.show = false;
      if (!this.dragState.item || !this.dragState.exactStart) return;

      let newStartMoment = this.dragState.exactStart;
      let newEndMoment = this.dragState.exactEnd;
      const isFromSidebar = this.dragState.source === 'sidebar';

      if (isFromSidebar && !this.isWorkCenterAllowed(this.dragState.item, lineId)) {
        this.$message.error(this.$t('UI.与工艺要求的不符，请重新指定'));
        this.onDragEnd();
        return;
      }

      // 侧栏拖入不拦「早于当前」：贴前吸附起点可能早于今天，交给弹窗改数量/时间后再确认
      if (!isFromSidebar && this.limitCurrentTime && newStartMoment.isBefore(this.$moment(), 'day')) {
        this.$message.warning(this.$t("UI.开始日期不得小于当前时间"));
        this.onDragEnd();
        return;
      }

      const chartStartMoment = moment(this.DataRangeList[0]).startOf('day');
      const chartEndMoment = moment(this.DataRangeList[1]).endOf('day');
      if (newStartMoment.isBefore(chartStartMoment) || (!isFromSidebar && newEndMoment.isAfter(chartEndMoment))) {
        this.onDragEnd();
        return;
      }

      let newStartStr = newStartMoment.format('YYYY-MM-DD HH:mm:ss');
      let newEndStr = newEndMoment.format('YYYY-MM-DD HH:mm:ss');

      if (isFromSidebar) {
        let remainQty = this.getRemainingQty(this.dragState.item, this.dragState.parentOrder);
        const item = this.dragState.item;

        // 起始时间 = 松开时的落点
        newStartMoment = this.dragState.exactStart;
        newStartStr = newStartMoment.format('YYYY-MM-DD HH:mm:ss');

        // 待排工单 / 待排订单：统一按准备+生产+后处理计算结束时间
        let totalSeconds = remainQty * item.LaborTime
          + remainQty * item.StandardTime
          + item.SetupTime
          + item.TeardownTime;

        newEndMoment = newStartMoment.clone().add(totalSeconds, 'seconds');
        newEndStr = newEndMoment.format('YYYY-MM-DD HH:mm:ss');

        this.pendingInsertData = {
          newStartStr: newStartStr,
          newEndStr: newEndStr,
          WorkOrderNo: "",
          WorkOrderType: this.WorkOrderTypeList.length > 0 ? this.WorkOrderTypeList[0].EnumValue : "",
          areaName: areaName,
          lineName: lineName,
          areaId: areaId,
          lineId: lineId,
          newStartMoment: newStartMoment,
          newEndMoment: newEndMoment,
          order: this.dragState.parentOrder,
          process: this.dragState.item,
          inputQty: remainQty,
          UnscheduledQty: remainQty,
          LaborTime: this.dragState.item.LaborTime,
          SetupTime: this.dragState.item.SetupTime,
          StandardTime: this.dragState.item.StandardTime,
          TeardownTime: this.dragState.item.TeardownTime,
        };

        // 同步初始化日期范围选择器
        this.planTimeManuallyEdited = false;
        this.planTimeRange = [
          this.$moment(newStartStr).format('YYYY-MM-DD HH:mm'),
          this.$moment(newEndStr).format('YYYY-MM-DD HH:mm')
        ];

        if (!this.isWorkOrder) {
          this.getOrderNo().then(res => {
            this.pendingInsertData.WorkOrderNo = res;
          });
        } else {
          this.pendingInsertData.WorkOrderNo = this.dragState.item.WorkOrderNo;
        }

        this.showInsertDialog = true;
      } else {
        const task = this.scheduledTasks.find(t => t.id === this.dragState.item.id);
        if (!task) {
          this.onDragEnd();
          return;
        }
        const originalData = this.dragState.item.originalData || {};
        const mapKey = originalData.WorkOrderId || task.id;
        const existing = this.changedWorkOrdersMap[mapKey];
        const baseWorkOrder = (existing && existing.scheduleSource === 'workOrder' && existing.workOrder)
          ? existing.workOrder
          : originalData;
        const workCenterChanged = Number(baseWorkOrder.WorkCenterId) !== Number(lineId);
        const status = Number(baseWorkOrder.WorkOrderStatus != null ? baseWorkOrder.WorkOrderStatus : task.status);

        if (workCenterChanged && ![100, 200].includes(status)) {
          this.$message.warning(this.$t('UI.当前状态不允许更改生产中心'));
          this.onDragEnd();
          return;
        }

        const applyGanttMove = () => {
          if (this.checkOverlap(lineId, newStartStr, newEndStr, task.id)) {
            this.$message.warning(this.$t("UI.当前位置的时间长度不够，无法保存"));
            this.onDragEnd();
            return;
          }

          task.lineId = lineId;
          task.startTime = newStartStr;
          task.endTime = newEndStr;

          const saveData = {
            ...originalData,
            AreaId: areaId,
            WorkCenterId: lineId,
            PlanStartAt: newStartStr,
            PlanEndAt: newEndStr,
          };
          task.originalData = saveData;

          const hasWorkOrderId = originalData.WorkOrderId && !String(originalData.WorkOrderId).startsWith('temp_');
          if (hasWorkOrderId) {
            this.mergeWorkOrderScheduleChange(mapKey, baseWorkOrder, {
              AreaId: areaId,
              WorkCenterId: lineId,
              PlanStartAt: newStartStr,
              PlanEndAt: newEndStr,
              Qty: saveData.Qty,
            });
          } else {
            this.changedWorkOrdersMap[mapKey] = this.createMfgOrderChangeEntry(
              {
                MfgOrderId: originalData.MfgOrderId,
                MfgOrderNo: originalData.MfgOrderNo,
                ProductId: originalData.ProductId,
                ProductName: originalData.ProductName,
                ProductCode: originalData.ProductCode,
                ProductModelNo: originalData.ProductModelNo,
              },
              {
                OperationId: originalData.OperationId,
                OperationSn: originalData.OperationSn,
                OperationName: originalData.OperationName,
                ProductId: originalData.ProductId,
                ProductName: originalData.ProductName,
                ProductCode: originalData.ProductCode,
                ProductModelNo: originalData.ProductModelNo,
                UnscheduledQty: originalData.Qty,
              },
              {
                AreaId: areaId,
                WorkCenterId: lineId,
                PlanStartAt: newStartStr,
                PlanEndAt: newEndStr,
                Qty: saveData.Qty,
                WorkOrderNo: saveData.WorkOrderNo,
                WorkOrderType: saveData.WorkOrderType,
                WorkOrderStatus: saveData.WorkOrderStatus,
                WorkOrderDate: saveData.WorkOrderDate,
                MfgOrderId: saveData.MfgOrderId,
                MfgOrderNo: saveData.MfgOrderNo,
                OperationId: saveData.OperationId,
                OperationSn: saveData.OperationSn,
                ProductId: saveData.ProductId,
                ProductModelNo: saveData.ProductModelNo,
              }
            );
          }

          this.generateTimeColumns(false);
          this.onDragEnd();
        };

        if (workCenterChanged) {
          this.loadingGantt = true;
          this.getRoutingCenterAsgmtByIds(baseWorkOrder.RoutingId, baseWorkOrder.OperationId).then(list => {
            this.loadingGantt = false;
            if (list === null) {
              this.onDragEnd();
              return;
            }
            if (!this.isWorkCenterInAsgmt(list, lineId)) {
              this.$message.error(this.$t('UI.当前生产中心不适用'));
              this.onDragEnd();
              return;
            }
            applyGanttMove();
          }).catch(() => {
            this.loadingGantt = false;
            this.onDragEnd();
          });
          return;
        }

        applyGanttMove();
      }
    },

    cancelInsert() {
      this.loadingSave = false
      this.showInsertDialog = false;
      this.planTimeRange = [];
      this.planTimeManuallyEdited = false;
      this.pendingInsertData = { lineId: '', areaId: "", newStartMoment: null, newEndMoment: null, order: null, process: null, inputQty: 0 };
      this.onDragEnd();
    },
    syncPlanTimeFromPicker() {
      if (this.planTimeRange && this.planTimeRange.length === 2) {
        const start = this.$moment(this.planTimeRange[0]).format('YYYY-MM-DD HH:mm:ss');
        const end = this.$moment(this.planTimeRange[1]).format('YYYY-MM-DD HH:mm:ss');
        this.pendingInsertData.newStartStr = start;
        this.pendingInsertData.newEndStr = end;
        this.pendingInsertData.newStartMoment = this.$moment(start);
        this.pendingInsertData.newEndMoment = this.$moment(end);
      }
    },
    changeUnscheduledQty() {
      if (this.planTimeManuallyEdited) return;
      let start = this.$moment(this.pendingInsertData.newStartMoment).format("YYYY-MM-DD HH:mm:ss")
      let requiredSeconds = this.pendingInsertData.inputQty * this.pendingInsertData.LaborTime + this.pendingInsertData.inputQty * this.pendingInsertData.StandardTime + this.pendingInsertData.SetupTime + this.pendingInsertData.TeardownTime
      let PlanEndAt = this.$moment(start).add(requiredSeconds, 'seconds').format("YYYY-MM-DD HH:mm:ss")
      // ★ 先完整同步所有 pendingInsertData 的时间字段，再更新 planTimeRange（避免日期选择器 @change 读到旧值）
      this.pendingInsertData.newStartStr = start;
      this.pendingInsertData.newEndStr = PlanEndAt;
      this.pendingInsertData.newStartMoment = this.$moment(start);
      this.pendingInsertData.newEndMoment = this.$moment(PlanEndAt);
      // 同步更新日期范围选择器（设置为防抖标记后更新，避免 onPlanTimeRangeChange 循环触发）
      this.planTimeRangeUpdating = true;
      this.planTimeRange = [
        this.$moment(start).format('YYYY-MM-DD HH:mm'),
        this.$moment(PlanEndAt).format('YYYY-MM-DD HH:mm')
      ];
      this.$nextTick(() => { this.planTimeRangeUpdating = false; });
    },
    // 当用户通过日期选择器手动修改计划时间时触发
    onPlanTimeRangeChange(range) {
      // 跳过程序化更新触发的调用（如 changeUnscheduledQty 中的同步写入）
      if (this.planTimeRangeUpdating) return;
      if (!range || range.length !== 2) return;
      const start = this.$moment(range[0]).format('YYYY-MM-DD HH:mm:ss');
      const end = this.$moment(range[1]).format('YYYY-MM-DD HH:mm:ss');
      this.pendingInsertData.newStartStr = start;
      this.pendingInsertData.newEndStr = end;
      this.pendingInsertData.newStartMoment = this.$moment(start);
      this.pendingInsertData.newEndMoment = this.$moment(end);
      this.planTimeManuallyEdited = true;
    },
    confirmInsert() {
      const maxQty = Number(this.pendingInsertData.UnscheduledQty) || 0;
      const inputQty = Number(this.pendingInsertData.inputQty) || 0;

      // 1. 弹窗必填验证
      if (!this.isWorkOrder) {
        if (!this.pendingInsertData.WorkOrderNo) {
          this.$message.warning(this.$t('UI.请输入工单号'))
          return
        }
        if (!this.pendingInsertData.WorkOrderType) {
          this.$message.warning(this.$t('UI.请选择工单类型'))
          return
        }
      }
      if (inputQty <= 0) {
        this.$message.warning(this.$t('UI.排产数量必须大于0'))
        return
      }
      if (inputQty > maxQty) {
        this.$message.warning(this.$t('UI.排产数量不得大于原数量'))
        return
      }

      // 2. 同步弹窗最终时间（以用户选择的起止时间为准）
      this.syncPlanTimeFromPicker();
      const { lineId, order, process } = this.pendingInsertData;
      const start = this.$moment(this.pendingInsertData.newStartStr).format('YYYY-MM-DD HH:mm:ss');
      const PlanEndAt = this.$moment(this.pendingInsertData.newEndStr).format('YYYY-MM-DD HH:mm:ss');

      if (!this.$moment(PlanEndAt).isAfter(start)) {
        this.$message.warning(this.$t('UI.结束时间必须大于开始时间'));
        return;
      }

      // 3. 整段重叠校验
      if (this.checkOverlap(lineId, start, PlanEndAt)) {
        this.$message.warning(this.$t('UI.当前位置时间长度不够，排产重叠！'))
        return;
      }

      // 4. ★ 核心：统一封装需要保存的数据 (加入判空保护，防止取值undefined报错)
      let saveData = {
        WorkOrderType: this.pendingInsertData.WorkOrderType,
        WorkOrderNo: this.pendingInsertData.WorkOrderNo,
        WorkOrderDate: this.$moment(start).format('YYYY-MM-DD'),
        Qty: this.pendingInsertData.inputQty,
        AreaId: this.pendingInsertData.areaId,
        WorkCenterId: this.pendingInsertData.lineId,
        MfgOrderId: order ? order.MfgOrderId : null,
        MfgOrderNo: order ? order.MfgOrderNo : null,
        OperationId: process ? process.OperationId : null,
        OperationSn: process ? process.OperationSn : null,
        OperationName: process ? process.OperationName : null,
        WorkOrderPropItem: [],
        ProductId: process ? process.ProductId : (order ? order.ProductId : null),
        ProductName: process ? process.ProductName : (order ? order.ProductName : null),
        ProductCode: process ? process.ProductCode : (order ? order.ProductCode : null),
        ProductModelNo: process ? process.ProductModelNo : (order ? order.ProductModelNo : null),
        PlanStartAt: start,
        PlanEndAt: PlanEndAt,
        CreatedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
        Memo: ""
      }

      // ★ 区分 待排工单 和 待排订单
      if (this.isWorkOrder) {
        // 待排工单：带上原工单的 ID 和状态
        saveData.WorkOrderId = (order && order.WorkOrderId) || (process && process.WorkOrderId);
        saveData.WorkOrderStatus = (order && order.WorkOrderStatus) || (process && process.WorkOrderStatus) || 100;
      } else {
        // 待排订单：新生成的工单，状态默认 100
        saveData.WorkOrderStatus = 100;
      }

      // 提取主键：如果没有 WorkOrderId（待排订单），则生成一个前端临时唯一ID
      let mapKey = saveData.WorkOrderId || `temp_${Date.now()}`;

      if (this.isWorkOrder) {
        this.changedWorkOrdersMap[mapKey] = this.createWorkOrderChangeEntry(
          { ...(order || {}), ...(process || {}) },
          saveData
        );
      } else {
        this.changedWorkOrdersMap[mapKey] = this.createMfgOrderChangeEntry(order, process, saveData);
      }

      // 6. 构建甘特图需要渲染的图块数据
      const newTask = {
        id: mapKey,
        lineId: lineId,
        orderNo: saveData.WorkOrderNo,
        startTime: start,
        endTime: PlanEndAt,
        OperationName: process ? process.OperationName : null,
        ProductName: process ? process.ProductName : null,
        ProductCode: process ? process.ProductCode : null,
        ProductModelNo: process ? process.ProductModelNo : null,
        name: (process && process.ProductName),
        qty: Number(this.pendingInsertData.inputQty) || 0,
        status: saveData.WorkOrderStatus,
        draggable: true,
        setupTime: this.pendingInsertData.SetupTime || 0,
        teardownTime: this.pendingInsertData.TeardownTime || 0,
        originalData: saveData,
        isNewInsert: true // ★ 新增：打上新插入的特殊标记，用来控制“取消”按钮的显示
      };

      // ★ 强制解除原数组的引用，重新生成一个新数组赋予 scheduledTasks，100% 触发 Vue 的视图更新
      this.scheduledTasks = [...this.scheduledTasks, newTask];
      this.invalidateNeighborCache();
      this.invalidateNeighborCache();

      //  this.$message.success("排产已暂存");

      // 重绘网格以触发渲染
      this.generateTimeColumns(false);
      this.cancelInsert();
    },
    // //保存待排订单
    // saveWorkOrder(saveData, type) {
    //   let url = !saveData.WorkOrderId ? "/api/OrderMgmt/CreateWorkOrder" : "/api/OrderMgmt/UpdateWorkOrder"
    //   this.loadingSave = true
    //   this.$http.post(url, JSON.stringify(saveData)).then(res => {
    //     this.loadingSave = false
    //     if (res.status == 200) {
    //       // this.$message.success("保存成功");
    //       this.$bus.$emit("refreshWorkOrderPlanScheduling")
    //       this.getWorkOrderData()
    //       if (type == 'Insert') {//手动排产
    //         this.cancelInsert();
    //         this.GetUnscheduledMfgOrder()
    //         this.GetUnscheduledWorkOrder()
    //       }
    //     } else {
    //       this.refreshData()
    //       this.$message.error(this.resMessage(res));
    //     }
    //   });
    // },
    // ★ 新增：取消刚从侧边栏拖拽过来的排产数据
    cancelInsertTask(task) {
      this.$confirm(this.$t('UI.确定要取消这条排产数据吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: "warning"
      }).then(() => {
        // 1. 从甘特图的视图数据中彻底剔除这条记录
        this.scheduledTasks = this.scheduledTasks.filter(t => t.id !== task.id);
        this.invalidateNeighborCache();

        // 2. 从待保存字典(缓存)中移除它，使用解构保证 Vue 深度响应式能捕捉到
        const newMap = { ...this.changedWorkOrdersMap };
        delete newMap[task.id];
        this.changedWorkOrdersMap = newMap;

        // 3. 关闭悬浮提示框
        this.hideTooltip();

        // 4. 重绘网格，强制刷新
        this.generateTimeColumns(false);
        // this.$message.success("已取消该排产，数据已退回右侧列表");
      }).catch(() => { });
    },
    // ==================== 拉伸尺寸系统 (Resize) ====================
    onResizeStart(e, task, direction) {
      if (this.sidebarMode !== 'manual') {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (task.draggable === false) return;
      this.invalidateNeighborCache();
      this.resizeSnapActive = false;
      const trackRect = e.currentTarget.closest('.line-track').getBoundingClientRect();
      this.resizeState = {
        isResizing: true, direction, task, startX: e.clientX,
        originalStartTime: moment(task.startTime), originalEndTime: moment(task.endTime),
        startTrackLeft: trackRect.left, // 记录最初按下的轨道坐标底座
        trackTop: trackRect.top,
        originalTasks: JSON.parse(JSON.stringify(this.scheduledTasks)) // 快照
      };
      window.addEventListener('mousemove', this.onResizeMove);
      window.addEventListener('mouseup', this.onResizeEnd);
      this.handleBackgroundClick();
    },

    onResizeMove(e) {
      if (!this.resizeState.isResizing) return;
      this.checkAutoScroll(e.clientX);

      // 获取当前最新的轨道真实 X 坐标，和原点进行对比
      const trackEl = this.$refs.ganttArea.querySelector('.line-track');
      const currentTrackLeft = trackEl ? trackEl.getBoundingClientRect().left : 0;
      const trackWidth = this.timeColumns.length * this.colWidth;

      // ★ 核心除偏算法：通过获取实时轨道的位移，抵消由于自动滚屏导致的鼠标拉扯乱飞
      const diffPx = (e.clientX - currentTrackLeft) - (this.resizeState.startX - this.resizeState.startTrackLeft);

      let newStart = this.resizeState.originalStartTime.clone();
      let newEnd = this.resizeState.originalEndTime.clone();

      const chartStartMoment = moment(this.DataRangeList[0]).startOf('day');
      const chartEndMoment = moment(this.DataRangeList[1]).endOf('day');
      const nowMoment = moment();

      if (this.resizeState.direction === 'right') { // 向右拉伸结束时间
        const origEndPx = this.timeToPx(this.resizeState.originalEndTime);
        let newEndPx = origEndPx + diffPx;
        newEndPx = Math.max(0, Math.min(newEndPx, trackWidth));
        newEnd = this.pxToTime(newEndPx);

        if (this.snapToDay && this.currentScale !== this.$t('UI.时')) {
          if (newEnd.hour() >= 12) newEnd.add(1, 'day');
          newEnd.startOf('day');
          newEnd.hour(this.resizeState.originalEndTime.hour())
            .minute(this.resizeState.originalEndTime.minute())
            .second(this.resizeState.originalEndTime.second());
        }

        // 强压右侧拉伸不破顶线
        if (newEnd.isAfter(chartEndMoment)) newEnd = chartEndMoment.clone();
        if (newEnd.isSameOrBefore(newStart)) newEnd = newStart.clone().add(1, 'minutes'); // 防反拉

        const snapEnd = this.snapEdgeToNeighbors(
          this.resizeState.task.lineId,
          newEnd.valueOf(),
          this.resizeState.task.id,
          newStart.valueOf(),
          'end'
        );
        newEnd = moment(snapEnd.edgeTs);
        if (newEnd.isSameOrBefore(newStart)) newEnd = newStart.clone().add(1, 'minutes');
        this.resizeSnapActive = !!snapEnd.snapped;

        this.resizeState.task.endTime = newEnd.format('YYYY-MM-DD HH:mm:ss');
      } else { // 向左拉伸开始时间
        const origStartPx = this.timeToPx(this.resizeState.originalStartTime);
        let newStartPx = origStartPx + diffPx;
        newStartPx = Math.max(0, Math.min(newStartPx, trackWidth));
        newStart = this.pxToTime(newStartPx);

        if (this.snapToDay && this.currentScale !== this.$t('UI.时')) {
          if (newStart.hour() >= 12) newStart.add(1, 'day');
          newStart.startOf('day');
          newStart.hour(this.resizeState.originalStartTime.hour())
            .minute(this.resizeState.originalStartTime.minute())
            .second(this.resizeState.originalStartTime.second());
        }

        // 强压左侧拉伸不越底线及防时光倒流 (受 limitCurrentTime 控制)
        if (newStart.isBefore(chartStartMoment)) newStart = chartStartMoment.clone();
        if (this.limitCurrentTime && newStart.isBefore(nowMoment)) newStart = nowMoment.clone().startOf('minute');
        if (newStart.isSameOrAfter(newEnd)) newStart = newEnd.clone().subtract(1, 'minutes');

        const snapStart = this.snapEdgeToNeighbors(
          this.resizeState.task.lineId,
          newStart.valueOf(),
          this.resizeState.task.id,
          newEnd.valueOf(),
          'start'
        );
        newStart = moment(snapStart.edgeTs);
        if (this.limitCurrentTime && newStart.isBefore(nowMoment)) newStart = nowMoment.clone().startOf('minute');
        if (newStart.isSameOrAfter(newEnd)) newStart = newEnd.clone().subtract(1, 'minutes');
        this.resizeSnapActive = !!snapStart.snapped;

        this.resizeState.task.startTime = newStart.format('YYYY-MM-DD HH:mm:ss');
      }

      const leftPx = this.timeToPx(newStart);
      const widthPx = this.timeToPx(newEnd) - leftPx;

      const rawLeftTip = currentTrackLeft + leftPx;
      const rawRightTip = currentTrackLeft + leftPx + widthPx;

      const maxW = document.documentElement.clientWidth;
      const margin = 80;

      this.updateActionTooltip({
        show: true,
        leftText: newStart.format('YYYY-MM-DD HH:mm:ss'),
        rightText: newEnd.format('YYYY-MM-DD HH:mm:ss'),
        leftPx: Math.max(margin, Math.min(maxW - margin, rawLeftTip)),
        rightPx: Math.max(margin, Math.min(maxW - margin, rawRightTip)),
        topPx: this.resizeState.trackTop - 5,
        isOverlap: widthPx < 160,
        centerPx: Math.max(margin, Math.min(maxW - margin, currentTrackLeft + leftPx + widthPx / 2))
      });
    },

    onResizeEnd() {
      this.stopAutoScroll();
      this.actionTooltip.show = false;

      if (this.resizeState.isResizing) {
        const task = this.resizeState.task;
        const oS = this.resizeState.originalStartTime.format('YYYY-MM-DD HH:mm:ss');
        const oE = this.resizeState.originalEndTime.format('YYYY-MM-DD HH:mm:ss');

        // 拉伸落地校验 (受 limitCurrentTime 控制)
        if (this.limitCurrentTime && moment(task.startTime).isBefore(moment())) {
          this.$message.warning(this.$t('UI.开始日期不得小于当前时间'))
          task.startTime = oS;
          task.endTime = oE;
        } else if (task.startTime !== oS || task.endTime !== oE) {
          if (this.checkOverlap(task.lineId, task.startTime, task.endTime, task.id)) {
            this.$message.warning(this.$t('UI.当前位置的时间长度不够，无法保存'))
            task.startTime = oS; task.endTime = oE;
          } else {
            const originalData = this.resizeState.task.originalData;
            let saveData = {
              ...originalData,
              PlanStartAt: this.resizeState.task.startTime,
              PlanEndAt: this.resizeState.task.endTime,
            };
            this.resizeState.task.originalData = saveData;
            let mapKey = saveData.WorkOrderId || task.id;
            const hasWorkOrderId = originalData.WorkOrderId && !String(originalData.WorkOrderId).startsWith('temp_');
            if (hasWorkOrderId) {
              this.mergeWorkOrderScheduleChange(mapKey, originalData, {
                PlanStartAt: saveData.PlanStartAt,
                PlanEndAt: saveData.PlanEndAt,
                WorkCenterId: saveData.WorkCenterId,
                AreaId: saveData.AreaId,
                Qty: saveData.Qty,
              });
            } else {
              this.changedWorkOrdersMap[mapKey] = this.createMfgOrderChangeEntry(
                {
                  MfgOrderId: originalData.MfgOrderId,
                  MfgOrderNo: originalData.MfgOrderNo,
                  ProductId: originalData.ProductId,
                  ProductName: originalData.ProductName,
                  ProductCode: originalData.ProductCode,
                  ProductModelNo: originalData.ProductModelNo,
                },
                {
                  OperationId: originalData.OperationId,
                  OperationSn: originalData.OperationSn,
                  OperationName: originalData.OperationName,
                  ProductId: originalData.ProductId,
                  ProductName: originalData.ProductName,
                  ProductCode: originalData.ProductCode,
                  ProductModelNo: originalData.ProductModelNo,
                  UnscheduledQty: originalData.Qty,
                },
                {
                  AreaId: saveData.AreaId,
                  WorkCenterId: saveData.WorkCenterId,
                  PlanStartAt: saveData.PlanStartAt,
                  PlanEndAt: saveData.PlanEndAt,
                  Qty: saveData.Qty,
                  WorkOrderNo: saveData.WorkOrderNo,
                  WorkOrderType: saveData.WorkOrderType,
                  WorkOrderStatus: saveData.WorkOrderStatus,
                  WorkOrderDate: saveData.WorkOrderDate,
                  MfgOrderId: saveData.MfgOrderId,
                  MfgOrderNo: saveData.MfgOrderNo,
                  OperationId: saveData.OperationId,
                  OperationSn: saveData.OperationSn,
                  ProductId: saveData.ProductId,
                  ProductModelNo: saveData.ProductModelNo,
                }
              );
            }
            //   this.$message.success("工单日期调整已暂存");
          }
        }

        setTimeout(() => { this.resizeState.isResizing = false; }, 100);
        window.removeEventListener('mousemove', this.onResizeMove);
        window.removeEventListener('mouseup', this.onResizeEnd);
        this.resizeSnapActive = false;
        this.invalidateNeighborCache();
      }
    },

    // ===== 自动滚屏边缘探测器 =====
    checkAutoScroll(clientX) {
      const container = this.$refs.ganttArea;
      if (!container) return;
      const left = this.dragState.ganttRectLeft != null ? this.dragState.ganttRectLeft : container.getBoundingClientRect().left;
      const right = this.dragState.ganttRectRight != null ? this.dragState.ganttRectRight : container.getBoundingClientRect().right;

      // 如果鼠标落入两端的 30px 内，触发自动滚屏
      if (clientX < left + this.lineNameWidth + this.scrollEdgeZone) this.scrollDirection = -1;
      else if (clientX > right - this.scrollEdgeZone) this.scrollDirection = 1;
      else return this.stopAutoScroll();

      this.startAutoScroll();
    },

    // 基于 JS 帧动画控制的内部视口平滑滚动引擎
    startAutoScroll() {
      if (this.scrollAnimationId) return;
      const scroll = () => {
        if (!this.dragState.item && !this.resizeState.isResizing) { this.stopAutoScroll(); return; }
        if (this.dragState.item && Date.now() - this.lastDragOverTime > 300) {
          this.onDragEnd(); return;
        }

        const container = this.$refs.ganttArea;
        if (container && this.scrollDirection !== 0) {
          container.scrollLeft += this.scrollDirection * this.scrollSpeed;
          this.scrollAnimationId = requestAnimationFrame(scroll);
        }
      };
      this.scrollAnimationId = requestAnimationFrame(scroll);
    },

    stopAutoScroll() { this.scrollDirection = 0; if (this.scrollAnimationId) { cancelAnimationFrame(this.scrollAnimationId); this.scrollAnimationId = null; } },

    handleBackgroundClick() { this.hideTooltip(); },

    // 控制 Tooltip 弹窗显示并防边缘溢出裁切
    toggleTooltip(e, task) {
      if (this.resizeState.isResizing) return;
      if (this.hoveredTask && this.hoveredTask.id === task.id) { this.hideTooltip(); return; }
      this.hoveredTask = task;
      let x = e.clientX + 10, y = e.clientY + 10;
      if (window.innerWidth - x < 320) x = e.clientX - 320; // 防右溢出
      if (window.innerHeight - y < 320) y = e.clientY - 320; // 防下溢出
      this.tooltipPos = { x, y };
    },

    hideTooltip() { this.hoveredTask = null; },

    showTooltipProgress(status) {
      return ['210', '220'].includes(String(status));
    },

    getTooltipProgressQty(task) {
      const data = task?.originalData || {};
      const reviewed = Number(data.ReviewedCpltQty) || 0;
      const unReviewed = Number(data.UnReviewedCpltQty) || 0;
      return reviewed + unReviewed;
    },

    getTooltipProgressPercent(task) {
      const total = Number(task?.qty) || 0;
      if (!total) return 0;
      return Math.min(100, Math.round((this.getTooltipProgressQty(task) / total) * 100));
    },

    formatTooltipDateTime(time) {
      if (!time) return '-';
      return this.$moment(time).format('YYYY-MM-DD HH:mm');
    },

    // 操作菜单选项的分发处理
    handleAction(actionObj) {
      const task = this.hoveredTask;
      if (actionObj.key === this.$t('UI.拆单')) alert(this.$t('UI.触发了拆单弹窗逻辑...'));
      else {
        task.status = actionObj.key;
        // 如果设置为闭环状态，锁死图块禁止拖拽
        if (actionObj.key === '400' || actionObj.key === '300') task.draggable = false;
        alert(`已将 [${task.name}] 设置为: ${actionObj.label}`);
      }
      this.hideTooltip();
    },

    onDragEnd() {
      this.stopAutoScroll();
      this.actionTooltip.show = false;
      this.dragState = { item: null, source: null, mouseOffsetX: 0, parentOrder: null, exactStart: null, exactEnd: null, originalTasks: null, snapRejected: false, snapped: false };
      this.dragIndicatorVisible = false;
      this.hoverLineId = null;
      this._pendingHoverLineId = null;
      this.dragWorkCenterMismatch = false;
      this._pendingDragWorkCenterMismatch = false;
      this.invalidateNeighborCache();
    },

    // 其他接口类方法 (根据原逻辑保留)
    getApsFactor() {
      return
      return new Promise(resolve => {
        this.scheduleFactors = [];
        this.selectedFactorsOrder = [];
        this.$http.post("/api/Aps/getApsFactorList").then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.scheduleFactors = result.map(item => {
              return {
                id: item.EnumValue,
                name: item.DisplayName,
                selected: false,
                order: null
              };
            });
            resolve()
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      })

    },
    showMO() { this.visibleMO = true; },
    showProPlan() { this.visibleProPlan = true; },
    setMO(list) {
      this.unscheduledOrders = list.sort(function (a, b) { return a.Priority - b.Priority; });
    },
    getWorkOrderData() {
      this.loadingGantt = true
      const requestSeq = ++this.ganttRequestSeq
      var sortFilter = {};
      var filters = [];
      // 区域由后端过滤：未选区域时不传 AreaId，取权限范围内全部数据
      if (this.selectedAreaId) {
        filters.push({ FieldName: 'AreaId', FieldValues: [this.selectedAreaId], Operator: 'Equals' });
      }
      filters.push({ FieldName: 'WorkOrderStatus', FieldValues: [100, 200, 210, 220], Operator: 'Or' });
      sortFilter.filterConditions = filters;
      let URL = "/api/OrderMgmt/GetWorkOrderList";
      return this.$http.post(URL, JSON.stringify(sortFilter)).then(res => {
        // 快速切换区域时只采纳最后一次请求，避免旧区域响应覆盖新区域数据
        if (requestSeq !== this.ganttRequestSeq) return false
        if (res.status == 200) {
          let result = res.data.Collection.filter(a => {
            return a.WorkCenterId && a.Qty != 0
          })
          let arr0 = [];
          result.forEach(item => {
            let obj = {
              id: item.WorkOrderId,
              lineId: item.WorkCenterId,
              orderNo: item.WorkOrderNo,
              name: item.ProductName,
              startTime: this.$moment(item.PlanStartAt).format('YYYY-MM-DD HH:mm:ss'),
              endTime: this.$moment(item.PlanEndAt).format('YYYY-MM-DD HH:mm:ss'),
              qty: item.Qty,
              status: item.WorkOrderStatus,
              setupTime: 0,
              teardownTime: 0,
              originalData: item,
              draggable: [100, 200].includes(Number(item.WorkOrderStatus)) && !this.DisabledBtn(this.suffix + 'Edit')
            };
            arr0.push(obj);
          });
          // 可以在此赋值 scheduledTasks = arr0，并通过 generateTimeColumns(true) 触发自动扩围
          this.scheduledTasks = arr0
          this.invalidateNeighborCache();
          this.changedWorkOrdersMap = {};
          this.generateTimeColumns(true)
          return true
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
          return false
        }
      }).catch(() => {
        // 超时/网络异常时保留现有数据，交由拦截器提示
        return false
      }).finally(() => {
        if (requestSeq === this.ganttRequestSeq) {
          this.loadingGantt = false
        }
      });
    },
    getAreaWorkCenter() {
      return Promise.all([this.InitAreaList(), this.InitWorkCenterList()]).then(([e1, e2]) => {
        let arr0 = [];
        e1.forEach(item1 => {
          let arr1 = e2.filter(a => { return a.AreaId == item1.AreaId; });
          let obj = {
            id: item1.AreaId,
            name: item1.AreaName,
            expanded: true,
            children: arr1.map(a => { return { id: a.WorkCenterId, name: a.WorkCenterName, WorkCenterSpec: a.WorkCenterSpec }; })
          };
          arr0.push(obj);
        });
        this.productionRegions = arr0
        // 进页面默认选中第一个区域，保证首屏按区域走后端过滤
        this.applyDefaultAreaSelection()
        return arr0
      })
    },
    // 首次加载区域列表后默认选中第一个区域/生产中心；仅执行一次，用户手动清空后不再回填
    applyDefaultAreaSelection() {
      if (this.hasInitAreaSelection) return
      if (this.selectedAreaId != null) {
        this.hasInitAreaSelection = true
        this.lastAppliedAreaId = this.selectedAreaId
        return
      }
      const first = (this.productionRegions || []).find(r => r.id != null)
      // 区域列表为空或加载失败时先不锁定，下次刷新再尝试默认选中
      if (!first) return
      this.hasInitAreaSelection = true
      this.selectedAreaId = first.id
      this.lastAppliedAreaId = first.id
      if (!first.expanded) first.expanded = true
    },
    InitAreaList() {
      return new Promise(resolve => {
        var url = "/api/FactoryModel/GetAreaList";
        var sortFilter = {
          sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
        }
        var filters = [];
        filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
        filters.push({ FieldName: "HasWorkCenter", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve(res.data.Collection);
          } else {
            this.$message.error(this.resMessage(res));
            resolve([]);
          }
        }).catch(() => resolve([]));
      });
    },
    InitWorkCenterList: function () {
      return new Promise(resolve => {
        var url = "/api/FactoryModel/GetWorkCenterList";
        var sortFilter = {
          sortConditions: [{ FieldName: "WorkCenterName", Operator: "ASC" }],
        };
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.WorkCenterList = res.data.Collection
            resolve(res.data.Collection);
          } else {
            this.$message.error(this.resMessage(res));
            resolve(this.WorkCenterList || []);
          }
        }).catch(() => resolve(this.WorkCenterList || []));
      });
    },

    DeleteVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },

    StartupVisiable(row) {
      if (row.WorkOrderStatus == '200') return true;
      else return false;
    },
    checkVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    uncheckVisiable(row) {
      if (row.WorkOrderStatus == '200') return true;
      else return false;
    },
    CancelVisiable(row) {
      if (row.WorkOrderStatus == '200') return true;
      else return false;
    },
    SplitVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    stopVisiable(row) {
      if (row.WorkOrderStatus == '210') return true;
      else return false;
    },
    continueVisiable(row) {
      if (row.WorkOrderStatus == '220') return true;
      else return false;
    },
    setUnscheduledVisiable(row) {
      if (row.WorkOrderStatus == '200' || row.WorkOrderStatus == '220') return true;
      else return false;
    },
    // ★ 新增：通用操作拦截器
    // callback: 真正要执行的操作函数
    // actionName: 操作名称（如：审核、删除）
    // ★ 1. 修改通用拦截器：传出 skipConfirm 标志位
    interceptAction(callback, actionName) {
      if (Object.keys(this.changedWorkOrdersMap || {}).length > 0) {
        this.$confirm(this.$t('UI.您有修改的数据未保存，是否保存？'), this.$t('UI.提示'), {
          distinguishCancelAndClose: true,
          confirmButtonText: `保存并${actionName}`,
          cancelButtonText: `不保存并${actionName}`,
          type: "warning"
        }).then(() => {
          // 点击“保存并操作”：成功后传入 true (跳过内层确认弹窗)
          this.saveChangedWorkOrder().then(() => {
            callback(true);
          });
        }).catch(action => {
          if (action === 'cancel') {
            // 点击“不保存并操作”：直接传入 true (跳过内层确认弹窗)
            callback(true);
          }
        });
      } else {
        // 没有待保存数据，正常弹出该操作原本的确认框：传入 false
        callback(false);
      }
    },

    // ==================== 以下为改造后的7个业务操作方法 ====================

    // 删除
    deleteRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = () => {
          var url = '/api/OrderMgmt/DeleteWorkOrderById';
          doc.$http.get(url, { 'id': row.WorkOrderId }).then(res => {
            if (res.status == 200) {
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
              doc.refreshUnscheduledListsIfSearched('mfgOrder')
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        // 核心：如果有跳过标志，直接调接口；否则走原有的确认框
        if (skipConfirm) {
          doApiCall();
        } else {
          doc.$confirmMsg(function () { doApiCall(); });
        }
      }, this.$t('UI.删除'));
    },

    // 启动
    startupRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = (memo = '') => {
          var url = '/api/OrderMgmt/StartWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId, 'memo': memo }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.启动成功"))
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          doc.$confirmWithMemoMsg(this.$t("UI.启动该单据，是否继续?"), (memo) => { doApiCall(memo); });
        }
      }, this.$t('UI.启动'));
    },

    // 审核
    checkRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = () => {
          var url = '/api/OrderMgmt/checkWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"))
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          this.$confirm(this.$t("UI.审核该单据，是否继续?"), this.$t("UI.提示"), {
            confirmButtonText: this.$t("UI.确定"), cancelButtonText: this.$t("UI.取消"), type: 'warning'
          }).then(() => { doApiCall(); }).catch(() => { });
        }
      }, this.$t('UI.审核'));
    },

    // 撤审
    uncheckRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = () => {
          var url = '/api/OrderMgmt/uncheckWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"))
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          this.$confirm(this.$t("UI.撤审该单据，是否继续?"), this.$t("UI.提示"), {
            confirmButtonText: this.$t("UI.确定"), cancelButtonText: this.$t("UI.取消"), type: 'warning'
          }).then(() => { doApiCall(); }).catch(() => { });
        }
      }, this.$t('UI.撤审'));
    },

    // 取消排程
    setUnscheduledRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = () => {
          doc.$http.post('/api/Aps/SetUnscheduledWorkOrder', JSON.stringify([row.WorkOrderId])).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t('UI.取消排程成功'));
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
              doc.refreshUnscheduledListsIfSearched()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          this.$confirm(this.$t('UI.取消排程，是否继续?'), this.$t('UI.提示'), {
            confirmButtonText: this.$t('UI.确定'),
            cancelButtonText: this.$t('UI.取消'),
            type: 'warning'
          }).then(() => { doApiCall(); }).catch(() => { });
        }
      }, this.$t('UI.取消排程'));
    },

    // 关闭
    CancelRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = (memo = '') => {
          var url = '/api/OrderMgmt/closeWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId, 'memo': memo }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.关闭成功"));
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          doc.$confirmCloseWithMemoMsg(function (memo) { doApiCall(memo); });
        }
      }, this.$t('UI.关闭'));
    },

    // 恢复
    resumeRow(row) {
      this.interceptAction((skipConfirm) => {
        var doc = this;
        const doApiCall = (memo = '') => {
          var url = '/api/OrderMgmt/ResumeWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId, 'memo': memo }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t('UI.恢复工单成功!'));
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };
        if (skipConfirm) {
          doApiCall();
        } else {
          doc.$confirmWithMemoMsg(this.$t("UI.恢复该工单，是否继续?"), (memo) => { doApiCall(memo); });
        }
      }, this.$t('UI.恢复'));
    },

    // 挂起
    toStopRow(row) {
      this.interceptAction((skipConfirm) => {
        let doc = this;
        const doApiCall = (memo = '') => {
          var url = '/api/OrderMgmt/SuspendWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId, 'memo': memo }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t('UI.挂起工单成功!'));
              doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
              doc.getWorkOrderData()
              doc.hideTooltip();
              doc.refreshUnscheduledListsIfSearched('workOrder')
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        };

        if (skipConfirm) {
          doApiCall();
        } else {
          doc.$confirmWithMemoMsg(this.$t("UI.挂起该工单，是否继续?"), (memo) => { doApiCall(memo); });
        }
      }, this.$t('UI.挂起'));
    },
    //拆分工单
    handleSplit(row) {
      this.interceptAction(() => {
        this.handleType = "split"
        this.canEdit = true;
        this.editVisible = true;
        this.loadingEdit = true
        this.edit_loading = false
        this.$forceUpdate();
        this.$nextTick(function () {
          this.$refs.form.resetFields();
        });

        this.getById(row, "split").then(res => {
          this.oldFormData = res
          this.formData.Qty = this.formData.Qty - this.formData.ReviewedCpltQty >= 0 ? this.formData.Qty - this.formData.ReviewedCpltQty : 0
          this.formData.maxQuantity = this.formData.Qty - 1
          this.formData.WorkOrderDate = this.$moment().format("YYYY-MM-DD")
          if (this.$moment(this.formData.PlanStartAt).isBefore(this.$moment())) {//开始日期小于当前时间
            let duration = this.$moment(this.formData.PlanEndAt).diff(this.$moment(this.formData.PlanStartAt), 'seconds')
            let newStart = this.$moment().format("YYYY-MM-DD HH:mm:00")
            let newEnd = this.$moment(newStart).add(duration, 'seconds').format("YYYY-MM-DD HH:mm:00")
            this.formData.PlanStartAt = newStart
            this.formData.PlanEndAt = newEnd
          }
          var url = "/api/SystemMgmt/GetOrderNo"
          this.$http.get(url, { orderType: 1020 }).then(res1 => {
            if (res1.status == 200) {
              let OrderNO = res1.data;
              this.formData.WorkOrderNo = OrderNO
            } else {
              this.$message.error(this.resMessage(res1));
            }
          })
        })
      }, this.$t('UI.拆分'))


    },

    //获取详情
    getById(row) {
      return new Promise((resolve) => {
        this.edit_loading = false
        this.editVisible = true;
        this.$nextTick(function () {
          this.$refs.form.resetFields();
          this.dialogLoading = true
        });

        var doc = this;
        var url = "/api/OrderMgmt/GetWorkOrderById";
        doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
          this.loadingEdit = false
          if (res.status == 200) {
            this.dialogLoading = false
            let data = res.data
            doc.formData = data;
            this.getOperationList()
            if (!doc.formData.AreaId) {
              delete doc.formData.AreaId
            }
            if (!doc.formData.WorkCenterId) {
              delete doc.formData.WorkCenterId
            }
            this.filterWorkOrderType = doc.formData.WorkOrderType
            this.getWorkOrderPropItem(this.filterWorkOrderType).then(result => {
              if (!doc.formData.WorkOrderPropItem) {
                return
              }
              doc.formData.WorkOrderPropItem.forEach(a => {
                a.WorkOrderPropId = parseInt(a.WorkOrderPropId)
                let obj = result.find(b => {
                  return a.WorkOrderPropId == b.WorkOrderPropId
                })
                if (obj) {
                  a.IsKey = obj.IsKey
                  a.DataSourceType = obj.DataSourceType
                  a.ValueType = obj.ValueType
                  a.WorkOrderPropDict = obj.WorkOrderPropDict
                }
              })

            })

            doc.formData.PlanStartAt = doc
              .$moment(doc.formData.PlanStartAt)
              .format("YYYY-MM-DD HH:mm:ss");
            doc.formData.PlanEndAt = doc
              .$moment(doc.formData.PlanEndAt)
              .format("YYYY-MM-DD HH:mm:ss");
            resolve(res.data)
          } else {
            this.canEdit = false
            this.$refs.form.resetFields()
            this.dialogLoading = false
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },

    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (
            this.$moment(doc.formData.PlanStartAt).format(
              "YYYY-MM-DD HH:mm:ss"
            ) >=
            this.$moment(doc.formData.PlanEndAt).format("YYYY-MM-DD HH:mm:ss")
          ) {
            doc.$message.warning(this.$t('UI.开始日期必须小于结束日期'));
            return false;
          }
          donext()
        }

      });
      function donext() {
        doc.saveSure()
      }
    },
    async saveSure() {
      let doc = this
      doc.formData.CreatedBy = doc.$store.state.UserId;
      doc.formData.CreatedAt = this.$moment().format(
        "YYYY-MM-DD HH:mm:ss"
      );

      if (doc.edit_loading) {
        return
      }
      doc.edit_loading = true
      let saveData;
      let url;
      if (this.handleType == "split") {
        url = "/api/OrderMgmt/splitWorkOrder"
        delete this.formData.WorkOrderId
        let newQty = this.oldFormData.Qty - this.formData.Qty
        this.oldFormData.Qty = newQty <= 0 ? 0 : newQty
        saveData = [this.oldFormData, this.formData]
      } else {
        saveData = this.formData
        url = !doc.formData.WorkOrderId ? "/api/OrderMgmt/CreateWorkOrder" : "/api/OrderMgmt/UpdateWorkOrder"
      }

      doc.$http.post(url, JSON.stringify(saveData)).then(res => {
        doc.edit_loading = false
        if (res.status == 200) {
          doc.$bus.$emit("refreshWorkOrderPlanScheduling", this.page)
          doc.refreshData()
          doc.$message.success(doc.$t("UI.Msg_System_Success"));
          doc.editVisible = false;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //设备属性
    getWorkOrderPropItem(filterWorkOrderType) {
      return new Promise(resolve => {
        resolve([])//////
        return//////
        if (!filterWorkOrderType) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "WorkOrderType",
          FieldValues: [filterWorkOrderType],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/WorkOrderPropTmpl/GetWorkOrderProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = res.data.Collection;
            result.forEach(item => {
              item.DataSourceType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.DataSourceType : ""
              item.ValueType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.ValueType : ""
              item.IsKey = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

    getOperationList() {
      this.$http.post("/api/ProcessMgmt/getRoutingOperationList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.OperationList = result
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    // 一键重排（拦截 + 选择时间）
    resetWorkOrder() {
      // 使用 reactive 绑定时间选择器的值，默认当前时间
      const state = reactive({ selectedTime: this.$moment().format('YYYY-MM-DD HH:mm:ss') });

      this.$msgbox({
        title: this.$t('UI.提示'),
        //         message: () =>
        //           h('div', null, [
        //             h('p', { style: 'margin-bottom: 10px;' }, '选择重排开始时间：'),
        //             h(
        //               ElDatePicker,
        //               {
        //                 modelValue: state.value,
        //                 'onUpdate:modelValue': (val) => {
        //                   state.value = val;
        //                 },
        //                 type: 'datetime',
        //                 clearable: false,
        //                 valueFormat: "YYYY-MM-DD HH:mm",
        //                 disabledDate: (time) => {
        //                   const today = new Date()
        //                   today.setHours(0, 0, 0, 0) // 设置时间为当天0点，避免时分秒影响比较
        //                   return time.getTime() < today.getTime();
        //                 }
        //               },
        //             ),
        //           ]),

        message: () => h('div', null, [
          h('p', { style: 'margin-bottom: 10px;' }, this.$t('UI.请选择重排起始时间')),
          h(ElDatePicker, {
            modelValue: state.selectedTime,
            'onUpdate:modelValue': (val) => { state.selectedTime = val; },
            type: 'datetime',
            format: 'YYYY-MM-DD HH:mm:ss',
            valueFormat: 'YYYY-MM-DD HH:mm:ss',
            clearable: false,
            disabledDate: (time) => {
              const today = new Date()
              today.setHours(0, 0, 0, 0) // 设置时间为当天0点，避免时分秒影响比较
              return time.getTime() < today.getTime();
            }
          })
        ]),
        showCancelButton: true,
        confirmButtonText: this.$t('UI.开始重排'),
        cancelButtonText: this.$t('UI.取消'),
      }).then(() => {
        this.doResetWorkOrder(state.selectedTime);
      }).catch(() => { });
    },
    // ★ 新增：执行重排算法
    // 执行增强版一键重排算法
    doResetWorkOrder(selectedTimeStr) {
      const resetMoment = this.$moment(selectedTimeStr);
      const nowMoment = this.$moment();
      let changedCount = 0;

      // 获取当前甘特图上涉及的所有生产中心
      const lineIds = [...new Set(this.scheduledTasks.map(t => t.lineId))];

      lineIds.forEach(lineId => {
        // 1. 获取该产线所有工单，并分为“可移动”和“固定”两组
        const allTasksOnLine = this.scheduledTasks.filter(t => t.lineId === lineId);

        // 固定组：进行中(210) 或 待生产(200)
        const fixedTasks = allTasksOnLine.filter(t => t.status === 210 || t.status === 200);

        // 可移动组：等待中(100) 或 已挂起(220)，按原始开始时间排序
        let movableTasks = allTasksOnLine.filter(t => t.status === 100 || t.status === 220);
        movableTasks.sort((a, b) => this.$moment(a.startTime).valueOf() - this.$moment(b.startTime).valueOf());

        // 2. 找到第一个需要被触发重排的“逾期工单”
        const firstTargetIndex = movableTasks.findIndex(t => this.$moment(t.startTime).isBefore(nowMoment));

        // 如果该产线没有任何逾期工单，则不进行任何操作
        if (firstTargetIndex === -1) return;

        // 3. 计算基础偏移量 (以第一个逾期工单为基准推算)
        const firstTarget = movableTasks[firstTargetIndex];
        const baseOffsetMs = resetMoment.valueOf() - this.$moment(firstTarget.startTime).valueOf();

        // 累加推移量：用于处理因撞到“固定工单”而额外产生的向后推力
        let accumulatedPushMs = 0;

        // 4. 从第一个逾期工单开始，处理其后所有的可移动工单（实现全线顺延）
        for (let i = firstTargetIndex; i < movableTasks.length; i++) {
          const task = movableTasks[i];
          const durationMs = this.$moment(task.endTime).valueOf() - this.$moment(task.startTime).valueOf();

          // 初始拟定位置 = 原始位置 + 基准偏移 + 之前累积的推延
          let proposedStartMs = this.$moment(task.startTime).valueOf() + baseOffsetMs + accumulatedPushMs;
          let proposedEndMs = proposedStartMs + durationMs;

          // 5. 碰撞检测：逻辑上“跳过”进行中或挂起的工单
          let overlapFound = true;
          while (overlapFound) {
            overlapFound = false;
            const pStart = this.$moment(proposedStartMs);
            const pEnd = this.$moment(proposedEndMs);

            // 查找是否与固定工单有时间交集
            const overlapTask = fixedTasks.find(fixed => {
              const fStart = this.$moment(fixed.startTime);
              const fEnd = this.$moment(fixed.endTime);
              // 重叠判定：(开始A < 结束B) 且 (结束A > 开始B)
              return pStart.isBefore(fEnd) && pEnd.isAfter(fStart);
            });

            if (overlapTask) {
              overlapFound = true;
              // 发现重叠，将工单推移到固定工单的结束时间之后
              const pushAmount = this.$moment(overlapTask.endTime).valueOf() - proposedStartMs;
              proposedStartMs += pushAmount;
              proposedEndMs += pushAmount;
              // ★ 关键：这里增加的推延量会作用于该产线之后的所有可移动工单，确保相对间距不被压缩
              accumulatedPushMs += pushAmount;
            }
          }

          // 6. 更新数据
          const finalStartStr = this.$moment(proposedStartMs).format('YYYY-MM-DD HH:mm:ss');
          const finalEndStr = this.$moment(proposedEndMs).format('YYYY-MM-DD HH:mm:ss');

          if (task.startTime !== finalStartStr || task.endTime !== finalEndStr) {
            task.startTime = finalStartStr;
            task.endTime = finalEndStr;

            const originalData = task.originalData;
            let saveData = {
              ...originalData,
              PlanStartAt: finalStartStr,
              PlanEndAt: finalEndStr,
            };
            task.originalData = saveData;

            let mapKey = saveData.WorkOrderId || task.id;
            const hasWorkOrderId = originalData.WorkOrderId && !String(originalData.WorkOrderId).startsWith('temp_');
            if (hasWorkOrderId) {
              this.mergeWorkOrderScheduleChange(mapKey, originalData, {
                PlanStartAt: finalStartStr,
                PlanEndAt: finalEndStr,
                WorkCenterId: saveData.WorkCenterId,
                AreaId: saveData.AreaId,
                Qty: saveData.Qty,
              });
            } else {
              this.changedWorkOrdersMap[mapKey] = this.createMfgOrderChangeEntry(
                {
                  MfgOrderId: originalData.MfgOrderId,
                  MfgOrderNo: originalData.MfgOrderNo,
                  ProductId: originalData.ProductId,
                  ProductName: originalData.ProductName,
                  ProductCode: originalData.ProductCode,
                  ProductModelNo: originalData.ProductModelNo,
                },
                {
                  OperationId: originalData.OperationId,
                  OperationSn: originalData.OperationSn,
                  OperationName: originalData.OperationName,
                  ProductId: originalData.ProductId,
                  ProductName: originalData.ProductName,
                  ProductCode: originalData.ProductCode,
                  ProductModelNo: originalData.ProductModelNo,
                  UnscheduledQty: originalData.Qty,
                },
                {
                  AreaId: saveData.AreaId,
                  WorkCenterId: saveData.WorkCenterId,
                  PlanStartAt: finalStartStr,
                  PlanEndAt: finalEndStr,
                  Qty: saveData.Qty,
                  WorkOrderNo: saveData.WorkOrderNo,
                  WorkOrderType: saveData.WorkOrderType,
                  WorkOrderStatus: saveData.WorkOrderStatus,
                  WorkOrderDate: saveData.WorkOrderDate,
                  MfgOrderId: saveData.MfgOrderId,
                  MfgOrderNo: saveData.MfgOrderNo,
                  OperationId: saveData.OperationId,
                  OperationSn: saveData.OperationSn,
                  ProductId: saveData.ProductId,
                  ProductModelNo: saveData.ProductModelNo,
                }
              );
            }
            changedCount++;
          }
        }
      });

      if (changedCount > 0) {
        //  this.$message.success(`重排成功，已暂存`);
        this.scheduledTasks = [...this.scheduledTasks];
        this.invalidateNeighborCache();
        this.generateTimeColumns(false);
      } else {
        this.$message.info(this.$t('UI.当前工单无需重排'));
      }
    },
    // // 一键重排
    // resetWorkOrder() {
    //   // 这里的 "重排" 会自动拼接到按钮文字上，变成 "保存并重排" / "不保存并重排"
    //   this.interceptAction((skipConfirm) => {
    //     let doc = this;

    //     // 1. 将你原来真正调重排接口的代码封装在这里
    //     const doApiCall = () => {
    //       let currentTime = this.$moment().format("YYYY-MM-DD HH:mm")
    //       const state = reactive({
    //         value: currentTime
    //       });
    //       this.$msgbox({
    //         title: '提示',
    //         message: () =>
    //           h('div', null, [
    //             h('p', { style: 'margin-bottom: 10px;' }, '选择重排开始时间：'),
    //             h(
    //               ElDatePicker,
    //               {
    //                 modelValue: state.value,
    //                 'onUpdate:modelValue': (val) => {
    //                   state.value = val;
    //                 },
    //                 type: 'datetime',
    //                 clearable: false,
    //                 valueFormat: "YYYY-MM-DD HH:mm",
    //                 disabledDate: (time) => {
    //                   const today = new Date()
    //                   today.setHours(0, 0, 0, 0) // 设置时间为当天0点，避免时分秒影响比较
    //                   return time.getTime() < today.getTime();
    //                 }
    //               },
    //             ),
    //           ]),
    //         showCancelButton: true,
    //         confirmButtonText: '确定',
    //         cancelButtonText: '取消',
    //       }).then(() => {
    //         var sortFilter = {};
    //         var filters = [];

    //         filters.push({ FieldName: 'PlanStartAt', FieldValues: [this.$moment().format("YYYY-MM-DD HH:mm")], Operator: 'IsLessThan' })
    //         filters.push({ FieldName: 'WorkOrderStatus', FieldValues: [100, 200], Operator: 'Or' });
    //         sortFilter.filterConditions = filters;
    //         let URL = "/api/OrderMgmt/GetWorkOrderList";
    //         this.loadingGantt = true
    //         this.$http.post(URL, JSON.stringify(sortFilter)).then(res => {
    //           if (res.status == 200) {
    //             let result = res.data.Collection;
    //             let arr = []
    //             result.forEach(a => {
    //               let duration = this.$moment(a.PlanEndAt).diff(this.$moment(a.PlanStartAt), 'seconds')
    //               let newStart = this.$moment(state.value).format("YYYY-MM-DD HH:mm:ss")
    //               let newEnd = this.$moment(newStart).add(duration, 'seconds').format("YYYY-MM-DD HH:mm:ss")

    //               a.PlanStartAt = newStart
    //               a.PlanEndAt = newEnd
    //               arr.push(a)
    //             })
    //             this.$http.post("/api/OrderMgmt/SaveWorkOrder", JSON.stringify(arr)).then(res1 => {
    //               if (res1.status == 200) {
    //                 this.$bus.$emit("refreshWorkOrderPlanScheduling")
    //                 this.refreshData()
    //               } else {
    //                 this.loadingGantt = false
    //                 this.$message.error(this.resMessage(res1));
    //               }
    //             })
    //           } else {

    //             this.$message.error(this.resMessage(res));
    //             this.loadingGantt = false
    //           }
    //         })
    //       }).catch(() => {
    //       })
    //     };
    //     // 2. 判断是否需要跳过二次确认
    //     if (skipConfirm) {
    //       // 如果外层已经点击过“保存/不保存并重排”，直接执行，不再弹框
    //       doApiCall();
    //     } else {
    //       // 如果本来就没有未保存数据
    //       doApiCall();
    //     }
    //   }, "重排");
    // },
    //保存拖拽的数据
    // ★ 4. 完善：保存所有拖拽修改过的数据
    // ★ 3. 完善：将所有被修改/暂存的数据一把提交到后端
    createWorkOrderChangeEntry(workOrder, scheduleInfo) {
      return {
        scheduleSource: 'workOrder',
        workOrder: workOrder ? JSON.parse(JSON.stringify(workOrder)) : {},
        scheduleInfo: scheduleInfo ? JSON.parse(JSON.stringify(scheduleInfo)) : {},
      };
    },
    // 合并工单排产暂存，保留原始工单基准
    mergeWorkOrderScheduleChange(mapKey, currentData, scheduleInfo) {
      const existing = this.changedWorkOrdersMap[mapKey];
      const baseWorkOrder = (existing && existing.scheduleSource === 'workOrder' && existing.workOrder)
        ? existing.workOrder
        : currentData;
      this.changedWorkOrdersMap[mapKey] = this.createWorkOrderChangeEntry(
        baseWorkOrder,
        scheduleInfo || {}
      );
    },
    createMfgOrderChangeEntry(mfgOrder, process, scheduleInfo) {
      return {
        scheduleSource: 'mfgOrder',
        mfgOrder: mfgOrder ? JSON.parse(JSON.stringify(mfgOrder)) : {},
        process: process ? JSON.parse(JSON.stringify(process)) : {},
        scheduleInfo: scheduleInfo ? JSON.parse(JSON.stringify(scheduleInfo)) : {},
      };
    },
    normalizeScheduleChangeEntry(item, mapKey) {
      if (item && item.scheduleSource) {
        return item;
      }
      const info = item || {};
      if (!info.WorkOrderId || String(mapKey).startsWith('temp_')) {
        return this.createMfgOrderChangeEntry(
          {
            MfgOrderId: info.MfgOrderId,
            MfgOrderNo: info.MfgOrderNo,
            ProductId: info.ProductId,
            ProductCode: info.ProductCode,
            ProductName: info.ProductName,
            ProductModelNo: info.ProductModelNo,
          },
          {
            OperationId: info.OperationId,
            OperationSn: info.OperationSn,
            OperationName: info.OperationName,
            ProductId: info.ProductId,
            ProductCode: info.ProductCode,
            ProductName: info.ProductName,
            ProductModelNo: info.ProductModelNo,
            UnscheduledQty: info.Qty,
          },
          info
        );
      }
      return this.createWorkOrderChangeEntry(info, info);
    },
    buildMfgOrderSchedulePayload(entries) {
      const grouped = {};
      entries.forEach(entry => {
        const mfgOrder = entry.mfgOrder || {};
        const mfgOrderId = mfgOrder.MfgOrderId;
        if (!mfgOrderId) {
          return;
        }
        if (!grouped[mfgOrderId]) {
          grouped[mfgOrderId] = {
            ...mfgOrder,
            WorkOrderUnscheduledList: [],
          };
        }
        const info = entry.scheduleInfo || {};
        const process = entry.process || {};
        const qty = info.Qty != null ? info.Qty : (process.UnscheduledQty != null ? process.UnscheduledQty : 0);
        grouped[mfgOrderId].WorkOrderUnscheduledList.push({
          ...process,
          WorkOrderNo: info.WorkOrderNo,
          WorkOrderType: info.WorkOrderType,
          WorkOrderStatus: info.WorkOrderStatus,
          WorkOrderDate: info.WorkOrderDate,
          WorkCenterId: info.WorkCenterId,
          AreaId: info.AreaId,
          PlanStartAt: info.PlanStartAt,
          PlanEndAt: info.PlanEndAt,
          Qty: qty,
          ScheduleQty: qty,
        });
      });
      return Object.values(grouped);
    },
    buildWorkOrderSchedulePayload(entries) {
      return entries.map(entry => {
        const info = entry.scheduleInfo || {};
        const base = entry.workOrder || {};
        const qty = info.Qty != null ? info.Qty : (base.Qty != null ? base.Qty : (base.UnscheduledQty != null ? base.UnscheduledQty : 0));
        return {
          ...base,
          ...info,
          Qty: qty,
          ScheduleQty: qty,
        };
      });
    },
    // 待生产工单保存前批量撤审
    uncheckPendingWorkOrders(entries) {
      const ids = entries
        .filter(entry => {
          const wo = entry.workOrder || {};
          return Number(wo.WorkOrderStatus) === 200 && wo.WorkOrderId;
        })
        .map(entry => entry.workOrder.WorkOrderId);
      if (ids.length === 0) {
        return Promise.resolve({ status: 200 });
      }
      return this.$http.post(
        '/api/OrderMgmt/uncheckWorkOrders?userId=' + this.$store.state.UserId,
        JSON.stringify(ids)
      );
    },
    saveChangedWorkOrder() {
      return new Promise((resolve, reject) => {
        const entries = Object.entries(this.changedWorkOrdersMap).map(([key, item]) =>
          this.normalizeScheduleChangeEntry(item, key)
        );
        if (entries.length === 0) {
          this.$message.warning(this.$t('UI.暂无需要保存的排产修改'));
          resolve();
          return;
        }

        const mfgEntries = entries.filter(item => item.scheduleSource === 'mfgOrder');
        const workEntries = entries.filter(item => item.scheduleSource === 'workOrder');

        const mfgPayload = this.buildMfgOrderSchedulePayload(mfgEntries);
        const workPayload = this.buildWorkOrderSchedulePayload(workEntries);

        if (mfgPayload.length === 0 && workPayload.length === 0) {
          this.$message.warning(this.$t('UI.暂无需要保存的排产修改'));
          resolve();
          return;
        }

        this.loadingGantt = true;
        // ① 待生产先批量撤审，② 再统一排产
        this.uncheckPendingWorkOrders(workEntries).then(uncheckRes => {
          if (uncheckRes.status != 200) {
            this.loadingGantt = false;
            this.$message.error(this.resMessage(uncheckRes));
            reject();
            return;
          }

          const requests = [];
          if (mfgPayload.length > 0) {
            requests.push(this.$http.post('/api/Aps/ScheduleMfgOrderList', JSON.stringify(mfgPayload)));
          }
          if (workPayload.length > 0) {
            requests.push(this.$http.post('/api/Aps/ScheduleWorkOrderList', JSON.stringify(workPayload)));
          }
          return Promise.all(requests);
        }).then(results => {
          if (!results) return;
          this.loadingGantt = false;
          const failed = results.find(res => res.status != 200);
          if (failed) {
            this.$message.error(this.resMessage(failed));
            reject();
            return;
          }
          this.$message.success(this.$t('UI.排产修改保存成功！'));
          this.changedWorkOrdersMap = {};
          this.$bus.$emit('refreshWorkOrderPlanScheduling', this.page);
          this.refreshUnscheduledListsIfSearched();
          // 等区域列表和工单数据都重拉完成再 resolve，调用方可安全地基于新数据重建列表
          return this.getAreaWorkCenter().then(() => {
            return this.getWorkOrderData().then(() => { resolve(); });
          });
        }).catch(err => {
          this.loadingGantt = false;
          reject(err);
        });
      });
    }
  }
};
  </script>
  
  <style scoped>
  /* 全局锁死边界配置，杜绝系统外围发生多余滚动现象 */
  .gantt-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 100%;
    height: 100vh;
    font-size: 14px;
    position: relative;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    box-sizing: border-box;
  }
  
  /* ===== 顶部导航工具栏样式 ===== */
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    border-bottom: 2px solid #5a81e6;
    background: #fff;
    z-index: 100;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  }
  .btn-primary {
    background: #5a81e6;
    color: #fff;
    border: none;
    padding: 6px 14px;
    margin-right: 8px;
    border-radius: 4px;
    cursor: pointer;
    transition: 0.2s;
  }
  .btn-primary:hover {
    opacity: 0.9;
  }
  .split-line {
    margin: 0 10px;
    color: #999;
    display: flex;
    align-items: center;
  }
  
  /* 时间切换与缩放样式 */
  .time-scales-wrapper {
    display: flex;
    align-items: center;
  }
  .time-scales button {
    border: none;
    background: none;
    margin: 0 5px;
    cursor: pointer;
    font-size: 16px;
    color: #666;
    width: 28px;
    height: 28px;
    border-radius: 3px;
  }
  .time-scales button:nth-child(1) {
    margin-left: 0;
  }
  .time-scales button:nth-child(2) {
    margin-right: 0;
  }
  .time-scales button.active {
    color: #fff;
    background-color: rgba(222, 28, 49, 1);
  }
  .zoom-controls {
    display: flex;
    align-items: center;
    width: 70px;
    border-radius: 4px;
    justify-content: space-between;
  }
  .btn-icon {
    border: none;
    width: 24px;
    height: 24px;
    border-radius: 2px;
    cursor: pointer;
    font-weight: bold;
    font-size: 18px;
    line-height: 24px;
    color: #666;
  }
  .btn-icon[disabled="1"],
  .btn-icon[disabled="1"]:hover {
    color: #ccc;
    box-shadow: none;
    pointer-events: none; /* 限制变灰按钮不可交互 */
  }
  .btn-icon:hover {
    color: #de1c31;
  }
  .zoom-text {
    font-size: 12px;
    font-weight: bold;
    text-align: center;
  }
  
  /* ===== 中间核心滚动区域 ===== */
  .main-content {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #f8f9fa;
    border-radius: var(--el-table-border-radius);
  }
  .gantt-area {
    flex: 1;
    overflow: auto; /* 提供甘特图的核心视口滚动 */
    position: relative;
    background: #fff;
  }
  
  .filter-toggle {
    margin-right: 20px;
    font-size: 14px;
    color: #000;
    display: flex;
    align-items: center;
    cursor: pointer;
    margin-left: 4px;
  }
  .filter-toggle input {
    margin-right: 5px;
    cursor: pointer;
    width: 16px;
    height: 16px;
    accent-color: #de1c31;
  }
  .top-right {
    display: flex;
    align-items: center;
  }
  
  /* ===== 甘特图行列样式 ===== */
  .gantt-header {
    display: flex;
    position: sticky; /* 置顶表头吸附 */
    top: 0;
    z-index: 30;
    background: #e4e7ed;
    color: #fff;
    width: max-content;
    min-width: 100%;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  .line-header {
    width: var(--line-name-width);
    min-width: var(--line-name-width);
    position: sticky;
    left: 0; /* 左侧表头固定吸附 */
    top: 0;
    z-index: 31;
    background: #e4e7ed;
    border-right: 1px solid #d9d9d9;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    font-size: 15px;
    color: #000;
  }
  .line-header .area-select {
    width: 90%;
  }
  .time-header-container {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .time-header-top {
    height: 26px;
    display: flex;
    border-bottom: 1px solid #d9d9d9;
    box-sizing: border-box;
  }
  .top-time-col {
    height: 100%;
    display: flex;
    align-items: center;
    border-right: 1px solid #d9d9d9;
    box-sizing: border-box;
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
    background: #e4e7ed;
    color: #000;
  }
  .sticky-text {
    position: sticky;
    left: calc(var(--line-name-width) - 40px);
    padding: 0 10px;
    font-size: 15px;
    white-space: nowrap;
  }
  .time-header-bottom {
    display: flex;
    height: 24px;
  }
  .time-col {
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 1px solid #d9d9d9;
    font-size: 13px;
    flex-shrink: 0;
    box-sizing: border-box;
    background: #e4e7ed;
    color: #000;
  }
  .time-col.is-today,
  .top-time-col.is-today {
    background: #409eff !important;
    color: #fff !important;
    font-weight: 600;
  }
  .time-col.is-rest-day,
  .top-time-col.is-rest-day {
    color: #f56c6c !important;
    font-weight: 600;
  }
  .time-col.is-rest-day.is-today,
  .top-time-col.is-rest-day.is-today {
    background: #409eff !important;
    color: #f56c6c !important;
  }
  .today-column-mark {
    position: absolute;
    top: 0;
    bottom: 0;
    background: #eef3ff;
    opacity: 0.85;
    pointer-events: none;
    z-index: 1;
  }
  
  .gantt-body {
    width: max-content;
    min-width: 100%;
  }
  .gantt-row {
    display: flex;
    height: 42px;
    border-bottom: 1px solid #ebebeb;
    transition: background 0.2s;
  }
  .gantt-row:hover {
    background: #fcfcfc;
  }
  
  .region-row {
    height: 42px;
    border-bottom: 1px solid #d9d9d9;
    cursor: pointer;
  }
  .region-name {
    color: #000 !important;
    justify-content: flex-start !important;
    padding-left: 10px;
    font-size: 13px;
    border-right: none !important;
    white-space: nowrap;
  }
  .folder-icon {
    display: inline-block;
    width: 18px;
    font-size: 10px;
    color: #333;
  }
  
  .line-name {
    width: var(--line-name-width);
    min-width: var(--line-name-width);
    position: sticky;
    left: 0; /* 左侧产线固定列 */
    z-index: 20;
    background: #fff;
    color: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 1px solid #e0e0e0;
    box-sizing: border-box;
    flex-shrink: 0;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.03);
    font-size: 15px;
    overflow: hidden;
  }
  .line-child-name{
    justify-content: left;
    padding-left: 30px;
  }
  /* 巧妙的网格系统绘制机制 */
  .line-track {
    flex: 1;
    position: relative;
    display: block;
    background-size: var(--col-width) 100%;
  }
  
  /* ===== 排产任务块核心样式 ===== */
  .task-block {
    position: absolute;
    top: 6px;
    height: 30px;
    border-radius: 4px;
    color: #fff;
    display: flex;
    align-items: center;
    z-index: 10;
    cursor: move;
    box-sizing: border-box;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.2s;
    will-change: left, width;
  }
  .task-block:active {
    opacity: 0.8;
  }
  .task-block.is-active {
    border: 2px solid #333;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
    z-index: 12;
  }
  .task-block.is-snap {
    box-shadow: 0 0 0 2px #13ce66, 0 2px 6px rgba(19, 206, 102, 0.35);
    z-index: 13;
  }
  .task-block.is-readonly {
    cursor: pointer;
    opacity: 0.9;
    border: 1px dashed rgba(255, 255, 255, 0.5);
  }
  
  /* 三段颜色剥离显示：实现了同一图块不同部位拥有透明色控制的能力 */
  .task-segments {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    z-index: 1;
    pointer-events: none;
  }
  .segment-setup {
    height: 100%;
    opacity: 0.7;
  } /* 前段半透明 */
  .segment-product {
    height: 100%;
    opacity: 1;
  } /* 中段实心 */
  .segment-teardown {
    height: 100%;
    opacity: 0.7;
  } /* 后段半透明 */
  
  .task-content {
    position: relative;
    z-index: 2;
    flex: 1;
    padding: 0 0px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    text-align: center;
    pointer-events: none;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
  }
  
  .task-handle {
    position: relative;
    z-index: 3;
    width: 4px;
    height: 100%;
    background: rgba(0, 0, 0, 0.15);
    cursor: ew-resize; /* 出现东西拉伸指针 */
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    color: rgba(255, 255, 255, 0.7);
    opacity: 0; /* 默认隐藏把手，保持清爽 */
    transition: opacity 0.2s, background 0.2s;
  }
  .task-block:hover .task-handle {
    opacity: 1;
  }
  .task-handle:hover {
    background: rgba(0, 0, 0, 0.4);
  }
  .left-handle {
    border-right: 1px solid rgba(255, 255, 255, 0.2);
  }
  .right-handle {
    border-left: 1px solid rgba(255, 255, 255, 0.2);
  }
  
  /* 拖拽下放时的虚线指引器 */
  .drag-indicator {
    position: absolute;
    top: 0;
    height: 100%;
    background: rgba(90, 129, 230, 0.15);
    border: 2px dashed #5a81e6;
    z-index: 5;
    pointer-events: none;
    box-sizing: border-box;
    will-change: left, width;
  }
  
  /* ================== 侧边栏及内部样式 ================== */
  .sidebar {
    width: 296px;
    background: #fff;
    border-left: 1px solid #e0e0e0;
    display: flex;
    flex-direction: column;
    z-index: 40;
  }
  .sidebar-inner {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .sidebar-search {
    padding: 5px 10px;
    display: flex;
    gap: 8px;
    border-bottom: 1px solid #f0f0f0;
  }
  .sidebar-search input {
    flex: 1;
    padding: 6px 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    outline: none;
  }
  .task-list {
    flex: 1;
    min-height: 0;
    padding: 10px 15px;
    overflow-y: auto;
    background: #f9fbfc;
  }
  
  /* 订单组的蓝框网格样式 (手动/自动模式共用) */
  .auto-order-list {
    background: #fff;
    padding: 10px 0 0 0;
  }
  .sidebar-load-more {
    text-align: center;
    padding: 10px 0 14px;
    color: var(--color-theme1);
    font-size: 13px;
    cursor: pointer;
    user-select: none;
  }
  .sidebar-load-more:hover {
    opacity: 0.85;
  }
  .auto-order-card {
    border: 1px solid #d4d4d4;
    margin: 0 10px 10px 10px;
    border-radius: 4px;
    overflow: hidden;
  }
  .auto-order-card.is-suspended {
    border-color: var(--color-status-yellow);
  }
  .auto-order-card .card-header {
    background-color: #e4e7ed;
    color: #5d6271;
    padding: 6px 10px;
    font-size: 14px;
    font-weight: bold;
  }
  .auto-order-card .card-header--suspended {
    background-color: var(--color-status-yellow);
    color: #333;
  }
  .auto-order-card .card-body {
    padding: 10px;
    font-size: 15px;
    line-height: 1.8;
  }
  .auto-order-card .process-grid {
   
    margin-top: 8px;
  }
  .auto-order-card .grid-item {
    display: block;
    padding: 0;
    border-left: 1px solid #d4d4d4;
    border-right: 1px solid #d4d4d4;
     border-top: 1px solid #d4d4d4;
    box-sizing: border-box;
    border-radius: 5px;
  }
  .auto-order-card .grid-item:last-child {
    border-bottom: 1px solid #d4d4d4;

  }
  .auto-order-card .grid-item--suspended {
    border-color: var(--color-status-yellow) !important;
  }
  .auto-order-card .process-popover-wrap {
    display: block;
    width: 100%;
  }
  .auto-order-card .process-popover-wrap :deep(.el-tooltip__trigger),
  .auto-order-card .process-popover-wrap :deep(.el-popover__reference) {
    display: block !important;
    width: 100% !important;
  }
  .auto-order-card .process-popover-wrap:last-child .grid-item {
    border-bottom: none;
  }
  .auto-order-card .plan-date-row {
    margin-bottom: 8px;
  }
  .process-row-content {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    padding: 4px 8px;
    box-sizing: border-box;
  }
  .process-name,
  .process-qty {
    font-weight: bold;
    color: #333;
  }
  .draggable-item:hover .process-name,
  .draggable-item:hover .process-qty {
    color: #fff;
  }
  /* ★ 新增：已被拖拽排产的项样式 */
  .grid-item.is-dragged {
    background-color: #f5f7fa !important; /* 背景变淡灰 */
    color: #c0c4cc !important; /* 文字变浅 */
    cursor: not-allowed !important; /* 鼠标变成禁止符号 */
    opacity: 0.6;
  }
  
  /* 确保不可拖拽时无法触发 hover 变色 */
  .grid-item.is-dragged:hover {
    background-color: #f5f7fa !important;
    color: #c0c4cc !important;
  }
  /* 手动模式下为可拖拽的 grid-item 增加交互反馈样式 */
  .draggable-item {
    cursor: grab;
    transition: background 0.2s;
  }
  .draggable-item:hover {
    background:var(--color-status-orange);
    color: #fff;
    border-color: var(--color-status-orange);
  }
  .draggable-item:active {
    cursor: grabbing;
  }
  
  /* ================== 自动排产侧边栏特定样式 ================== */
  .section-title {
    font-weight: bold;
    font-size: 14px;
    padding: 10px 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #eee;
    border-bottom: 1px solid #eee;
    background: #f1f1f1;
  }
  .section-title .title-left {
    display: flex;
    align-items: center;
  }
  .section-title .title-bar {
    width: 4px;
    height: 14px;
    background: #de1c31;
    margin-right: 8px;
  }
  
  /* 排产因子列表（固定三分之一高度） */
  .factor-list {
    padding: 4px 10px 0 10px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    overflow-y: auto;
    height: 170px;
    flex-shrink: 0;
  }
  .factor-item {
    background: #e4e7ed;
    color: #000;
    padding: 5px 10px;
    text-align: center;
    border-radius: 4px;
    cursor: pointer;
    position: relative;
    user-select: none;
    transition: all 0.2s;
  }
  .factor-item.is-selected {
    background: #ada5cc;
    color: #fff;
  }
  .factor-item.is-selected .scutum-gouxuan1 {
    float: left;
    line-height: 20px;
  }
  .factor-badge {
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    font-weight: bold;
  }
  .bottom-actions {
    display: flex;
    justify-content: space-between;
    padding: 10px 10px 0 10px;
    border-top: 1px solid #eee;
    gap: 10px;
  }
  
  /* ================== 全局提示层与弹窗 ================== */
  .gantt-tooltip {
    position: fixed;
    z-index: 100;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 6px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    width: 320px;
    overflow: hidden;
  }
  .tooltip-header {
    background: #f5f7fa;
    padding: 10px 15px;
    border-bottom: 1px solid #ebeef5;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .tooltip-order-no {
    font-weight: bold;
    color: #333;
    font-size: 15px;
  }
  .status-badge {
    padding: 2px 10px;
    border-radius: 5px;
    color: white;
    font-size: 14px;
    font-weight: normal;
    white-space: nowrap;
  }
  .tooltip-body {
    padding: 12px 15px;
    font-size: 14px;
    color: #606266;
  }
  .tip-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    line-height: 1.4;
  }
  .tip-row:last-child {
    margin-bottom: 0;
  }
  .tip-row > span:first-child {
    color: #909399;
    white-space: nowrap;
    flex-shrink: 0;
    padding-right: 12px;
  }
  .tip-value {
    color: #303133;
    text-align: right;
    word-break: break-all;
  }
  .tip-progress {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    justify-content: flex-end;
    min-width: 0;
  }
  .tip-progress-bar {
    flex: 1;
    max-width: 120px;
    height: 10px;
    border: 1px solid #dcdfe6;
    border-radius: 5px;
    background: #fff;
    overflow: hidden;
  }
  .tip-progress-fill {
    height: 100%;
    background: var(--color-status-green, #67c23a);
    transition: width 0.3s;
  }
  .tip-progress-qty {
    min-width: 48px;
    text-align: right;
    font-size: 14px;
    color: #303133;
  }
  .tooltip-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 15px;
    background: #fafafa;
    border-top: 1px solid #ebeef5;
  }
  .action-btn {
    flex: 1;
    min-width: 45%;
    background: #fff;
    border: 1px solid #dcdfe6;
    color: #606266;
    padding: 5px 0;
    border-radius:var(--el-inputs-border-radius);
    font-size: 12px;
    cursor: pointer;
    transition: 0.2s;
  }
  .action-btn:hover {
    background: #ecf5ff;
    color: #409eff;
    border-color: #b3d8ff;
  }
  
  /* 防止操作时间小黑窗溢出屏幕产生滚动条的纯容器 */
  .action-tooltip-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    z-index: 1000;
    overflow: hidden;
  }
  .action-tip {
    position: absolute;
    background: rgba(0, 0, 0, 0.85);
    color: #fff;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
    white-space: nowrap;
    transform: translate(-50%, -100%);
    pointer-events: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.5px;
  }
  .action-tip::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -4px;
    border-width: 4px;
    border-style: solid;
    border-color: rgba(0, 0, 0, 0.85) transparent transparent transparent;
  }
  
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .modal-box {
    background: #fff;
    width: 520px;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  }
  .modal-title {
    padding: 15px 20px;
    background: #e4e7ed;
    color: #333;
    font-size: 16px;
    font-weight: bold;
  }
  .modal-body {
    padding: 20px;
    font-size: 14px;
    color: #333;
    line-height: 1.8;
  }
  .info-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px dashed #eee;
    padding-bottom: 5px;
    margin-bottom: 10px;
  }
  .info-row span {
    color: #666;
    width: 60px;
    white-space: nowrap;
    padding-right: 16px;
  }
  .input-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 15px;
  }
  .qty-input {
    width: 150px;
  }
  .qty-input:focus {
  }
  .modal-footer {
    padding: 15px 20px;
    background: #f5f7fa;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    border-top: 1px solid #eee;
  }
  .btn-cancel {
    padding: 8px 15px;
    border: 1px solid #dcdfe6;
    background: #fff;
    color: #606266;
    border-radius: 4px;
    cursor: pointer;
    width: 84px;
  }
  .btn-confirm {
    padding: 8px 15px;
    border: none;
    background: var(--color-theme1);
    color: #fff;
    border-radius: 4px;
    cursor: pointer;
    width: 84px;
  }
  
  /* 其他外部引入样式的补充 */
  .t-refresh-out0 {
    background: #fff;
    color: #333;
    border: 1px solid #adb0b8;
    padding: 0px 10px;
    width: auto;
    margin-right: 10px;
    box-sizing: border-box;
    line-height: 26px;
    text-align: center;
    cursor: pointer;
    white-space: nowrap;
  }
  .t-refresh-out0[type="danger"] {
    background: #de1c31;
    color: #fff;
    border: none;
  }
  .t-refresh-out0[disabled="1"] {
    border-color: #e4e7ed;
    color: #a8abb2;
    cursor: not-allowed;
  }
  .action-btn:disabled {
    background-color: #fff;
    border-color: #e4e7ed;
    color: #a8abb2;
    cursor: not-allowed;
  }
  </style>
  
  <style scoped>
  .chart-check >>> .el-checkbox__input {
    display: none;
  }
  .chart-check >>> .el-checkbox {
    cursor: default;
  }
  .checkItem-status >>> .el-checkbox__label {
    font-size: 14px !important;
    margin-left: 0;
  }
  .status-legend-count {
    display: inline-block;
    min-width: 16px;
    height: 16px;
    margin-left: 6px;
    padding: 0 4px;
    border-radius: 8px;
    background: #fff;
    color: #1d2129;
    font-size: 12px;
    line-height: 16px;
    text-align: center;
    vertical-align: 1px;
    box-sizing: border-box;
  }
  .date-range-split {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .date-range-sep {
    color: #606266;
    white-space: nowrap;
  }
  >>> .el-button--danger:focus {
    background-color: #de1c31;
    border-color: #de1c31;
    color: #fff;
  }
  .no-data {
    color: var(--el-text-color-secondary);
    text-align: center;
    font-size: 14px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    box-sizing: border-box;
  }
  >>> .t-search-input-box {
    min-width: 1528px;
  }
  >>> .t-search-box {
    overflow: auto;
  }
  /* ★ 新增：拖拽悬浮经过时的整行浅蓝色高亮 */
  .drag-hover-row {
    background-color: #eef3ff !important;
  }

  /* 确保左侧固定的白底生产中心列也同步变成浅蓝色 */
  .drag-hover-row .line-name {
    background-color: #eef3ff !important;
  }

  /* 生产中心不匹配时的整行浅红色高亮 */
  .drag-hover-row-invalid {
    background-color: #fcd3d3 !important;
  }

  .drag-hover-row-invalid .line-name {
    background-color: #fcd3d3 !important;
  }
  </style>

  <style>
  .process-detail-popover.el-popover.el-popper {
    width: var(--process-popover-width, 200px) !important;
    min-width: var(--process-popover-width, 200px) !important;
    max-width: var(--process-popover-width, 200px) !important;
    box-sizing: border-box;
  }
  .process-detail-popover .process-popover-body {
    font-size: 13px;
    line-height: 1.6;
  }
  .process-detail-popover .process-popover-item {
    padding: 6px 0;
    border-bottom: 1px solid #ebeef5;
  }
  .process-detail-popover .process-popover-item:last-child {
    border-bottom: none;
  }
  .process-detail-popover .process-popover-item .label {
    display: block;
    color: #606266;
    font-weight: bold;
    margin-bottom: 2px;
  }
  .process-detail-popover .process-popover-item .value {
    color: #303133;
  }
  .process-detail-popover .machine-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .process-detail-popover .machine-item {
    color: #303133;
  }
  </style>