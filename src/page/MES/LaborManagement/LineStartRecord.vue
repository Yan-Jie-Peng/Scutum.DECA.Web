<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.生产开班')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DateRange" type="daterange" range-separator="至" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" value-format="YYYY-MM-DD" style="width: 100%">
            </el-date-picker>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.AreaId" :placeholder="$t('UI.请选择区域')" filterable clearable style="width: 100%">
              <el-option v-for="(item, index) in AreaList" :key="index" :label="item.AreaName" :value="item.Id" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.WorkShiftId" :placeholder="$t('UI.请选择班次')" filterable clearable style="width: 100%">
              <el-option v-for="(item, index) in WorkShiftList" :key="index" :label="item.WorkShiftName" :value="item.Id" />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
          <!-- <el-button class="add-action-btn" @click="handleQuickStart" :disabled="DisabledBtn(suffix+'QuickStart')">{{ $t("UI.一键开班") }}</el-button> -->
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="AreaName" :label="$t('UI.区域')">
          </el-table-column>
          <el-table-column prop="WorkShiftName" :label="$t('UI.班次')">
          </el-table-column>
          <el-table-column prop="ScheduleDate" :label="$t('UI.排班日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="LeaderUserName" :label="$t('UI.线长')">
          </el-table-column>
          <el-table-column prop="StartAt" :label="$t('UI.开班时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="StaffConfirmed" :label="$t('UI.人员到岗')" width="80">
            <template #default="{row}">
              <el-tag v-if="row.StaffConfirmed" type="success">{{ $t("UI.是") }}</el-tag>
              <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="EquipmentOk" :label="$t('UI.设备正常')" width="80">
            <template #default="{row}">
              <el-tag v-if="row.EquipmentOk" type="success">{{ $t("UI.是") }}</el-tag>
              <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="MaterialReady" :label="$t('UI.物料齐套')" width="80">
            <template #default="{row}">
              <el-tag v-if="row.MaterialReady" type="success">{{ $t("UI.是") }}</el-tag>
              <el-tag v-else type="info">{{ $t("UI.否") }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.区域') + ':'" prop="AreaId">
              <el-select v-model="formData.AreaId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" @change="onAreaChange">
                <el-option v-for="(item, index) in AreaList" :key="index" :label="item.AreaName" :value="item.AreaId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'" prop="WorkShiftId">
              <el-select v-model="formData.WorkShiftId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" @change="onShiftChange">
                <el-option v-for="(item, index) in WorkShiftList" :key="index" :label="item.WorkShiftName" :value="item.WorkShiftId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.排班日期') + ':'" prop="ScheduleId">
              <el-select v-model="formData.ScheduleId" :placeholder="$t('UI.请先选择排班')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in ScheduleList" :key="index" :label="item.ScheduleDate + ' - ' + item.AreaName + ' - ' + item.WorkShiftName" :value="item.Id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.线长') + ':'" prop="LeaderUserId">
              <el-select v-model="formData.LeaderUserId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in UserList" :key="index" :label="item.UserName" :value="item.UserId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.开班时间') + ':'" prop="StartAt">
              <el-date-picker v-model="formData.StartAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员到岗') + ':'" prop="StaffConfirmed">
              <el-checkbox v-model="formData.StaffConfirmed"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备正常') + ':'" prop="EquipmentOk">
              <el-checkbox v-model="formData.EquipmentOk"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料齐套') + ':'" prop="MaterialReady">
              <el-checkbox v-model="formData.MaterialReady"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'LineStartRecord',
  data() {
    return {
      suffix: 'LBR.LineStartRecord.',
      edit_loading: false,
      loading: false,
      dialogName: this.$t('UI.开班'),
      AreaList: [],
      WorkShiftList: [],
      ScheduleList: [],
      UserList: [],
      searchData: {
        QuickKeyword: "",
        DateRange: [],
        AreaId: "",
        WorkShiftId: "",
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        AreaId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
        WorkShiftId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
        ScheduleId: [
          { required: true, message: this.$t('UI.请先选择排班'), trigger: "change" }
        ],
        LeaderUserId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
        StartAt: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {
        StaffConfirmed: false,
        EquipmentOk: false,
        MaterialReady: false,
      },
    }
  },
  created() { },
  computed: {},
  watch: {},
  async mounted() {
    this.getData()
    this.getAreaList()
    this.getWorkShiftList()
    this.getUserList()
  },
  methods: {
    getAreaList() {
      this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.AreaList = JSON.parse(res.data).Collection || JSON.parse(res.data);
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
    getUserList() {
      this.$http.post("/api/SystemMgmt/GetUserList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.UserList = JSON.parse(res.data).Collection || JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getScheduleList() {
      if (!this.formData.AreaId || !this.formData.WorkShiftId) {
        this.ScheduleList = [];
        return;
      }
      var sortFilter = {
        sortConditions: [{ FieldName: "ScheduleDate", Operator: "DESC" }],
        pageCondition: {
          PageIndex: 1,
          PageSize: 200
        }
      };
      var filters = [];
      filters.push({ FieldName: "AreaId", FieldValues: [this.formData.AreaId], Operator: "Equals" });
      filters.push({ FieldName: "WorkShiftId", FieldValues: [this.formData.WorkShiftId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post("/api/LaborMgmt/GetLineShiftScheduleList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ScheduleList = result.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaChange() {
      this.getScheduleList();
    },
    onShiftChange() {
      this.getScheduleList();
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
      this.searchData.AreaId = "";
      this.searchData.WorkShiftId = "";
      this.searchData.DateRange = [];
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "Id", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "AreaName",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.AreaId && this.searchData.AreaId != "") {
          filters.push({ FieldName: "AreaId", FieldValues: [this.searchData.AreaId], Operator: "Equals" });
        }
        if (this.searchData.WorkShiftId && this.searchData.WorkShiftId != "") {
          filters.push({ FieldName: "WorkShiftId", FieldValues: [this.searchData.WorkShiftId], Operator: "Equals" });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'ScheduleDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'ScheduleDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/LaborMgmt/GetLineStartRecordList", JSON.stringify(sortFilter))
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

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/LaborMgmt/DeleteLineStartRecordById";
        doc.$http.get(url, { id: row.Id }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t("UI.开班");
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          StaffConfirmed: false,
          EquipmentOk: false,
          MaterialReady: false,
        };
        this.$refs.form.resetFields();
      });
    },
    handleQuickStart() {
      if (!this.formData.AreaId || !this.formData.WorkShiftId) {
        this.$message.warning(this.$t("UI.请先选择排班"));
        return;
      }
      this.$http.get("/api/LaborMgmt/GetActiveLineStartByArea", { areaId: this.formData.AreaId, workShiftId: this.formData.WorkShiftId }).then(res => {
        if (res.status == 200) {
          let activeStart = JSON.parse(res.data);
          if (activeStart && activeStart.Id) {
            this.$message.warning(this.$t("UI.该车间班次已有活跃开班记录"));
            return;
          }
        }
        var doc = this;
        doc.$confirmMsg(function () {
          doc.$http.post("/api/LaborMgmt/StartLine", JSON.stringify({ AreaId: doc.formData.AreaId, WorkShiftId: doc.formData.WorkShiftId })).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.一键开班成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        });
      });
    },
    handleEdit(index, row) {
      this.edit_loading = false;
      this.editVisible = true;
      this.dialogName = this.$t("UI.编辑");
      var doc = this;
      var url = "/api/LaborMgmt/GetLineStartRecordById";
      doc.$http.get(url, { id: row.Id }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          doc.formData = result;
          doc.getScheduleList();
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (doc.edit_loading) {
            return;
          }
          doc.edit_loading = true;
          doc.formData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          let url = !doc.formData.Id ? "/api/LaborMgmt/CreateLineStartRecord" : "/api/LaborMgmt/UpdateLineStartRecord";
          doc.$http.post(url, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              this.getData();
              doc.editVisible = false;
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
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
  },
}
</script>

<style scoped>
</style>
