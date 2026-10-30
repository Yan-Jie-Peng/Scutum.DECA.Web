<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.人员管理')"
        v-model:quickValue="searchData.QuickKeyword"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRangeList" type="daterange" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" value-format="YYYY-MM-DD" style="width: 100%">
            </el-date-picker>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.WorkShiftId" :placeholder="$t('UI.请选择班次')" filterable clearable style="width: 100%">
              <el-option v-for="(item, index) in WorkShiftList" :key="index" :label="item.WorkShiftName" :value="getWorkShiftId(item)" />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAddSchedule" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>

      <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
        <el-tab-pane v-for="area in AreaList" :key="getAreaId(area)" :label="area.AreaName" :name="String(getAreaId(area))" />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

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
              <template v-if="col.ColumnCode === 'WorkShiftName'">
                <div v-if="getWorkShiftName(row)" :class="['tag-status', getWorkShiftTagClass(row)]">{{ getWorkShiftName(row) }}</div>
              </template>
              <template v-else-if="col.cellType === 'shiftRunStatus'">
                <div v-show="getShiftRunStatus(row) === 0" class="tag-status tag-status-orange">{{ getShiftRunStatusName(row) }}</div>
                <div v-show="getShiftRunStatus(row) === 100" class="tag-status tag-status-green">{{ getShiftRunStatusName(row) }}</div>
                <div v-show="getShiftRunStatus(row) === 200" class="tag-status tag-status-blue">{{ getShiftRunStatusName(row) }}</div>
              </template>
              <template v-else-if="col.cellType === 'startAtLink'">
                <template v-if="!isNotStarted(row)">
                  <span v-if="isStartTimeClickable(row)" class="time-link" :class="{ 'time-overdue': isStartAtOverTolerance(row) }" @click="viewStartRecord(row)">{{ formatDateTime(pickRow(row, 'StartAt', 'startAt')) }}</span>
                  <span v-else :class="{ 'time-overdue': isStartAtOverTolerance(row) }">{{ formatDateTime(pickRow(row, 'StartAt', 'startAt')) }}</span>
                </template>
              </template>
              <template v-else-if="col.cellType === 'endAtLink'">
                <template v-if="isEnded(row)">
                  <span v-if="isEndTimeClickable(row)" class="time-link" @click="viewEndRecord(row)">{{ formatDateTime(row.EndAt) }}</span>
                  <span v-else>{{ formatDateTime(row.EndAt) }}</span>
                </template>
              </template>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" header-align="center" width="60">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" v-show="isNotStarted(row)" @click="handleEditSchedule($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="isNotStarted(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="isNotStarted(row)" @click="handleStartShift(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.开班') }}</el-button>
                  <el-button text class="main-operation-button" v-show="isInProgress(row)" @click="handleEndShift(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.结班') }}</el-button>
                  <el-button text class="main-operation-button" v-show="editStartVisible(row)" @click="handleEditStart(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}{{ $t('UI.开班') }}</el-button>
                  <el-button text class="main-operation-button" v-show="editEndVisible(row)" @click="handleEditEnd(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}{{ $t('UI.结班') }}</el-button>
                  <el-button text class="main-operation-button" v-show="cancelStartVisible(row)" @click="cancelStartShift(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.取消开班') }}</el-button>
                  <el-button text class="main-operation-button" v-show="cancelEndVisible(row)" @click="cancelEndShift(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.取消结班') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" text style="fontSize:16px;"></el-button>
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

    <!-- 排班弹框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="scheduleDialogName" v-model="scheduleVisible" :close-on-click-modal="false">
      <el-form ref="scheduleForm" :model="scheduleFormData" label-width="100px" :rules="scheduleRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排班日期') + ':'" prop="ScheduleDate">
              <el-date-picker v-model="scheduleFormData.ScheduleDate" type="date" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD" style="width: 100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.区域') + ':'" prop="AreaId">
              <el-select v-model="scheduleFormData.AreaId" :placeholder="$t('UI.请选择')" filterable :clearable="false" style="width: 100%" disabled>
                <el-option v-for="(item, index) in AreaList" :key="index" :label="item.AreaName" :value="getAreaId(item)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'" prop="WorkShiftId">
              <el-select v-model="scheduleFormData.WorkShiftId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in WorkShiftList" :key="index" :label="item.WorkShiftName" :value="getWorkShiftId(item)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班组') + ':'" prop="WorkGroupId">
              <el-select v-model="scheduleFormData.WorkGroupId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in WorkGroupList" :key="index" :label="item.WorkGroupName" :value="item.WorkGroupId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员数量') + ':'" prop="LaborCount">
              <el-input-number v-model="scheduleFormData.LaborCount" :min="1" :precision="0" :controls="false" :placeholder="$t('UI.输入数字')" style="width: 100%"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSchedule" :loading="schedule_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="scheduleVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 开班弹框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="startDialogName" v-model="startVisible" :close-on-click-modal="false">
      <el-form ref="startForm" :model="startFormData" label-width="100px" :rules="startReadonly ? {} : startRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排班日期') + ':'">
              <el-input :model-value="formatDateTime(currentRow && pickRow(currentRow, 'ScheduleDate', 'scheduleDate'), 'YYYY-MM-DD')" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'">
              <el-input :model-value="displayText(currentRow && pickRow(currentRow, 'WorkShiftName', 'workShiftName'))" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员数量') + ':'" prop="LaborCount">
              <el-input-number v-model="startFormData.LaborCount" :min="1" :precision="0" :controls="false" :placeholder="$t('UI.输入数字')" style="width: 100%" :disabled="startReadonly"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班') + $t('UI.线长') + ':'" prop="LeaderUserId">
              <el-select v-model="startFormData.LeaderUserId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" :disabled="startReadonly">
                <el-option v-for="(item, index) in UserList" :key="index" :label="item.UserName" :value="item.UserId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'" prop="StartAt">
              <el-date-picker v-model="startFormData.StartAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" :disabled="startReadonly"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员到岗') + ':'" prop="IsStaffConfirmed">
              <el-checkbox v-model="startFormData.IsStaffConfirmed" :disabled="startReadonly"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备正常') + ':'" prop="IsEquipmentOk">
              <el-checkbox v-model="startFormData.IsEquipmentOk" :disabled="startReadonly"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料齐套') + ':'" prop="IsMaterialReady">
              <el-checkbox v-model="startFormData.IsMaterialReady" :disabled="startReadonly"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="startFormData.Memo" :placeholder="$t('UI.输入备注')" :disabled="startReadonly"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <template v-if="startReadonly">
            <el-button @click="startVisible = false" class="dialog-footer-cancel">{{ $t("UI.关闭") }}</el-button>
          </template>
          <template v-else>
            <el-button type="info" @click="saveStart" :loading="start_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
            <el-button @click="startVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
          </template>
        </span>
      </template>
    </el-dialog>

    <!-- 结班弹框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="endDialogName" v-model="endVisible" :close-on-click-modal="false">
      <el-form ref="endForm" :model="endFormData" label-width="100px" :rules="endReadonly ? {} : endRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班') + $t('UI.线长') + ':'">
              <el-input :model-value="displayText(currentRow && pickRow(currentRow, 'StartLeaderUserName', 'startLeaderUserName'))" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'">
              <el-input :model-value="formatDateTime(currentRow && pickRow(currentRow, 'StartAt', 'startAt'))" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.结班') + $t('UI.线长') + ':'" prop="LeaderUserId">
              <el-select v-model="endFormData.LeaderUserId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" :disabled="endReadonly">
                <el-option v-for="(item, index) in UserList" :key="index" :label="item.UserName" :value="item.UserId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.结班时间') + ':'" prop="EndAt">
              <el-date-picker v-model="endFormData.EndAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" :disabled="endReadonly"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次总结') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="endFormData.ShiftSummary" :placeholder="$t('UI.输入备注')" :disabled="endReadonly"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.问题记录') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="endFormData.IssueNotes" :placeholder="$t('UI.输入备注')" :disabled="endReadonly"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="endFormData.Memo" :placeholder="$t('UI.输入备注')" :disabled="endReadonly"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <template v-if="endReadonly">
            <el-button @click="endVisible = false" class="dialog-footer-cancel">{{ $t("UI.关闭") }}</el-button>
          </template>
          <template v-else>
            <el-button type="info" @click="saveEnd" :loading="end_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
            <el-button @click="endVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
          </template>
        </span>
      </template>
    </el-dialog>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/lineShiftSchedule'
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

