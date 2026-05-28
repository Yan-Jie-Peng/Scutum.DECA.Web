<template>
  <div ref="mainTableGantt" :class="!(selfData.length>0||(selfHoverLineData.lineChildren&&selfHoverLineData.lineChildren.length>0&&showHoverLine))?'main-table main-table1':'main-table   '" :style="`--dayWidth: ${dayWidthPx};--tdHeight: ${tdHeightPx};--thBackColor: ${thBackColor};--lineHeight:${lineHeightPx};width:${mainTableWidth+'px'}`" @contextmenu="doNothing">
    <table cellspacing="0" class="tb">
      <thead>
        <tr>
          <th :width="item.width?item.width:80" v-for="(item,index) in columns" :key="index" class="content-th" :style="{left:getThLeft(index)}">
            <!-- 表头的内容 -->
            <slot name="th" :scope="{item,index}">
              {{ item.label }}
              <!-- 预留的内容 -->
            </slot>
          </th>
          <!-- 日期列 -->
          <th class="date-time-out" :width="dateTableWidth+'px'" style="top:0;position:sticky">
            <div style="display:flex" v-if="selfDateType=='YYYYMMDDHH4'">
              <div v-for="(item_month,index_month) in DaysData" :key="index_month" class="month-out" :isToday="getIsToday(item_month.day)">
                <div class="month">{{item_month.day}}</div>
                <div class="day-out day-out0" :style="{width:dayWidth*item_month.hours.length+'px'}">
                  <template v-if="item_month.hours">
                    <div class="day" style="overflow:hidden" v-for="(item_day,index_day) in item_month.hours" :key="index_day">
                      <span>{{item_day}}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
            <div style="display:flex" v-if="selfDateType=='YYYYMMDDHH1'">
              <div v-for="(item_month,index_month) in DaysData" :key="index_month" class="month-out" :isToday="getIsToday(item_month.day)">
                <div class="month">{{item_month.day}}</div>
                <div class="day-out day-out0" :style="{width:dayWidth*item_month.hours.length+'px'}">
                  <template v-if="item_month.hours">
                    <div class="day" style="overflow:hidden" v-for="(item_day,index_day) in item_month.hours" :key="index_day">
                      <span>{{item_day}}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
            <div style="display:flex" v-if="selfDateType=='YYYYMMDD'">
              <div v-for="(item_month,index_month) in monthData" :key="index_month" class="month-out">
                <div class="month">{{item_month.month}}</div>
                <div class="day-out day-out0" :style="{width:dayWidth*item_month.dayData.length+'px'}">
                  <template v-if="item_month.dayData">
                    <div class="day" style="overflow:hidden" v-for="(item_day,index_day) in item_month.dayData" :key="index_day">
                      <span v-if="index_month!=0&&index_month!=monthData.length-1">{{index_day+1}}</span>
                      <span v-else>{{item_day}}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
            <div style="display:flex" v-if="selfDateType=='YYYYMMDD7'">
              <div v-for="(item_month,index_month) in monthData" :key="index_month" class="month-out">
                <div class="month">{{item_month.month}}</div>
                <div class="day-out day-out0" :style="{width:dayWidth*item_month.dayData.length+'px'}">
                  <template v-if="item_month.dayData">
                    <div class="day" style="overflow:hidden" v-for="(item_day,index_day) in item_month.dayData" :key="index_day">
                      <!-- <span v-if="index_month!=0&&index_month!=monthData.length-1">{{index_day+1}}</span> -->
                      <span>{{item_day}}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>

          </th>
        </tr>
      </thead>
      <tbody class="tbody" v-if="selfData.length>0||(selfHoverLineData.lineChildren&&selfHoverLineData.lineChildren.length>0&&showHoverLine)">
        <!-- //覆盖在甘特图上面的一层拖拽甘特图，用于工单页面 -->
        <div class="tbodyCover" :style="{left:fixedLeftWidth+'px'}" v-if="showHoverLine&&selfHoverLineData.lineChildren&&selfHoverLineData.lineChildren.length>0">
          <div :class="item_line.show_drag&&!item_line.disabled?'line-out ganteview-item line_hover':'line-out ganteview-item ' " :style="{zIndex:1,left:item_line.left+'px',width:item_line.width+'px',cursor:item_line.disabled?'auto': item_line.mouseDown ? 'grabbing' : 'grab',top:40*index_line+'px'}" v-for="(item_line,index_line) in selfHoverLineData.lineChildren" :key="index_line" @mouseenter="mouseenterEvent($event,item_line)" @mousemove.passive="mousmoveEvent($event,item_line)" @mouseleave="hideToast($event,item_line)" @mousedown="dragDown($event,'drag',item_line,'cover')">
            <div v-if="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='right'&&item_line.width>0" :style="{left:currentItem.left < 70?'0': currentItem.left+70>dateTableWidth?-(140-currentItem.width)+'px': '-69px',top:'4px',zIndex:10}" class="mouseDownDate mouseDownDateLeft">
              {{ currentItem.newStartDate }}
            </div>
            <div v-show="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='left'&&item_line.width>0" :style="{right:currentItem.left+currentItem.width > dateTableWidth - 70?'0':'-69px',top:'4px',zIndex:10}" class="mouseDownDate mouseDownDateRight">{{ currentItem.newEndDate }}</div>
            <div data-drag="true" v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" class="ganter_drag_hover ganter_drag_hover_cover"></div>
            <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'left',item_line)" data-drag="true" class="left-drag-line left-drag-line-cover" :style="{left:currentItem.left < 5&currentItem.uid==item_line.uid?'-3px':'-3px',background:hoverLineDragColor}"></span>
            <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'right',item_line)" data-drag="true" class="right-drag-line right-drag-line-cover" :style="{right:currentItem.left+currentItem.width > dateTableWidth &currentItem.uid==item_line.uid?'-3px':'-3px',background:hoverLineDragColor}"></span>
            <slot name="lineCover" :scopeLine="{item_line,index_line}">
            </slot>
          </div>
        </div>
        <tr v-for="(item_tr, index_tr) in selfData" :key="index_tr">
          <td v-for="(item_td,index_td) in columns" :key="index_td" v-show="!item_tr.hidden" class="content-td" :style="{left:getTdLeft(index_td)}">
            <div v-if="item_tr.children&&item_tr.children.length>0&&index_td==0" :class="item_tr.hiddenChild?'arrow arrowRight':'arrow ' " @click="setArrow(item_tr)"><i class="el-icon-arrow-down"></i></div>
            <!-- 表格的内容 -->
            <slot name="td" :scopeTr="{item_tr,index_tr}" :scopeTd="{item_td,index_td}">
              {{ item_tr[item_td.prop] }}
              <!-- 预留的内容 -->
            </slot>
          </td>
          <!-- 日期列 -->
          <td v-show="!item_tr.hidden" class="date-time-out">
            <!-- //显示年月日时分(一格子4小时) -->
            <div style="display:flex;height:100%" v-if="selfDateType=='YYYYMMDDHH4'">
              <div v-for="(item_month,index_month) in DaysData" :key="index_month" class="month-out" :style="{height: 40*(item_tr.lineChildren.length+1)+'px'}">
                <div class="day-out " :style="{width:dayWidth*item_month.hours.length+'px'}">
                  <template v-if="item_month.hours">
                    <span class="day1" v-for="(item_day,index_day) in item_month.hours" :key="index_day"></span>
                  </template>
                </div>
              </div>
              <!-- //用来占原来的位置，不随鼠标拖动而动 -->
              <div class="line-out ganteview-item" :style="{left:item_line.left+'px',width:item_line.width+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line">
                <slot name="linePosition" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- //当前显示的位置，随鼠标拖动 -->
              <div :class="item_line.show_drag&&!item_line.disabled?'line-out ganteview-item line_hover':'line-out ganteview-item ' " :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:item_line.disabled?'auto': item_line.mouseDown ? 'grabbing' : 'grab',height:item_tr.lineChildren1&&item_tr.lineChildren1.length>0?'40px':'40px',top:40*index_line+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line" @mouseenter="mouseenterEvent($event,item_line)" @mousemove.passive="mousmoveEvent($event,item_line)" @mouseleave="hideToast($event,item_line)" @mousedown="dragDown($event,'drag',item_line)">
                <div v-if="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='right'&&item_line.width>0" :style="{left:currentItem.left < 70?'0': currentItem.left+70>dateTableWidth?-(140-currentItem.width)+'px': '-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateLeft">
                  {{ currentItem.newStartDate }}
                </div>
                <div v-show="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='left'&&item_line.width>0" :style="{right:currentItem.left+currentItem.width > dateTableWidth - 70?'0':'-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateRight">{{ currentItem.newEndDate }}</div>
                <div data-drag="true" v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" class="ganter_drag_hover"></div>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'left',item_line)" data-drag="true" class="left-drag-line" :style="{left:currentItem.left < 5&currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'right',item_line)" data-drag="true" class="right-drag-line" :style="{right:currentItem.left+currentItem.width > dateTableWidth &currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <slot name="line" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- 人员排班次 -->
              <div class="line-out line-out2 ganteview-item" v-show="item_line.width>0&&item_tr.lineChildren1" :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:'pointer'}" v-for="(item_line,index_line) in item_tr.lineChildren1" :key="index_line">
                <template v-if="item_line.visible&&item_line.isBefore==1">
                  <el-popover placement="bottom" trigger="click" :visible="item_line.visible">
                    <template #reference>
                      <!-- @click="changeStarff(item_line)" -->
                      <div class="line-out2-item " v-if="item_line" :color="item_line.color" :style="{visibility:item_line.StaffId ||item_line.visible?'visible':'visible'}" :isbefore="isWorkShiftBefore(item_line)" @click="changeStarff(item_line)">
                        <div>{{item_line.WorkShiftName}}</div>
                        <div v-show="item_line.StaffId" class="line-out2-item-StaffName">：{{item_line.StaffName}}<template v-if="item_line.Memo">，</template>{{item_line.Memo}}</div>
                        <div v-show="!item_line.StaffId">
                          <el-icon class="el-icon--right">
                            <CirclePlus />
                          </el-icon>
                        </div>
                      </div>
                    </template>
                    <el-form ref="formChangeStaff" :model="formChangeStaff" label-width="50px" :rules="ruleFormChangeStaff" style="width:300px">
                      <el-row>
                        <el-col :span="24">
                          <el-form-item :label="$t('UI.人员')" prop="StaffId">
                            <el-select v-model="formChangeStaff.StaffId" filterable clearable :placeholder="$t('UI.请选择')">
                              <el-option v-for="(item, index) in StaffList" :key="index" :value="item.StaffId" :label="item.StaffName"></el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col :span="24">
                          <el-form-item :label="$t('UI.备注')" prop="Memo">
                            <el-input type="textarea" v-model="formChangeStaff.Memo" :autosize="{minRows:2}"></el-input>
                          </el-form-item>
                        </el-col>
                      </el-row>
                      <div style="text-align: right; margin: 0">
                        <el-button size="small" text @click="item_line.visible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
                        <el-button size="small" type="info" @click="saveChangeStaff(item_line)" class="dialog-footer-sure" :loading="item_line.loading">{{ $t('UI.保存') }}</el-button>
                      </div>
                    </el-form>

                  </el-popover>
                </template>
                <template v-else>
                  <el-tooltip class="box-item" effect="light" placement="top" :disabled="!item_line.Memo">
                    <div class="line-out2-item " v-if="item_line" :color="item_line.color" :style="{visibility:item_line.StaffId||item_line.visible?'visible':'visible'}" :isbefore="isWorkShiftBefore(item_line)" @click="changeStarff(item_line)">
                      <div>{{item_line.WorkShiftName}}</div>
                      <div v-show="item_line.StaffId" class="line-out2-item-StaffName">：{{item_line.StaffName}}<template v-if="item_line.Memo">，</template>{{item_line.Memo}}</div>
                      <div v-show="!item_line.StaffId">
                        <el-icon class="el-icon--right">
                          <CirclePlus />
                        </el-icon>
                      </div>
                    </div>
                    <template #content>
                      <div style="white-space: pre-wrap">{{item_line.Memo}}</div>
                    </template>
                  </el-tooltip>

                </template>

              </div>
            </div>
            <!-- //显示年月日时分(一格子1小时) -->
            <div style="display:flex;height:100%" v-if="selfDateType=='YYYYMMDDHH1'">
              <div v-for="(item_month,index_month) in DaysData" :key="index_month" class="month-out" :style="{height: 40*(item_tr.lineChildren.length+1)+'px'}">
                <div class="day-out " :style="{width:dayWidth*item_month.hours.length+'px'}">
                  <template v-if="item_month.hours">
                    <span class="day1" v-for="(item_day,index_day) in item_month.hours" :key="index_day"></span>
                  </template>
                </div>
              </div>
              <!-- //用来占原来的位置，不随鼠标拖动而动 -->
              <div class="line-out ganteview-item" :style="{left:item_line.left+'px',width:item_line.width+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line">
                <slot name="linePosition" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- //当前显示的位置，随鼠标拖动 -->
              <div :class="item_line.show_drag&&!item_line.disabled?'line-out ganteview-item line_hover':'line-out ganteview-item ' " :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:item_line.disabled?'auto': item_line.mouseDown ? 'grabbing' : 'grab',height:item_tr.lineChildren1&&item_tr.lineChildren1.length>0?'40px':'40px',top:40*index_line+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line" @mouseenter="mouseenterEvent($event,item_line)" @mousemove.passive="mousmoveEvent($event,item_line)" @mouseleave="hideToast($event,item_line)" @mousedown="dragDown($event,'drag',item_line)">
                <div v-if="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='right'&&item_line.width>0" :style="{left:currentItem.left < 70?'0': currentItem.left+70>dateTableWidth?-(140-currentItem.width)+'px': '-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateLeft">
                  {{ currentItem.newStartDate }}
                </div>
                <div v-show="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='left'&&item_line.width>0" :style="{right:currentItem.left+currentItem.width > dateTableWidth - 70?'0':'-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateRight">{{ currentItem.newEndDate }}</div>
                <div data-drag="true" v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" class="ganter_drag_hover"></div>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'left',item_line)" data-drag="true" class="left-drag-line" :style="{left:currentItem.left < 5&currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'right',item_line)" data-drag="true" class="right-drag-line" :style="{right:currentItem.left+currentItem.width > dateTableWidth &currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <slot name="line" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- 人员排班次 -->
              <div class="line-out line-out2 ganteview-item" v-show="item_line.width>0&&item_tr.lineChildren1" :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:'pointer'}" v-for="(item_line,index_line) in item_tr.lineChildren1" :key="index_line">
                <template v-if="item_line.visible&&item_line.isBefore==1">
                  <el-popover placement="bottom" trigger="click" :visible="item_line.visible">
                    <template #reference>
                      <!-- @click="changeStarff(item_line)" -->
                      <div class="line-out2-item " v-if="item_line" :color="item_line.color" :style="{visibility:item_line.StaffId ||item_line.visible?'visible':'visible'}" :isbefore="isWorkShiftBefore(item_line)" @click="changeStarff(item_line)">
                        <div>{{item_line.WorkShiftName}}</div>
                        <div v-show="item_line.StaffId">：{{item_line.StaffName}}</div>
                        <div v-show="!item_line.StaffId">
                          <el-icon class="el-icon--right">
                            <CirclePlus />
                          </el-icon>
                        </div>
                      </div>
                    </template>
                    <el-form ref="formChangeStaff" :model="formChangeStaff" label-width="50px" :rules="ruleFormChangeStaff" style="width:300px">
                      <el-row>
                        <el-col :span="24">
                          <el-form-item :label="$t('UI.人员')" prop="StaffId">
                            <el-select v-model="formChangeStaff.StaffId" filterable clearable :placeholder="$t('UI.请选择')">
                              <el-option v-for="(item, index) in StaffList" :key="index" :value="item.StaffId" :label="item.StaffName"></el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col :span="24">
                          <el-form-item :label="$t('UI.备注')" prop="Memo">
                            <el-input type="textarea" v-model="formChangeStaff.Memo" :autosize="{minRows:2}"></el-input>
                          </el-form-item>
                        </el-col>
                      </el-row>
                      <div style="text-align: right; margin: 0">
                        <el-button size="small" text @click="item_line.visible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
                        <el-button size="small" type="info" @click="saveChangeStaff(item_line)" class="dialog-footer-sure" :loading="item_line.loading">{{ $t('UI.保存') }}</el-button>
                      </div>
                    </el-form>

                  </el-popover>
                </template>
                <template v-else>
                  <el-tooltip class="box-item" effect="light" placement="top" :disabled="!item_line.Memo">
                    <div class="line-out2-item " v-if="item_line" :color="item_line.color" :style="{visibility:item_line.StaffId||item_line.visible?'visible':'visible',cursor:item_line.isBefore==-1?'default':'pointer'}" :isbefore="isWorkShiftBefore(item_line)" @click="changeStarff(item_line)">
                      <div>{{item_line.WorkShiftName}}</div>
                      <div v-show="item_line.StaffId" class="line-out2-item-StaffName">：{{item_line.StaffName}}<template v-if="item_line.Memo">，</template>{{item_line.Memo}}</div>
                      <div v-show="!item_line.StaffId">
                        <el-icon class="el-icon--right">
                          <CirclePlus />
                        </el-icon>
                      </div>
                    </div>
                    <template #content>
                      <div style="white-space: pre-wrap">{{item_line.Memo}}</div>
                    </template>
                  </el-tooltip>

                </template>

              </div>
            </div>
            <!-- 显示年月日 -->
            <div style="display:flex;height:100%" v-if="selfDateType=='YYYYMMDD'">
              <div v-for="(item_month,index_month) in monthData" :key="index_month" class="month-out" :style="{height: 40*(item_tr.lineChildren.length+1)+'px'}">
                <div class="day-out" :style="{width:dayWidth*item_month.dayData.length+'px'}">
                  <template v-if="item_month.dayData">
                    <span class="day1" v-for="(item_day,index_day) in item_month.dayData" :key="index_day"></span>
                  </template>
                </div>
              </div>
              <!-- //用来占原来的位置，不随鼠标拖动而动 -->
              <div class="line-out ganteview-item" :style="{left:item_line.left+'px',width:item_line.width+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line">
                <slot name="linePosition" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- //当前显示的位置，随鼠标拖动 -->
              <div :class="item_line.show_drag&&!item_line.disabled?'line-out ganteview-item line_hover':'line-out ganteview-item ' " :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:item_line.disabled?'auto': item_line.mouseDown ? 'grabbing' : 'grab',top:40*index_line+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line" @mouseenter="mouseenterEvent($event,item_line)" @mousemove.passive="mousmoveEvent($event,item_line)" @mouseleave="hideToast($event,item_line)" @mousedown="dragDown($event,'drag',item_line)">
                <div v-if="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='right'&&item_line.width>0" :style="{left:currentItem.left < 70?'0': currentItem.left+70>dateTableWidth?-(140-currentItem.width)+'px': '-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateLeft">
                  {{ currentItem.newStartDate }}
                </div>
                <div v-show="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='left'&&item_line.width>0" :style="{right:currentItem.left+currentItem.width > dateTableWidth - 70?'0':'-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateRight">{{ currentItem.newEndDate }}</div>
                <div data-drag="true" v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" class="ganter_drag_hover"></div>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'left',item_line)" data-drag="true" class="left-drag-line" :style="{left:currentItem.left < 5&currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'right',item_line)" data-drag="true" class="right-drag-line" :style="{right:currentItem.left+currentItem.width > dateTableWidth &currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <slot name="line" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
            </div>
            <!-- 显示年月日 间隔7天 -->
            <div style="display:flex;height:100%" v-if="selfDateType=='YYYYMMDD7'">
              <div v-for="(item_month,index_month) in monthData" :key="index_month" class="month-out" :style="{height: 40*(item_tr.lineChildren.length+1)+'px'}">
                <div class="day-out" :style="{width:dayWidth*item_month.dayData.length+'px'}">
                  <template v-if="item_month.dayData">
                    <span class="day1" v-for="(item_day,index_day) in item_month.dayData" :key="index_day"></span>
                  </template>
                </div>
              </div>
              <!-- //用来占原来的位置，不随鼠标拖动而动 -->
              <div class="line-out ganteview-item" :style="{left:item_line.left+'px',width:item_line.width+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line">
                <slot name="linePosition" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
              <!-- //当前显示的位置，随鼠标拖动 -->
              <div :class="item_line.show_drag&&!item_line.disabled?'line-out ganteview-item line_hover':'line-out ganteview-item ' " :style="{left:item_line.left+'px',width:item_line.width+'px',cursor:item_line.disabled?'auto': item_line.mouseDown ? 'grabbing' : 'grab',top:40*index_line+'px'}" v-for="(item_line,index_line) in item_tr.lineChildren" :key="index_line" @mouseenter="mouseenterEvent($event,item_line)" @mousemove.passive="mousmoveEvent($event,item_line)" @mouseleave="hideToast($event,item_line)" @mousedown="dragDown($event,'drag',item_line)">
                <div v-if="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='right'&&item_line.width>0" :style="{left:currentItem.left < 70?'0': currentItem.left+70>dateTableWidth?-(140-currentItem.width)+'px': '-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateLeft">
                  {{ currentItem.newStartDate }}
                </div>
                <div v-show="currentItem.mouseDown&&currentItem.uid==item_line.uid&&currentItem.move_type!='left'&&item_line.width>0" :style="{right:currentItem.left+currentItem.width > dateTableWidth - 70?'0':'-69px',top:index_tr!=0?'-24px':'40px',zIndex:1}" class="mouseDownDate mouseDownDateRight">{{ currentItem.newEndDate }}</div>
                <div data-drag="true" v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" class="ganter_drag_hover"></div>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'left',item_line)" data-drag="true" class="left-drag-line" :style="{left:currentItem.left < 5&currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <span v-show="item_line.show_drag&&!item_line.disabled&&item_line.width>0" @mousedown.stop="dragDown($event,'right',item_line)" data-drag="true" class="right-drag-line" :style="{right:currentItem.left+currentItem.width > dateTableWidth &currentItem.uid==item_line.uid?'-15px':'-15px',background:'#fff'}"></span>
                <slot name="line" :scopeTr="{item_tr,index_tr}" :scopeLine="{item_line,index_line}">
                </slot>
              </div>
            </div>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <div :style="{textAlign:'center',fontSize:'12px',color:'#999',lineHeight:'50px',width:mainTableWidth+'px'}">{{ $t('UI.暂无数据') }}</div>

      </tbody>
    </table>

  </div>
