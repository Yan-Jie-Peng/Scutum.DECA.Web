<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.配方')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" :filters="InventoryFilters"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" clearable :options="WorkCenterList"></el-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.RecipeCode" :placeholder="$t('UI.配方编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.RecipeName" :placeholder="$t('UI.配方名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd()" :disabled="DisabledBtn(suffix+'Add')">
            {{ $t("UI.添加") }}
          </el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ProductCode" :label="$t('UI.产品编码')">
          </el-table-column>
          <el-table-column prop="ProductName" :label="$t('UI.产品名称')">
          </el-table-column>
          <el-table-column prop="ProductModelNo" :label="$t('UI.产品规格')">
          </el-table-column>
          <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')">
          </el-table-column>
          <el-table-column prop="ProcedureName" :label="$t('UI.程式名称')">
          </el-table-column>
          <el-table-column prop="RecipeName" :label="$t('UI.配方名称')">
          </el-table-column>
          <el-table-column prop="RecipeVersion" :label="$t('UI.配方版本')">
          </el-table-column>
          <el-table-column prop="RecipeStatus" :label="$t('UI.配方状态')" min-width="80">
            <template #default="{row}">
              <el-tag v-if="row.RecipeStatus=='100'" class="el-tag--100">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.RecipeStatus=='200'" class="el-tag--200">{{ $t('UI.审核') }}</el-tag>
              <el-tag v-if="row.RecipeStatus=='300'" class="el-tag--300">{{ $t('UI.发布') }}</el-tag>
              <el-tag v-if="row.RecipeStatus=='500'" class="el-tag--500">{{ $t('UI.失效') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="OpUserName" :label="$t('UI.创建人')">
          </el-table-column>
          <el-table-column :label="$t('UI.创建时间')" prop="OpDateTime" :formatter="DateTimeFormat"> </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow('Procedure', row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit(row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.RecipeProcedureId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.RecipeProcedureId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow('Procedure', row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId" :disabled="!canEdit">
              <!-- <el-input :placeholder="$t('UI.请选择')" v-model="formData.ProductName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct()" icon="el-icon-search"></el-button>
                </template>
              </el-input> -->
              <inventory-select v-model="formData.ProductId" :name="formData.ProductName" :filters="InventoryFilters"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.配方名称') + ':'" prop="RecipeName">
              <el-input v-model="formData.RecipeName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.配方版本') + ':'" prop="RecipeVersion">
              <el-input v-model="formData.RecipeVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-tabs>
          <el-tab-pane :label="$t('UI.参数')">
            <el-table class="nohoverback" :data="ParamItemList" :show-header="false" :empty-text="$t('UI.没有数据')" :row-style="RowStyle">
              <el-table-column label="" prop="" min-width="150px">
                <template #default="{row}">
                  <el-select :placeholder="$t('UI.请选择生产中心')" v-model="row.WorkCenterId" clearable :disabled="!canEdit" @change="selectWorkCenter(row)" v-if="row.RecipeModelType==1010">
                    <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                  </el-select>
                  <el-input v-model="row.WorkUnitName" placeholder="" disabled v-else></el-input>
                </template>
              </el-table-column>
              <el-table-column label="" prop="" min-width="150px">
                <template #default="{row}">
                  <el-select :placeholder="$t('UI.请选择程式')" v-model="row.ProcedureId" clearable :disabled="!canEdit" @change="selectProcedure(row)" v-if="row.RecipeModelType==1010">
                    <el-option v-for="item in row.ProcedureList" :key="item.ProcedureId" :value="item.ProcedureId" :label="item.ProcedureName"></el-option>
                  </el-select>
                  <el-select :placeholder="$t('UI.请选择单元程式')" v-model="row.UnitProcedureId" clearable :disabled="!canEdit" @change="selectUnitProcedure(row)" v-else>
                    <el-option v-for="item in row.UnitProcedureList" :key="item.UnitProcedureId" :value="item.UnitProcedureId" :label="item.UnitProcedureName"></el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="" prop="" min-width="450px">
                <template #default="{row}">
                  <div v-for="item1,index in row.RecipeParamItem" :key="index" style="display:flex;margin:5px 0">
                    <div style="width:calc(100%/3);margin-right:10px">
                      <el-input v-model="item1.TagName" :placeholder="$t('UI.参数')" disabled></el-input>
                    </div>
                    <div style="width:calc(100%/3);margin-right:10px">
                      <el-input v-model="item1.ParamName" :placeholder="$t('UI.点位')" disabled></el-input>
                    </div>
                    <div style="width:calc(100%/3)">
                      <el-input v-model="item1.ParamValue" :placeholder="$t('UI.请输入参数值')" :disabled="!canEdit"></el-input>
                    </div>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <div style="text-align:center;margin-top:10px">
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import bus from '@/assets/js/bus'
export default {
  name: "Recipe",
  data() {
    return {
      filters: [],
      visibleInventory: false,
      suffix: 'PRC.Recipe.',
      InventoryList: [],
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "RecipeCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "RecipeName"
        }
      ],
      edit_loading: false, //防止重复提交
      edit_loading1: false, //防止重复提交
      edit_loading2: false, //防止重复提交
      dialogName: "",
      dialogName1: "",
      dialogName2: "",
      importVisible: false, //数据导入
      activeName: "",
      activeName1: "",
      searchData: {
        optionValue: "RecipeName",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        Procedure: [
          { required: true, message: this.$t('UI.请选择生产中心程式'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        RecipeName: [
          { required: true, message: this.$t('UI.请填写配方名称'), trigger: "change" }
        ],
        RecipeVersion: [
          { required: true, message: this.$t('UI.请填写配方版本'), trigger: "change" }
        ],
      },
      ruleForm1: {
        UnitProcedureId: [
          { required: true, message: this.$t('UI.请选择单元程式'), trigger: "change" }
        ],
      },
      ruleForm2: {
        ParamId: [
          { required: true, message: this.$t('UI.请选择参数'), trigger: "change" }
        ],
        TagId: [
          { required: true, message: this.$t('UI.请选择点位'), trigger: "change" }
        ],
        ParamValue: [
          { required: true, message: this.$t('UI.请填写参数值'), trigger: "change" }
        ],
      },
      editVisible: false,
      editVisible1: false,
      editVisible2: false,
      TotalCount: 0,
      formData: {},
      formData1: {},
      formData2: {},
      WorkCenterList: [],
      ProcedureList: [],
      UnitProcedureList: [],
      ProductList: [],
      ParamList: [],
      TagList: [],
      operationType: "",
      options: [],
      WorkUnitList: [],
      ParamItemList: []
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getWorkCenterList()
    // this.InitInventoryList()
    this.getParamList()
  },
  methods: {
    RowStyle({ row, rowIndex }) {
      if (row.RecipeModelType == 1010) {
        return "background:#c45656";
      }
      if (row.RecipeModelType == 1020) {
        return "background:#c6e2ff";
      }
    },
    getParamList() {
      var doc = this;
      var url = "/api/DigitalEntity/GetParamList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ParamBizType", FieldValues: ["Process"], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.ParamList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getWorkCenterList() {
      var sortFilter = {};
      this.$http
        .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.WorkCenterList = result
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
    },
    getWorkUnit(WorkCenterId) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "WorkCenterId", FieldValues: [WorkCenterId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              resolve(result)
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
          });
      })
    },
    getTagList(type, id) {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ProcedureModelType", FieldValues: [type], Operator: "Equals" });
      filters.push({ FieldName: "ProcedureModelId", FieldValues: [id], Operator: "Equals" });
      filters.push({ FieldName: "InOutType", FieldValues: [1010], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ProcessMgmt/GetProcedureTagList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              this.TagList = result;
              resolve(result)
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
          });
      })
    },
    setInventory(val) {
      if (val && val.length > 0) {
        this.formData.ProductId = val[0].InventoryId
        this.formData.ProductName = val[0].InventoryName
      }
    },
    showProduct() {
      this.filters = [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }]
      this.visibleInventory = true
    },
    //产品
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          this.loadingInventory = false;
          if (res.status == 200) {
            doc.InventoryList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getProcedureList(WorkCenterId) {
      let doc = this
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: "WorkCenterId", FieldValues: [WorkCenterId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise(function (resolve, reject) {
        doc.$http.post("/api/ProcessMgmt/GetProcedureList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve(JSON.parse(res.data).Collection);
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getUnitProcedureList() {
      var doc = this
      var url = "/api/ProcessMgmt/GetUnitProcedureList";
      var sortFilter = {};
      return new Promise(function (resolve, reject) {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve(JSON.parse(res.data).Collection);
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    EditVisiable(row) {
      if (row.RecipeStatus == "100") return true;
      else return false;
    },
    DesignVisiable(row) {
      if (row.RecipeStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.RecipeStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.RecipeStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.RecipeStatus == "200") return true;
      else return false;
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.ProductId = "";
      this.searchData.WorkCenterId = "";
      this.searchData.RecipeCode = "";
      this.searchData.RecipeName = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.ProductId = "";
      this.searchData.WorkCenterId = "";
      this.searchData.RecipeCode = "";
      this.searchData.RecipeName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "RecipeProcedureId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.QuickKeyword &&
        this.searchData.QuickKeyword !== ""
      ) {
      } else {
        if (
          this.searchData.RecipeCode &&
          this.searchData.RecipeCode != ""
        ) {
          filters.push({
            FieldName: "RecipeCode",
            FieldValues: [this.searchData.RecipeCode],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.RecipeName &&
          this.searchData.RecipeName != ""
        ) {
          filters.push({
            FieldName: "RecipeName",
            FieldValues: [this.searchData.RecipeName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.ProductId &&
          this.searchData.ProductId != ""
        ) {
          filters.push({
            FieldName: "ProductId",
            FieldValues: [this.searchData.ProductId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.WorkCenterId &&
          this.searchData.WorkCenterId != ""
        ) {
          filters.push({
            FieldName: "WorkCenterId",
            FieldValues: [this.searchData.WorkCenterId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/ProcessMgmt/GetRecipeProcedureList", JSON.stringify(sortFilter))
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
      }
    },  //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/ProcessMgmt/CheckRecipeProcedure";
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
        let url = "/api/ProcessMgmt/UnCheckRecipeProcedure";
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
    deleteRow(type, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (type == "Procedure") {
          var url = "/api/ProcessMgmt/DeleteRecipeProcedureById";
          doc.$http.get(url, { id: row.RecipeProcedureId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    selectWorkCenter(row) {
      row.ProcedureId = ""
      row.ProcedureList = []
      row.RecipeParamItem = []
      let arr = this.WorkCenterList.filter(a => { return a.WorkCenterId == row.WorkCenterId })
      if (arr.length > 0) {
        this.getProcedureList(row.WorkCenterId).then(res => {
          row.ProcedureList = res
          if (res.length == 1) {
            row.ProcedureId = res[0].ProcedureId
            this.getTagList(1010, res[0].ProcedureId).then(res => {
              res.forEach(item => {
                item.ParamValue = ""
              })
              row.RecipeParamItem = res
            })
          }
        })
        Promise.all([this.getWorkUnit(arr[0].WorkCenterId), this.getUnitProcedureList()]).then(([r1, r2]) => {
          let json = [row]
          let urls = [];
          r1.forEach(item => {
            urls.push(this.getTagList(1020, item.UnitProcedureId));
          })
          Promise.all(urls).then(res => {
            r1.forEach(item => {
              res.forEach(item1 => {
                item1.forEach(item2 => {
                  item2.ParamValue = ""
                })
                let obj = {
                  RecipeModelType: 1020,
                  WorkUnitId: item.WorkUnitId,
                  WorkUnitName: item.WorkUnitName,
                  UnitProcedureList: r2.filter(a => { return a.WorkUnitId == item.WorkUnitId }),
                  RecipeParamItem: item1
                }
                json.push(obj)
              })
            })
          })
          this.ParamItemList = json
        })
      } else {
        this.ParamItemList = [row]
      }
    },
    selectProcedure(row) {
      this.getTagList(1010, row.ProcedureId).then(res => {
        res.forEach(item => {
          item.ParamValue = ""
        })
        row.RecipeParamItem = res
      })
    },
    selectUnitProcedure(row) {
      this.getTagList(1020, row.UnitProcedureId).then(res => {
        res.forEach(item => {
          item.ParamValue = ""
        })
        row.RecipeParamItem = res
      })
    },
    getRecipeParamItemList(type, id) {
      return new Promise((resolve, reject) => {
        var doc = this
        var url = "/api/ProcessMgmt/GetRecipeParamItemList";
        var sortFilter = {};
        var filters = [];
        filters.push({
          FieldName: "RecipeModelType",
          FieldValues: [type],
          Operator: "Equals"
        });
        filters.push({
          FieldName: "RecipeModelId",
          FieldValues: [id],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve(JSON.parse(res.data).Collection);
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    getRecipeUnitProcedureList(RecipeProcedureId) {
      var doc = this
      var url = "/api/ProcessMgmt/getRecipeUnitProcedureList";
      var sortFilter = {};
      var filters = [];
      if (RecipeProcedureId) {
        filters.push({
          FieldName: "RecipeProcedureId",
          FieldValues: [RecipeProcedureId],
          Operator: "Equals"
        });
      } else {
        filters.push({
          FieldName: "RecipeProcedureId",
          FieldValues: [this.formData.RecipeProcedureId],
          Operator: "Equals"
        });
      }
      filters.push({
        FieldName: "RecipeProcedureId",
        FieldValues: [this.formData.RecipeProcedureId],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.formData.RecipeUnitProcedure = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data).Collection)
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.activeName = "UnitProcedure";
      this.dialogName = this.$t('UI.新增配方')
      this.editVisible = true;
      this.edit_loading = false
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
        };
        this.ParamItemList = [{ RecipeModelType: 1010 }]
        if (this.WorkCenterList.length == 1) {
          this.getProcedureList(this.WorkCenterList[0].WorkCenterId).then(res => {
            this.ParamItemList[0].ProcedureList = res
            if (res.length == 1) {
              this.ParamItemList[0].ProcedureId = res[0].ProcedureId
              this.getTagList(1010, this.ParamItemList[0].ProcedureId).then(res => {
                res.forEach(item => {
                  item.ParamValue = ""
                })
                this.ParamItemList[0].RecipeParamItem = res
              })
            }
          })
          Promise.all([this.getWorkUnit(arr[0].WorkCenterId), this.getUnitProcedureList()]).then(([r1, r2]) => {
            let urls = [];
            r1.forEach(item => {
              urls.push(this.getTagList(1020, item.UnitProcedureId));
            })
            Promise.all(urls).then(res => {
              r1.forEach(item => {
                res.forEach(item1 => {
                  item1.forEach(item2 => {
                    item2.ParamValue = ""
                  })
                  let obj = {
                    RecipeModelType: 1020,
                    WorkUnitId: item.WorkUnitId,
                    WorkUnitName: item.WorkUnitName,
                    UnitProcedureList: r2.filter(a => { return a.WorkUnitId == item.WorkUnitId }),
                    RecipeParamItem: item1
                  }
                  this.ParamItemList.push(obj)
                })
              })
            })
          })
        }
        this.$refs.formData.resetFields();
      });
    },
    // 编辑操作
    handleEdit(row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "UnitProcedure";
      this.dialogName = this.$t('UI.编辑配方')
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$http.get("/api/ProcessMgmt/GetRecipeProcedureById?id=" + row.RecipeProcedureId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            Promise.all([this.getWorkUnit(this.formData.WorkCenterId), this.getTagList(1010, this.formData.ProcedureId), this.getProcedureList(this.formData.WorkCenterId), this.getUnitProcedureList()]).then(([r1, r2, r3, r4]) => {
              let json = [row]
              r2.forEach(item => {
                this.formData.RecipeParamItem.forEach(item1 => {
                  if (item.TagId == item1.TagId) {
                    item.ParamValue = item1.ParamValue
                    item.RecipeParamItemId = item1.RecipeParamItemId
                  }
                })
              })
              let paramlist = [{
                RecipeModelType: 1010,
                WorkCenterId: this.formData.WorkCenterId,
                ProcedureId: this.formData.ProcedureId,
                ProcedureList: r3,
                RecipeParamItem: r2
              }]
              r1.forEach(item => {
                this.formData.RecipeUnitProcedure.forEach(item1 => {
                  if (item.WorkUnitId == item1.WorkUnitId) {
                    this.getTagList(1020, item.ProcedureUnitId).then(r5 => {
                      r5.forEach(item5 => {
                        item1.RecipeParamItem.forEach(item6 => {
                          if (item5.TagId == item6.TagId) {
                            item5.ParamValue = item6.ParamValue
                            item5.RecipeParamItemId = item6.RecipeParamItemId
                          }
                        })
                      })
                      paramlist.push({
                        RecipeUnitProcedureId: item1.RecipeUnitProcedureId,
                        RecipeModelType: 1020,
                        WorkUnitId: item.WorkUnitId,
                        WorkUnitName: item.WorkUnitName,
                        UnitProcedureId: item.UnitProcedureId,
                        UnitProcedureList: r4.filter(a => { return a.WorkUnitId == item.WorkUnitId }),
                        RecipeParamItem: r5
                      })
                    })
                  }
                })
              })
              this.ParamItemList = json
            })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      });
    },
    // 编辑操作
    handleShow(type, row) {
      var doc = this;
      this.activeName1 = true
      this.DesignData = JSON.parse(JSON.stringify(row))
      this.canEdit = false;
      this.activeName = "Procedure";
      this.dialogName = this.$t('UI.查看')
      this.editVisible = true;
      this.edit_loading = false
      this.operationType = type
      this.$http.get("/api/ProcessMgmt/GetRecipeProcedureById?id=" + row.RecipeProcedureId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = result
          this.getRecipeUnitProcedureList()
          this.getRecipeParamItemList(1010, this.formData.RecipeProcedureId).then(res => {
            this.formData.RecipeParamItem = res
          })
          this.getTagList(1010, this.formData.ProcedureId)
        } else {
          this.$message.error(doc.resMessage(res));
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (!this.ParamItemList[0].WorkCenterId) {
            this.$message.warning(this.$t('UI.参数第1行，生产中心不能为空'))
            return
          }
          if (!this.ParamItemList[0].ProcedureId) {
            this.$message.warning(this.$t('UI.参数第1行，程式不能为空'))
            return
          }
          for (let i = 1; i < this.ParamItemList.length; i++) {
            // if (!this.ParamItemList[i].WorkUnitId) {
            //   this.$message.warning(this.$t('UI.参数第') + (i + 1) + this.$t('UI.行，生产单元不能为空'))
            //   return
            // }
            // if (!this.ParamItemList[i].UnitProcedureId) {
            //   this.$message.warning(this.$t('UI.参数第') + (i + 1) + this.$t('UI.行，单元程式不能为空'))
            //   return
            // }
            // for (let j = 0; j < this.ParamItemList[i].RecipeParamItem.length; j++) {
            //   if (!this.ParamItemList[i].RecipeParamItem[j].ParamValue) {
            //     this.$message.warning(this.$t('UI.参数第') + (i + 1) + this.$t('UI.行，参数点位第') + (j + 1) + this.$t('UI.行，参数值不能为空'))
            //     return
            //   }
            // }
          }
          this.formData.WorkCenterId = this.ParamItemList[0].WorkCenterId
          this.formData.ProcedureId = this.ParamItemList[0].ProcedureId
          let json = []
          this.ParamItemList[0].RecipeParamItem.forEach(item => {
            if (item.ParamValue && item.ParamValue != "") {
              json.push({
                RecipeParamItemId: item.RecipeParamItemId,
                RecipeModelId: this.ParamItemList[0].WorkCenterId,
                RecipeModelType: 1010,
                TagId: item.TagId,
                ParamId: item.ParamId,
                ParamValue: item.ParamValue
              })
            }
            json.push({
              RecipeParamItemId: item.RecipeParamItemId,
              RecipeModelId: this.ParamItemList[0].WorkCenterId,
              RecipeModelType: 1010,
              TagId: item.TagId,
              ParamId: item.ParamId,
              ParamValue: item.ParamValue
            })
          })
          this.formData.RecipeParamItem = json
          let RecipeUnitProcedure = []
          this.ParamItemList.forEach((item, index) => {
            if (index > 0) {
              if (item.WorkUnitId && item.UnitProcedureId) {
                let json1 = []
                item.RecipeParamItem.forEach(item1 => {
                  if (item1.ParamValue && item1.ParamValue != "") {
                    json1.push({
                      RecipeParamItemId: item1.RecipeParamItemId,
                      RecipeModelId: item.WorkUnitId,
                      RecipeModelType: 1020,
                      TagId: item1.TagId,
                      ParamId: item1.ParamId,
                      ParamValue: item1.ParamValue
                    })
                  }
                })
                RecipeUnitProcedure.push({ RecipeUnitProcedureId: item.RecipeUnitProcedureId, WorkUnitId: item.WorkUnitId, UnitProcedureId: item.UnitProcedureId, RecipeParamItem: json1 })
              }
            }
          })
          this.formData.RecipeUnitProcedure = RecipeUnitProcedure
          this.formData.OpUserId = this.$store.state.UserId
          this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          let url1
          url1 = doc.formData.RecipeProcedureId
            ? "/api/ProcessMgmt/UpdateRecipeProcedure"
            : "/api/ProcessMgmt/CreateRecipeProcedure";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              if (!doc.formData.RecipeProcedureId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
                doc.formData.RecipeProcedureId = JSON.parse(res.data)
              } else {
                doc.getData();
              }
              return
              saveRecipeUnitProcedure(doc.formData.RecipeProcedureId)
              function saveRecipeUnitProcedure(id) {
                let json = []
                this.formData.RecipeUnitProcedure.forEach(item => {
                  let obj = {
                    RecipeProcedureId: id,
                    UnitProcedureId: item.UnitProcedureId,
                  }
                  json.push(obj)
                })
                let url2 = "/api/ProcessMgmt/SaveRecipeUnitProcedure?RecipeProcedureId=" + id
                this.$http.post(url2, JSON.stringify(json)).then(res => {
                  if (res.status == 200) {
                    //循环查保存的数据再循环加。
                    this.getRecipeUnitProcedureList(JSON.parse(res.data)).then(r1 => {
                      let arr = []
                      r1.forEach(item1 => {
                        this.formData.RecipeUnitProcedure.forEach(item2 => {

                        })
                      })
                    })
                  } else {
                    doc.$message.error(doc.resMessage(res));
                  }
                })
              }
              saveRecipeParamItem(doc.formData.RecipeProcedureId, 1010, this.formData.RecipeParamItemIn.concat(this.formData.RecipeParamItemOut))
              function saveRecipeParamItem(id, type, list) {
                let json = []
                list.forEach(item => {
                  let obj = {
                    RecipeModelType: type,
                    RecipeModelId: id,
                    TagId: item.TagId,
                    ParamId: item.ParamId,
                    ParamValue: item.ParamValue,
                  }
                  json.push(obj)
                })
                let url2 = "/api/ProcessMgmt/SaveRecipeParamItem?RecipeModelId=" + id
                this.$http.post(url2, JSON.stringify(json)).then(res => {
                  if (res.status == 200) {

                  } else {
                    doc.$message.error(doc.resMessage(res));
                  }
                })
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
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.right-title {
  width: 100%;
  color: #333333;
  /* font-weight: bold; */
  font-size: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #e6e8ed;
  margin-bottom: 20px;
}
.table {
  border-left: 1px solid #ebeef5;
  /* border-bottom: 1px solid #ebeef5; */
  color: #333333;
}
.table-row {
  display: flex;
  width: 100%;
}
.table-row:last-child .table-row-col {
  border-bottom: 1px solid #ebeef5;
}
.table-row-col {
  position: relative;
  min-width: 140px;
  /* height: 30px; */
  line-height: 40px;
  font-size: 14px;
  border-right: 1px solid #ebeef5;
  border-top: 1px solid #ebeef5;
  text-align: center;
}
.table-row-col1 {
  position: relative;
  text-align: center;
  min-height: 40px;
  border-top: 1px solid #ebeef5;
}
.table-row-col2 {
  position: relative;
  min-height: 40px;
  text-align: center;
}
.table-out {
  width: 100%;
  overflow: auto;
}
.table-con {
  width: 100%;
  border-top: 1px solid #ebeef5;
  /* border-left: 1px solid #000; */
  border-collapse: collapse;
  margin-top: 10px;
}
.table-tr {
  border-left: 1px solid #ebeef5;
  page-break-inside: avoid !important;
}
.table-td {
  position: relative;
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  text-align: center;
  font-size: 14px;
  word-wrap: break-word;
  line-height: 24px;
  padding: 8px 12px;
  min-width: 140px;
  box-sizing: border-box;
}
.table-td1 {
  position: relative;
  text-align: center;
  font-size: 14px;
  word-wrap: break-word;
  line-height: 24px;
  min-width: 140px;
}
.table-td-con {
  min-height: 24px;
}
.tab-title {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
}
.tab-title:first-child {
  margin-top: 0;
}
.tag-title {
  position: relative;
  height: 30px;
  line-height: 30px;
  font-weight: bold;
  padding-left: 8px;
}
.tag-title1 {
  background-color: #fafafa;
}
.tag-title::before {
  content: "";
  position: absolute;
  height: 18px;
  width: 2px;
  top: 6px;
  left: 0;
  background: var(--color-theme2);
}
:deep(.nohoverback) tr:hover > td.el-table__cell {
  background-color: unset;
}
</style>
