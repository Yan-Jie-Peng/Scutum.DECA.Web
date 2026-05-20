<template>
  <div v-dialogDrag>
    <div>
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.Func_Create_Title')}}</el-button>
          <!-- <el-button :disabled="DisabledBtn(suffix+'Add')" @click="showType" type="primary">{{$t('UI.Ctl_RequestPolicy_RequestType_Title')}}</el-button> -->
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="AndonTypeName" :label="$t('UI.Ctl_RequestPolicy_RequestType_Title')">
            <!-- <template #default="{row}">
              <div>
                {{ getPolicyTypeName(row.RequestPolicyId) }}
              </div>
            </template> -->
          </el-table-column>
          <el-table-column prop="AdnRequestPersons" :label="$t('UI.Ctl_RequestPolicy_AdnRequestPersons_Title')">
          </el-table-column>
          <el-table-column prop="ThresholdTime" :label="$t('UI.Ctl_RequestPolicy_ThresholdTime_Title')">
          </el-table-column>
          <el-table-column prop="AdnRequestSuperiorPersons" :label="$t('UI.Ctl_RequestPolicy_AdnRequestSuperiorPersons_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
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
    <el-dialog custom-class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="180px" :rules="ruleForm">
        <el-row :gutter="10" :style="{'max-height':$store.state.maxTableHeight-140+'px',overflow:'auto'}">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_RequestPolicy_RequestType_Title') + ':'" prop="AndonTypeId">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.AndonTypeId">
                <el-option v-for="(item, index) in RequestTypeList" :key="index" :value="item.AndonTypeId" :label="item.AndonTypeName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_RequestPolicy_AdnRequestPersons_Title') + ':'" prop="checkList">
              <div class="item-out" v-loading="loadingUser" v-if="UsersList.length>0">
                <div class="item-container" v-for="(item,index) in UsersList" :key="index">
                  <el-checkbox v-model="item.checked" @change="changeChecked(item)">
                    {{item.UserName}}
                  </el-checkbox>
                </div>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_RequestPolicy_ThresholdTime_Title') + ':'" prop="ThresholdTime">
              <el-input-number v-model="formData.ThresholdTime" :min="0"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_RequestPolicy_AdnRequestSuperiorPersons_Title') + ':'" prop="checkList2">
              <div class="item-out" v-loading="loadingUser" v-if="UsersList2.length>0">
                <div class="item-container" v-for="(item,index) in UsersList2" :key="index">
                  <el-checkbox v-model="item.checked" @change="changeChecked2(item)">
                    {{item.UserName}}
                  </el-checkbox>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-tabs v-model="activeName">
          <el-tab-pane label="呼叫人" name="first">
            <el-container style="height: 400px; border: 1px solid #eee;">
              <el-aside style="width:100%">
                <div class="item-out" v-loading="loadingUser" v-if="UsersList.length>0">
                  <div class="item-container" v-for="(item,index) in UsersList" :key="index">
                    <el-checkbox v-model="item.checked" @change="changeChecked(item)">
                      {{item.UserName}}
                    </el-checkbox>
                  </div>
                </div>
                <div class="item-out" v-loading="loadingUser" v-else>
                  <span style="display: block;  text-align: center;width: 100%;">暂无用户</span>
                </div>
              </el-aside>
            </el-container>
          </el-tab-pane>
          <el-tab-pane label="上级呼叫人" name="second">
            <el-container style="height: 400px; border: 1px solid #eee;">
              <el-aside style="width:100%">
                <div class="item-out" v-loading="loadingUser" v-if="UsersList2.length>0">
                  <div class="item-container" v-for="(item,index) in UsersList2" :key="index">
                    <el-checkbox v-model="item.checked" @change="changeChecked2(item)">
                      {{item.UserName}}
                    </el-checkbox>
                  </div>
                </div>
                <div class="item-out" v-loading="loadingUser" v-else>
                  <span style="display: block;  text-align: center;width: 100%;">暂无用户</span>
                </div>
              </el-aside>
            </el-container>
          </el-tab-pane>
        </el-tabs> -->
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 呼叫类型 -->
    <el-dialog draggable custom-class="dialog-small " :append-to-body="true" :title="$t('UI.Ctl_RequestPolicy_RequestType_Title')" v-model="typeVisible" :close-on-click-modal="false" top='60px' v-if="typeVisible">
      <div>
        <RequestType pageFrom="controlHome" v-if="currentCommand==1" @refreshRequestType="getRequestType"></RequestType>
      </div>
      <!-- <template #footer>
        <span class="dialog-footer">
          <el-button @click="typeVisible = false;currentCommand=0" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template> -->
    </el-dialog>
  </div>
