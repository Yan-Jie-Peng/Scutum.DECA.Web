<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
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
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight  + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="index" :label="$t('UI.序号')" min-width="20%">
          </el-table-column>
          <el-table-column prop="MoldName" :label="$t('UI.模具')">
          </el-table-column>
          <el-table-column prop="MoldFailureName" :label="$t('UI.故障代码')">
          </el-table-column>
          <el-table-column prop="DeclareUserName" :label="$t('UI.申报人')">
          </el-table-column>
          <el-table-column prop="DeclareDateTime" :label="$t('UI.申报日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column :label="$t('UI.功能')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleRepair($index, row)" class="table-btn" :disabled="DisabledBtn(suffixRepairRequest+'Add')">{{ $t('UI.维修申请') }}</el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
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
    <!-- 弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.故障申报')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.申报日期')" prop="DeclareDateTime">
          <el-date-picker v-model="formData.DeclareDateTime" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('UI.模具')" prop="MoldId">
          <!-- <el-input class="input-with-select">
            <template #prepend>
              <el-select v-if="loadingMold" v-model="formData.MoldId" filterable clearable placeholder="请选择">
                <el-option v-for="(item,index) in MoldList" :value="item.MoldId" :label="item.MoldName" :key="index"></el-option>
              </el-select>
              <span v-else>正在加载模具...</span>
            </template>
            <template #append>
              <el-button icon="el-icon-refresh" @click="InitMold"></el-button>
            </template>
          </el-input> -->
          <el-input :placeholder="$t('UI.请选择')" v-model="formData.MoldName" readonly>
            <template #append>
              <el-button @click="showProduct" icon="el-icon-search"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.模具故障')" prop="MoldFailureId">
          <el-select v-model="formData.MoldFailureId" filterable clearable :placeholder="$t('UI.请选择')">
            <el-option v-for="(item,index) in MoldFailureList" :key="index" :value="item.MoldFailureId" :label="item.MoldFailureName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="Memo" :label="$t('UI.备注')">
          <el-input v-model="formData.Memo" type="textarea" :autosize="{ minRows: 1 }">
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 做维修申请单 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.维修申请单')" v-model="repairVisible" :close-on-click-modal="false">
      <el-form ref="formRepair" :model="formDataRepair" label-width="100px" :rules="ruleFormRepair">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.单据号')" prop="OrderNO">
              <el-input v-model="formDataRepair.OrderNO" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障申报')" prop="MoldFailureName">
              <el-input :placeholder="$t('UI.请选择')" v-model="formDataRepair.MoldFailureName" disabled>

              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <el-select v-model="formDataRepair.MoldId" filterable clearable :placeholder="$t('UI.请选择')" disabled>
                <el-option v-for="(item,index) in MoldList" :value="item.MoldId" :label="item.MoldName" :key="index"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.单据日期')" prop="OrderDate">
              <el-date-picker v-model="formDataRepair.OrderDate" type="date" :clearable="false" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formDataRepair.Memo" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveRepair" class="dialog-footer-sure" :loading="repair_loading">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="repairVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogMold v-model:visible="visibleMold" @setMold="
    setMold"></dialogMold>
  </div>
</template>

<script>
export default {
  name: 'MoldFailureDeclareRecord',
  data() {
    return {
      suffix: 'MLD.MoldFailureDeclare.',
      suffixRepairRequest: 'MLD.MoldRepairRequest.',
      visibleMold: false,
      edit_loading: false,
      ruleForm: {
        DeclareDateTime: [
          { required: true, message: this.$t('UI.请输入申报日期'), trigger: "change" }
        ],
        MoldFailureId: [
          { required: true, message: this.$t('UI.请选择模具故障'), trigger: "change" }
        ],
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ]
      },
      loadingMold: false,
      MoldFailureList: [],
      MoldList: [],
      editVisible: false,
      formData: {},
      TotalCount: 0,
      dataList: [],
      loading: false,
      repairVisible: false,
      repair_loading: false,
      formDataRepair: {},
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "MoldFailureCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "MoldFailureName"
        }
      ],
      searchData: {
        optionValue: "MoldFailureCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
    this.InitMoldFailure();
    this.InitMold();
  },
  methods: {

    showProduct() {
      this.visibleMold = true
    },
    setMold(val) {
      if (val && val.length > 0) {
        this.formData.MoldId = val[0].MoldId
        this.formData.MoldName = val[0].MoldName
      }
    },
    //做维修申请单
    handleRepair(index, row) {
      this.repairVisible = true;
      this.$nextTick(function () {
        this.$refs.formRepair.resetFields();
        this.formDataRepair = {
          OrderDate: this.$moment().format("YYYY-MM-DD"),
          MoldStatus: "",
          MoldFailureId: row.MoldFailureId,
          MoldFailureName: row.MoldFailureName,
          MoldId: row.MoldId,
          MoldRequisitionToDeclare: [{
            MoldFailureDeclareRecordId: row.MoldFailureDeclareRecordId
          }],
          Memo: "",
          OrderStatus: ""
        }
      })
      var url = '/api/SystemMgmt/GetOrderNo';
      this.$http.get(url, { 'businessType': 'MoldRepairRequisitionOrder' }).then(res => {
        if (res.status == 200) {
          this.formDataRepair.OrderNO = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveRepair() {
      let doc = this;
      this.$refs["formRepair"].validate(validate => {
        if (validate) {
          let URL = "/api/MoldRepairRequisitionOrder/Create"
          doc.formDataRepair.HandleUserId = doc.$store.state.UserId;
          doc.formDataRepair.HandleDateTime = doc.$moment().format("YYYY-MM-DD HH:mm:ss");
          if (this.repair_loading) {
            return
          }
          this.repair_loading = true
          this.$http.post(URL, JSON.stringify(this.formDataRepair)).then(res => {
            this.repair_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.repairVisible = false;
              this.$bus.$emit("UpdateMoldRequisitionOrder")
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            this.repair_loading = false;
          });
        }
      });
    },
    InitMold: function () {
      var doc = this;
      this.loadingMold = false
      return new Promise((resolve, reject) => {
        var url = '/api/Mold/GetList';
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loadingMold = true
          if (res.status == 200) {
            doc.MoldList = JSON.parse(res.data).Collection;
          }
          resolve()
        });
      })

    },
    InitMoldFailure: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = '/api/MoldFailure/GetList';
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.MoldFailureList = JSON.parse(res.data).Collection;
          }
          resolve()
        });
      })

    },
    InitData: function () {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldFailureDeclareRecord/GetList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.dataList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MoldFailureDeclareRecord/DeleteById";
        doc.$http.get(url, { id: row.MoldFailureDeclareRecordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let URL = this.formData.MoldFailureDeclareRecordId
            ? "/api/MoldFailureDeclareRecord/Update"
            : "/api/MoldFailureDeclareRecord/Create";
          if (this.edit_loading) {
            return
          }
          this.formData.DeclareUserId = this.$store.state.UserId
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            this.edit_loading = false;

          });
        }
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          DeclareDateTime: this.$moment().format("YYYY-MM-DD")
        }
        this.$refs.form.resetFields();
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    // 编辑操作
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
  }
}
</script>

