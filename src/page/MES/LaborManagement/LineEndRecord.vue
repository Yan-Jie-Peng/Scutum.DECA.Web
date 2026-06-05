<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.生产结班')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRangeList" type="daterange" range-separator="至" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" value-format="YYYY-MM-DD" style="width: 100%">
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
          <!-- <el-button class="add-action-btn" @click="handleQuickEnd" :disabled="DisabledBtn(suffix+'QuickEnd')">{{ $t("UI.一键结班") }}</el-button> -->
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
          <el-table-column prop="LeaderUserName" :label="$t('UI.线长')">
          </el-table-column>
          <el-table-column prop="StartAt" :label="$t('UI.开班时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="EndAt" :label="$t('UI.结班时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="ShiftSummary" :label="$t('UI.班次总结')">
          </el-table-column>
          <el-table-column prop="IssueNotes" :label="$t('UI.问题记录')">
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
              <el-select v-model="formData.AreaId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" @change="onAreaShiftChange">
                <el-option v-for="(item, index) in AreaList" :key="index" :label="item.AreaName" :value="item.AreaId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次') + ':'" prop="WorkShiftId">
              <el-select v-model="formData.WorkShiftId" :placeholder="$t('UI.请选择')" filterable clearable style="width: 100%" @change="onAreaShiftChange">
                <el-option v-for="(item, index) in WorkShiftList" :key="index" :label="item.WorkShiftName" :value="item.WorkShiftId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.关联开班') + ':'" prop="StartRecordId">
              <el-select v-model="formData.StartRecordId" :placeholder="$t('UI.请先开班')" filterable clearable style="width: 100%">
                <el-option v-for="(item, index) in ActiveStartList" :key="index" :label="item.AreaName + ' - ' + item.WorkShiftName + ' (' + $moment(item.StartAt).format('YYYY-MM-DD HH:mm:ss') + ')'" :value="item.Id" />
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
            <el-form-item :label="$t('UI.结班时间') + ':'" prop="EndAt">
              <el-date-picker v-model="formData.EndAt" type="datetime" :placeholder="$t('UI.请选择')" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.班次总结') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.ShiftSummary" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.问题记录') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.IssueNotes" :placeholder="$t('UI.输入备注')"></el-input>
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
  name: 'LineEndRecord',
  data() {
    return {
      suffix: 'LBR.LineEndRecord.',
      edit_loading: false,
      loading: false,
      dialogName: this.$t('UI.结班'),
      AreaList: [],
      WorkShiftList: [],
      ActiveStartList: [],
      UserList: [],
      searchData: {
        QuickKeyword: "",
        DataRangeList: [],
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
        StartRecordId: [
          { required: true, message: this.$t('UI.请先开班'), trigger: "change" }
        ],
        LeaderUserId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
        EndAt: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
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
    getActiveStartList() {
      if (!this.formData.AreaId || !this.formData.WorkShiftId) {
        this.ActiveStartList = [];
        return;
      }
      this.$http.get("/api/LaborMgmt/GetActiveLineStartByArea", { areaId: this.formData.AreaId, workShiftId: this.formData.WorkShiftId }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          if (result) {
            this.ActiveStartList = [result];
          } else {
            this.ActiveStartList = [];
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaShiftChange() {
      this.getActiveStartList();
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
      this.searchData.DataRangeList = [];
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
        .post("/api/LaborMgmt/GetLineEndRecordList", JSON.stringify(sortFilter))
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
        var url = "/api/LaborMgmt/DeleteLineEndRecordById";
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
      this.dialogName = this.$t("UI.结班");
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {};
        this.$refs.form.resetFields();
      });
    },
    handleQuickEnd() {
      if (!this.formData.AreaId || !this.formData.WorkShiftId) {
        this.$message.warning(this.$t("UI.请先开班"));
        return;
      }
      this.$http.get("/api/LaborMgmt/GetActiveLineStartByArea", { areaId: this.formData.AreaId, workShiftId: this.formData.WorkShiftId }).then(res => {
        if (res.status == 200) {
          let activeStart = JSON.parse(res.data);
          if (!activeStart || !activeStart.Id) {
            this.$message.warning(this.$t("UI.没有活跃的开班记录"));
            return;
          }
          var doc = this;
          doc.$confirmMsg(function () {
            doc.$http.post("/api/LaborMgmt/EndLine", JSON.stringify({ StartRecordId: activeStart.Id, AreaId: doc.formData.AreaId, WorkShiftId: doc.formData.WorkShiftId })).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.一键结班成功"));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          });
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    handleEdit(index, row) {
      this.edit_loading = false;
      this.editVisible = true;
      this.dialogName = this.$t("UI.编辑");
      var doc = this;
      var url = "/api/LaborMgmt/GetLineEndRecordById";
      doc.$http.get(url, { id: row.Id }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          doc.formData = result;
          doc.getActiveStartList();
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
          let url = !doc.formData.Id ? "/api/LaborMgmt/CreateLineEndRecord" : "/api/LaborMgmt/UpdateLineEndRecord";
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