</template>
<script>
import RequestType from './RequestType.vue';
export default {
  name: "RequestPolicy",
  data() {
    return {
      suffix: 'ADN.AndonPolicy.',
      currentCommand: 0,
      typeVisible: false,
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.Ctl_RequestPolicy_RequestType_Title'),
          value: "RequestPolicyName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      loadingUser: false,
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "RequestPolicyName",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        AndonTypeId: [
          { required: true, message: this.$t('UI.Msg_RequestPolicy_RequestType'), trigger: "change" }
        ],
        ThresholdTime: [
          { required: true, message: this.$t('UI.Msg_RequestPolicy_ThresholdTime'), trigger: "change" }
        ],
        checkList: [
          { required: true, message: this.$t('UI.Msg_RequestPolicy_AdnRequestPersons'), trigger: "input" }
        ],
        checkList2: [
          { required: true, message: this.$t('UI.Msg_RequestPolicy_AdnRequestSuperiorPersons'), trigger: "input" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      UsersList: [],
      UsersList2: [],
      checkList: [],
      checkList2: [],
      RequestTypeList: []
    };
  },
  created() { },
  components: { RequestType },
  mounted() {
    this.getData();
    this.getUsers()
    this.getRequestType()
  },
  methods: {
    showType() {
      this.typeVisible = true
      this.currentCommand = 1
    },
    getPolicyTypeName(id) {
      let obj = this.RequestTypeList.find(a => {
        return a.AndonTypeId == id
      })
      if (obj) {
        return obj.AndonTypeName
      }
    },
    changeChecked(item) {
      if (item.checked) {
        let arr = this.checkList.filter(a => {
          return a.PersonId == item.UserId
        })
        if (arr.length == 0) {
          this.checkList.push({
            PersonId: item.UserId,
            PersonName: item.UserName,
          })
        }
      } else {
        this.checkList.forEach((item0, index0) => {
          if (item.UserId == item0.PersonId) {
            this.checkList.splice(index0, 1)
          }
        })
      }
      this.$nextTick(function () {
        if (this.checkList.length > 0) {
          this.formData.checkList = this.checkList.length
        } else {
          this.formData.checkList = ""
        }
      })
    },
    changeChecked2(item) {
      if (item.checked) {
        let arr = this.checkList2.filter(a => {
          return a.PersonId == item.UserId
        })
        if (arr.length == 0) {
          this.checkList2.push({
            PersonId: item.UserId,
            PersonName: item.UserName,
          })
        }
      } else {
        this.checkList2.forEach((item0, index0) => {
          if (item.UserId == item0.PersonId) {
            this.checkList2.splice(index0, 1)
          }
        })
      }
      this.$nextTick(function () {
        if (this.checkList2.length > 0) {
          this.formData.checkList2 = this.checkList2.length
        } else {
          this.formData.checkList2 = ""
        }
      })
    },
    getUsers() {
      let doc = this
      this.loadingUser = true
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: "IsEnable", FieldValues: [1], Operator: "Equals" });
      filters.push({ FieldName: "IsDelete", FieldValues: [0], Operator: "Equals" });
      sortFilter.filterConditions = filters
      return new Promise(resolve => {
        doc.$http.post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter)).then(res => {
          this.loadingUser = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.UsersList = JSON.parse(JSON.stringify(result))
            doc.UsersList2 = JSON.parse(JSON.stringify(result))
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })

    },
    getRequestType() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/AndonType/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.RequestTypeList = result
            if (this.RequestTypeList.length == 1 && this.editVisible && this.dialogName == '新增') {
              this.formData.AndonTypeId = this.RequestTypeList[0].AndonTypeId
            }
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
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
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.RequestPolicyName &&
        this.searchData.RequestPolicyName != ""
      ) {
        filters.push({
          FieldName: "RequestPolicyName",
          FieldValues: [this.searchData.RequestPolicyName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/AndonRequestPolicy/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            console.log(this.tableData)
            this.tableData.forEach(item => {
              let AdnRequestPersons = item.AdnRequestPerson.map(a => {
                return a.PersonName
              })
              item.AdnRequestPersons = AdnRequestPersons.join(",")
              let AdnRequestSuperiorPersons = item.AdnRequestSuperiorPerson.map(a => {
                return a.PersonName
              })
              item.AdnRequestSuperiorPersons = AdnRequestSuperiorPersons.join(",")
            })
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
        var url = "/api/AndonRequestPolicy/DeleteById?id=" + row.RequestPolicyId;
        doc.$http.post(url).then(res => {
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
    async handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.checkList = [];
      let AdnRequestPerson = JSON.parse(JSON.stringify(row.AdnRequestPerson))
      let AdnRequestSuperiorPerson = JSON.parse(JSON.stringify(row.AdnRequestSuperiorPerson))
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        this.formData.checkList = AdnRequestPerson.length > 0 ? AdnRequestPerson.length : ""
        this.formData.checkList2 = AdnRequestSuperiorPerson.length > 0 ? AdnRequestSuperiorPerson.length : ""
        this.$refs.form.resetFields();
      });
      if (this.UsersList.length == 0) {
        await this.getUsers()
      }
      doc.checkList = AdnRequestPerson;
      doc.checkList2 = AdnRequestSuperiorPerson;
      this.UsersList.forEach(item1 => {
        item1.checked = false
        this.checkList.forEach(item2 => {
          if (item1.UserId == item2.PersonId) {
            item1.checked = true
          }
        })
      })
      this.UsersList2.forEach(item1 => {
        item1.checked = false
        this.checkList2.forEach(item2 => {
          if (item1.UserId == item2.PersonId) {
            item1.checked = true
          }
        })
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.RequestPolicyId
            ? "/api/AndonRequestPolicy/Update"
            : "/api/AndonRequestPolicy/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let AdnRequestPerson = [];
          this.checkList.forEach(item => {
            AdnRequestPerson.push({
              personId: item.PersonId,
              personName: item.PersonName
            });
          });
          let AdnRequestSuperiorPerson = [];
          this.checkList2.forEach(item => {
            AdnRequestSuperiorPerson.push({
              personId: item.PersonId,
              personName: item.PersonName
            });
          });
          this.formData.AdnRequestPerson = AdnRequestPerson;
          this.formData.AdnRequestSuperiorPerson = AdnRequestSuperiorPerson;
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.RequestPolicyId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
              } else {
                doc.getData();
              }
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
      this.checkList = [];
      this.UsersList.forEach(item => {
        item.checked = false
      })
      this.checkList2 = [];
      this.UsersList2.forEach(item => {
        item.checked = false
      })
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.form.resetFields();
        if (this.RequestTypeList.length == 1) {
          this.formData.AndonTypeId = this.RequestTypeList[0].AndonTypeId

        }
      });
    }
  }
};
</script>
<style scoped>
.item-out {
  padding: 0 10px;
}
.item-container {
  position: relative;
  float: left;
  width: 90px;
  overflow: hidden;
  height: 24px;
  box-sizing: border-box;
  float: left;
  line-height: 40px;
  display: flex;
  align-items: center;
}
.item-container >>> .el-checkbox {
  width: 100%;
  overflow: hidden;
  margin-right: 4px;
}
.item-container >>> .el-checkbox__label {
  width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  line-height: 12px;
}
.aside-li {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
