<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-checkbox-group v-model="CheckListList" @change="refreshSearch" style="display:inline-block" class="chart-check">
                <el-checkbox label="100" class="checkItem checkItem1" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.新建') }}</el-checkbox>
                <el-checkbox label="200" class="checkItem checkItem2" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.审核') }}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ProcessName" :label="$t('UI.工艺')">
          </el-table-column>
          <el-table-column prop="SopCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="SopName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="SopVersion" :label="$t('UI.版本')">
          </el-table-column>
          <el-table-column prop="SopStatus" :label="$t('UI.状态')" min-width="80">
            <template #default="{row}">
              <el-tag v-if="row.SopStatus=='100'" class="el-tag--100">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.SopStatus=='200'" class="el-tag--200">{{ $t('UI.审核') }}</el-tag>
              <el-tag v-if="row.SopStatus=='300'" class="el-tag--300">{{ $t('UI.发布') }}</el-tag>
              <el-tag v-if="row.SopStatus=='500'" class="el-tag--500">{{ $t('UI.失效') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.SopId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.SopId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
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
    <el-dialog class="dialog-large" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.编码') + ':'" prop="SopCode">
              <el-input v-model="formData.SopCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.名称') + ':'" prop="SopName">
              <el-input v-model="formData.SopName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.工艺') + ':'" prop="ProcessId" :disabled="!canEdit">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ProcessId" clearable :disabled="!canEdit">
                <el-option v-for="item in ProcessList" :key="item.ProcessId" :value="item.ProcessId" :label="item.ProcessName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.版本') + ':'" prop="SopVersion">
              <el-input v-model="formData.SopVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeNameDtl">
        <el-tab-pane :label="$t('UI.作业指导')" name="detail">
          <el-table :data="formData.WorkInstruction" ref="demoTable" :empty-text="$t('UI.没有数据')" row-key="Id" :expand-row-keys="expandKeys" :cell-class-name="cellClassName" :max-height="$store.state.maxTableHeight-270">
            <el-table-column type="expand">
              <template #default="props">
                <el-table :data="props.row.WorkInstructionAsgmt" border class="table" ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column :label="$t('UI.工艺阶段')" prop="ProcessStageName"> </el-table-column>
                  <el-table-column :label="$t('UI.生产单元')" prop="WorkUnitName"> </el-table-column>
                  <el-table-column :label="$t('UI.显示顺序')" prop="InstructionSn"> </el-table-column>
                  <el-table-column :label="$t('UI.操作')" align="center" width="120" fixed="right" v-if="canEdit||canAsgmt">
                    <template #default="{$index,row}">
                      <div class="table-set-btn">
                        <el-button text @click="editAsgmt($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                        <el-button text @click="deleteAsgmt($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.工艺阶段')" width="180">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.工艺阶段') }}</span>
                </div>
              </template>
              <template #default="scope">
                <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ProcessStageId" clearable :disabled="!canEdit">
                  <el-option v-for="item in ProcessStageList" :key="item.ProcessStageId" :value="item.ProcessStageId" :label="item.ProcessStageName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.工艺操作')" width="180">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.工艺操作') }}</span>
                </div>
              </template>
              <template #default="scope">
                <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ProcessOperationId" clearable :disabled="!canEdit">
                  <el-option v-for="item in ProcessOperationList" :key="item.ProcessOperationId" :value="item.ProcessOperationId" :label="item.ProcessOperationName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.类型')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.类型') }}</span>
              </template>
              <template #default="scope">
                <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.InstructionType" clearable>
                  <el-option v-for="(item) in InstructionTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.显示顺序')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.显示顺序') }}</span>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :precision="0" :controls="false" v-model="scope.row.InstructionSn" :disabled="!canEdit">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.编码')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.编码') }}</span>
              </template>
              <template #default="scope">
                <el-input v-model="scope.row.InstructionCode" :disabled="!canEdit"></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.标题')">
              <template #header>
                <span style="color:#f56c6c;margin-right:4px">*</span>
                <span>{{ $t('UI.标题') }}</span>
              </template>
              <template #default="scope">
                <el-input v-model="scope.row.InstructionTitle" :disabled="!canEdit"></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.内容')">
              <template #default="scope">
                <el-input v-model="scope.row.InstructionContent" :disabled="!canEdit"></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.路径')">
              <template #default="scope">
                <el-input v-model="scope.row.InstructionFilePath" :disabled="!canEdit"></el-input>
              </template>
            </el-table-column>
            <el-table-column label="路径(访问外部)">
              <template #default="scope">
                <el-input v-model="scope.row.InstructionFileUrl" :disabled="!canEdit"></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.备注')">
              <template #default="scope">
                <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                </el-input>
              </template>
            </el-table-column>
            <el-table-column align="center" width="100" fixed="right" v-if="canEdit||canAsgmt">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addDetail()" v-if="!canAsgmt"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.指定')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-connection" @click="handleAsgmt(scope.$index, scope.row)" v-if="canAsgmt||(formData.SopId&&scope.row.WorkInstructionId)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)" v-if="!canAsgmt"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!--指定-->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.指定')" v-model="dialogAsgmtVisible" :close-on-click-modal="false">
      <div class="border" style="margin-top: 10px">
        <el-form ref="formAsgmt" :model="formDataAsgmt" label-width="100px" :rules="ruleFormAsgmt">
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.工艺阶段') + ':'" prop="ProcessStageId">
                <el-select :placeholder="$t('UI.请选择')" v-model="formDataAsgmt.ProcessStageId" clearable>
                  <el-option v-for="item in ProcessStageList" :key="item.ProcessStageId" :value="item.ProcessStageId" :label="item.ProcessStageName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnitId">
                <el-select :placeholder="$t('UI.请选择')" v-model="formDataAsgmt.WorkUnitId" clearable>
                  <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.显示顺序') + ':'" prop="InstructionSn">
                <el-input-number :min="0" :precision="0" :controls="false" v-model="formDataAsgmt.InstructionSn" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="submitAsgmt" :loading="edit_loadingO" v-if="canEdit||canAsgmt" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="dialogAsgmtVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "Sop",
  data() {
    return {
      suffix: 'PRC.Sop.',
      CheckListList: ["100", "200"],
      activeNameDtl: "detail",
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "SopCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "SopName"
        },
        {
          label: this.$t('UI.版本'),
          value: "SopVersion"
        }
      ],
      edit_loading: false, //防止重复提交
      edit_loadingO: false,
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "SopCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        ProcessId: [
          { required: true, message: this.$t('UI.请选择工艺'), trigger: "change" }
        ],
        SopCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        SopName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        SopVersion: [
          { required: true, message: this.$t('UI.请填写版本'), trigger: "change" }
        ],
      },
      ruleFormAsgmt: {
        WorkUnitId: [
          { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        ],
        ProcessStageId: [
          { required: true, message: this.$t('UI.请选择工艺阶段'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      formDataAsgmt: {},
      dialogAsgmtVisible: false,
      WorkInstructionAsgmt: [],
      canAsgmt: false,
      expandKeys: [],
      ProcessList: [],
      InstructionTypeList: []
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getProcessList();
    this.getInstructionTypeList()
  },
  methods: {
    getInstructionType(row) {
      let arr = this.InstructionTypeList.filter(a => { return a.Key == row.InstructionType })
      if (arr.length > 0) {
        return arr[0].Description
      }
    },
    cellClassName({ row, columnIndex }) {
      if (columnIndex === 0 && (row.WorkInstructionAsgmt && row.WorkInstructionAsgmt.length < 1)) {
        return 'displayCellIcon'
      }
      return ''
    },
    EditVisiable(row) {
      if (row.SopStatus == "100") return true;
      else return false;
    },
    OptVisiable(row) {
      if (row.SopStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.SopStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.SopStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.SopStatus == "200") return true;
      else return false;
    },
    getInstructionTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "InstructionType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.InstructionTypeList = result
          this.InstructionTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    //工艺
    getProcessList: function () {
      var doc = this;
      var url = "/api/Process/GetProcessList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          doc.ProcessList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.WorkInstruction.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        Id: this.guid(),
        InstructionContent: "",
        InstructionFilePath: "",
        InstructionFileUrl: "",
        Memo: "",
        WorkInstructionAsgmt: []
      }
      this.formData.WorkInstruction.push(d)
    },
    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    handleAsgmt(index, r) {
      this.dialogAsgmtVisible = true
      this.edit_loadingO = false
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataAsgmt = {
          SopId: r.SopId,
          WorkInstructionId: r.WorkInstructionId,
          ProcessStageId: r.ProcessStageId,
          InstructionSn: r.InstructionSn,
        };
        this.$refs.formAsgmt.resetFields();
      });
    },
    editAsgmt(index, row) {
      this.dialogAsgmtVisible = true
      this.edit_loadingO = false
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataAsgmt = JSON.parse(JSON.stringify(row))
      });
    },
    deleteAsgmt(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Sop/DeleteWorkInstructionAsgmtById";
        doc.$http.get(url, { id: r.WorkInstructionAsgmtId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getByID(doc.formData.SopId);
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    submitAsgmt() {
      this.$refs["formAsgmt"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formDataAsgmt.WorkInstructionAsgmtId
            ? "/api/Sop/CreateWorkInstructionAsgmt"
            : "/api/Sop/UpdateWorkInstructionAsgmt";
          if (this.edit_loadingO) {
            return
          }
          this.edit_loadingO = true
          this.$http.post(url1, JSON.stringify(this.formDataAsgmt)).then(res => {
            doc.edit_loadingO = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.dialogAsgmtVisible = false;
              doc.getByID(doc.formData.SopId)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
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
        sortConditions: [{ FieldName: "SopId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.SopCode &&
        this.searchData.SopCode != ""
      ) {
        filters.push({
          FieldName: "SopCode",
          FieldValues: [this.searchData.SopCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.SopName &&
        this.searchData.SopName != ""
      ) {
        filters.push({
          FieldName: "SopName",
          FieldValues: [this.searchData.SopName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.SopVersion &&
        this.searchData.SopVersion != ""
      ) {
        filters.push({
          FieldName: "SopVersion",
          FieldValues: [this.searchData.SopVersion],
          Operator: "Contains"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'SopStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/Sop/GetWorkInstructionAsgmtList", JSON.stringify(sortFilter))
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

    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/Sop/CheckSop";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/Sop/UnCheckSop";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Sop/DeleteSopById";
        doc.$http.get(url, { id: row.SopId }).then(res => {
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
    handleShow(index, row) {
      this.canEdit = false
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.查看');
      this.editVisible = true;
      this.edit_loading = false
      this.canAsgmt = false
      this.getByID(row.SopId)
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.canAsgmt = false
      this.getByID(row.SopId)
    },
    getByID(SopId) {
      this.$http.get("/api/Sop/GetSopById?id=" + SopId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = result
          let expand = []
          this.formData.WorkInstruction.forEach(item => {
            item.Id = this.guid()
            if (item.WorkInstructionAsgmt.length > 0) {
              expand.push(item.Id)
            }
          })
          this.expandKeys = expand
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          if (this.formData.WorkInstruction.length == 0) {
            this.$message.warning(this.$t('UI.请填写作业指导'))
            return
          }
          for (let i = 0; i < this.formData.WorkInstruction.length; i++) {
            if (!this.formData.WorkInstruction[i].ProcessStageId) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，工艺阶段不能为空'))
              return
            }
            if (!this.formData.WorkInstruction[i].ProcessOperationId) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，工艺操作不能为空'))
              return
            }
            if (!this.formData.WorkInstruction[i].InstructionType) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，类型不能为空'))
              return
            }
            if (!this.formData.WorkInstruction[i].InstructionSn) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，显示顺序不能为空'))
              return
            }
            if (!this.formData.WorkInstruction[i].InstructionCode) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，编码不能为空'))
              return
            }
            if (!this.formData.WorkInstruction[i].InstructionTitle) {
              this.$message.warning(this.$t('UI.作业指导第') + (i + 1) + this.$t('UI.行，标题不能为空'))
              return
            }
          }
          let doc = this;
          let url1 = doc.formData.SopId
            ? "/api/Sop/CreateSop"
            : "/api/Sop/CreateSop";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              // doc.editVisible = false;
              if (!doc.formData.SopId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
                doc.getByID(JSON.parse(res.data));
              } else {
                doc.getData();
                doc.getByID(this.formData.SopId);
              }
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
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.canAsgmt = false;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.activeNameDtl = "detail"
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          WorkInstruction: [],
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
.row-tag::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 12px;
}
.row-tag >>> .el-tag__close {
  display: flex;
  align-items: center;
  justify-content: center;
}
.row-tag >>> .el-tag--small {
  font-size: 15px;
  margin-bottom: 4px;
}

.checkItem:after {
  position: absolute;
  content: "";
  width: 12px;
  height: 8px;
  top: 10px;
  border-radius: 2px;
  right: -10px;
  background-color: blueviolet;
}
.checkItem >>> .el-checkbox__label {
  padding-left: 7px;
}
.checkItem1:after {
  background-color: rgba(52, 210, 122, 1);
}
.checkItem2:after {
  background-color: rgba(54, 98, 236, 1);
}
.checkItem3:after {
  background-color: rgba(245, 177, 145, 1);
}
.checkItem5:after {
  background-color: rgba(245, 60, 77, 1);
}
>>> .displayCellIcon .el-table__expand-icon {
  display: none;
}
</style>
