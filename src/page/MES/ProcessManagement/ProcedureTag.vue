<template>
  <div v-dialogDrag>
    <!-- class="container" -->
    <div>
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加点位</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <!-- <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput> -->
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: 550 + 'px' }">
        <el-table :height="550" :data="tableData" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column label="序号" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ProcedureModelType" label="程式模型类型">
            <template #default="{row}">{{getProcedureModelType(row.ProcedureModelType)}}</template>
          </el-table-column>
          <el-table-column prop="ProcedureModelId" label="程式模型">
            <template #default="{row}">{{getProcedureModel(row)}}</template>
          </el-table-column>
          <el-table-column prop="TagName" label="点位">
          </el-table-column>
          <el-table-column prop="InOutType" label="传输类型">
            <template #default="{row}">{{getInOutType(row.InOutType)}}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="100" fixed="right" align="center">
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
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item label="程式模型类型:" prop="ProcedureModelType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelType" clearable @change="selectModelType()" disabled>
                <el-option v-for="(item) in ProcedureModelTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="程式模型:" prop="ProcedureModelId">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelId" clearable v-if="formData.ProcedureModelType==1010" disabled>
                <el-option v-for="(item) in ProcedureList" :key="item.ProcedureId" :value="item.ProcedureId" :label="item.ProcedureName">
                </el-option>
              </el-select>
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelId" clearable v-else-if="formData.ProcedureModelType==1020" disabled>
                <el-option v-for="(item) in UnitProcedureList" :key="item.UnitProcedureId" :value="item.UnitProcedureId" :label="item.UnitProcedureName">
                </el-option>
              </el-select>
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelId" clearable v-else-if="formData.ProcedureModelType==1030" disabled>
                <el-option v-for="(item) in OperationList" :key="item.OperationId" :value="item.OperationId" :label="item.OperationName">
                </el-option>
              </el-select>
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelId" clearable v-else-if="formData.ProcedureModelType==1040" disabled>
                <el-option v-for="(item) in PhaseList" :key="item.PhaseId" :value="item.PhaseId" :label="item.PhaseName">
                </el-option>
              </el-select>
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ProcedureModelId" clearable v-else disabled>

              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="点位:" prop="TagId">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.TagId" clearable>
                <el-option v-for="(item) in TagList" :key="item.TagId" :value="item.TagId" :label="item.TagName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="传输类型:" prop="InOutType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.InOutType" clearable>
                <el-option v-for="(item) in InOutTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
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
  name: "ProcedureTag",
  data() {
    return {
      suffix: 'PRC.Procedure.',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "不良编码",
          value: "ProcedureTagCode"
        }, {
          label: "不良名称",
          value: "ProcedureTagName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "程式点位",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "ProcedureTagCode",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        ProcedureModelType: [
          { required: true, message: "请选择程式模型类型", trigger: "change" }
        ],
        ProcedureModelId: [
          { required: true, message: "请选择程式模型", trigger: "change" }
        ],
        TagId: [
          { required: true, message: "请选择点位", trigger: "change" }
        ],
        InOutType: [
          { required: true, message: "请选择传输类型", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ProcedureModelTypeList: [],
      InOutTypeList: [],
      TagList: [],
      ProcedureList: [],
      UnitProcedureList: [],
      OperationList: [],
      PhaseList: []
    };
  },
  props: ["ProcedureModelType", "ProcedureModelId"],
  created() { },
  mounted() {
    this.getData();
    this.getTagList()
    this.getProcedureModelTypeList()
    this.getInOutTypeList()
    this.getProcedureList()
    this.getUnitProcedureList()
    // this.getOperationList()
    // this.getPhaseList()
  },
  methods: {
    selectModelType() {
      this.formData.ProcedureModelId = ""
    },
    getProcedureModelType(type) {
      let obj = this.ProcedureModelTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getProcedureModel(row) {
      if (row.ProcedureModelType == 1010) {
        let obj = this.ProcedureList.find(a => {
          return a.ProcedureId == row.ProcedureModelId
        })
        if (obj) {
          return obj.ProcedureName
        }
      }
      if (row.ProcedureModelType == 1020) {
        let obj = this.UnitProcedureList.find(a => {
          return a.UnitProcedureId == row.ProcedureModelId
        })
        if (obj) {
          return obj.UnitProcedureName
        }
      }
      if (row.ProcedureModelType == 1030) {
        let obj = this.OperationList.find(a => {
          return a.OperationId == row.ProcedureModelId
        })
        if (obj) {
          return obj.OperationName
        }
      }
      if (row.ProcedureModelType == 1040) {
        let obj = this.PhaseList.find(a => {
          return a.PhaseId == row.ProcedureModelId
        })
        if (obj) {
          return obj.PhaseName
        }
      }
    },
    getInOutType(type) {
      let obj = this.InOutTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getProcedureModelTypeList() {
      var doc = this;
      var url = "/api/ProcessMgmt/GetProcedureModelTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ProcedureModelTypeList = result
        }
      });
    },
    getInOutTypeList() {
      var doc = this;
      var url = "/api/ProcessMgmt/GetInOutTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.InOutTypeList = result
        }
      });
    },
    getProcedureList() {
      var url = "/api/ProcessMgmt/GetProcedureList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.ProcedureList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getUnitProcedureList() {
      var url = "/api/ProcessMgmt/GetUnitProcedureList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.UnitProcedureList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getOperationList() {
      var url = "/api/Operation/getList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.OperationList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getPhaseList() {
      var url = "/api/Phase/getList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.PhaseList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getTagList() {
      var url = "/api/Iot/GetTagList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.TagList = result
        } else {
          this.$message.error(this.resMessage(res))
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
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {
        // sortConditions: [{ FieldName: "", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.ProcedureModelType) {
        filters.push({
          FieldName: "ProcedureModelType",
          FieldValues: [this.ProcedureModelType],
          Operator: "Equals"
        });
      }
      if (this.ProcedureModelId) {
        filters.push({
          FieldName: "ProcedureModelId",
          FieldValues: [this.ProcedureModelId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/ProcessMgmt/GetProcedureTagList", JSON.stringify(sortFilter))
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
        var url = "/api/ProcessMgmt/DeleteProcedureTagById";
        doc.$http.get(url, { id: row.ProcedureTagId }).then(res => {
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
      this.activeName = "first";
      this.editVisible = true;
      doc.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          let url = doc.formData.ProcedureTagId
            ? "/api/ProcessMgmt/UpdateProcedureTag"
            : "/api/ProcessMgmt/CreateProcedureTag";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.ProcedureTagId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              this.edit_loading = false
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
      this.$forceUpdate();
      this.formData = {
        ProcedureModelType: this.ProcedureModelType,
        ProcedureModelId: this.ProcedureModelId,
        Memo: "",
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
