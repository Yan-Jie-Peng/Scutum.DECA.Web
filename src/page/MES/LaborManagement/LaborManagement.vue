<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.人员管理')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRangeList" type="daterange" range-separator="至" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" value-format="YYYY-MM-DD" style="width: 100%">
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
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ScheduleDate" :label="$t('UI.排班日期')" :formatter="DateTimeFormat" width="110" />
          <el-table-column prop="WorkShiftName" :label="$t('UI.班次')" width="100" />
          <el-table-column prop="WorkGroupName" :label="$t('UI.班组')" width="100" />
          <el-table-column :label="$t('UI.状态')" width="90">
            <template #default="{row}">
              <el-tag v-if="getLineStatus(row) === 'pending'" type="info">{{ $t('UI.待开班') }}</el-tag>
              <el-tag v-else-if="getLineStatus(row) === 'started'" type="success">{{ $t('UI.已开班') }}</el-tag>
              <el-tag v-else-if="getLineStatus(row) === 'ended'" type="warning">{{ $t('UI.已结班') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="LeaderUserName" :label="$t('UI.线长')" width="100">
            <template #default="{row}">{{ displayText(row.LeaderUserName) }}</template>
          </el-table-column>
          <el-table-column prop="StartAt" :label="$t('UI.开班时间')" width="150">
            <template #default="{row}">{{ formatDateTime(row.StartAt) }}</template>
          </el-table-column>
          <el-table-column prop="StaffConfirmed" :label="$t('UI.人员到岗')" width="80">
            <template #default="{row}">
              <template v-if="getLineStatus(row) !== 'pending'">
                <el-tag v-if="row.StaffConfirmed" type="success">{{ $t("UI.是") }}</el-tag>
                <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column prop="EquipmentOk" :label="$t('UI.设备正常')" width="80">
            <template #default="{row}">
              <template v-if="getLineStatus(row) !== 'pending'">
                <el-tag v-if="row.EquipmentOk" type="success">{{ $t("UI.是") }}</el-tag>
                <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column prop="MaterialReady" :label="$t('UI.物料齐套')" width="80">
            <template #default="{row}">
              <template v-if="getLineStatus(row) !== 'pending'">
                <el-tag v-if="row.MaterialReady" type="success">{{ $t("UI.是") }}</el-tag>
                <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column prop="EndAt" :label="$t('UI.结班时间')" width="150">
            <template #default="{row}">{{ formatDateTime(row.EndAt) }}</template>
          </el-table-column>
          <el-table-column prop="ShiftSummary" :label="$t('UI.班次总结')" min-width="120" show-overflow-tooltip>
            <template #default="{row}">{{ displayText(row.ShiftSummary) }}</template>
          </el-table-column>
          <el-table-column prop="IssueNotes" :label="$t('UI.问题记录')" min-width="120" show-overflow-tooltip>
            <template #default="{row}">{{ displayText(row.IssueNotes) }}</template>
          </el-table-column>
          <el-table-column prop="CreatedByUserName" :label="$t('UI.创建人')" width="100">
            <template #default="{row}">{{ displayText(row.CreatedByUserName) }}</template>
          </el-table-column>
          <el-table-column prop="CreatedAt" :label="$t('UI.创建时间')" width="150">
            <template #default="{row}">{{ formatDateTime(row.CreatedAt) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="200">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text v-if="getLineStatus(row) !== 'ended'" @click="handleEditRow($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text v-if="getLineStatus(row) === 'ended'" @click="handleViewRow(row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.查看") }}</el-button>
                <el-button text v-if="startShiftVisible(row)" @click="handleStartShift(row)" class="table-btn" :disabled="DisabledBtn(suffix+'Start')">{{ $t("UI.开班") }}</el-button>
                <el-button text v-if="endShiftVisible(row)" @click="handleEndShift(row)" class="table-btn" :disabled="DisabledBtn(suffix+'End')">{{ $t("UI.结班") }}</el-button>
                <el-button text v-if="deleteVisible(row)" class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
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
      <el-form ref="startForm" :model="startFormData" label-width="100px" :rules="startRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排班日期') + ':'">
              <el-input :model-value="formatDateTime(currentRow && currentRow.ScheduleDate, 'YYYY-MM-DD')" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'">
              <el-input :model-value="displayText(currentRow && currentRow.WorkShiftName)" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.线长') + ':'" prop="LeaderUserId">
              <el-select v-model="startFormData.LeaderUserId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in UserList" :key="index" :label="item.UserName" :value="item.UserId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'" prop="StartAt">
              <el-date-picker v-model="startFormData.StartAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员到岗') + ':'" prop="StaffConfirmed">
              <el-checkbox v-model="startFormData.StaffConfirmed"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备正常') + ':'" prop="EquipmentOk">
              <el-checkbox v-model="startFormData.EquipmentOk"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料齐套') + ':'" prop="MaterialReady">
              <el-checkbox v-model="startFormData.MaterialReady"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="startFormData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveStart" :loading="start_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="startVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 结班弹框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.结班')" v-model="endVisible" :close-on-click-modal="false">
      <el-form ref="endForm" :model="endFormData" label-width="100px" :rules="endRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.线长') + ':'">
              <el-input :model-value="displayText(currentRow && currentRow.LeaderUserName)" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'">
              <el-input :model-value="formatDateTime(currentRow && currentRow.StartAt)" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.结班时间') + ':'" prop="EndAt">
              <el-date-picker v-model="endFormData.EndAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次总结') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="endFormData.ShiftSummary" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.问题记录') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="endFormData.IssueNotes" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="endFormData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEnd" :loading="end_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="endVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看弹框（已结班） -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="$t('UI.查看')" v-model="viewVisible" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排班日期') + ':'">
              <span>{{ formatDateTime(viewData.ScheduleDate, 'YYYY-MM-DD') }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'">
              <span>{{ displayText(viewData.WorkShiftName) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班组') + ':'">
              <span>{{ displayText(viewData.WorkGroupName) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.线长') + ':'">
              <span>{{ displayText(viewData.LeaderUserName) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'">
              <span>{{ formatDateTime(viewData.StartAt) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.结班时间') + ':'">
              <span>{{ formatDateTime(viewData.EndAt) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员到岗') + ':'">
              <span>{{ viewData.StaffConfirmed ? $t('UI.是') : $t('UI.否') }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备正常') + ':'">
              <span>{{ viewData.EquipmentOk ? $t('UI.是') : $t('UI.否') }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料齐套') + ':'">
              <span>{{ viewData.MaterialReady ? $t('UI.是') : $t('UI.否') }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次总结') + ':'">
              <span>{{ displayText(viewData.ShiftSummary) }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.问题记录') + ':'">
              <span>{{ displayText(viewData.IssueNotes) }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewVisible = false" class="dialog-footer-cancel">{{ $t("UI.关闭") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PersonnelMgmt',
  data() {
    return {
      suffix: 'LBR.PersonnelMgmt.',
      activeAreaId: '',
      schedule_loading: false,
      start_loading: false,
      end_loading: false,
      loading: false,
      scheduleDialogName: this.$t('UI.生产排班'),
      startDialogName: this.$t('UI.开班'),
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
      },
      startRules: {
        LeaderUserId: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
        StartAt: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
      },
      endRules: {
        EndAt: [{ required: true, message: this.$t('UI.请选择'), trigger: "change" }],
      },
      scheduleVisible: false,
      startVisible: false,
      endVisible: false,
      viewVisible: false,
      TotalCount: 0,
      scheduleFormData: {},
      startFormData: {
        StaffConfirmed: false,
        EquipmentOk: false,
        MaterialReady: false,
      },
      endFormData: {},
      viewData: {},
      currentRow: null,
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
  },
  mounted() {
    this.getAreaList();
    this.getWorkShiftList();
    this.getWorkGroupList();
    this.getUserList();
  },
  methods: {
    getAreaId(item) {
      return item.AreaId != null ? item.AreaId : item.Id;
    },
    getWorkShiftId(item) {
      return item.WorkShiftId != null ? item.WorkShiftId : item.Id;
    },
    displayText(val) {
      if (val === null || val === undefined || val === '') return '';
      return val;
    },
    formatDateTime(val, fmt) {
      if (!val) return '';
      return this.$moment(val).format(fmt || 'YYYY-MM-DD HH:mm:ss');
    },
    getLineStatus(row) {
      if (!row) return 'pending';
      if (row.EndRecordId || row.EndAt) return 'ended';
      if (row.StartRecordId || row.StartAt) return 'started';
      return 'pending';
    },
    startShiftVisible(row) {
      return this.getLineStatus(row) === 'pending';
    },
    endShiftVisible(row) {
      return this.getLineStatus(row) === 'started';
    },
    deleteVisible(row) {
      return this.getLineStatus(row) === 'pending';
    },
    getAreaList() {
      this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.AreaList = JSON.parse(res.data).Collection || JSON.parse(res.data);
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
          this.WorkShiftList = JSON.parse(res.data).Collection || JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getWorkGroupList() {
      this.$http.post("/api/MasterData/GetWorkGroupList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.WorkGroupList = JSON.parse(res.data).Collection || JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getUserList() {
      this.$http.post("/api/SystemMgmt/GetUserList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.UserList = JSON.parse(res.data).Collection || JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.searchData.PageIndex = 1;
      this.getData();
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
            let result = JSON.parse(res.data);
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
        doc.$http.get("/api/LaborMgmt/DeleteLineShiftScheduleById", { id: row.Id }).then(res => {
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
        this.scheduleFormData = { AreaId: this.getAreaIdValue() };
        this.$refs.scheduleForm && this.$refs.scheduleForm.resetFields();
        this.scheduleFormData.AreaId = this.getAreaIdValue();
      });
    },
    getAreaIdValue() {
      const id = Number(this.activeAreaId);
      return isNaN(id) ? this.activeAreaId : id;
    },
    handleEditRow(index, row) {
      this.currentRow = row;
      const status = this.getLineStatus(row);
      if (status === 'pending') {
        this.schedule_loading = false;
        this.scheduleVisible = true;
        this.scheduleDialogName = this.$t("UI.编辑");
        this.$http.get("/api/LaborMgmt/GetLineShiftScheduleById", { id: row.Id }).then(res => {
          if (res.status == 200) {
            this.scheduleFormData = JSON.parse(res.data);
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      } else if (status === 'started') {
        this.start_loading = false;
        this.startVisible = true;
        this.startDialogName = this.$t("UI.编辑");
        this.$http.get("/api/LaborMgmt/GetLineStartRecordById", { id: row.StartRecordId }).then(res => {
          if (res.status == 200) {
            this.startFormData = JSON.parse(res.data);
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }
    },
    handleViewRow(row) {
      this.viewData = { ...row };
      this.viewVisible = true;
    },
    handleStartShift(row) {
      this.currentRow = row;
      this.start_loading = false;
      this.startVisible = true;
      this.startDialogName = this.$t("UI.开班");
      this.$nextTick(() => {
        this.startFormData = {
          ScheduleId: row.Id,
          AreaId: row.AreaId || this.getAreaIdValue(),
          WorkShiftId: row.WorkShiftId,
          StaffConfirmed: false,
          EquipmentOk: false,
          MaterialReady: false,
          StartAt: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
        };
        this.$refs.startForm && this.$refs.startForm.resetFields();
        this.startFormData.ScheduleId = row.Id;
        this.startFormData.StartAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
      });
    },
    handleEndShift(row) {
      this.currentRow = row;
      this.end_loading = false;
      this.endVisible = true;
      this.endFormData = {
        StartRecordId: row.StartRecordId,
        AreaId: row.AreaId,
        WorkShiftId: row.WorkShiftId,
        LeaderUserId: row.LeaderUserId,
        EndAt: this.$moment().format("YYYY-MM-DD HH:mm:ss"),
      };
      this.$nextTick(() => {
        this.$refs.endForm && this.$refs.endForm.resetFields();
        this.endFormData.StartRecordId = row.StartRecordId;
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
    saveStart() {
      this.$refs.startForm.validate(valid => {
        if (!valid || this.start_loading) return;
        this.start_loading = true;
        if (!this.startFormData.ScheduleId && this.currentRow) {
          this.startFormData.ScheduleId = this.currentRow.Id;
        }
        this.startFormData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        const url = !this.startFormData.Id ? "/api/LaborMgmt/CreateLineStartRecord" : "/api/LaborMgmt/UpdateLineStartRecord";
        this.$http.post(url, JSON.stringify(this.startFormData)).then(res => {
          this.start_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.getData();
            this.startVisible = false;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    saveEnd() {
      this.$refs.endForm.validate(valid => {
        if (!valid || this.end_loading) return;
        this.end_loading = true;
        this.endFormData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        this.$http.post("/api/LaborMgmt/CreateLineEndRecord", JSON.stringify(this.endFormData)).then(res => {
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
</style>
