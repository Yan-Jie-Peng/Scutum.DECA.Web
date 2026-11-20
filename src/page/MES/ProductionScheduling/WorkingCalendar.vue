<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工作日历')" :show-quick="false" :show-query="false" @refresh="refreshSearch">
        <template #actions>
          <el-date-picker
            :clearable="false"
            style="width:150px;height:28px;margin-right:10px;"
            v-model="calendarSelect"
            type="month"
            :placeholder="$t('UI.选择时间')"
            value-format="YYYY-MM"
            format="YYYY-MM"
            @change="refreshSearch"
          />
          <el-button class="add-action-btn" :loading="sync_loading" @click="handleSync" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.同步') }}</el-button>
        </template>
      </SearchToolbar>

      <el-tabs
        v-if="DeptList.length > 0"
        v-model="activeDeptTab"
        class="area-tabs"
        @tab-change="onDeptTabChange"
      >
        <el-tab-pane
          v-for="item in DeptList"
          :key="item.DeptId"
          :label="item.DeptName"
          :name="String(item.DeptId)"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 45 - 54 + 'px', overflow: 'auto' }">
        <div class="calendar-header">
          <div>{{ $t('UI.周日') }}</div>
          <div>{{ $t('UI.一') }}</div>
          <div>{{ $t('UI.二') }}</div>
          <div>{{ $t('UI.三') }}</div>
          <div>{{ $t('UI.四') }}</div>
          <div>{{ $t('UI.五') }}</div>
          <div>{{ $t('UI.六') }}</div>
        </div>
        <div :style="{ height: $store.state.maxTableHeight - 54 + 'px', overflow: 'auto' }">
          <el-calendar v-model="calendarValue" v-loading="loading">
            <template #header>
              <span></span>
            </template>
            <template #date-cell="{ data }">
              <div v-if="isCurrentMonth(data.day)" class="calendar-day-cell">
                <el-popover
                  v-if="getDayInfo(data.day).hasRecord"
                  placement="bottom"
                  trigger="click"
                  :width="300"
                  @show="initWorkDayForm(data.day)"
                >
                  <template #reference>
                    <div
                      class="holidy-name"
                      :class="getIsWorkDay(data.day) ? 'holidy-name-work' : 'holidy-name-rest'"
                      @click.stop
                    >{{ getIsWorkDay(data.day) ? $t('UI.班') : $t('UI.休') }}</div>
                  </template>
                  <div class="workday-popover">
                    <el-form label-width="110px">
                      <el-form-item :label="$t('UI.日期') + ':'">
                        <span>{{ data.day }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.法定节假日') + ':'">
                        <span>{{ workDayForm.isLegalHoliday ? $t('UI.是') : $t('UI.否') }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.是否工作日') + ':'">
                        <el-switch
                          v-model="workDayForm.isWorkDay"
                          :disabled="DisabledBtn(suffix + 'Edit')"
                        />
                        <span class="workday-hint">{{ workDayForm.isWorkDay ? $t('UI.班') : $t('UI.休') }}</span>
                      </el-form-item>
                    </el-form>
                    <div class="workday-popover-footer">
                      <el-button type="info" size="small" :loading="save_loading" :disabled="DisabledBtn(suffix + 'Edit')" @click="saveWorkDay(data.day)">{{ $t('UI.确定') }}</el-button>
                    </div>
                  </div>
                </el-popover>
                <div class="calendar-day-num">{{ data.day.split('-').slice(2)[0] }}</div>
              </div>
            </template>
          </el-calendar>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WorkingCalendar',
  data() {
    return {
      suffix: 'BAS.WorkCalendar.',
      loading: false,
      save_loading: false,
      sync_loading: false,
      calendarSelect: '',
      calendarValue: new Date(),
      calendarDayMap: {},
      DeptList: [],
      activeDeptTab: '',
      workDayForm: {
        workingCalendarId: 0,
        targetDate: '',
        isLegalHoliday: false,
        isWorkDay: true,
      },
    }
  },
  mounted() {
    this.calendarSelect = this.$moment().format('YYYY-MM')
    this.calendarValue = new Date(this.$moment().format('YYYY-MM-DD'))
    this.loadDeptList()
  },
  methods: {
    loadDeptList() {
      this.$http.post('/api/MasterData/GetDepartmentList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.DeptList = (res.data && res.data.Collection) || []
          if (this.DeptList.length > 0) {
            this.activeDeptTab = String(this.DeptList[0].DeptId)
          } else {
            this.activeDeptTab = ''
          }
          this.getWorkingCalendar()
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { })
    },
    onDeptTabChange() {
      this.calendarDayMap = {}
      this.refreshSearch()
    },
    currentDeptId() {
      if (!this.activeDeptTab) return 0
      const id = parseInt(this.activeDeptTab, 10)
      return Number.isNaN(id) ? 0 : id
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
    isCurrentMonth(day) {
      return this.$moment(day).format('YYYY-MM') === this.$moment(this.calendarSelect).format('YYYY-MM')
    },
    getDayRecord(day) {
      return this.calendarDayMap[day] || null
    },
    getDayInfo(day) {
      const record = this.getDayRecord(day)
      if (record) {
        const isLegalHoliday = !!this.pickRow(record, 'IsLegalHoliday', 'isLegalHoliday')
        const rawWorkDay = this.pickRow(record, 'IsWorkDay', 'isWorkDay')
        const isWorkDay = rawWorkDay !== undefined && rawWorkDay !== null ? !!rawWorkDay : !isLegalHoliday
        return {
          workingCalendarId: this.pickRow(record, 'WorkingCalendarId', 'workingCalendarId') || 0,
          isLegalHoliday,
          isWorkDay,
          hasRecord: true,
        }
      }
      return {
        workingCalendarId: 0,
        isLegalHoliday: false,
        isWorkDay: true,
        hasRecord: false,
      }
    },
    getIsWorkDay(day) {
      return this.getDayInfo(day).isWorkDay
    },
    initWorkDayForm(day) {
      const info = this.getDayInfo(day)
      this.workDayForm = {
        workingCalendarId: info.workingCalendarId,
        targetDate: day,
        isLegalHoliday: info.isLegalHoliday,
        isWorkDay: info.isWorkDay,
      }
    },
    refreshSearch() {
      this.calendarValue = new Date(this.$moment(this.calendarSelect).format('YYYY-MM-DD'))
      this.getWorkingCalendar()
    },
    handleSync() {
      const doc = this
      const year = this.$moment(this.calendarSelect).year()
      const siteId = this.$store.state.defaultSiteId
      const deptId = this.currentDeptId()
      if (!siteId) {
        this.$message.warning(this.$t('UI.请选择工厂'))
        return
      }
      if (!deptId) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.部门'))
        return
      }
      this.$confirm(
        this.$t('UI.是否立即执行同步操作？同步过程中，不可以操作页面。'),
        this.$t('UI.提示'),
        {
          confirmButtonText: this.$t('UI.继续'),
          cancelButtonText: this.$t('UI.取消'),
          type: 'warning',
        }
      ).then(() => {
        doc.sync_loading = true
        doc.$http.post('/api/Aps/SyncCalendar?year=' + year + '&siteId=' + siteId + '&deptId=' + deptId).then(res => {
          doc.sync_loading = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.同步成功'))
            doc.getWorkingCalendar()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          doc.sync_loading = false
        })
      }).catch(() => { })
    },
    getWorkingCalendar() {
      const deptId = this.currentDeptId()
      if (!deptId) {
        this.calendarDayMap = {}
        return
      }
      const startDate = this.$moment(this.calendarSelect).startOf('month').format('YYYY-MM-DD')
      const endDate = this.$moment(this.calendarSelect).endOf('month').add(1, 'day').format('YYYY-MM-DD')
      const sortFilter = {
        filterConditions: [
          { FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' },
          { FieldName: 'TargetDate', FieldValues: [startDate], Operator: 'IsGreaterThanOrEqaulTo' },
          { FieldName: 'TargetDate', FieldValues: [endDate], Operator: 'IsLessThan' },
        ],
      }
      this.loading = true
      this.$http.post('/api/Aps/GetWorkingCalendar', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          const list = result.Collection || result || []
          const map = {}
          list.forEach(item => {
            const day = this.formatDay(this.pickRow(item, 'TargetDate', 'targetDate'))
            map[day] = item
          })
          this.calendarDayMap = map
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    saveWorkDay(day) {
      if (this.save_loading || this.DisabledBtn(this.suffix + 'Edit')) {
        return
      }
      const siteId = this.$store.state.defaultSiteId
      const deptId = this.currentDeptId()
      if (!siteId) {
        this.$message.warning(this.$t('UI.请选择工厂'))
        return
      }
      if (!deptId) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.部门'))
        return
      }
      const info = this.getDayInfo(day)
      const payload = {
        WorkingCalendarId: this.workDayForm.workingCalendarId || info.workingCalendarId || 0,
        SiteId: parseInt(siteId, 10),
        SiteCode: this.$store.state.defaultSiteCode || '',
        SiteName: this.$store.state.defaultSiteName || '',
        DeptId: deptId,
        TargetDate: day,
        IsLegalHoliday: !!this.workDayForm.isLegalHoliday,
        IsWorkDay: !!this.workDayForm.isWorkDay,
      }
      this.save_loading = true
      this.$http.post('/api/Aps/SetWorkingCalendar', JSON.stringify(payload)).then(res => {
        this.save_loading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.getWorkingCalendar()
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.save_loading = false
      })
    },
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
  padding: 0;
}
>>> .el-calendar-table thead th {
  padding: 4px 0 12px 0;
}
>>> .el-calendar__body {
  padding: 5px 0 0 0;
}
>>> .el-calendar-table td.is-selected,
>>> .el-calendar-table .el-calendar-day:hover {
  background-color: #fff;
}
.calendar-header {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  padding: 10px 20px 14px 20px;
  display: flex;
  color: #000;
  justify-content: space-around;
}
>>> .el-calendar-table thead {
  display: none;
}
.calendar-day-cell {
  position: relative;
  min-height: 80px;
}
.calendar-day-num {
  margin-top: 8px;
  font-weight: bold;
}
.holidy-name {
  position: absolute;
  right: 4px;
  top: 4px;
  font-size: 12px;
  width: 20px;
  height: 20px;
  line-height: 20px;
  text-align: center;
  border-radius: 4px;
  color: #fff;
  cursor: pointer;
}
.holidy-name-work {
  background-color: #333;
}
.holidy-name-rest {
  background-color: #f56c6c;
}
.workday-popover-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #eaeaea;
}
.workday-hint {
  margin-left: 8px;
  color: #666;
}
</style>

<style lang="less" scoped>
::v-deep .el-calendar {
  .el-calendar-table {
    width: 100%;
    height: 100%;

    &:not(.is-range) {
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
