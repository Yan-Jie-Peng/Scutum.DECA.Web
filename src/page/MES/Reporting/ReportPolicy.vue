<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default={$index}>{{  $index+1 }}</template>
          </el-table-column>
          <el-table-column prop="PolicyCode" :label="$t('UI.策略编码')">
          </el-table-column>
          <el-table-column prop="PolicyName" :label="$t('UI.策略名称')">
          </el-table-column>
          <el-table-column prop="ReportCode" :label="$t('UI.报告模板编码')">
          </el-table-column>
          <el-table-column prop="SendSchedule" :label="$t('UI.发送时间')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="90" align="center">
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.报告策略')" v-model="editVisible" :close-on-click-modal="false" top="40px">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.策略编码')" prop="PolicyCode">
              <el-input v-model="formData.PolicyCode" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.策略名称')" prop="PolicyName">
              <el-input v-model="formData.PolicyName" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.报告模板')" prop="ReportId">
              <el-select v-model="formData.ReportId" filterable style="width:calc(100% - 60px)">
                <el-option v-for="(item,index) in ReportList" :key="index" :value="item.ReportId" :label="item.ReportName">
                </el-option>
              </el-select>
              <span style="display:inline-block;width:60px;box-sizing:border-box;padding-left:10px;cursor:pointer;color:var(--el-color-primary)" @click="copyReport">{{ $t('UI.复制链接') }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.发送方式')" prop="">
              <el-radio value="1" checked>{{ $t('UI.邮箱发送') }}</el-radio>
            </el-form-item>
          </el-col>
          <el-col :span=" 12">
            <el-form-item :label="$t('UI.邮箱服务器')" prop="MailServerId">
              <el-select v-model="formData.MailServerId" filterable>
                <el-option v-for="(item,index) in MailServerList" :key="index" :value="item.MailServerId" :label="item.UserName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮件主题')" prop="MailSubject">
              <el-input v-model="formData.MailSubject" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.邮件内容')" prop="MailBody">
              <div id="editor"></div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.发送时间')" prop="SendSchedule">
              <el-input v-model="formData.SendSchedule" autocomplete="off" style="width:calc(100% - 60px)"></el-input>
              <el-popover placement="top-start" title="" :width="200" trigger="hover">
                <template #reference>
                  <div style="height:100%;width:60px;;display:flex;align-items:center;float:right;cursor: pointer;">
                    <el-icon style="font-size:20px;margin-left:10px">
                      <QuestionFilled />
                    </el-icon>
                  </div>
                </template>
                <div>
                  <span class="dot"></span>{{ $t('UI.每隔5秒执行一次：*/5 * * * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每隔1分钟执行一次：0 */1 * * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每天23点执行一次：0 0 23 * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每天凌晨1点执行一次：0 0 1 * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每月1号凌晨1点执行一次：0 0 1 1 * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每月最后一天23点执行一次：0 0 23 L * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每周星期天凌晨1点实行一次：0 0 1 ? * L') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.在26分、29分、33分执行一次：0 26,29,33 * * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每天的0点、13点、18点、21点都执行一次：0 0 0,13,18,21 * * ?') }}
                  <br>
                  <span class="dot"></span>{{ $t('UI.每天的7点到21点都执行一次：0 0 7-21 * * ?') }}
                </div>
              </el-popover>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.接收者')" prop="UserIDs">
              <el-select v-model="formData.UserIDs" filterable multiple>
                <el-option v-for="(item,index) in UserList" :key="index" :value="item.UserId" :label="item.UserName">
                  <span>{{item.UserName}}</span>
                  <span style="float:right">{{item.EMail}}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="cancelEdit" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from '../../../assets/js/bus'
import E from "wangeditor";
export default {
  name: "ReportPolicy",
  data() {
    return {
      suffix: 'System:ReportPolicy:',
      editor: "",
      ReportList: [],
      UserList: [],
      ReportPolicyList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.名称'),
          value: ""
        },

      ],
      edit_loading: false, //防止重复提交
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        PolicyCode: [
          { required: true, message: this.$t('UI.请输入策略编码'), trigger: "change" }
        ],
        PolicyName: [
          { required: true, message: this.$t('UI.请输入策略名称'), trigger: "change" }
        ],
        ReportId: [
          { required: true, message: this.$t('UI.请选择报告模板'), trigger: "change" }
        ],
        MailServerId: [
          { required: true, message: this.$t('UI.请选择邮箱服务器'), trigger: "change" }
        ],
        SendSchedule: [
          { required: true, message: this.$t('UI.请输入发送时间'), trigger: "change" }
        ],
        UserIDs: [
          { required: true, message: this.$t('UI.请选择接收者'), trigger: "change" }
        ],
        MailSubject: [
          { required: true, message: this.$t('UI.请输入邮件主题'), trigger: "change" }
        ],
        MailBody: [
          { required: true, message: this.$t('UI.请输入邮件内容'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      copyUrl: "",
      WebSiteUrl: this.$store.state.SystemSettingArgs.WebSiteUrl,
      MailServerList: []
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.getReportList()
    this.getUserList()
    this.getMailServerList()

  },
  methods: {
    copyReport() {
      if (!this.formData.ReportId) {
        return
      }
      let obj = this.ReportList.find(a => {
        return a.ReportId == this.formData.ReportId
      })
      this.copyUrl = this.WebSiteUrl + "Report?ReportCode=" + obj.ReportCode

      navigator.clipboard.writeText(this.copyUrl)
        .then(() => {
          this.$message.success(this.$t('UI.复制成功'))
        })
        .catch(() => {
          this.$message.error(this.$t('UI.复制失败'))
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
    getReportList() {
      var sortFilter = {

      };
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Report/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.ReportList = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getUserList() {
      var sortFilter = {

      };
      var filters = [
        {
          fieldName: "IsEnable",
          fieldValues: [true],
          operator: "Equals"
        },
        {
          fieldName: "IsDelete",
          fieldValues: [false],
          operator: "Equals"
        }];
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.UserList = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getMailServerList() {
      var sortFilter = {

      };
      var filters = [
        {
          fieldName: "IsEnable",
          fieldValues: [true],
          operator: "Equals"
        }
      ];
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/MailServer/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.MailServerList = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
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


      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/ReportPolicy/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/ReportPolicy/DeleteById";
        doc.$http.get(url, { id: row.ReportPolicyId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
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
      this.canEdit = true;
      this.activeName = "first";
      this.editVisible = true;
      this.edit_loading = false
      this.getById(row.ReportPolicyId)

    },
    getById(id) {
      this.$http.post("/Api/ReportPolicy/GetById?id=" + id).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.formData = result
          if (result.ReportMailMethod.length > 0) {
            this.formData.MailBody = result.ReportMailMethod[0].MailBody
            this.formData.MailServerId = result.ReportMailMethod[0].MailServerId
            this.formData.MailSubject = result.ReportMailMethod[0].MailSubject
          }
          let UserIDs = []
          result.ReportRecipient.forEach(item => {
            UserIDs.push(item.UserId)
          })
          this.formData.UserIDs = UserIDs
          this.$nextTick(function () {
            if (!this.editor) {
              this.editor = new E("#editor");
              this.editor.config.height = 200;
              this.editor.config.uploadImgShowBase64 = true;
              this.editor.config.zIndex = 500;
              this.editor.config.placeholder = "";
              this.editor.create();
            }
            this.editor.txt.html(this.formData.MailBody);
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
      this.formData.MailBody = this.$utf16toEntities(
        // this.editor.txt.text()
        this.editor.txt.html()
      );
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let ReportMailMethod = [{
            MailServerId: this.formData.MailServerId,
            MailSubject: this.formData.MailSubject,
            MailBody: this.formData.MailBody
          }]
          let ReportRecipient = []
          this.formData.UserIDs.forEach(item => {
            ReportRecipient.push({
              UserId: item
            })
          })
          let formData = JSON.parse(JSON.stringify(this.formData))
          formData.ReportMailMethod = ReportMailMethod
          formData.ReportRecipient = ReportRecipient
          let url1 = doc.formData.ReportPolicyId
            ? "/api/ReportPolicy/Update"
            : "/api/ReportPolicy/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true

          this.$http.post(url1, JSON.stringify(formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.editor.txt.clear();
              if (!doc.formData.ReportPolicyId) {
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
    cancelEdit() {
      this.editVisible = false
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
      this.$forceUpdate();
      this.formData = {
        Memo: ""
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
        if (!this.editor) {
          this.editor = new E("#editor");
          this.editor.config.height = 200;
          this.editor.config.uploadImgShowBase64 = true;
          this.editor.config.zIndex = 500;
          this.editor.config.placeholder = "";
          this.editor.create();
        }
        this.editor.txt.clear();
      });
    },
  }
};
</script>
<style scoped>
.dot {
  width: 2px;
  height: 2px;
  border-radius: 5px;
  background-color: #999;
}
</style>
