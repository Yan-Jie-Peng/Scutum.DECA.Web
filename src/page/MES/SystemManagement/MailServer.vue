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
          <el-table-column prop="SmtpHost" :label="$t('UI.SMTP服务器')">
          </el-table-column>
          <el-table-column prop="SmtpPort" :label="$t('UI.SMTP端口号')">
          </el-table-column>
          <el-table-column prop="SmtpUseSSL" :label="$t('UI.是否加密')">
            <template #default="{row,$index}">
              <div>
                <el-switch disabled v-model="row.SmtpUseSSL"></el-switch>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="UserName" :label="$t('UI.邮箱账号')">
          </el-table-column>
          <el-table-column prop="Password" :label="$t('UI.邮箱密码')">
          </el-table-column>
          <el-table-column prop="IsDefault" :label="$t('UI.是否默认')">
            <template #default="{row,$index}">
              <div>
                <el-switch disabled v-model="row.IsDefault"></el-switch>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="IsEnable" :label="$t('UI.是否可用')">
            <template #default="{row,$index}">
              <div>
                <el-switch disabled v-model="row.IsEnable"></el-switch>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="90" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" @click="handleEnable($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{row.IsEnable?"禁用":"启用"}}</el-button>
                  <el-button text class="main-operation-button" @click="handleDefault($index, row)" v-if="!row.IsDefault" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.设为默认') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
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

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.邮箱服务')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="110px" :rules="ruleForm">
        <el-row :gutter="10">
          <!-- <el-col :span="12">
            <el-form-item label="序号" prop="SN">
              <el-input-number :min="0" v-model="formData.SN" autocomplete="off"></el-input-number>
            </el-form-item>
          </el-col> -->
          <el-col :span="24">
            <el-form-item :label="$t('UI.SMTP服务器')" prop="SmtpHost">
              <el-input v-model="formData.SmtpHost" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.SMTP端口号')" prop="SmtpPort">
              <el-input v-model="formData.SmtpPort" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.是否加密')" prop="SmtpUseSSL">
              <el-switch v-model="formData.SmtpUseSSL"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.邮箱账号')" prop="UserName">
              <el-input v-model="formData.UserName" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.邮箱密码')" prop="Password">
              <el-input v-model="formData.Password" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.是否默认')" prop="IsDefault">
              <el-switch v-model="formData.IsDefault" autocomplete="off"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.是否可用')" prop="IsEnable">
              <el-switch v-model="formData.IsEnable" autocomplete="off"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" :autosize="{ minRows: 4 }" v-model="formData.Memo" autocomplete="off"></el-input>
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
export default {
  name: "MailServer",
  data() {
    return {
      suffix: 'SYS.MailServer.',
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
        SmtpHost: [
          { required: true, message: this.$t('UI.请输入SMTP服务器'), trigger: "change" }
        ],
        SmtpPort: [
          { required: true, message: this.$t('UI.请输入SMTP端口号'), trigger: "change" }
        ],
        Password: [
          { required: true, message: this.$t('UI.请输入邮箱密码'), trigger: "change" }
        ],
        UserName: [
          { required: true, message: this.$t('UI.请输入邮箱账号'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      currentJson: ""
    };
  },
  created() { },
  mounted() {
    this.getData();

  },
  methods: {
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


      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MailServer/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/MailServer/DeleteById";
        doc.$http.get(url, { id: row.MailServerId }).then(res => {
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
      this.getById(row.MailServerId)

    },
    handleEnable(index, row) {
      var url = !row.IsEnable ? "/api/MailServer/EnableById" : "/api/MailServer/DisableById";
      this.$http.get(url, { id: row.MailServerId }).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.getData();
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    handleDefault(index, row) {
      var url = "/api/MailServer/DefaultById";
      this.$http.get(url, { id: row.MailServerId }).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.getData();
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getById(id) {
      this.$http.get("/Api/MailServer/GetById?id=" + id).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.formData = result
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
        .catch(err => { });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.MailServerId
            ? "/api/MailServer/Update"
            : "/api/MailServer/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.MailServerId) {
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
      this.currentJson = ""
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
      this.currentJson = ""
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.formData = {
        SmtpHost: '',
        SmtpPort: '',
        SmtpUseSSL: false,
        UserName: "",
        Password: "",
        IsDefault: false,
        IsEnable: false,
        Memo: ""
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    },
  }
};
</script>
<style scoped>
</style>