const SHIFT_TAG_CLASSES = [
  'tag-status-orange',
  'tag-status-purple',
  'tag-status-green',
  'tag-status-blue',
  'tag-status-cyan',
  'tag-status-teal',
  'tag-status-mint',
]
const START_TOLERANCE_SECONDS = 3 * 60

export default {
  name: 'PersonnelMgmt',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'WOM.LaborManagement.',
      activeAreaId: '',
      schedule_loading: false,
      start_loading: false,
      end_loading: false,
      loading: false,
      scheduleDialogName: this.$t('UI.生产排班'),
      startDialogName: this.$t('UI.开班'),
      endDialogName: this.$t('UI.结班'),
      ShiftRunStatusList: [],
      AreaList: [],
      WorkShiftList: [],
      WorkGroupList: [],
      UserList: [],
      searchData: {
        QuickKeyword: "",
        DataRangeList: [],
        WorkShiftId: "",
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      scheduleRules: {
        ScheduleDate: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        AreaId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        WorkShiftId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        WorkGroupId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        LaborCount: [
          { required: true, message: this.$t('UI.输入数字'), trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === '' || Number(value) <= 0) {
                callback(new Error(this.$t('UI.输入数字')));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
      },
      startRules: {
        LeaderUserId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        StartAt: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        LaborCount: [
          { required: true, message: this.$t('UI.输入数字'), trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === '' || Number(value) <= 0) {
                callback(new Error(this.$t('UI.输入数字')));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
      },
      endRules: {
        LeaderUserId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        EndAt: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
      },
      scheduleVisible: false,
      startVisible: false,
      endVisible: false,
      startReadonly: false,
      endReadonly: false,
      TotalCount: 0,
      scheduleFormData: {},
      startFormData: {
        IsStaffConfirmed: false,
        IsEquipmentOk: false,
        IsMaterialReady: false,
      },
      endFormData: {},
      currentRow: null,
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
  },
  async mounted() {
    await this.loadColumns();
    this.getShiftRunStatusList();
    this.getAreaList();
    this.getWorkShiftList();
    this.getWorkGroupList();
    this.getUserList();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment);
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this));
      this.allColumns = mergeColumns(defaults, dbCols || []);
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false));
    },
    async loadColumns() {
      this.applyColumnConfig([]);
      this.hasDbConfig = false;
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE);
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE);
          this.hasDbConfig = canReset;
          this.applyColumnConfig(columns);
        }
      } catch (_e) {
        // 接口失败时使用前端默认列
      }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns);
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false;
        this.applyColumnConfig([]);
        return;
      }
      await this.loadColumns();
    },
    pickRow(row, pascalKey, camelKey) {
      if (!row) return undefined;
      if (row[pascalKey] !== undefined && row[pascalKey] !== null && row[pascalKey] !== '') {
        return row[pascalKey];
      }
      return row[camelKey];
    },
    getScheduleId(row) {
      return this.pickRow(row, 'Id', 'id');
    },
    getStartRecordId(row) {
      return this.pickRow(row, 'StartRecordId', 'startRecordId');
    },
    getEndRecordId(row) {
      return this.pickRow(row, 'EndRecordId', 'endRecordId');
    },
    getShiftRunStatus(row) {
      const val = this.pickRow(row, 'ShiftRunStatus', 'shiftRunStatus');
      return val === undefined || val === null ? 0 : Number(val);
    },
    getShiftRunStatusName(row) {
      const val = this.getShiftRunStatus(row);
      const item = this.ShiftRunStatusList.find(a => a.EnumValue == val);
      return item ? item.DisplayName : '';
    },
    isNotStarted(row) {
      return this.getShiftRunStatus(row) === 0;
    },
    isInProgress(row) {
      return this.getShiftRunStatus(row) === 100;
    },
    isEnded(row) {
      return this.getShiftRunStatus(row) === 200;
    },
    isStartTimeClickable(row) {
      return !this.isNotStarted(row) && !!this.getStartRecordId(row);
    },
    isEndTimeClickable(row) {
      return this.isEnded(row) && !!this.getEndRecordId(row);
    },
    editStartVisible(row) {
      return (this.isInProgress(row) || this.isEnded(row)) && !!this.getStartRecordId(row);
    },
    editEndVisible(row) {
      return this.isEnded(row) && !!this.getEndRecordId(row);
    },
    cancelStartVisible(row) {
      return this.isInProgress(row) && !!this.getStartRecordId(row);
    },
    cancelEndVisible(row) {
      return this.isEnded(row) && !!this.getEndRecordId(row);
    },
    getAreaId(item) {
      return item.AreaId != null ? item.AreaId : item.Id;
    },
    getWorkShiftId(item) {
      return item.WorkShiftId != null ? item.WorkShiftId : item.Id;
    },
    getWorkShiftName(row) {
      return this.displayText(this.pickRow(row, 'WorkShiftName', 'workShiftName'));
    },
    getWorkShiftTagClass(row) {
      const id = this.pickRow(row, 'WorkShiftId', 'workShiftId');
      const list = [...(this.WorkShiftList || [])].sort((a, b) => {
        return String(a.StartTime || '').localeCompare(String(b.StartTime || ''));
      });
      let index = list.findIndex(item => String(this.getWorkShiftId(item)) === String(id));
      if (index < 0) {
        const name = this.getWorkShiftName(row);
        index = Math.abs(Array.from(name).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) % SHIFT_TAG_CLASSES.length;
      }
      return SHIFT_TAG_CLASSES[index % SHIFT_TAG_CLASSES.length];
    },
    normalizeShiftTime(value) {
      const matched = String(value || '').trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
      if (!matched) return '';
      return `${matched[1].padStart(2, '0')}:${matched[2]}:${(matched[3] || '00').padStart(2, '0')}`;
    },
    getPlannedStartMoment(row) {
      const scheduleDate = this.pickRow(row, 'ScheduleDate', 'scheduleDate');
      const shiftId = this.pickRow(row, 'WorkShiftId', 'workShiftId');
      if (!scheduleDate || shiftId == null || shiftId === '') return null;
      const shift = (this.WorkShiftList || []).find(item => String(this.getWorkShiftId(item)) === String(shiftId));
      const time = shift ? this.normalizeShiftTime(shift.StartTime) : '';
      if (!time) return null;
      const date = this.$moment(scheduleDate).format('YYYY-MM-DD');
      const planned = this.$moment(`${date} ${time}`, 'YYYY-MM-DD HH:mm:ss', true);
      return planned.isValid() ? planned : null;
    },
    isStartAtOverTolerance(row) {
      const startAt = this.pickRow(row, 'StartAt', 'startAt');
      const planned = this.getPlannedStartMoment(row);
      if (!startAt || !planned) return false;
      const actual = this.$moment(startAt);
      if (!actual.isValid()) return false;
      return Math.abs(actual.diff(planned, 'seconds')) > START_TOLERANCE_SECONDS;
    },
    displayText(val) {
      if (val === null || val === undefined || val === '') return '';
      return val;
    },
    formatDateTime(val, fmt) {
      if (!val) return '';
      return this.$moment(val).format(fmt || 'YYYY-MM-DD HH:mm:ss');
    },
    getShiftRunStatusList() {
      this.$http.get('/api/LaborMgmt/GetLineShiftRunStatusList').then(res => {
        if (res.status == 200) {
          this.ShiftRunStatusList = res.data || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getAreaList() {
      this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
      })).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || res.data;
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.getAreaId(this.AreaList[0]));
            this.getData();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getWorkShiftList() {
      this.$http.post("/api/MasterData/GetWorkShiftList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.WorkShiftList = res.data.Collection || res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getWorkGroupList() {
      this.$http.post("/api/MasterData/GetWorkGroupList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.WorkGroupList = res.data.Collection || res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getUserList() {
      this.$http.post("/api/SystemMgmt/GetUserList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.UserList = res.data.Collection || res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.searchData.PageIndex = 1;
        this.getData();
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkShiftId = "";
      this.searchData.DataRangeList = [];
      this.refreshSearch();
    },
    getData() {
      if (!this.activeAreaId) return;
      var sortFilter = {
        sortConditions: [{ FieldName: "Id", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({ FieldName: "AreaId", FieldValues: [this.activeAreaId], Operator: "Equals" });
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "AreaName",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.WorkShiftId && this.searchData.WorkShiftId != "") {
          filters.push({ FieldName: "WorkShiftId", FieldValues: [this.searchData.WorkShiftId], Operator: "Equals" });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'ScheduleDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' });
          filters.push({ FieldName: 'ScheduleDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' });
        }
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/LaborMgmt/GetLineShiftScheduleList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = res.data;
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection || [];
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/LaborMgmt/DeleteLineShiftScheduleById", { id: doc.getScheduleId(row) }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleAddSchedule() {
      this.scheduleVisible = true;
      this.schedule_loading = false;
      this.scheduleDialogName = this.$t("UI.新增");
      this.$nextTick(() => {
        const today = this.$moment().format("YYYY-MM-DD");
        this.scheduleFormData = {
          AreaId: this.getAreaIdValue(),
          ScheduleDate: today,
          LaborCount: undefined,
        };
        this.$refs.scheduleForm && this.$refs.scheduleForm.resetFields();
        this.scheduleFormData.AreaId = this.getAreaIdValue();
        this.scheduleFormData.ScheduleDate = today;
        this.scheduleFormData.LaborCount = undefined;
      });
    },
    getAreaIdValue() {
      const id = Number(this.activeAreaId);
      return isNaN(id) ? this.activeAreaId : id;
    },
    handleEditSchedule(index, row) {
      this.currentRow = row;
      this.schedule_loading = false;
      this.scheduleVisible = true;
      this.scheduleDialogName = this.$t("UI.编辑");
      this.$http.get("/api/LaborMgmt/GetLineShiftScheduleById", { id: this.getScheduleId(row) }).then(res => {
        if (res.status == 200) {
          this.scheduleFormData = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    loadStartRecord(row, readonly, dialogTitle) {
      const recordId = this.getStartRecordId(row);
      if (!recordId) return;
      this.currentRow = row;
      this.startReadonly = readonly;
      this.start_loading = false;
      this.startDialogName = dialogTitle;
      this.startVisible = true;
      this.$http.get("/api/LaborMgmt/GetLineStartRecordById", { id: recordId }).then(res => {
        if (res.status == 200) {
          const data = res.data || {};
          const laborCount = data.LaborCount != null && data.LaborCount !== ''
            ? data.LaborCount
            : this.pickRow(row, 'LaborCount', 'laborCount');
          this.startFormData = {
            ...data,
            LaborCount: laborCount === null || laborCount === undefined || laborCount === ''
              ? undefined
              : Number(laborCount),
          };
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    viewStartRecord(row) {
      this.loadStartRecord(row, true, this.$t('UI.查看') + this.$t('UI.开班'));
    },
    handleEditStart(row) {
      this.loadStartRecord(row, false, this.$t('UI.编辑') + this.$t('UI.开班'));
    },
    loadEndRecord(row, readonly, dialogTitle) {
      const recordId = this.getEndRecordId(row);
      if (!recordId) return;
      this.currentRow = row;
      this.endReadonly = readonly;
      this.end_loading = false;
      this.endDialogName = dialogTitle;
      this.endVisible = true;
      this.$http.get("/api/LaborMgmt/GetLineEndRecordById", { id: recordId }).then(res => {
        if (res.status == 200) {
          this.endFormData = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    viewEndRecord(row) {
      this.loadEndRecord(row, true, this.$t('UI.查看') + this.$t('UI.结班'));
    },
    handleEditEnd(row) {
      this.loadEndRecord(row, false, this.$t('UI.编辑') + this.$t('UI.结班'));
    },
    cancelStartShift(row) {
      const recordId = this.getStartRecordId(row);
      if (!recordId) return;
      var doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/LaborMgmt/DeleteLineStartRecordById", { id: recordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.取消开班成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    cancelEndShift(row) {
      const recordId = this.getEndRecordId(row);
      if (!recordId) return;
      var doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/LaborMgmt/DeleteLineEndRecordById", { id: recordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.取消结班成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleStartShift(row) {
      this.currentRow = row;
      this.startReadonly = false;
      this.start_loading = false;
      this.startVisible = true;
      this.startDialogName = this.$t("UI.开班");
      this.$nextTick(() => {
        const laborCount = this.pickRow(row, 'LaborCount', 'laborCount');
        this.startFormData = {
          ScheduleId: this.getScheduleId(row),
          AreaId: this.pickRow(row, 'AreaId', 'areaId') || this.getAreaIdValue(),
          WorkShiftId: this.pickRow(row, 'WorkShiftId', 'workShiftId'),
          LaborCount: laborCount === null || laborCount === undefined || laborCount === ''
            ? undefined
            : Number(laborCount),
          IsStaffConfirmed: false,
          IsEquipmentOk: false,
          IsMaterialReady: false,
          StartAt: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
        };
        this.$refs.startForm && this.$refs.startForm.resetFields();
        this.startFormData.ScheduleId = this.getScheduleId(row);
        this.startFormData.LaborCount = laborCount === null || laborCount === undefined || laborCount === ''
          ? undefined
          : Number(laborCount);
        this.startFormData.StartAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
      });
    },
    handleEndShift(row) {
      this.currentRow = row;
      this.endReadonly = false;
      this.end_loading = false;
      this.endDialogName = this.$t("UI.结班");
      this.endVisible = true;
      this.endFormData = {
        StartRecordId: this.getStartRecordId(row),
        AreaId: this.pickRow(row, 'AreaId', 'areaId'),
        WorkShiftId: this.pickRow(row, 'WorkShiftId', 'workShiftId'),
        LeaderUserId: this.pickRow(row, 'EndLeaderUserId', 'endLeaderUserId') || '',
        EndAt: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
      };
      this.$nextTick(() => {
        this.$refs.endForm && this.$refs.endForm.resetFields();
        this.endFormData.StartRecordId = this.getStartRecordId(row);
        this.endFormData.EndAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
      });
    },
    saveSchedule() {
      this.$refs.scheduleForm.validate(valid => {
        if (!valid || this.schedule_loading) return;
        this.schedule_loading = true;
        this.scheduleFormData.CreatedBy = this.$store.state.UserId;
        this.scheduleFormData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        const url = !this.scheduleFormData.Id ? "/api/LaborMgmt/CreateLineShiftSchedule" : "/api/LaborMgmt/UpdateLineShiftSchedule";
        this.$http.post(url, JSON.stringify(this.scheduleFormData)).then(res => {
          this.schedule_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.getData();
            this.scheduleVisible = false;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    updateScheduleLaborCount() {
      const scheduleId = this.startFormData.ScheduleId || (this.currentRow && this.getScheduleId(this.currentRow));
      if (!scheduleId || this.startFormData.LaborCount == null || this.startFormData.LaborCount === '') {
        return Promise.resolve(true);
      }
      const currentCount = this.currentRow && this.pickRow(this.currentRow, 'LaborCount', 'laborCount');
      if (currentCount !== undefined && currentCount !== null && currentCount !== ''
        && Number(currentCount) === Number(this.startFormData.LaborCount)) {
        return Promise.resolve(true);
      }
      return this.$http.get("/api/LaborMgmt/GetLineShiftScheduleById", { id: scheduleId }).then(res => {
        if (res.status != 200) {
          this.$message.error(this.resMessage(res));
          return false;
        }
        const schedule = res.data || {};
        schedule.LaborCount = this.startFormData.LaborCount;
        return this.$http.post("/api/LaborMgmt/UpdateLineShiftSchedule", JSON.stringify(schedule)).then(updateRes => {
          if (updateRes.status != 200) {
            this.$message.error(this.resMessage(updateRes));
            return false;
          }
          return true;
        });
      });
    },
    saveStart() {
      if (this.startReadonly) return;
      this.$refs.startForm.validate(valid => {
        if (!valid || this.start_loading) return;
        this.start_loading = true;
        if (!this.startFormData.ScheduleId && this.currentRow) {
          this.startFormData.ScheduleId = this.getScheduleId(this.currentRow);
        }
        this.startFormData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        const url = !this.startFormData.Id ? "/api/LaborMgmt/CreateLineStartRecord" : "/api/LaborMgmt/UpdateLineStartRecord";
        this.$http.post(url, JSON.stringify(this.startFormData)).then(res => {
          if (res.status != 200) {
            this.start_loading = false;
            this.$message.error(this.resMessage(res));
            return;
          }
          this.updateScheduleLaborCount().then(ok => {
            this.start_loading = false;
            if (!ok) return;
            this.$message.success(this.$t("UI.保存成功"));
            this.getData();
            this.startVisible = false;
          }).catch(() => {
            this.start_loading = false;
          });
        }).catch(() => {
          this.start_loading = false;
        });
      });
    },
    saveEnd() {
      if (this.endReadonly) return;
      this.$refs.endForm.validate(valid => {
        if (!valid || this.end_loading) return;
        this.end_loading = true;
        this.endFormData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        const url = !this.endFormData.Id ? "/api/LaborMgmt/CreateLineEndRecord" : "/api/LaborMgmt/UpdateLineEndRecord";
        this.$http.post(url, JSON.stringify(this.endFormData)).then(res => {
          this.end_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.getData();
            this.endVisible = false;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
  },
}
</script>

<style scoped>
.time-link {
  color: var(--color-theme2, #445ff7);
  cursor: pointer;
  text-decoration: underline;
}
.time-overdue,
.time-link.time-overdue {
  color: #de1c31;
}
</style>
