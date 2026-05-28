<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
            </div>
            <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>{{ $t('UI.高级搜索') }}</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
          <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-more-item">
              <newOption v-model="aaa" placeholder="" :disabled='false' filterable :optionData="optionData0"></newOption>
            </div>
            <div class="t-search-more-item">
              <el-input v-model="aaa" clearable></el-input>
            </div>
            <div class="m-more-action-row">
              <el-button>{{ $t('UI.搜索') }}</el-button>
              <el-button>{{ $t('UI.重置') }}</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="KeyType" :label="$t('UI.类型')" width="80"></el-table-column>
          <el-table-column prop="KeyCode" :label="$t('UI.编码')" width="100">
            <template #default="{row}">
              <el-button text @click="handleLook(row)" style="padding:3px 0px">
                {{ row.KeyCode }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="KeyName" :label="$t('UI.名称')" width="150"></el-table-column>
          <el-table-column prop="Description" :label="$t('UI.描述')" show-overflow-tooltip=""></el-table-column>
          <el-table-column prop="IsNoticeOwner" :label="$t('UI.通知本人')" width="100">
            <template #default="{row}">
              <span class=""></span>
              <el-tag class="trueTag" v-if="row.IsNoticeOwner">·</el-tag>
              <el-tag class="falseTag" v-else style="">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="IsNoticeRole" :label="$t('UI.通知角色')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.IsNoticeRole" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="IsNoticeLeader" :label="$t('UI.通知领导')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.IsNoticeLeader" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="IsPush" :label="$t('UI.是否推送通知（APP）')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.IsPush" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" style="padding: 3px 0" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.修改') }}</el-button>
                <el-button text v-if="!row.IsEnable" @click="handleEnable($index, row)" style="padding: 3px 0" v-has="suffix+'enable'">{{ $t('UI.启用') }}</el-button>
                <el-button text v-if="row.IsEnable" @click="handleEnable($index, row)" style="padding: 3px 0" v-has="suffix+'unEnable'">{{ $t('UI.停用') }}</el-button>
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
    <el-dialog class="dialog-small" :title="dialogName" v-model="editVisible" width="700px" top="1vh" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.类型')" prop="KeyName">
              <el-input v-model="formData.KeyType" clearable :readonly="dialogName == $t('UI.查看') || dialogName == $t('UI.编辑')">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.编码')" prop="KeyCode">
              <el-input v-model="formData.KeyCode" clearable :readonly="dialogName == $t('UI.查看') || dialogName == $t('UI.编辑')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称')" prop="KeyName">
              <el-input v-model="formData.KeyName" clearable :readonly="dialogName == $t('UI.查看') || dialogName == $t('UI.编辑')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Description" clearable :readonly="dialogName == $t('UI.查看') || dialogName == $t('UI.编辑')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item label="">
              <el-checkbox :label="$t('UI.通知本人')" v-model="formData.IsNoticeOwner"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="">
              <el-checkbox :label="$t('UI.通知角色')" v-model="formData.IsNoticeRole" @change="changeRole(formData.IsNoticeRole)"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="">
              <el-checkbox :label="$t('UI.通知领导')" v-model="formData.IsNoticeLeader"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="">
              <el-checkbox :label="$t('UI.推送通知（APP）')" v-model="formData.IsPush"></el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-if="formData.IsNoticeRole">
        <el-tab-pane :label="$t('UI.角色分配')" name="first">
          <el-transfer ref="myTransfer" filterable :filter-placeholder="$t('UI.请输入角色名称')" :props="{
              key: 'RoleId',
              label: 'RoleName'
            }" :titles="[$t('UI.角色列表'), $t('UI.角色分配')]" v-model="RoleIDs" :data="RoleList" v-if="editVisible"> </el-transfer>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" class="dialog-footer-sure" @click="saveEdit" :loading="edit_loading" v-if="dialogName != $t('UI.查看')">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "systemMsgSetting",
  data() {
    return {
      suffix: 'System:SystemMsgSetting:',
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "KeyCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "KeyName"
        }
      ],
      innerData: "",
      edit_form2_loading: false,
      editCompanyVisible: false,
      HeadPortrait: "",
      SystemMsgSettingId: "",
      UserRoles: [], //编辑的时候，该用户的角色
      edit_loading: false, //防止重复提交
      loading: false,
      dialogName: "",
      roleList: [],
      passwordVisible: false, //重置密码
      formDataPassword: {
        defaultPwd: "",
        defaultPwd2: ""
      },
      activeName: "first",
      searchData: {
        optionValue: "KeyName", //默认显示的下拉
        KeyName: "",
        KeyCode: "",
        IsDelete: "",
        RoleId: "",
        PageIndex: 1,
        PageSize: 20
      },
      roleTableData: [],
      rolePageIndex: 1,
      rolePageSize: 10,
      roleTotalCount: 0,
      multipleSelectionRole: [],
      tableData: [],
      ruleForm: {
        KeyCode: [{ required: true, message: this.$t('UI.请填写编码'), trigger: "change" }],
        KeyName: [{ required: true, message: this.$t('UI.请填写名称'), trigger: "change" }]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {
        KeyCode: "",
        KeyName: "",
        EMail: "",
        Memo: "",
        Password: "",
        IsDelete: 0,
        UserRoles: []
      },
      RoleList: [],
      RoleIDs: []
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.InitRole();
  },
  methods: {
    changeRole(IsNoticeRole) {
      this.RoleIDs = []
    },
    //触发搜索
    toSearch(v1, v2) {
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    InitRole() {
      var doc = this;
      var filters = [];
      this.$http.post("/api/SystemMgmt/GetRoleList", "{}").then(res => {
        if (res.status == 200) {
          doc.RoleList = JSON.parse(res.data).Collection;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    //获取角色列表-不翻頁
    getRoleList() {
      this.$http.post("/api/SystemMgmt/GetRoleList", "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.roleList = result;
          let arr = [];
          result.forEach(item => {
            arr.push({
              Memo: item.Memo,
              RoleId: item.RoleId,
              RoleName: item.RoleName
            });
          });
          this.roleList = arr;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    //搜索
    refreshSearch() {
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
        sortConditions: [{ FieldName: "IsEnable", Operator: "ASC" }, { FieldName: "KeyCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.KeyName && this.searchData.KeyName != "") {
        filters.push({
          FieldName: "KeyName",
          FieldValues: this.searchData.KeyName,
          Operator: "Contains"
        });
      }
      if (this.searchData.KeyCode && this.searchData.KeyCode != "") {
        filters.push({
          FieldName: "KeyCode",
          FieldValues: this.searchData.KeyCode,
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/SystemMsgSetting/GetList", JSON.stringify(sortFilter))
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
    // 编辑操作
    handleEdit(index, row) {
      this.activeName = "first";
      this.RoleIDs = [];
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.SystemMsgSettingId = row.SystemMsgSettingId;
      this.$nextTick(function () {
        this.edit_loading = false;
        this.formData = JSON.parse(JSON.stringify(row));
        this.getSystemMsgSetting(row.SystemMsgSettingId);
      });
    },
    handleEnable(index, row) {
      let url
      let text
      if (row.IsEnable) {
        url = "/api/SystemMsgSetting/UnEnable"
        text = this.$t('UI.确定停用吗？')
      } else {
        url = "/api/SystemMsgSetting/Enable"
        text = this.$t('UI.确定启用吗？')
      }
      let doc = this
      this.$confirm(text, this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        doc.$http.get(url, { id: row.SystemMsgSettingId })
          .then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.操作成功'))
              doc.getData();
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          })
      }).catch(() => {
      });

    },
    //查看
    handleLook(row) {
      this.activeName = "first";
      this.RoleIDs = [];
      this.dialogName = this.$t('UI.查看');
      this.editVisible = true;
      this.SystemMsgSettingId = row.SystemMsgSettingId;
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
        this.getSystemMsgSetting(row.SystemMsgSettingId);
      });
    },

    //获取该用户详情
    getSystemMsgSetting(SystemMsgSettingId) {
      this.$http
        .get("/Api/SystemMsgSetting/GetById", {
          id: SystemMsgSettingId
        })
        .then(res => {
          if (res.status == 200) {
            this.formData = JSON.parse(res.data);
            this.formData.SystemMsgAssignRoles.forEach(item => {
              this.RoleIDs.push(item.RoleId);
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(err => { });
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      doc.formData.SystemMsgAssignRoles = [];
      doc.RoleIDs.forEach(item => {
        var d = {
          SystemMsgSettingId: doc.formData.SystemMsgSettingId,
          RoleId: item
        };
        doc.formData.SystemMsgAssignRoles.push(d);
      });
      var url = "/api/SystemMsgSetting/Update";
      doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.保存成功"));
          doc.editVisible = false;
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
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
    }
  }
};
</script>
<style scoped>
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
</style>
