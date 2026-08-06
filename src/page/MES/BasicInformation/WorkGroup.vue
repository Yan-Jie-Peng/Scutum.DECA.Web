<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.班组')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkGroupCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkGroupName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading">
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
              <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <!-- <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="WorkGroupCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.WorkGroupCode">
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="WorkGroupName">
              <el-input v-model="formData.WorkGroupName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-if="false">
        <el-tab-pane :label="$t('UI.用户列表')" name="first">
          <el-container style="height: 400px; border: 1px solid #eee;">
            <el-aside style="border-right:1px solid #eee;width:50%">
              <div style="margin-top: 15px">
                <el-input :placeholder="$t('UI.搜索姓名')" v-model="searchValue" class="aside-input-search" @keyup.enter="searchUser">
                  <template #prefix>
                    <i class="el-input__icon el-icon-search"></i>
                  </template>
                  <template #suffix>
                    <span class="aside-sousuo" @click="searchUser">{{ $t('UI.搜索') }}</span>
                  </template>
                </el-input>
              </div>
              <ul class="aside-ul" style="height:290px;margin-top:10px">
                <li :class="
                    hasCheckList(item)
                      ? 'aside-li aside-li-checked'
                      : 'aside-li '
                  " v-for="(item, index) in UserTableData" :key="index" @click="selectUser(item)">
                  {{ item.UserName }}
                </li>
              </ul>
              <!-- <el-table :row-key="getKey" :data="userTableData" border class="table" ref="multipleTable" header-cell-class-name="table-header" @selection-change="handleSelectionChangeUser">
                <el-table-column prop="UserCode" :label="$t('UI.账号')" align="center"></el-table-column>
                <el-table-column prop="UserName" :label="$t('UI.名称')" align="center"></el-table-column>
             
              </el-table> -->
              <div class="pagination">
                <el-pagination small :current-page="UserPageIndex" :page-size="UserPageSize" layout="prev, pager, next" :total="UserTotalCount" @current-change="handleCurrentChangeUser"></el-pagination>
              </div>
            </el-aside>
            <el-main style="width:50%">
              <div style="fontSize:10px;color:#333333">
                {{ $t('UI.已选') }}：{{ checkList.length }}{{ $t('UI.名用户') }}
              </div>
              <div class="main-ul-out">
                <ul class="main-checked-ul">
                  <el-radio-group v-model="radioValue">
                    <li class="main-checked-li" v-for="(item, index) in checkList" :key="index">
                      <div class="main-checked-name">
                        <span style="width:80px;display:inline-block;white-space:nowrap;">{{ item.UserName }}</span>
                        <el-radio class="radio" :label="item.UserId" @click="checkRadio(item)">{{ $t('UI.领班') }}</el-radio>
                      </div>
                      <div class="main-checked-code">{{ item.UserCode }}</div>
                      <i class="el-icon-close" style="right:-4px" @click="deleteUser(item, index)"></i>
                    </li>
                  </el-radio-group>
                </ul>
              </div>
            </el-main>
          </el-container>
          <!-- <el-table
            :data="UserTableData"
            border
            class="table"
            ref="multipleTable"
            header-cell-class-name="table-header"
            @selection-change="handleSelectionChangeUser"
            @row-click="showRow"
            :row-key="getRowKey"
            v-if="editVisible"
          >
            <el-table-column
              type="selection"
              width="55"
              align="center"
              :reserve-selection="true"
            ></el-table-column>
            <el-table-column label="领班" show-overflow-tooltip>
              <template #default="{row,$index}">
                <el-radio class="radio" v-model="radio" :label="row.UserId"
                  >&nbsp;</el-radio
                >
              </template>
            </el-table-column>
            <el-table-column
              prop="UserName"
              label="名称"
              align="center"
            ></el-table-column>
            <el-table-column
              prop="Telephone"
              label="固话"
              align="center"
            ></el-table-column>
            <el-table-column
              prop="MobilePhone"
              label="手机"
              align="center"
            ></el-table-column>
            <el-table-column
              prop="EMail"
              label="邮箱"
              align="center"
            ></el-table-column>
         
          </el-table>
          <div class="pagination">
            <el-pagination
              background
              :current-page="UserPageIndex"
              :page-size="UserPageSize"
              layout="prev, pager, next"
              :total="UserTotalCount"
              @current-change="handleCurrentChangeUser"
            ></el-pagination>
          </div> -->
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/workGroup'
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

