<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <!-- <el-button type="primary" @click="ERPSync" v-loading.fullscreen="loadingERPSync" element-loading-custom-class="darkLoading" element-loading-background="rgba(0,0,0,0.7)" :element-loading-text="$store.state.ERPSyncLoading" v-has="suffix+'sync'"> {{$t("UI.Func_Sync_Title")}} </el-button> -->
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="DepartmentCode" :label="$t('UI.Ctl_DepartmentCode_Title')">
          </el-table-column>
          <el-table-column prop="DepartmentName" :label="$t('UI.Ctl_DepartmentName_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">用户配置</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_ParentID_Title') + ':'" prop="ParentId">
              <el-select v-model="formData.ParentId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canEdit">
                <el-option v-for="(item, index) in DepartmentList" :key="index" :value="item.DepartmentId" :label="item.DepartmentName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_DepartmentCode_Title') + ':'" prop="DepartmentCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.DepartmentCode">
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_DepartmentName_Title') + ':'" prop="DepartmentName">
              <el-input v-model="formData.DepartmentName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_IsEndpoint_Title') + ':'" prop="IsEndpoint">
              <el-switch v-model="formData.IsEndpoint"> </el-switch>
            </el-form-item>
          </el-col>

          <el-col :span="16">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-show="formData.IsEndpoint">
        <el-tab-pane label="用户列表" name="first">
          <div class="item-out">
            <div class="item-container" v-for="(item,index) in UserTableData" :key="index">
              <el-checkbox v-model="item.checked" @change="changeChecked(item)" :disabled="item.IsBindDepartment&&!item.checked&&item.DepartmentId!=formData.DepartmentId">
                {{item.UserName}}
              </el-checkbox>
              <el-tooltip effect="dark" content="设为Leader" placement="top-start">
                <el-radio v-show="item.checked" v-model="leaderValue" @change="changeRadio(item)" :label="item.UserId"> </el-radio>
              </el-tooltip>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "Department",
  data() {
    return {
      suffix: 'Factory:Department:',
      loadingERPSync: false,
      leaderValue: "",
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "编码",
          value: "DepartmentCode"
        },
        {
          label: "名称",
          value: "DepartmentName"
        }
      ],
      ProductList: [],
      MemberId: "",
      UserName: "",
      edit_loading: false, //防止重复提交
      dialogName: "部门",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "DepartmentCode",
        PageIndex: 1,
        PageSize: 20
      },
      UserPageIndex: 1,
      UserPageSize: 5,
      UserTableData: [],
      UserTotalCount: 0,
      multipleSelectionUser: [],
      tableData: [],
      ruleForm: {
        DepartmentCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        DepartmentName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ]
      },
      editVisible: false,
      DepartmentList: [],
      TotalCount: 0,
      radio: "",
      selected: {},
      formData: {},
      dialogUserVisible: false,
      ReferenceSelection: []
    };
  },
  created() { },
  components: {},
  mounted() {
    this.InitDepartmentList();
    this.getData();
  },
  methods: {
    ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/ERPSync/DepartmentSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.Msg_System_SyncSucess'))
            doc.getData()
          } else {
            doc.getData()
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getData()
        })
      })
    },
    changeRadio(item) {
    },
    getRowKey(row) {
      return row.UserId;
    },
    //获取用户列表-翻頁
    getUserListPagination() {
      let doc = this
      this.UserTableData = []
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: "IsEnable", FieldValues: [1], Operator: "Equals" });
      filters.push({ FieldName: "IsDelete", FieldValues: [0], Operator: "Equals" });
      sortFilter.filterConditions = filters
      return new Promise(function (resolve, reject) {
        doc.$http
          .post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              doc.UserTableData = result;
              resolve(res)
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          });
      })

    },
    //弹出框角色列表分页导航
    handleCurrentChangeUser(val) {
      this.UserPageIndex = val;
      this.getUserListPagination();
    },

    InitDepartmentList: function () {
      var doc = this;
      var url = "/api/Department/GetList";
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: "IsEndpoint", FieldValues: [0], Operator: "Equals" });
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.DepartmentList = JSON.parse(res.data).Collection;
        }
      });
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "DepartmentCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.DepartmentName &&
        this.searchData.DepartmentName != ""
      ) {
        filters.push({
          FieldName: "DepartmentName",
          FieldValues: [this.searchData.DepartmentName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.DepartmentCode &&
        this.searchData.DepartmentCode != ""
      ) {
        filters.push({
          FieldName: "DepartmentCode",
          FieldValues: [this.searchData.DepartmentCode],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/Department/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/Department/DeleteById";
        doc.$http.get(url, { id: row.DepartmentId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.leaderValue = ""
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));

        Promise.all([this.getUserListPagination(), doc.getDepartment(row.DepartmentId)]).then(([r1, r2]) => {
          if (r1.status == 200 && r2.status == 200) {
            let result = JSON.parse(r2.data);
            doc.formData = result;
            if (doc.formData.ParentId == "0") {
              doc.formData.ParentId = "";
            }
            doc.UserTableData.forEach(item1 => {
              result.DepartmentUser.forEach(item2 => {
                if (item1.UserId == item2.UserId) {
                  item1.checked = true
                  item1.DepartmentId = row.DepartmentId
                }
              })
            })
            //切换勾选项
            result.DepartmentUser.forEach(row => {
              if (row.IsLeader == true) {
                doc.leaderValue = row.UserId
              }
            });
          }
        })
      });
    },
    //获取该部门详情
    getDepartment(DepartmentId) {
      let doc = this
      return new Promise(function (resolve, reject) {
        doc.$http
          .get("/api/Department/GetById", {
            id: DepartmentId
          })
          .then(res => {
            if (res.status == 200) {
              resolve(res)
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          })
          .catch(err => { });
      })

    },

    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (
            doc.formData.DepartmentId &&
            doc.formData.ParentId == doc.formData.DepartmentId
          ) {
            return doc.$message.error("上级部门不能选择本部门");
          }
          if (doc.formData.ParentId == "") {
            doc.formData.ParentId = 0;
          }
          var DetailList = [];
          if (doc.formData.IsEndpoint) {
            doc.UserTableData.forEach(item1 => {
              if (item1.checked) {
                var detail = {
                  UserId: item1.UserId,
                  UserCode: item1.UserCode,
                  UserName: item1.UserName,
                  isLeader: doc.leaderValue == item1.UserId ? true : false
                };
                DetailList.push(detail)
              }
            });
          }
          this.formData.DepartmentUser = DetailList;
          let url1 = doc.formData.DepartmentId
            ? "/api/Department/Update"
            : "/api/Department/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              doc.InitDepartmentList();
              if (!doc.formData.DepartmentId) {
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
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.leaderValue = ""
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          IsEndpoint: false,
          Memo: ""
        };
        this.$refs.formData.resetFields();
      });
      this.getUserListPagination();

      // this.UserTableData.forEach(item => {
      //   item.checked = false
      //   item.DepartmentId = ""
      // })
    },
    changeChecked(item) {
      if (!item.checked) {
        this.leaderValue = ""
      }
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

.item-container {
  position: relative;
  float: left;
  width: 132px;
  overflow: hidden;
  height: 40px;
  box-sizing: border-box;
  float: left;
  line-height: 40px;
  padding-right: 20px;
  display: flex;
  align-items: center;
}
.item-container >>> .el-checkbox {
  /* width: 100%; */
  overflow: hidden;
  margin-right: 4px;
}
.item-container >>> .el-checkbox__label {
  width: calc(100% - 24px);
  /* overflow: hidden; */
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  line-height: 12px;
}
.item-container >>> .el-radio__label {
  display: none;
}
</style>