</template>

<script>
import bus from "../../assets/js/bus";
export default {
  name: 'VueTestFdGantt',
  props: {
    StaffList: {
      default: []
    },
    lineHeight: {
      default: 28, // 甘特图条的高度，默认28
    },
    dayWidth: {
      default: 60, // 日期格子的宽度
    },
    tdHeight: {
      default: 40, // 行的高度
    },
    // gantt数据
    data: {
      type: Array,
      default: () => {
        return [];
      },
    },
    //列
    columns: {
      type: Array,
      default: () => {
        return [];
      },
    },

    // 开始日期
    startDate: {
      type: [String, Object],
      required: true,
    },
    // 结束时间
    endDate: {
      type: [String, Object],
      required: true,
    },
    // 日期类型
    dateType: {
      type: Number,
      default: 1,//默认显示YYYYMMDD 年月日
    },
    //表头颜色
    thBackColor: {
      default: "#f2f5fc",
    },
    //覆盖在甘特图上面的一层可拖动的涂层，用于工单页面/数据格式如下：
    // hoverLine: {
    //     lineChildren: [
    //       {
    //         startDate: "2023-03-07 00:00:00",
    //         endDate: "2023-03-09 00:00:00",
    //         left: 60,
    //         width: 120,
    //         disabled: false,//可以拖动
    //       }
    //     ]
    //   }
    hoverLine: {
      default: {
        lineChildren: []
      }
    },
    //覆盖层拖动的时候，左右两侧手柄的背景色
    hoverLineDragColor: {
      default: '#fff'
    },
    //是否显示覆盖层
    showHoverLine: {
      default: false
    }
  },
  data() {
    return {
      suffix: 'WOM.WorkOrderScheduling.',
      isDragCover: false,//拖动的是覆盖层还是表格的甘特图
      monthData: [],//日期显示年月日的时候，表头的数据
      DaysData: [],//日期显示年月日时分的时候，表头的数据
      currentItem: { mouseDown: false },
      dateTableWidth: 0,
      dateType0: this.dateType,
      DateTypeList: ['YYYYMMDDHH4', 'YYYYMMDD', 'YYYYMMDD7', 'YYYYMMDDHH1'],//// YYYYMMDDHH4 年月日时间（一格子4小时）;YYYYMMDD 年月日（1格子一天）;YYYYMMDD7 每7天一个格子；YYYYMMDDHH1 年月日时间（一格子1小时）

      formChangeStaff: {},
      ruleFormChangeStaff: {
        StaffId: [
          { required: false, message: this.$t('UI.请选择人员'), trigger: "change" }
        ]
      },
    };
  },
  computed: {
    selfDateType() {
      return this.DateTypeList[this.dateType0]
    },
    fixedLeftWidth() {//左边固定列的宽度
      let n = 0
      this.columns.forEach(a => {
        n = n + 2 + a.width
      })

      return n
    },
    mainTableWidth() {
      let n = 0
      this.columns.forEach(a => {
        n = n + 1 + a.width
      })

      return n + this.dateTableWidth + 1 + 10 //10 滚动条宽度
    },
    dayWidthPx() {
      return this.dayWidth + 'px'
    },
    tdHeightPx() {
      return this.tdHeight + 'px'
    },
    lineHeightPx() {
      return this.lineHeight + 'px'
    },
    selfStartDate() {
      if (!this.startDate) {
        return
      }
      if (this.startDate.split(" ").length > 1 && this.selfDateType == 'YYYYMMDDHH1') {//传入了时分秒
        return this.$moment(this.startDate).format('YYYY-MM-DD HH:00:00')
      } else {
        return this.$moment(this.startDate).format('YYYY-MM-DD 00:00:00')
      }
    },
    selfEndDate() {
      if (!this.endDate) {
        return
      }
      if (this.endDate.split(" ").length > 1 && this.selfDateType == 'YYYYMMDDHH1') {//传入了时分秒
        return this.$moment(this.endDate).add(1, "hours").format("YYYY-MM-DD HH:00:00");
      } else {
        return this.$moment(this.endDate).format('YYYY-MM-DD 23:59:59')
      }
    },
    selfHoverLineData() {
      let _data = this.hoverLine
      if (this.selfDateType == 'YYYYMMDD') {
        this.setDataHoverLine1(_data)
      } else if (this.selfDateType == 'YYYYMMDDHH4') {
        this.setDataHoverLine2(_data)
      } else if (this.selfDateType == 'YYYYMMDD7') {
        this.setDataHoverLine3(_data)
      } else if (this.selfDateType == 'YYYYMMDDHH1') {
        this.setDataHoverLine4(_data)
      }
      return _data;
    },
    // 数据
    selfData() {
      let _data = this.data || [];
      if (this.selfDateType == 'YYYYMMDD') {
        this.setData1(_data)
      } else if (this.selfDateType == 'YYYYMMDDHH4') {
        this.setData2(_data)
      } else if (this.selfDateType == 'YYYYMMDD7') {
        this.setData3(_data)
      } else if (this.selfDateType == 'YYYYMMDDHH1') {
        this.setData4(_data)
      }
      this.$emit('updateData', _data)
      return _data;
    },
    // getDataTimeOutWidth() {
    //   if (this.dateType == 'YYYYMMDD') {
    //     let n = 0
    //     this.monthData.forEach(item1 => {
    //       n = n + item1.dayData.length
    //     })
    //     return this.dayWidth * n + 'px'
    //   } else if (this.dateType == 'YYYYMMDDHH4') {
    //     let n = 0
    //     this.DaysData.forEach(item1 => {
    //       n = n + item1.hours.length
    //     })
    //     return this.dayWidth * n + 'px'
    //   } else {
    //     return '100px'
    //   }
    // },

  },
  watch: {
    selfStartDate() {
      this.setMonthBetween()
    },
    selfEndDate() {
      this.setMonthBetween()
    }
  },
  mounted() {
    this.setMonthBetween()
  },

  methods: {
    getIsToday(day) {
      let today = this.$moment().format("YYYY-MM-DD")
      if (day == today) {
        return true
      }
    },
    changeStarff(item) {
      if (this.DisabledBtn(this.suffix + 'Edit')) {
        return
      }
      this.selfData.forEach(item => {
        item.lineChildren1.forEach(item2 => {
          item2.visible = false
        })
      })
      item.visible = true
      let date1 = new Date(item.workShiftDate1) > new Date(this.$moment(item.StartDateTime).format("YYYY-MM-DD HH:mm:ss")) ? item.workShiftDate1 : this.$moment(item.StartDateTime).format("YYYY-MM-DD HH:mm:ss")
      let date2 = new Date(item.workShiftDate2) < new Date(this.$moment(item.EndDateTime).format("YYYY-MM-DD HH:mm:ss")) ? item.workShiftDate2 : this.$moment(item.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
      this.formChangeStaff = {
        StaffWorkScheduleId: item.StaffWorkScheduleId,
        workShiftId: item.WorkShiftId,
        workDate: this.$moment(item.StartDateTime).format("YYYY-MM-DD"),
        beginDateTime: date1,
        endDateTime: date2,
        Memo: item.Memo,
        staffWorkScheduleEquipment: [{
          equipmentId: item.EquipmentId,
        }],
        StaffId: item.StaffId ? item.StaffId : undefined,
      }
      // this.$emit("changeStarff", item)
    },

    saveChangeStaff(item) {
      this.$refs["formChangeStaff"].validate(valid => {
        if (valid) {
          item.loading = true
          this.formChangeStaff.staffWorkScheduleEquipment[0].memo = this.formChangeStaff.Memo ? this.formChangeStaff.Memo : ""
          this.formChangeStaff.StaffId = this.formChangeStaff.StaffId ? this.formChangeStaff.StaffId : 0
          let arr = this.formChangeStaff
          let url = this.formChangeStaff.StaffWorkScheduleId ? "/api/staffWorkSchedule/update" : "/api/staffWorkSchedule/create"
          this.$http.post(url, JSON.stringify(arr)).then(res => {
            item.visible = false
            item.loading = false
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.$bus.$emit("update-scheduling");
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    isWorkShiftBefore(item) {
      let current = this.$moment().format("YYYY-MM-DD HH:mm:ss")
      let start = this.$moment(item.workShiftDate2).format("YYYY-MM-DD HH:mm:ss")//当前时间与班次的结束时间比较
      let diff = this.$moment(start).diff(current, "minute")
      if (diff > 0) {
        item.isBefore = 1
        return 1
      } else {
        item.isBefore = -1
        return -1
      }
    },
    setGantType(n) {
      this.dateType0 = n
      this.setMonthBetween()
      this.$nextTick(function () {
        this.$refs['mainTableGantt'].scrollLeft = 0
      })
    },
    //放大
    zoomLarge() {
      this.dateType0 = this.dateType0 <= 0 ? 0 : this.dateType0 - 1
      this.setMonthBetween()
      this.$nextTick(function () {
        this.$refs['mainTableGantt'].scrollLeft = 0
      })
    },
    //缩小
    zoomSmall() {
      this.dateType0 = this.dateType0 >= this.DateTypeList.length - 1 ? this.DateTypeList.length - 1 : this.dateType0 + 1
      this.setMonthBetween()
      this.$nextTick(function () {
        this.$refs['mainTableGantt'].scrollLeft = 0
      })

    },
    getThLeft(index) {
      let left = 0
      if (this.$refs['mainTableGantt']) {
        let content_th = this.$refs['mainTableGantt'].querySelectorAll('.content-th')
        if (content_th.length > 0 && index != 0) {
          for (let i = 0; i < index; i++) {
            left = left + content_th[i].offsetWidth
          }

        }
      }
      return left + 'px'
    },
    getTdLeft(index) {
      let left = 0
      if (this.$refs['mainTableGantt']) {
        this.columns.forEach((a, i) => {
          if (i < index) {
            left = left + a.width + 2
          }
        })
        // let content_td = this.$refs['mainTableGantt'].querySelectorAll('.content-td')
        // if (content_td.length > 0 && index != 0) {
        //   for (let i = 0; i < index; i++) {
        //     left = left + content_td[i].offsetWidth
        //   }
        // }
      }
      return left + 'px'
    },
    setMonthBetween() {
      if (this.selfDateType == 'YYYYMMDD') {
        this.getMonthBetween()
      } else if (this.selfDateType == 'YYYYMMDDHH4') {
        this.getMonthBetween2()

      } else if (this.selfDateType == 'YYYYMMDD7') {
        this.getMonthBetween3()
      } else if (this.selfDateType == 'YYYYMMDDHH1') {
        this.getMonthBetween4()

      }
    },
    //禁掉浏览器的右键菜单
    doNothing() {
      window.event.returnValue = false;
      return false;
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
    //表头为年月日的时候，计算覆盖层的宽度和位置
    setDataHoverLine1(data) {
      if (this.monthData.length > 0 && data.lineChildren.length > 0) {
        let dateStart = this.$moment(this.monthData[0].month + '-' + this.monthData[0].dayData[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.monthData[this.monthData.length - 1].month + '-' + this.monthData[this.monthData.length - 1].dayData[this.monthData[this.monthData.length - 1].dayData.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren = data.lineChildren ? data.lineChildren : []
        data.lineChildren.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (24 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (24 * 60 * 60 * 1000) * this.dayWidth// 24*60*60*1000  是一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
    },
    //表头为年月日的时候，计算条形的宽度和位置
    setData1(data) {
      if (this.monthData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.monthData[0].month + '-' + this.monthData[0].dayData[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.monthData[this.monthData.length - 1].month + '-' + this.monthData[this.monthData.length - 1].dayData[this.monthData[this.monthData.length - 1].dayData.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren = item0.lineChildren ? item0.lineChildren : []
          item0.lineChildren.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }
            let width = (caculateItemEnd - itemStart) / (24 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (24 * 60 * 60 * 1000) * this.dayWidth// 24*60*60*1000  是一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })
        })
      }
    },
    //表头为年月日时分的时候，计算覆盖层的宽度和位置
    setDataHoverLine2(data) {
      if (this.DaysData.length > 0 && data.lineChildren.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren = data.lineChildren ? data.lineChildren : []
        data.lineChildren.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (4 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (4 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
      if (this.DaysData.length > 0 && data.lineChildren1 && data.lineChildren1.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren1 = data.lineChildren1 ? data.lineChildren1 : []
        data.lineChildren1.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (4 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (4 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
    },
    //表头为年月日，间隔7天的时候，计算覆盖层的宽度和位置
    setDataHoverLine3(data) {
      if (this.monthData.length > 0 && data.lineChildren.length > 0) {
        let dateStart = this.$moment(this.monthData[0].month + '-' + this.monthData[0].dayData[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.monthData[this.monthData.length - 1].month + '-' + this.monthData[this.monthData.length - 1].dayData[this.monthData[this.monthData.length - 1].dayData.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren = data.lineChildren ? data.lineChildren : []
        data.lineChildren.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth// 24*60*60*1000  是一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }

      if (this.monthData.length > 0 && data.lineChildren1.length > 0) {
        let dateStart = this.$moment(this.monthData[0].month + '-' + this.monthData[0].dayData[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.monthData[this.monthData.length - 1].month + '-' + this.monthData[this.monthData.length - 1].dayData[this.monthData[this.monthData.length - 1].dayData.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren1 = data.lineChildren1 ? data.lineChildren1 : []
        data.lineChildren1.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth// 24*60*60*1000  是一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
    },

    //表头为年月日时分的时候，计算覆盖层的宽度和位置
    setDataHoverLine4(data) {
      if (this.DaysData.length > 0 && data.lineChildren.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD HH:mm:ss')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren = data.lineChildren ? data.lineChildren : []
        data.lineChildren.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (1 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (1 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
      if (this.DaysData.length > 0 && data.lineChildren1 && data.lineChildren1.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD HH:mm:ss')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.lineChildren1 = data.lineChildren1 ? data.lineChildren1 : []
        data.lineChildren1.forEach(item => {
          let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
          let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
          let caculateItemEnd = itemEnd
          if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
            item.width = 0
            item.left = 0
            return
          }
          if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
            caculateItemEnd = timeEnd
          }
          let width = (caculateItemEnd - itemStart) / (1 * 60 * 60 * 1000) * this.dayWidth//条的长度
          let left = (itemStart - timeStart) / (1 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
          item.left = left
          item.width = width
          item.uid = this.guid()
        })
      }
    },
    //表头为年月日时分的时候，计算条形的宽度和位置
    setData2(data) {
      if (this.DaysData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren = item0.lineChildren ? item0.lineChildren : []
          item0.lineChildren.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }
            let width = (caculateItemEnd - itemStart) / (4 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (4 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })
        })
      }
      if (this.DaysData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren1 = item0.lineChildren1 ? item0.lineChildren1 : []
          item0.lineChildren1.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }
            let width = (caculateItemEnd - itemStart) / (4 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (4 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })
        })
      }


    },
    ////滚动到当天
    scrollToToday() {
      this.$nextTick(function () {
        let daysDiff = this.$moment().diff(this.$moment(this.DaysData[0].day), "days")
        if (daysDiff >= 0) {
          let width = 0
          if (this.selfDateType == 'YYYYMMDD') {
            width = this.dayWidth
          } else if (this.selfDateType == 'YYYYMMDDHH4') {
            width = this.dayWidth * (24 / 4)
          } else if (this.selfDateType == 'YYYYMMDD7') {
            width = this.dayWidth / 7
          } else if (this.selfDateType == 'YYYYMMDDHH1') {
            width = this.dayWidth * (24 / 1)
          }
          this.$refs.mainTableGantt.scrollLeft = width * daysDiff
        } else {
          this.$refs.mainTableGantt.scrollLeft = 0
        }
      })
    },
    //表头为年月日，间隔7天的时候，计算条形的宽度和位置
    setData3(data) {
      if (this.monthData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.monthData[0].month + '-' + this.monthData[0].dayData[0]).format('YYYY-MM-DD 00:00:00')
        let dateEnd = this.$moment(this.monthData[this.monthData.length - 1].month + '-' + this.monthData[this.monthData.length - 1].dayData[this.monthData[this.monthData.length - 1].dayData.length - 1]).format('YYYY-MM-DD 23:59:59')
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren = item0.lineChildren ? item0.lineChildren : []
          item0.lineChildren.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }
            let width = (caculateItemEnd - itemStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (24 * 7 * 60 * 60 * 1000) * this.dayWidth// 24*7*60*60*1000  是一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })
        })
      }


    },

    //表头为年月日时分的时候，计算条形的宽度和位置
    setData4(data) {
      if (this.DaysData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD HH:mm:ss')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD HH:mm:ss')
        dateEnd = this.$moment(dateEnd).add(1, "hours").format("YYYY-MM-DD HH:mm:ss");
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren = item0.lineChildren ? item0.lineChildren : []
          item0.lineChildren.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }

            let width = (caculateItemEnd - itemStart) / (1 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (1 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })

        })
      }

      if (this.DaysData.length > 0 && data.length > 0) {
        let dateStart = this.$moment(this.DaysData[0].day + ' ' + this.DaysData[0].hours[0]).format('YYYY-MM-DD HH:mm:ss')
        let dateEnd = this.$moment(this.DaysData[this.DaysData.length - 1].day + ' ' + this.DaysData[this.DaysData.length - 1].hours[this.DaysData[this.DaysData.length - 1].hours.length - 1]).format('YYYY-MM-DD HH:mm:ss')
        dateEnd = this.$moment(dateEnd).add(1, "hours").format("YYYY-MM-DD HH:mm:ss");
        let timeStart = new Date(dateStart).getTime();//表头日期的起始时间戳
        let timeEnd = new Date(dateEnd).getTime();//表头日期的结束时间戳
        data.forEach(item0 => {
          item0.lineChildren1 = item0.lineChildren1 ? item0.lineChildren1 : []
          item0.lineChildren1.forEach(item => {
            let itemStart = new Date(item.startDate).getTime();//每一条数据的起始时间戳
            let itemEnd = new Date(item.endDate).getTime();//每一条数据的起始时间戳
            let caculateItemEnd = itemEnd
            if (itemEnd < timeStart || itemStart > timeEnd) {//超出范围的不显示
              item.width = 0
              item.left = 0
              return
            }
            if (itemEnd > timeEnd) {//结束时间超出最大范围的,开始时间在范围内
              caculateItemEnd = timeEnd
            }
            let width = (caculateItemEnd - itemStart) / (1 * 60 * 60 * 1000) * this.dayWidth//条的长度
            let left = (itemStart - timeStart) / (1 * 60 * 60 * 1000) * this.dayWidth// 4*60*60*1000 是 一格的时间戳
            item.left = left
            item.width = width
            item.uid = this.guid()
          })

        })
      }

    },
    //点击收缩父级
    setArrow(item) {
      let bool = item.hiddenChild ? false : true
      item.hiddenChild = bool
      let PId = item.id
      this.selfData.forEach(item => {
        if (item.PId == PId) {
          item.hidden = bool
        }
      })
    },
    //设置甘特图时间显示 年月日
    getMonthBetween() { //传入的格式YYYY-MM
      let start = this.selfStartDate
      let end = this.selfEndDate
      let result = {};
      let s = start.split("-");
      let e = end.split("-");
      let minyear = new Date();
      let maxyear = new Date();
      minyear.setFullYear(s[0]); //开始年
      maxyear.setFullYear(e[0]); //结束年
      let curryear = minyear;
      while (curryear <= maxyear) {
        let year = curryear.getFullYear();
        result[year] = [];
        curryear.setFullYear(year + 1);
      }
      let min = new Date();
      let max = new Date();
      min.setFullYear(s[0], s[1] * 1 - 1, 1); //开始月
      max.setFullYear(e[0], e[1] * 1 - 1, 1); //结束月
      var curr = min;
      let array = []
      let temmonth = ""
      while (curr <= max) {
        let month = curr.getMonth();
        if (month + 1 < 10) {
          temmonth = "0" + (month + 1);
        } else {
          temmonth = month + 1
        }
        let object_ = {
          month: this.$moment(curr).format('YYYY') + '-' + temmonth,
          dayData: []
        }
        array.push(object_)
        result[this.$moment(curr).format('YYYY')].push(temmonth)
        curr.setMonth(month + 1);
      }
      array.forEach(item => {
        let days = this.$moment(item.month, "YYYY-MM").daysInMonth()
        item.dayData.length = days
      })
      if (array.length >= 2) { //选择的起始和结束月份跨度大于等于2个月
        let start_day0 = parseInt(start.split("-")[2])
        let start_days = this.$moment(array[0].month, "YYYY-MM").daysInMonth()
        let start_arr = []
        for (let i = start_day0; i <= start_days; i++) {
          start_arr.push(i)
        }

        let end_day0 = parseInt(end.split("-")[2])
        let end_arr = []
        for (let i = 1; i <= end_day0; i++) {
          end_arr.push(i)
        }
        array[0].dayData = start_arr
        array[array.length - 1].dayData = end_arr
      } else if (array.length > 0) { //起始月份和结束月份是同一个月
        let start_day0 = parseInt(start.split("-")[2])
        let end_day0 = parseInt(end.split("-")[2])
        let S_E_arr = []
        for (let i = start_day0; i <= end_day0; i++) {
          S_E_arr.push(i)
        }
        array[0].dayData = S_E_arr
      }
      let num = 0
      array.forEach(item => {
        num = num + item.dayData.length
      })
      this.monthData = array

      let n = 0
      this.monthData.forEach(item1 => {
        n = n + item1.dayData.length
      })
      this.dateTableWidth = this.dayWidth * n
    },

    //设置甘特图时间显示 年月日时分
    getMonthBetween2() {
      let start = this.selfStartDate
      let end = this.selfEndDate
      let daysList = [];
      let SDate = this.$moment(start);
      let EDate = this.$moment(end);
      daysList.push(SDate.format("YYYY-MM-DD"));
      while (SDate.add(1, "days").isBefore(EDate)) {  // 注意这里add方法处理后SDate对象已经改变。
        daysList.push(SDate.format("YYYY-MM-DD"));
      }
      // daysList.push(EDate.format("YYYY-MM-DD"));
      let arr = []
      daysList.forEach(d => {
        arr.push({
          day: d,
          hours: ['0:00', '4:00', '8:00', '12:00', '16:00', '20:00']
        })
      })
      this.DaysData = arr

      let n = 0
      this.DaysData.forEach(item1 => {
        n = n + item1.hours.length
      })
      this.dateTableWidth = this.dayWidth * n
    },
    //设置甘特图时间显示 年月日时分
    getMonthBetween4() {
      let start = this.$moment(this.selfStartDate).format("YYYY-MM-DD")
      let end = this.$moment(this.selfEndDate).format("YYYY-MM-DD")
      let daysList = [];
      let SDate = this.$moment(start);
      let EDate = this.$moment(end);
      if (start != end) {
        daysList.push(SDate.format("YYYY-MM-DD"));
        while (SDate.add(1, "days").isBefore(EDate)) {  // 注意这里add方法处理后SDate对象已经改变。
          daysList.push(SDate.format("YYYY-MM-DD"));
        }
        daysList.push(EDate.format("YYYY-MM-DD"));

      } else {

        daysList.push(EDate.format("YYYY-MM-DD"));
      }
      // daysList.push(EDate.format("YYYY-MM-DD"));
      let arr = []
      daysList.forEach(d => {
        let hours = []
        let allHours = ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']
        if (d == this.$moment(this.selfStartDate).format("YYYY-MM-DD") && d == this.$moment(this.selfEndDate).format("YYYY-MM-DD")) {
          let startHour = parseInt(this.$moment(this.selfStartDate).format("HH"))
          let endHour = parseInt(this.$moment(this.selfEndDate).format("HH"))
          hours = allHours.slice(startHour, endHour)
        } else if (d == this.$moment(this.selfStartDate).format("YYYY-MM-DD")) {
          let hour = parseInt(this.$moment(this.selfStartDate).format("HH"))
          hours = allHours.slice(hour, allHours.length)
        } else if (d == this.$moment(this.selfEndDate).format("YYYY-MM-DD")) {
          let hour = parseInt(this.$moment(this.selfEndDate).format("HH"))
          hours = allHours.slice(0, hour)
        } else {
          hours = allHours
        }
        arr.push({
          day: d,
          hours: hours
        })
      })
      this.DaysData = arr
      let n = 0
      this.DaysData.forEach(item1 => {
        n = n + item1.hours.length
      })
      this.dateTableWidth = this.dayWidth * n
    },
    //设置甘特图时间显示 年月日,间隔7天
    getMonthBetween3() { //传入的格式YYYY-MM
      let durationDay = 7//间隔7天
      let start0 = this.$moment(this.selfStartDate)
      let end0 = this.$moment(this.selfEndDate)
      let start1 = this.$moment(this.selfStartDate)
      let end1 = this.$moment(this.selfEndDate).add((durationDay - 1), 'days')
      let allYearMonth = []//两个日期之间所有的月份
      let allYearMonthDay = []//两个日期之间所有的日期，间隔durationDay天
      while (end0 >= start0 || this.$moment(start0).format('M') === this.$moment(end0).format('M')) {
        allYearMonth.push(this.$moment(start0).format('YYYY-MM'));
        start0.add(1, 'month');
      }
      while (end1 > start1) {
        allYearMonthDay.push(this.$moment(start1).format('YYYY-MM-DD'));
        start1.add(durationDay, 'days');
      }
      let arr0 = []
      allYearMonth.forEach(item => {
        let days = allYearMonthDay.filter(a => {
          return this.$moment(a).format('YYYY-MM') == item
        })
        days.forEach((aa, i) => {
          days[i] = this.$moment(aa).format('DD')
        })
        let obj = {
          month: item,
          dayData: days
        }
        arr0.push(obj)
      })
      this.monthData = arr0
      let n = 0
      this.monthData.forEach(item1 => {
        n = n + item1.dayData.length
      })
      this.dateTableWidth = this.dayWidth * n
    },
    mousmoveEvent(e, item) {
      this.$emit('lineMouseMove', e, item)
    },
    mouseenterEvent(e, item) {
      item.show_drag = true
      this.$emit('lineMouseEnter', e, item)
    },
    hideToast(e, item) {
      if (!this.currentItem.mouseDown) {
        this.$emit('lineMouseLeave', e, item)
        item.show_drag = false
      }
    },
    // 点击了准备拖动
    dragDown(e, type, item, iscover) {
      if (item.disabled || e.button != 0) {//e.button=0 左键，e.button=1 滚轮，e.button=2 右键
        return
      }
      if (iscover == 'cover') {
        this.isDragCover = true
      } else {
        this.isDragCover = false
      }
      item.mouseDown = true;
      item.startX = e.clientX;
      item.move_type = type;
      item.start_width = item.width;
      item.start_left = item.left;
      item.newStartDate = item.startDate
      item.newEndDate = item.endDate
      this.currentItem = item
      document.addEventListener('mousemove', this.doc_move, { passive: false })
      document.addEventListener('mouseup', this.doc_up, { passive: false })
      this.$emit('lineMouseDown', e, item)

    },

    // 拖动时间
    doc_move(e) {
      if (this.currentItem.mouseDown) {
        let maxLength;
        if (this.selfDateType == 'YYYYMMDD') {
          maxLength = (this.$moment(this.selfEndDate).diff(this.$moment(this.selfStartDate), 'days') + 1) * this.dayWidth
        } else if (this.selfDateType == 'YYYYMMDDHH4') {
          maxLength = (this.$moment(this.selfEndDate).diff(this.$moment(this.selfStartDate), 'hours') + 1) / 4 * this.dayWidth

        } else if (this.selfDateType == 'YYYYMMDD7') {
          maxLength = Math.ceil((this.$moment(this.selfEndDate).diff(this.$moment(this.selfStartDate), 'days') + 7) / 7) * this.dayWidth
        } else if (this.selfDateType == 'YYYYMMDDHH1') {
          maxLength = (this.$moment(this.selfEndDate).diff(this.$moment(this.selfStartDate), 'hours') + 1) / 1 * this.dayWidth

        }
        let move_mode_width = 0, // 宽度基值
          move_mode_left = 0; // left基值
        move_mode_width = e.clientX - this.currentItem.startX;
        move_mode_left = this.currentItem.startX - e.clientX
        let n = this.selfDateType == 'YYYYMMDD' ? 24 : this.selfDateType == 'YYYYMMDDHH4' ? 4 : this.selfDateType == 'YYYYMMDDHH1' ? 1 : this.selfDateType == 'YYYYMMDD7' ? 7 * 24 : 1//一个格子代码的小时数
        if (this.currentItem.move_type == 'left') {//向左拉时间
          document.body.style.cursor = 'e-resize';
          if (this.currentItem.start_width - move_mode_width <= 0) {
            return
          }

          this.currentItem.left = this.currentItem.start_left - move_mode_left > 0 ? this.currentItem.start_left - move_mode_left : 0

          if (this.currentItem.start_left - move_mode_left > 0) {
            this.currentItem.width = this.currentItem.start_width - move_mode_width
          }
          this.currentItem.newStartDate = this.$moment(this.selfStartDate).add(((this.currentItem.left) / this.dayWidth * n * 60), "minutes").format("YYYY-MM-DD HH:mm:ss")
          this.currentItem.newEndDate = this.currentItem.endDate
        } else if (this.currentItem.move_type == 'right') {//向右拉时间
          document.body.style.cursor = 'e-resize';
          if (this.currentItem.start_width + move_mode_width <= 0) {
            return
          }
          this.currentItem.width = this.currentItem.start_width + move_mode_width

          if (this.currentItem.width + this.currentItem.left > maxLength) {
            this.currentItem.width = maxLength - this.currentItem.left
          }
          if (this.currentItem.width + this.currentItem.left < 0) {
            this.currentItem.width = 0 - this.currentItem.left
          }
          ////
          this.currentItem.newStartDate = this.currentItem.startDate
          this.currentItem.newEndDate = this.$moment(this.selfStartDate).add(((this.currentItem.left + this.currentItem.width) / this.dayWidth * n * 60), "minutes").format("YYYY-MM-DD HH:mm:ss")

        } else if (this.currentItem.move_type == 'drag') {//拖动
          document.body.style.cursor = 'grabbing';
          this.currentItem.left = this.currentItem.start_left - move_mode_left
          this.currentItem.newStartDate = this.$moment(this.selfStartDate).add(((this.currentItem.left) / this.dayWidth * n * 60), "minutes").format("YYYY-MM-DD HH:mm:ss")
          let durationSeconds = this.$moment(this.currentItem.endDate).diff(this.$moment(this.currentItem.startDate), 'seconds')
          this.currentItem.newEndDate = this.$moment(this.currentItem.newStartDate).add(durationSeconds, "seconds").format("YYYY-MM-DD HH:mm:ss")
          let caculateItemEnd = this.currentItem.newEndDate < this.selfEndDate ? this.currentItem.newEndDate : this.selfEndDate
          let width = this.$moment(caculateItemEnd).diff(this.$moment(this.currentItem.newStartDate), 'seconds') / (n * 60 * 60) * this.dayWidth//条的长度
          // let width = this.$moment(this.currentItem.newEndDate).diff(this.$moment(this.currentItem.newStartDate), 'seconds') / (n * 60 * 60) * this.dayWidth//条的长度
          this.currentItem.width = width > 0 ? width : 0
        }
        if (this.currentItem.newEndDate.split(" ")[1] == '00:00:00') {
          this.currentItem.newEndDate = this.$moment(this.currentItem.newEndDate).subtract(1, "days").format('YYYY-MM-DD 23:59:59')
        }
      }
      document.addEventListener('mouseup', this.doc_up, { passive: false })
    },
    doc_up(e) {
      this.currentItem.mouseDown = false;
      this.currentItem.show_drag = false
      document.removeEventListener('mousemove', this.doc_move, false);
      document.removeEventListener('mouseup', this.doc_up, false);
      this.$emit('lineMouseUp', e, this.currentItem, this.isDragCover)
      document.body.style.cursor = null;
      // let n = this.dateType == 'YYYYMMDD' ? 24 : 4
      // this.currentItem.newStartDate = this.$moment(this.selfStartDate).add(((this.currentItem.left) / this.dayWidth * n * 60), "minutes").format("YYYY-MM-DD HH:mm:ss")
      // this.currentItem.newEndDate = this.$moment(this.selfStartDate).add(((this.currentItem.left + this.currentItem.width) / this.dayWidth * n * 60), "minutes").format("YYYY-MM-DD HH:mm:ss")
      // if (this.currentItem.newEndDate.split(" ")[1] == '00:00:00') {
      //   this.currentItem.newEndDate = this.$moment(this.currentItem.newEndDate).subtract(1, "days").format('YYYY-MM-DD 23:59:59')
      // }
      if (this.currentItem.newStartDate == this.currentItem.startDate && this.currentItem.newEndDate == this.currentItem.endDate) {
        return
      }
      this.$confirm(this.$t('UI.确定修改开始时间为') + this.currentItem.newStartDate + this.$t('UI.,结束时间为') + this.currentItem.newEndDate + this.$t('UI.吗？'), this.$t('UI.提示'), { confirmButtonText: this.$t('UI.确定'), cancelButtonText: this.$t('UI.取消'), type: 'warning' }).then(() => {
        let start = this.currentItem.startDate
        let end = this.currentItem.endDate
        this.currentItem.startDate = this.currentItem.newStartDate
        this.currentItem.endDate = this.currentItem.newEndDate
        let itemTR, itemIndex
        this.selfData.forEach((s, indexs) => {
          s.lineChildren.forEach(l => {
            if (l.uid == this.currentItem.uid) {
              itemTR = s
              itemIndex = indexs
            }
          })
        })
        this.currentItem.item_tr = itemTR//移动的这一行的数据
        this.currentItem.index_tr = itemIndex//移动的是第几行
        this.$emit('changeGantDate', this.currentItem, this.isDragCover, val => {
          if (!val) {
            this.currentItem.newStartDate = start
            this.currentItem.newEndDate = end
            this.currentItem.startDate = start
            this.currentItem.endDate = end
            this.currentItem.left = this.currentItem.start_left
            this.currentItem.width = this.currentItem.start_width
          }
        })
      }).catch(() => {
        this.currentItem.newStartDate = this.currentItem.startDate
        this.currentItem.newEndDate = this.currentItem.endDate
        this.currentItem.left = this.currentItem.start_left
        this.currentItem.width = this.currentItem.start_width
      })
    }
  },

}
</script>

<style scoped lang="less">
@borderColorDate: #c2c2c2; //日期表格的线
@borderColorHor: #e8e8e8; //表格边框的颜色-横向的线
@borderColorVer: #f0f0f0; //表格边框的颜色-纵向的线
@fixedBackColor: #fff; //固定列的背景色
@tdHeight: var(--tdHeight); //行高
@thHeight: 56px; //表头行高，
@dayWidth: var(--dayWidth); //日期每一列的宽度
@lineHeight: var(--lineHeight); //甘特图条的高度
@thBackColor: var(--thBackColor); //表头的背景色
.main-table1 {
  overflow: hidden !important;
}
.main-table {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  width: 100%;
  overflow: auto;
  max-width: 100%;
  max-height: 100%; /* 设置固定高度 */

  td,
  th {
    /* 设置td,th宽度高度 */
    border-bottom: 1px solid @borderColorHor;
    border-right: 1px solid @borderColorVer;
    border-left: 1px solid @borderColorVer;
    // min-width: 50px;
    height: @tdHeight;
    font-size: 12px;
  }
  td {
    padding: 0 10px;
    box-sizing: border-box;
  }
  th {
    height: @thHeight;
    background-color: @thBackColor;
    border-top: 1px solid @borderColorHor;
    z-index: 2;
  }
  table {
    table-layout: fixed;
    width: 100%;
  }
  .tbody {
    position: relative;
  }
  // td:first-child,
  // th:first-child {
  //   position: sticky;
  //   left: 0;
  //   z-index: 1;
  //   background-color: @fixedBackColor;
  //   border-left: 1px solid @borderColorVer;
  // }
  .content-th,
  .content-td {
    position: sticky;
    // left: 0; /* 固定在左侧 */
  }
  .content-th {
    z-index: 3;
  }
  .content-td {
    z-index: 2;
    background-color: @fixedBackColor;
    text-align: center;
  }
  thead tr th {
    position: sticky;
    top: 0; /* 列首永远固定在头部  */
  }
  th {
    background-color: @thBackColor;
  }
  .arrow {
    position: relative;
    float: left;
    width: 20px;
    height: 20px;
    cursor: pointer;
    text-align: center;
  }
  .arrowRight {
    transform: rotate(-90deg);
  }
  .date-time-out {
    position: relative;
    padding: 0;
    // overflow: hidden;
  }
  .month-out {
    float: left;
    .day-out {
      border-right: none;
      height: 100%;
    }
    .day-out0 {
      height: calc(@thHeight / 2);
      .day:nth-last-child(1) {
        border-right: 1px solid @borderColorDate;
      }
    }
    // &[isToday="true"] {
    //   background-color: #dadbdd;
    // }
  }
  .month {
    width: 100%;
    min-width: @dayWidth;
    border-bottom: 1px solid @borderColorHor;
    height: calc(@thHeight / 2);
    line-height: calc(@thHeight / 2);
    border-right: 1px solid @borderColorDate;
    box-sizing: border-box;
    font-size: 12px;
    font-weight: bold;
  }
  .day,
  .day1 {
    position: relative;
    float: left;
    width: @dayWidth;
    height: calc(@thHeight / 2);
    line-height: calc(@thHeight / 2);
    box-sizing: border-box;
  }
  .day {
    font-size: 12px;
    font-weight: bold;
    border-right: 1px solid @borderColorHor;
    border-bottom: 1px solid @borderColorHor;
  }
  .day1 {
    min-height: @tdHeight;
    height: 100%;
    // line-height: @tdHeight !important;
    display: flex;
    align-items: center;
    justify-content: center;

    border-right: 1px solid @borderColorVer;
  }
  .line-out {
    position: absolute;
    // height: 50%;
    // height: calc(@tdHeight);
    margin: auto;
    top: 0;
    // bottom: 0;
    // background-color: aquamarine;

    .left-drag-line,
    .right-drag-line {
      z-index: 1;
      position: absolute;
      left: -15px;
      width: 15px;
      height: calc(@lineHeight + 6px);
      top: calc((100% - @lineHeight - 6px) / 2);
      background: rgba(255, 255, 255, 0.7);
      // margin-top: -5px;
      cursor: e-resize;
      &:after {
        position: absolute;
        content: "";
        left: 6px;
        top: calc((100% - 14px) / 2);
        width: 2px;
        height: 14px;
        border-left: 1px solid rgba(0, 0, 0, 0.5);
        border-right: 1px solid rgba(0, 0, 0, 0.5);
      }
    }
    .left-drag-line-cover,
    .right-drag-line-cover {
      height: calc(100% - 4px);
      top: 2px;
      width: 3px;
      border-top-right-radius: 1px;
      border-bottom-right-radius: 1px;
      border-top-left-radius: 1px;
      border-bottom-left-radius: 1px;
      &:after {
        display: none;
      }
    }
    .left-drag-line-cover {
      left: -3px;
    }
    .right-drag-line-cover {
      right: -3px;
    }
    .left-drag-line {
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;
    }
    .right-drag-line {
      right: -15px;
      left: auto;
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
    }
    &:hover {
      .left-drag-line,
      .right-drag-line,
      .ganter_drag_hover {
        display: block;
      }
    }
  }
  .line-out2 {
    bottom: 0;
    top: auto;
    border-top: 1px solid @borderColorVer;
    height: 40px;
  }
  .line-out2-item {
    position: absolute;
    bottom: 10px;
    border: 1px solid #ccc;
    border-radius: 7px;
    text-align: center;
    overflow: hidden;
    width: calc(100% - 4px);
    margin: auto;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 7px;
    cursor: pointer;
    white-space: nowrap;
    text-overflow: ellipsis;
    // visibility: hidden;
  }
  .line-out2-item-StaffName {
    max-width: calc(100% - 40px);
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .line-out2-item[color="white"] {
    background-color: #fff;
  }
  .line-out2-item[color="gray"] {
    background-color: #9b9b9b;
    color: #fff;
  }
  .line-out2-item[color="black"] {
    background-color: #333;
    color: #fff;
  }
  .line-out2:hover .line-out2-item[isbefore="1"] {
    visibility: visible !important;
  }
  .line-out2-item[isbefore="-1"] .el-icon--right {
    display: none;
  }
  .ganter_drag_hover {
    position: absolute;
    z-index: 1;
    left: -15px;
    height: calc(@lineHeight + 6px);
    top: calc((100% - @lineHeight - 6px) / 2);
    width: calc(100% + 30px);
    z-index: 0;
    box-shadow: 1px 1px 3px 1px rgba(0, 0, 0, 0.2);
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.7);
  }
  .ganter_drag_hover_cover {
    left: -3px;
    width: calc(100% + 6px);
    height: auto;
    top: 8px;
    bottom: 8px;
    background: none;
  }
  .mouseDownDate {
    position: absolute;
    top: -24px;
    font-size: 13px;
    color: #333;
    white-space: nowrap;
    background: #fff;
    border-radius: 2px;
    padding: 4px 4px;
    border: 1px solid #e1e1e1;
    height: 28px;
    box-sizing: border-box;
  }
  .mouseDownDateLeft {
    left: -69px;
  }
  .mouseDownDateRight {
    right: -69px;
  }
}
.tbodyCover {
  position: absolute;
  right: 0;
  height: 100%;
  top: 0;
  // background: rgba(0, 0, 0, 0.3);
}
</style>