export default {
  name: "WorkGroup",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.WorkGroup.',
      checkList: [],
      searchValue: "",
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.货位'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        WorkGroupCode: "",
        WorkGroupName: "",
        PageIndex: 1,
        PageSize: 20
      },
      UserPageIndex: 1,
      UserPageSize: 10,
      UserTableData: [],
      UserTotalCount: 0,
      multipleSelectionUser: [],
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        WorkGroupCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        WorkGroupName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ]
      },
      editVisible: false,
      WorkCenterList: [],
      TotalCount: 0,
      radioValue: "",
      selected: {},
      formData: {}
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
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
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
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
    checkRadio(item) {
      this.radioValue = item.UserId
    },
    searchUser() {
      this.userPageIndex = 1;
      this.getUserListPagination();
    },
    //左侧选中
    hasCheckList(item) {
      let arr = this.checkList.filter(item0 => {
        return item0.UserId == item.UserId;
      });
      if (arr.length == 0) {
        return false;
      } else {
        return true;
      }
    },

    //选择用户
    selectUser(item) {
      let arr = this.checkList.filter(item0 => {
        return item0.UserId == item.UserId;
      });
      if (arr.length == 0) {
        this.checkList.unshift(JSON.parse(JSON.stringify(item)));
      } else {
        for (let i = 0; i < this.checkList.length; i++) {
          if (this.checkList[i].UserId == item.UserId) {
            this.checkList.splice(i, 1);
          }
        }
      }
    },
    //删除用户
    deleteUser(item, index) {
      if (item.UserId == this.radioValue) {
        this.radioValue = "";
      }
      this.checkList.splice(index, 1);
    },
    showRow(row) {
      //赋值给radio
      this.radioValue = row.UserId;
      this.selected = row;
    },
    getRowKey(row) {
      return row.UserId;
    },
    //获取角色列表-不翻頁
    getUserList() {
      this.$http.post("/api/SystemMgmt/GetUserList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.UserList = result;
          let arr = [];
          result.forEach(item => {
            arr.push({
              Memo: item.Memo,
              UserId: item.UserId,
              UserName: item.UserName,
              UserCode: item.UserCode,
              Telephone: item.Telephone,
              MobilePhone: item.MobilePhone,
              EMail: item.EMail
            });
          });
          this.UserList = arr;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    //获取用户列表-翻頁
    getUserListPagination() {
      var sortFilter = {
        pageCondition: {
          PageIndex: this.UserPageIndex,
          PageSize: this.UserPageSize
        }
      }
      var filters = [];
      if (this.searchValue) {
        filters.push({
          FieldName: "UserName",
          FieldValues: [this.searchValue],
          Operator: "Contains"
        });
      }
      filters.push({ FieldName: "IsEnable", FieldValues: [1], Operator: "Equals" });
      filters.push({ FieldName: "IsDelete", FieldValues: [0], Operator: "Equals" });
      sortFilter.filterConditions = filters
      this.$http
        .post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.UserTotalCount = result.TotalCount;
            let arr = [];
            result.Collection.forEach(item => {
              arr.push({
                Memo: item.Memo,
                UserId: item.UserId,
                UserName: item.UserName,
                UserCode: item.UserCode,
                Telephone: item.Telephone,
                MobilePhone: item.MobilePhone,
                EMail: item.EMail
              });
            });
            this.UserTableData = arr;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    //弹出框角色列表分页导航
    handleCurrentChangeUser(val) {
      this.UserPageIndex = val;
      this.getUserListPagination();
    },
    // 多选操作
    handleSelectionChangeUser(val) {
      this.multipleSelectionUser = val;
    },
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = res.data.Collection;
        }
      });
    },
    changeDate() {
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
      this.searchData.WorkGroupCode = "";
      this.searchData.WorkGroupName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkGroupCode = "";
      this.searchData.WorkGroupName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkGroupCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "WorkGroupCode",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.WorkGroupName && this.searchData.WorkGroupName !== "") {
          filters.push({
            FieldName: "WorkGroupName",
            FieldValues: [this.searchData.WorkGroupName],
            Operator: "Contains"
          });
        }
        if (this.searchData.WorkGroupCode && this.searchData.WorkGroupCode !== "") {
          filters.push({
            FieldName: "WorkGroupCode",
            FieldValues: [this.searchData.WorkGroupCode],
            Operator: "Contains"
          });
        }
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MasterData/GetWorkGroupList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = res.data;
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
        var url = "/api/MasterData/DeleteWorkGroupById";
        doc.$http.get(url, { id: row.WorkGroupId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.searchValue = "";
      this.radioValue = "";
      this.checkList = [];
      this.searchUser();
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.edit_loading = false
      this.editVisible = true;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        // doc.getUserUser(row.WorkGroupId);
      });
    },
    //获取该用户详情
    getUserUser(WorkGroupId) {
      this.$http
        .get("/api/MasterData/GetWorkGroupById", {
          id: WorkGroupId
        })
        .then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.WorkGroupUser = result.WorkGroupUser;
            this.checkList = result.WorkGroupUser;
            this.checkList.forEach(item => {
              if (item.IsLeader) {
                this.radioValue = item.UserId;
              }
            });
            // this.toggleSelection(result.WorkGroupUser);
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(err => { });
    },
    //切换勾选项
    toggleSelection(rows) {
      this.UserTableData.forEach(item => {
        delete item.checked;
      });
      if (rows) {
        rows.forEach(row => {
          this.UserTableData.forEach(item1 => {
            if (item1.UserId == row.UserId) {
              item1.checked = true;
            }
          });
          this.UserList.forEach(item1 => {
            if (item1.UserId == row.UserId) {
              this.$refs.multipleTable.toggleRowSelection(item1, true);
            }
          });
          if (row.IsLeader) {
            this.showRow(row);
          }
        });
      } else {
        this.$refs.multipleTable.clearSelection();
      }
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          // let WorkGroupUser = [];
          // this.checkList.forEach(item => {
          //   let selectvalue = false;
          //   if (item.UserId == doc.radioValue) {
          //     selectvalue = true;
          //   }
          //   WorkGroupUser.push({
          //     UserId: item.UserId,
          //     IsLeader: selectvalue
          //   });
          // });
          // this.formData.WorkGroupUser = WorkGroupUser;
          let url1 = doc.formData.WorkGroupId
            ? "/api/MasterData/UpdateWorkGroup"
            : "/api/MasterData/CreateWorkGroup";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.WorkGroupId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading = false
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
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.searchValue = "";
      this.radioValue = "";
      this.checkList = [];
      this.searchUser();
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          StartTime: "",
          EndTime: "",
          IsCrossDay: 0,
          Description: "",
          Memo: ""
        };
        this.$refs["formData"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
.radio {
  margin-left: 20px;
  transform: scale(0.9);
}
.radio >>> .el-radio__label {
  font-size: 10px;
}
</style>

<style scoped>
>>> .el-input--small .el-input__suffix {
  right: 4px !important;
}
>>> .el-input__suffix {
  height: auto;
  top: 3px;
  bottom: 3px;
}
.aside-sousuo {
  line-height: 17px;
}
>>> .el-input--small.el-input--suffix .el-input__inner {
}
>>> .el-radio-group {
  display: inline-block;
}
</style>
