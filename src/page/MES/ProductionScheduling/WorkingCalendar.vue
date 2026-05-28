<template>
  <div v-dialogDrag @click='clickDialogBody'>
    <div class="container">
      <!-- <el-tabs v-model="activeName" @tab-click="clickTab" type="card">
        <el-tab-pane :label="item.WorkCenterName" :name="item.WorkCenterId+''" v-for="(item,index) in WorkCenterList" :key="item.WorkCenterId">
          <template #label>
            {{ item.WorkCenterName }}
            <span v-show="item.WorkCenterId+''==activeName" class="scutum-renyuanguanli scutumfont tab-set" @click="showDialog(item)"></span>
          </template>
        </el-tab-pane>
      </el-tabs> -->
      <SearchToolbar :title="$t('UI.工作日历')" :show-quick="false" :show-query="false" @refresh="refreshSearch">
        <template #actions>
          <el-date-picker :clearable="false" style="width:150px;height:28px;margin-right:10px;" v-model="calendarSelect" type="month" :placeholder="$t('UI.选择时间')" value-format="YYYY-MM" format="YYYY-MM" @change="refreshSearch" />
          <el-popover placement="right-start" :width="400" :visible="visiblePop">
            <template #reference>
              <el-button @click.stop="showDialog" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.班组出勤管理') }}</el-button>
            </template>
            <el-table :data="gridData" @click.stop v-loading="loadingPop" :height="$store.state.maxTableHeight">
              <el-table-column width="150" label="date" prop="date">
                <template #header>
                  <el-date-picker @change="setPopData" v-model="popoverDate" type="month" class="custom-date-picker" :clearable="false" format="YYYY-MM" value-format="YYYY-MM" />
                </template>
              </el-table-column>
              <el-table-column width="100" :label="item.WorkShiftName" v-for="(item,index) in WorkShiftList" :key="index">
                <template #default="scope">
                  <el-input v-model="scope.row[item.WorkShiftId]" @change="changePop(scope.row,item)"></el-input>
                </template>
              </el-table-column>
            </el-table>
          </el-popover>
        </template>
      </SearchToolbar>
      <div>
        <div class="table-main" :style="{ height: $store.state.maxTableHeight+50 + 'px' ,'overflow':'auto'}">
          <!-- <div style="display: flex;position:relative;width:100%;justify-content: space-between;">
            <div style="margin-left:20px;font-weight: bold;">{{$moment(calendarSelect).format("YYYY年MM月")}}</div>
          </div> -->
          <div class="calendar-header">
            <div>{{ $t('UI.周日') }}</div>
            <div>{{ $t('UI.一') }}</div>
            <div>{{ $t('UI.二') }}</div>
            <div>{{ $t('UI.三') }}</div>
            <div>{{ $t('UI.四') }}</div>
            <div>{{ $t('UI.五') }}</div>
            <div>{{ $t('UI.六') }}</div>
          </div>
          <div :style="{ height: $store.state.maxTableHeight + 'px' ,'overflow':'auto'}">
            <el-calendar v-model="calendarValue" v-loading='loading'>
              <template #header="{ date }">
                <span></span>
              </template>
              <template #date-cell="{ data }">
                <div v-show="$moment(data.day).format('YYYY-MM')==$moment(calendarSelect0).format('YYYY-MM')" class="holidy-name holidy-name1" v-if="WeekendDateObj[data.day]&&isWorkDayObj[data.day]&&!loadingHoliday">{{ $t('UI.班') }}</div>
                <div v-show="$moment(data.day).format('YYYY-MM')==$moment(calendarSelect0).format('YYYY-MM')" class="holidy-name" v-if="isLegalHolidayObj[data.day]&&!loadingHoliday">{{ $t('UI.休') }}</div>
                <div style="margin-bottom: 10px;font-weight: bold;" :class="getClass1(data)" v-show="$moment(data.day).format('YYYY-MM')==$moment(calendarSelect0).format('YYYY-MM')"> {{ data.day.split('-').slice(2)[0] }}</div>
                <div v-for="(item,index) in WorkShiftList" :key="index" v-show="showItem(data)&&$moment(data.day).format('YYYY-MM')==$moment(calendarSelect0).format('YYYY-MM')" @click.stop="handleEditForm(data,item.WorkShiftId,item.WorkShiftName)">
                  <div style="position: relative;">
                    <el-popover placement="bottom" trigger="click" :disabled="!showForm">
                      <template #reference>
                        <!-- :state="WorkingCalendarExclusionObj[activeName + '-' + workingCalendarIdObj[data.day] + '-' + item.WorkShiftId]?'1':'0'" -->
                        <div class="shift-item" :state="getState(data.day,item)">
                          <div class="icon0">{{ item.WorkShiftName }}</div>
                          <div class="icon1"> <i class="scutum-renyuan- scutumfont "></i>{{WorkingCalendarLaborCountObj[activeName+'-'+workingCalendarIdObj[data.day]+'-'+item.WorkShiftId]||WorkingCalendarLaborCountObj[activeName+'-'+workingCalendarIdObj[data.day]+'-'+item.WorkShiftId]==0?WorkingCalendarLaborCountObj[activeName+'-'+workingCalendarIdObj[data.day]+'-'+item.WorkShiftId]:WorkingCalendarExclusionObj[activeName + '-' + workingCalendarIdObj[data.day] + '-' + item.WorkShiftId]=='1'?0:getLaborCountCalendar(data.day,item.WorkShiftId)?getLaborCountCalendar(data.day,item.WorkShiftId):0}}</div>
                        </div>

                      </template>
                      <div>
                        <span class="dialog-footer" style="position:relative;;display: flex;justify-content: right;margin-top:5px;margin-bottom:10px;border-bottom: 1px solid #eaeaea;padding-bottom: 5px;">
                          <div style="position:absolute;left:0;top:0;font-size:15px">{{formWorkShiftName1}}</div>
                          <div style="margin-right:10px;cursor:pointer;color:red" v-if="workingCalendarIdObj[data.day]?true:false" @click="deleteForm(data,item.WorkShiftId)">{{ $t('UI.删除') }}</div>
                          <div style="margin-right:10px;cursor:pointer;font-weight:bold" @click="saveEdit(data,item.WorkShiftId)">{{ $t('UI.保存') }}</div>
                        </span>
                        <el-form ref="formData" :model="formData" label-width="80px" :rules="ruleForm" style="width:280px">
                          <el-row :gutter="10">
                            <el-col :span="24">
                              <el-form-item :label="$t('UI.正常工作')" prop="IsExclusion">
                                <el-radio-group v-model="formData.IsExclusion" :disabled="DisabledBtn(suffix+'Edit')">
                                  <el-radio value="0">{{ $t('UI.是') }}</el-radio>
                                  <el-radio value="1">{{ $t('UI.否') }}</el-radio>
                                </el-radio-group>
                              </el-form-item>
                            </el-col>
                            <el-col :span="24">
                              <el-form-item :label="$t('UI.员工数量')" prop="LaborCount">
                                <el-input-number :controls="false" :min="0" v-model="formData.LaborCount" :disabled="DisabledBtn(suffix+'Edit')"></el-input-number>
                              </el-form-item>
                            </el-col>
                          </el-row>
                        </el-form>
                        <!-- <span class="dialog-footer" style="display: flex;justify-content: center;margin-top:5px">
                        <el-button type="info" @click="saveEdit(data,item.WorkShiftId)" :loading="edit_loading" class="dialog-footer-sure">保存</el-button>
                      </span> -->
                      </div>
                      <!-- <div v-if="showType=='dropdown'">
                      <div class="dropdown-item" @click.stop="handleEditForm(data,item.WorkShiftId)" style="position:relative">编辑 </div>
                      <div class="dropdown-item" v-if="workingCalendarIdObj[data.day]?true:false" @click="deleteForm(data,item.WorkShiftId)">清除</div>
                    </div> -->

                    </el-popover>

                  </div>

                </div>
              </template>
            </el-calendar>
          </div>

        </div>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium dialog-medium1" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-table :style="{width:getDialogTableWidth()}" class='dialog-table' :show-header="false" :max-height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loadingTable">
        <el-table-column prop="WorkShiftName" label="" fixed="left" width="150px" align="center">
        </el-table-column>
        <el-table-column v-for="(item,index) in maxLen" :key="index" width="160px" class-name='class-1'>
          <template #default="{row}">
            <el-popover placement="bottom" trigger="manual" :visible="visibleDialogForm[row.WorkShiftId+'-'+index]&&editDialogType=='edit'?true:false" @click.stop>
              <template #reference>
                <div>
                  <div v-if="dialogColumnObj[row.WorkShiftId]&&dialogColumnObj[row.WorkShiftId][index]" style="cursor:pointer" @click="showDialogFormEdit(row,index)">
                    <div style="text-align:center">{{dialogColumnObj[row.WorkShiftId][index].EffectiveDate}}</div>
                    <div style="text-align:center"> <i class="scutum-renyuan- scutumfont " style="color:#333;font-size:14px"></i> {{dialogColumnObj[row.WorkShiftId][index].LaborCount}}</div>
                  </div>
                </div>

              </template>
              <span class="dialog-footer" style="position:relative;;display: flex;justify-content: right;margin-top:5px;margin-bottom:10px;border-bottom: 1px solid #eaeaea;padding-bottom: 5px;">
                <div style="position:absolute;left:0;top:0;font-size:15px">{{formWorkShiftName}}</div>
                <div style="margin-right:10px;cursor:pointer;color:red" @click="deleteDialogForm">{{ $t('UI.删除') }}</div>
                <div style="margin-right:10px;cursor:pointer;font-weight:bold" @click="saveDialogForm">{{ $t('UI.保存') }}</div>
              </span>
              <el-form ref="formData2" :model="formData2" label-width="80px" :rules="ruleForm2" style="width:280px">
                <el-row :gutter="10">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.员工数量')" prop="LaborCount">
                      <el-input-number :controls="false" :min="0" v-model="formData2.LaborCount"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.生效日期')" prop="EffectiveDate">
                      <el-date-picker v-model="formData2.EffectiveDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')">
                      </el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </el-popover>

          </template>
        </el-table-column>

        <el-table-column fixed="right" width="100px" align="center">
          <template #default="{row}">
            <el-popover placement="bottom" trigger="manual" :visible="visibleDialogForm[row.WorkShiftId+'-add']&&editDialogType=='add'?true:false" @click.stop>
              <template #reference>
                <i class="scutum-zhankai1 scutumfont table-add" @click="showDialogFormAdd(row)"></i>
              </template>
              <span class="dialog-footer" style="position:relative;;display: flex;justify-content: right;margin-top:5px;margin-bottom:10px;border-bottom: 1px solid #eaeaea;padding-bottom: 5px;">
                <div style="position:absolute;left:0;top:0;font-size:15px">{{formWorkShiftName}}</div>
                <div style="margin-right:10px;cursor:pointer;font-weight:bold" @click="saveDialogForm">{{ $t('UI.保存') }}</div>
              </span>
              <el-form v-if="editDialogType=='add'" ref="formData2" :model="formData2" label-width="80px" :rules="ruleForm2" style="width:280px">
                <el-row :gutter="10">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.员工数量')" prop="LaborCount">
                      <el-input-number :controls="false" :min="0" v-model="formData2.LaborCount"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.生效日期')" prop="EffectiveDate">
                      <el-date-picker v-model="formData2.EffectiveDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')">
                      </el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </el-popover>
          </template>
        </el-table-column>
      </el-table>

    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'WorkingCalendar',
  data() {
    return {
      suffix: 'APS.WorkingCalendar.',
      visiblePop: false,
      popoverDate: "",
      gridData: [],
      loadingPop: false,
      showType: "dropdown",
      dialogName: "",
      dialogWorkCenterId: "",
      formWorkShiftName1: "",
      isWorkDayObj: {},
      workingCalendarIdObj: {},
      isLegalHolidayObj: {},
      calendarValue0: "",
      calendarValue: new Date(this.$moment().format("YYYY-MM-DD")),
      calendarSelect: "",
      activeName: "",
      loadingTable: false,
      loadingType: false,
      loading: false,
      editVisibleObj: {},
      editVisible: false,
      WorkCenterList: [],
      WorkShiftList: [],
      controllerType: ['select', 'button'],

      searchData: {
        optionValue: "ToolingCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      ruleForm: {
        IsExclusion: [
          { required: true, message: this.$t('UI.请选择是否正常工作'), trigger: "change" }
        ],
        LaborCount: [
          { required: true, message: this.$t('UI.请填写员工数量'), trigger: "change" }
        ],
      },
      formData2: {},
      ruleForm2: {
        EffectiveDate: [
          { required: true, message: this.$t('UI.请选择生效日期'), trigger: "change" }
        ],
        LaborCount: [
          { required: true, message: this.$t('UI.请填写员工数量'), trigger: "change" }
        ],
      },
      edit_loading: false,
      WeekendDateObj: {},
      loadingHoliday: true,
      WorkingCalendarExclusionObj: {},
      WorkingCalendarLaborCountObj: {},
      showForm: true,
      // showFormDialog: true,
      formWorkShiftName: "",
      visibleDialogForm: {},
      LaborCountForEffectiveDateList: [],
      LaborCountForEffectiveDateByWorkCenterList: [],
      maxLen: 0,
      dialogColumnObj: {},
      editDialogType: "",
      calendarSelect0: ""
    }
  },
  created() { },
  computed: {},
  async mounted() {
    this.calendarValue = new Date(this.$moment().format("YYYY-MM-DD"))

    this.calendarSelect0 = this.$moment().format("YYYY-MM")
    this.calendarSelect = this.$moment().format("YYYY-MM")
    this.loading = true
    this.getWeekendsInRange()
    this.getWorkCenter()
    await this.getWorkShift()
    await this.getWorkingCalendar()
    this.GetWorkingCalendarDef()
  },
  methods: {
    getState(day, item) {
      if (this.WorkingCalendarExclusionObj[this.activeName + '-' + this.workingCalendarIdObj[day] + '-' + item.WorkShiftId]) {
        return '1'
      } else {
        let num = this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[day] + '-' + item.WorkShiftId] || this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[day] + '-' + item.WorkShiftId] == 0 ? this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[day] + '-' + item.WorkShiftId] : this.WorkingCalendarExclusionObj[this.activeName + '-' + this.workingCalendarIdObj[day] + '-' + item.WorkShiftId] == '1' ? 0 : this.getLaborCountCalendar(day, item.WorkShiftId) ? this.getLaborCountCalendar(day, item.WorkShiftId) : 0
        if (num == 0) {
          return '2'
        } else {
          return '3'
        }
      }
    },
    getDialogTableWidth() {
      let width = 150 + 100 + this.maxLen * (160) + 1
      return width + 'px'
    },
    //获取周六日
    getWeekendsInRange() {
      let startDate = this.$moment(this.calendarSelect).add(-1, 'month').format("YYYY-MM-DD")
      let endDate = this.$moment(this.calendarSelect).add(1, 'month').format("YYYY-MM-DD")
      let currentDate = this.$moment(startDate);
      let weekends = [];

      while (currentDate.isBefore(endDate) || currentDate.isSame(endDate)) {
        if (currentDate.day() === 6 || currentDate.day() === 0) { // 检查是否为周六或周日
          weekends.push(this.$moment(currentDate).format("YYYY-MM-DD")); // 将日期对象添加到数组中
        }
        currentDate.add(1, 'days'); // 移动到下一天
      }
      let obj = {}
      weekends.forEach(a => {
        obj[a] = true
      })
      this.WeekendDateObj = obj
    },
    showItem(data) {
      if (this.$moment(data.day).isBefore(this.$moment().add(-1, 'days'))) {
        return false
      } else {
        return true
      }
    },
    getClass1(data) {
      if (this.$moment(data.day).isBefore(this.$moment().add(-1, 'days'))) {
        return 'no-show'
      }
    },
    refreshSearch() {
      this.loading = true
      this.loadingHoliday = true
      this.calendarValue = new Date(this.$moment(this.calendarSelect).format("YYYY-MM-DD"))
      this.calendarSelect0 = this.$moment(this.calendarSelect).format("YYYY-MM-DD")
      this.getWorkingCalendar()
      this.getWeekendsInRange()
      this.GetWorkingCalendarDef()
    },
    clickTab() {
      this.$nextTick(function () {
        this.setTableShow()
      })
    },
    getWorkingCalendar() {
      return new Promise((resolve, reject) => {
        var sortFilter = {};
        // let startDate = this.$moment(this.calendarSelect).add(-1, 'month').format("YYYY-MM-DD")
        // let endDate = this.$moment(this.calendarSelect).add(1, 'month').format("YYYY-MM-DD")
        // var filters = [];
        // filters.push({ FieldName: 'TargetDate', FieldValues: [startDate], Operator: 'IsGreaterThanOrEqaulTo' })
        // filters.push({ FieldName: 'TargetDate', FieldValues: [endDate], Operator: 'IsLessThan' })
        // sortFilter.filterConditions = filters;
        this.$http.post("/api/Aps/getWorkingCalendar", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let obj1 = {}
            let obj2 = {}
            let result = JSON.parse(res.data).Collection
            result.forEach(item => {
              this.workingCalendarIdObj[item.TargetDate] = item.WorkingCalendarId
              this.isWorkDayObj[item.TargetDate] = item.IsWorkDay
              this.isLegalHolidayObj[item.TargetDate] = item.IsLegalHoliday
              item.ShiftSchedule.forEach(item1 => {
                obj1[this.$store.state.defaultSiteId + '-' + item.WorkingCalendarId + '-' + item1.WorkShiftId] = item1.IsExclusion
              })
              item.LaborSchedule.forEach(item1 => {
                obj2[this.$store.state.defaultSiteId + '-' + item.WorkingCalendarId + '-' + item1.WorkShiftId] = item1.LaborCount
              })
            })
            this.WorkingCalendarExclusionObj = obj1
            this.WorkingCalendarLaborCountObj = obj2
          } else {
            this.$message.error(this.resMessage(res));
          }
          resolve()
          this.loading = false
          this.loadingHoliday = false
        })
      })

    },
    getWorkCenter() {
      return new Promise((resolve, reject) => {
        var filter = {};
        this.$http.post('/api/FactoryModel/GetWorkCenterList', JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.WorkCenterList = result
            if (result.length > 0) {
              this.activeName = this.$store.state.defaultSiteId + ''
            }
            resolve()
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      })
    },
    getWorkShift() {
      return new Promise((resolve, reject) => {
        var filter = {};
        this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.WorkShiftList = result
            resolve()
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
          .catch(err => {
            reject(err)
          })
      })
    },
    //获取通用班次员工数量
    GetWorkingCalendarDef() {
      return new Promise((resolve, reject) => {
        var filter = {};
        this.$http.post('/api/Aps/GetWorkingCalendarDef', JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.LaborCountForEffectiveDateList = result
            this.setTableShow()
            resolve(result)
          } else {
            this.$message.error(this.resMessage(res));
          }
        })

      })
    },
    handleEditForm(data, WorkShiftId, WorkShiftName) {
      this.formWorkShiftName1 = WorkShiftName
      this.showType = 'form'
      this.formData = {
        IsExclusion: this.WorkingCalendarExclusionObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] ? '1' : '0',
      }
      if (this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] || this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] == 0 || this.WorkingCalendarExclusionObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] == '1') {
        this.formData.LaborCount = this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] != undefined ? this.WorkingCalendarLaborCountObj[this.activeName + '-' + this.workingCalendarIdObj[data.day] + '-' + WorkShiftId] : 0
      } else if (this.getLaborCountCalendar(data.day, WorkShiftId)) {
        this.formData.LaborCount = this.getLaborCountCalendar(data.day, WorkShiftId)
      } else {
        this.formData.LaborCount = 0
      }

    },

    saveEdit(currentData, WorkShiftId) {
      if (this.formData.IsExclusion != '1') {
        this.$refs["formData"].validate(valid => {
          if (valid) {
            this.toSaveData(currentData, WorkShiftId)
          }
        })
      } else {
        this.toSaveData(currentData, WorkShiftId)
      }
    },
    toSaveData(currentData, WorkShiftId) {
      let saveData = {
        "workingCalendarId": this.workingCalendarIdObj[currentData.day],
        "targetDate": currentData.day,
        "isLegalHoliday": this.isLegalHolidayObj[currentData.day],
        "isWorkDay": this.isWorkDayObj[currentData.day],
        "shiftSchedule": [
          {
            "workShiftId": WorkShiftId,
            "siteId": parseInt(this.activeName),
            "isExclusion": this.formData.IsExclusion == '1' ? 1 : 0
          }
        ],
        "LaborSchedule": [
          {
            "workShiftId": WorkShiftId,
            "siteId": parseInt(this.activeName),
            "LaborCount": this.formData.IsExclusion == '1' ? 0 : this.formData.LaborCount
          }
        ]
      }
      this.edit_loading = true
      this.$http.post("/api/Aps/saveWorkingSchedule", JSON.stringify(saveData)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.showType == 'dropdown'
          this.showForm = false
          this.$nextTick(function () {
            this.showForm = true
          })
          this.getWorkingCalendar()
          //
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    deleteForm(currentData, WorkShiftId) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Aps/clearLaborSchedule?workingCalendarId=" + doc.workingCalendarIdObj[currentData.day] + "&siteId=" + doc.$store.state.defaultSiteId
        doc.$http.get(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.清除成功'));
            doc.showForm = false
            doc.$nextTick(function () {
              doc.showForm = true
            })
            doc.getWorkingCalendar()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    showDialog(item) {
      this.visiblePop = !this.visiblePop
      this.popoverDate = this.$moment(this.calendarSelect).format("YYYY-MM")
      this.setPopData()
      //  this.editVisible = true
      //  this.visibleDialogForm = {}
      // this.dialogName = item.WorkCenterName
    },
    setPopData() {
      let start = this.$moment(this.popoverDate).startOf('month').format("YYYY-MM-DD")
      let end = this.$moment(this.popoverDate).endOf('month').format("YYYY-MM-DD")
      let dateList = this.$getDaysBetween(start, end)
      this.loadingPop = true
      // this.gridData = []
      this.GetWorkingCalendarDef().then(result => {
        let arr0 = result.filter(a => {
          return a.SiteId == this.$store.state.defaultSiteId
        })
        arr0.sort(function (a, b) {
          return new Date(a.EffectiveDate) - new Date(b.EffectiveDate)
        })
        let arr1 = this.generateWorkingArrayOptimized(dateList, arr0)
        this.loadingPop = false
        this.gridData = arr1
      })
    },
    generateWorkingArrayOptimized(arrA, arrB) {
      // 1. 获取 A 的开始日期，用于初始化“历史状态”
      const startDateA = arrA[0];

      // 2. 初始化状态池 (记录所有班次的最新数值)
      const statusPool = {};
      let lastDefId = null;

      // 3. 找出所有在 A 开始日期之前的 B 记录，并按日期排序
      // 这样即使 A 是 5月，也能拿到 3月最后的配置
      const historyB = arrB
        .filter(item => item.EffectiveDate < startDateA)
        .sort((a, b) => a.EffectiveDate.localeCompare(b.EffectiveDate));

      // 用历史数据预填状态池
      historyB.forEach(shift => {
        statusPool[shift.WorkShiftId] = shift.LaborCount;
        statusPool[shift.WorkShiftName] = shift.LaborCount;
        lastDefId = shift.WorkingCalendarDefId;
      });

      // 4. 将 A 日期范围内的 B 记录按日期分组
      const currentGroupedB = arrB.reduce((acc, item) => {
        if (item.EffectiveDate >= startDateA) {
          if (!acc[item.EffectiveDate]) acc[item.EffectiveDate] = [];
          acc[item.EffectiveDate].push(item);
        }
        return acc;
      }, {});

      // 5. 遍历 A 数组生成最终结果
      return arrA.map(currentDate => {
        const todayShifts = currentGroupedB[currentDate];

        // 如果当天有新定义，更新状态池
        if (todayShifts) {
          todayShifts.forEach(shift => {
            statusPool[shift.WorkShiftId] = shift.LaborCount;
            statusPool[shift.WorkShiftName] = shift.LaborCount;
            lastDefId = shift.WorkingCalendarDefId;
          });
        }

        // 构建结果对象（浅拷贝当前状态池）
        const result = { date: currentDate, ...statusPool };

        // 如果有 DefId 则记录
        if (lastDefId !== null) {
          result.WorkingCalendarDefId = lastDefId;
        }

        return result;
      });
    },
    changePop(row, item) {
      let saveData = {
        "workingCalendarDefId": 0,
        "workShiftId": item.WorkShiftId,
        "siteId": this.$store.state.defaultSiteId,
        "LaborCount": row[item.WorkShiftId] ? parseInt(row[item.WorkShiftId]) : 0,
        "effectiveDate": row.date
      }
      let obj = this.LaborCountForEffectiveDateList.find(a => {
        return a.WorkShiftId == item.WorkShiftId && a.EffectiveDate == row.date
      })
      if (obj) {
        saveData.workingCalendarDefId = obj.WorkingCalendarDefId
      }
      this.loadingPop = true
      this.$http.post("/api/Aps/SaveWorkingCalendarDef", JSON.stringify(saveData)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.setPopData()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    setTableShow() {
      this.LaborCountForEffectiveDateByWorkCenterList = this.LaborCountForEffectiveDateList.filter(a => {
        return a.SiteId == parseInt(this.$store.state.defaultSiteId)
      })
      this.LaborCountForEffectiveDateByWorkCenterList.sort(function (a, b) {
        return new Date(a.EffectiveDate) - new Date(b.EffectiveDate)
      })
      let arr = []
      let maxLen = 0
      this.dialogColumnObj = {}
      this.WorkShiftList.forEach(a => {
        arr.push({
          WorkShiftName: a.WorkShiftName,
          WorkShiftId: a.WorkShiftId
        })
        let LaborCountForEffectiveDateWorkShift = this.LaborCountForEffectiveDateByWorkCenterList.filter(b => {
          return b.WorkShiftId == a.WorkShiftId
        })
        let showList = LaborCountForEffectiveDateWorkShift.filter(b => {//显示大于等于当天的，如果没有一个大于等于当天的，就显示最近一天的
          return this.$moment(b.EffectiveDate).isAfter(this.$moment().add(-1, 'days'))
        })
        if (showList.length == 0 && LaborCountForEffectiveDateWorkShift.length > 0) {
          showList = [LaborCountForEffectiveDateWorkShift[LaborCountForEffectiveDateWorkShift.length - 1]]
        }
        this.dialogColumnObj[a.WorkShiftId] = showList

        if (maxLen < showList.length) {
          maxLen = showList.length
        }
      })
      this.maxLen = maxLen < 4 ? 4 : maxLen
      this.tableData = arr
    },
    getLaborCountCalendar(day, WorkShiftId) {
      let num = 0
      let arr = this.dialogColumnObj[WorkShiftId]
      if (arr && arr.length > 0) {
        for (let i = arr.length - 1; i >= 0; i--) {
          if (this.$moment(day).isAfter(this.$moment(arr[i].EffectiveDate).add(-1, 'days'))) {
            num = arr[i].LaborCount
            break
          }
        }
      }
      return num
    },
    clickDialogBody() {
      this.visibleDialogForm = {}
      this.visiblePop = false
    },
    showDialogFormAdd(row) {
      this.editDialogType = "add"
      this.formWorkShiftName = row.WorkShiftName
      setTimeout(() => {
        this.$nextTick(function () {
          this.visibleDialogForm[row.WorkShiftId + '-add'] = true
          this.$nextTick(function () {
            this.formData2 = {
              SiteId: this.$store.state.defaultSiteId,
              WorkShiftId: row.WorkShiftId
            }
            this.$refs["formData2"].resetFields()
          })
        })
      }, 50)
    },
    showDialogFormEdit(row, index) {
      this.editDialogType = "edit"
      this.formWorkShiftName = row.WorkShiftName

      setTimeout(() => {
        this.$nextTick(function () {
          this.visibleDialogForm[row.WorkShiftId + '-' + index] = true
          this.formData2 = {
            WorkingCalendarDefId: this.dialogColumnObj[row.WorkShiftId][index].WorkingCalendarDefId,
            SiteId: this.$store.state.defaultSiteId,
            WorkShiftId: row.WorkShiftId,
            EffectiveDate: this.dialogColumnObj[row.WorkShiftId][index].EffectiveDate,
            LaborCount: this.dialogColumnObj[row.WorkShiftId][index].LaborCount,
          }
          this.$refs["formData2"].resetFields()
        })
      }, 50)
    },
    saveDialogForm() {
      this.$refs["formData2"].validate(valid => {
        if (valid) {
          let saveData = {
            "workingCalendarDefId": this.formData2.WorkingCalendarDefId ? this.formData2.WorkingCalendarDefId : 0,
            "workShiftId": this.formData2.WorkShiftId,
            "siteId": this.$store.state.defaultSiteId,
            "LaborCount": this.formData2.LaborCount,
            "effectiveDate": this.formData2.EffectiveDate
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post("/api/Aps/SaveWorkingCalendarDef", JSON.stringify(saveData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.visibleDialogForm = {}
              this.GetWorkingCalendarDef().then(r => {
              })
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    deleteDialogForm() {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Aps/DeleteWorkingCalendarDef";
        doc.$http.get(url, { workingCalendarDefId: doc.formData2.WorkingCalendarDefId, siteId: doc.$store.state.defaultSiteId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.visibleDialogForm = {}
            doc.GetWorkingCalendarDef()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    }
  },
}
</script>

<style scoped>
>>> .el-calendar-table .el-calendar-day {
  min-height: 100px;
  overflow: auto;
  height: auto;
  position: relative;
}
>>> .el-calendar-day {
  cursor: default !important;
}
>>> .el-calendar__header {
  /* padding: 0 20px 12px 20px; */
  padding: 0;
}
>>> .el-calendar-table thead th {
  padding: 4px 0 12px 0;
}
>>> .el-calendar__body {
  padding: 5px 0px 0px 0px;
}
>>> .el-calendar-table td.is-selected,
>>> .el-calendar-table .el-calendar-day:hover {
  background-color: #fff;
}
.tab-set {
  font-size: 20px;
  display: inline-block;
  transform: translate(20px, -10px);
  background: #e2e2e2;
  padding: 5px;
}
.shift-item {
  position: relative;
  justify-content: space-between;
  font-size: 14px;
  padding: 0 5px;
  display: flex;
  border: 1px solid #e2e2e2;
  margin-bottom: 3px;
  line-height: 28px;
  height: 28px;
  clear: both;
  cursor: pointer;
}
.shift-item[state="1"] {
  background: red;
  color: #fff;
}
.shift-item[state="2"] {
  background: orange;
  color: #fff;
}
.shift-item[state="3"] {
  background: green;
  color: #fff;
}
.icon0 {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.icon1,
.icon2 {
  font-size: 14px;
}
.icon1 .scutumfont {
  margin-right: 10px;
  font-size: 14px;
}
.icon1 {
  min-width: 60px;
}
.icon2 {
  font-size: 16px;
  margin: 0 0px 0 0;
  cursor: pointer;
  background-color: #ededed;
  height: 24px;
  line-height: 24px;
  margin-top: 2px;
  width: 24px;
  text-align: center;
  border-radius: 2px;
  color: #000000;
}
.no-show {
  color: var(--el-text-color-placeholder);
}
.holidy-name {
  position: absolute;
  background-color: red;
  color: #fff;
  right: 4px;
  top: 4px;
  font-size: 12px;
  width: 20px;
  height: 20px;
  text-align: center;
  border-radius: 4px;
}
.holidy-name1 {
  background-color: #333;
}
.table-add {
  display: block;
  font-size: 26px;
  padding: 10px;
  cursor: pointer;
}
.dialog-table {
  border-top: 1px solid #eaeaea;
  border-bottom: none;
}
.calendar-header {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  padding: 10px 20px 14px 20px;
  display: flex;
  color: #000;
  justify-content: space-around;
  /* border-bottom: */
}
>>> .el-calendar-table thead {
  display: none;
}
>>> .class-1,
>>> .el-table__body tr.hover-row > td.class-1 {
  background-color: var(--el-color-primary-light-7) !important;
  color: #000;
}
>>> .el-table__body tr.hover-row > td.el-table__cell {
  background-color: #fff;
}
.dropdown-item {
  cursor: pointer;
  width: 50px;
  line-height: 28px;
  text-align: center;
}
.dropdown-item:hover {
  color: var(--el-color-primary);
}
>>> .dialog-medium1 {
  width: 924px !important;
}
.scutum-renyuan- {
  margin-right: 6px;
}
>>> .custom-date-picker .el-input__wrapper {
  box-shadow: none;
  background-color: initial;
}
>>> .custom-date-picker .el-input__inner {
  color: #5d6271;
  font-weight: bold;
}
</style>
<style lang="less" scoped>
::v-deep .el-calendar {
  .el-calendar-table {
    width: 100%;

    height: 100%;

    &:not(.is-range) {
      //使不是本月的日期不可点击，不会跳转到其他月份

      // 当元素的 pointer-events 属性被设置为 none 时，该元素及其子元素将无法与鼠标或触摸设备产生交互作用，即无法触发事件。

      td.next {
        pointer-events: none;
      }

      td.prev {
        pointer-events: none;
      }
    }
  }
}
</style>
