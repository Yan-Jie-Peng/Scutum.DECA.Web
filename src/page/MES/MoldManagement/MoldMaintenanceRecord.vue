<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
          <el-button @click="exportExcel" style="margin-left:8px;" v-has="suffix+'export'">{{ $t('UI.导出') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" :optionData="MoldList" value="MoldId" :labelArray="MoldLabel" @changeSelect="changeSelect0" :filterable='true'></newOption>

            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.起始操作时间')" :end-placeholder="$t('UI.截止操作时间')" @change="changeSelect0">
              </el-date-picker>
            </div>
            <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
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
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight  + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="index" :label="$t('UI.序号')" width="50px">
          </el-table-column>
          <el-table-column prop="MoldCode" :label="$t('UI.模具号')">
          </el-table-column>
          <el-table-column prop="RecordDate" :label="$t('UI.记录日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="MaintenanceContent" :label="$t('UI.维保内容')">
          </el-table-column>
          <el-table-column prop="Operator" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="OperationTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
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
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.模具维保记录')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.模具')" prop="MoldId">
          <el-input class="input-with-select">
            <template #prepend>
              <el-select v-if="loadingInventory" v-model="formData.MoldId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item,index) in MoldList" :value="item.MoldId" :label="item.MoldCode+'【'+item.MoldName+'】'" :key="index"></el-option>
              </el-select>
              <span v-else>{{ $t('UI.正在加载模具...') }}</span>
            </template>
            <template #append>
              <el-button icon="el-icon-refresh" @click="InitMold"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.记录日期')" prop="RecordDate">
          <el-date-picker v-model="formData.RecordDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('UI.维保内容')" prop="MaintenanceContent">
          <el-input type="textarea" :autosize='{minRows: 3}' v-model="formData.MaintenanceContent" autocomplete="off" :placeholder="$t('UI.输入内容')"></el-input>
        </el-form-item>
        <el-form-item prop="Memo" :label="$t('UI.备注')">
          <el-input v-model="formData.Memo" type="textarea" :autosize="{ minRows: 3 }" :placeholder="$t('UI.输入备注')">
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
  </div>
</template>

<script>
export default {
  name: 'moldmaintenancerecord',
  data() {
    return {
      suffix: 'Mold:MoldMaintenanceRecord:',
      edit_loading: false,
      MoldList: [],
      loadingInventory: true,
      MoldLabel: [
        "MoldCode",
        " [ ",
        "MoldName",
        " ] "],
      ruleForm: {
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],
        RecordDate: [
          { required: true, message: this.$t('UI.请选择记录日期'), trigger: "change" }
        ],
        MaintenanceContent: [
          { required: true, message: this.$t('UI.请选择维保内容'), trigger: "change" }
        ]
      },
      editVisible: false,
      formData: {},
      TotalCount: 0,
      dataList: [],
      loading: false,

      searchData: {
        DataRangeChart: [],
        MoldId: "", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
    this.InitMold()
  },
  methods: {

    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    InitMold: function () {
      var doc = this;
      var url = '/api/Mold/GetList';
      var filter = [];
      this.loadingInventory = false
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        this.loadingInventory = true
        if (res.status == 200) {
          doc.MoldList = JSON.parse(res.data);
        }
      });
    },
    InitData: function () {
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldMaintenanceRecord/GetList";
      var formData = new FormData();
      formData.PageSize = this.searchData.PageSize;
      formData.PageIndex = this.searchData.PageIndex;
      var filter = [];
      if (doc.searchData.MoldId && doc.searchData.MoldId != "") {
        filter.push({
          FieldName: "MoldId",
          Value: doc.searchData.MoldId,
          Operator: "Equals"
        });
      }
      if (doc.searchData.DataRangeChart && doc.searchData.DataRangeChart.length > 0) {
        filter.push({ FieldName: 'OperationTime', Value: doc.searchData.DataRangeChart[0], Operator: 'IsGreaterThanOrEqaulTo' });
        filter.push({ FieldName: 'OperationTime', Value: doc.searchData.DataRangeChart[1], Operator: 'IsLessThanOrEqaulTo' });
      }
      formData.filterConditions = filter;
      formData.Sortings = { ["MoldMaintenanceRecordId"]: "DESC" };
      this.$http.post(url, JSON.stringify(formData)).then(res => {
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
        var url = "/api/MoldMaintenanceRecord/DeleteById";
        doc.$http.get(url, { id: row.MoldMaintenanceRecordId }).then(res => {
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
          let URL = this.formData.MoldMaintenanceRecordId
            ? "/api/MoldMaintenanceRecord/Update"
            : "/api/MoldMaintenanceRecord/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.OperatorId = doc.$store.state.UserId;
          doc.formData.OperationTime = doc.$moment().format("YYYY-MM-DD HH:mm:ss");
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
          Memo: ""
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
    //导出
    exportExcel() {
      var doc = this;
      var url = '/api/MoldMaintenanceRecord/GetList';
      var filter = [];
      if (doc.searchData.MoldId && doc.searchData.MoldId != "") {
        filter.push({
          FieldName: "MoldId",
          Value: doc.searchData.MoldId,
          Operator: "Equals"
        });
      }
      if (doc.searchData.DataRangeChart && doc.searchData.DataRangeChart.length > 0) {
        filter.push({ FieldName: 'OperationTime', Value: doc.searchData.DataRangeChart[0], Operator: 'IsGreaterThanOrEqaulTo' });
        filter.push({ FieldName: 'OperationTime', Value: doc.searchData.DataRangeChart[1], Operator: 'IsLessThanOrEqaulTo' });
      }
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data);
          let arr0 = ['MoldCode', 'RecordDate', 'MaintenanceContent', 'CurrentWorkTimes', 'Operator', 'OperationTime', 'Memo']
          var aoa = [arr0,
            [this.$t('UI.模具号'), this.$t('UI.记录日期'), this.$t('UI.维保内容'), this.$t('UI.当前工作次数'), this.$t('UI.操作人'), this.$t('UI.操作时间'), this.$t('UI.备注')],
          ];
          for (var i = 0; i < result.length; i++) {
            let arr = []
            for (let j = 0; j < arr0.length; j++) {
              if (arr0[j] == "RecordDate") {
                arr.push(result[i][arr0[j]] ? this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD") : '')
              }
              else if (arr0[j] == "OperationTime") {
                arr.push(result[i][arr0[j]] ? this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD HH:mm:ss") : '')
              } else {
                arr.push(result[i][arr0[j]])
              }
            }
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = this.$t('UI.模具维保记录') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          doc.$message.error(doc.resMessage(res))
        }
        doc.loadingTagItem = false;
      });

    },
  }
}
</script>

