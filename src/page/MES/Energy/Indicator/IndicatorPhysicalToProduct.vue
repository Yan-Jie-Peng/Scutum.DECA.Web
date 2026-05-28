<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.产品')" v-model="searchData.ProductId" filterable clearable>
                <el-option v-for="(item, index) in InventoryList" :key="index" :value="item.InventoryId" :label="item.InventoryName"></el-option>
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.工厂模型')" v-model="searchData.PhysicalModelType" filterable clearable @change="selectSearchPhysicalModelType">
                <el-option v-for="(item, index) in PhysicalModelTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
              <el-select v-else v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              </el-select>
            </div>
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.产品')" prop="ProductName">
          </el-table-column>
          <el-table-column :label="$t('UI.工厂模型')" prop="PhysicalModelType">
            <template #default="{row}">{{tablePhysicalModelType(row)}}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.工厂对象')" prop="PhysicalModelId">
            <template #default="{row}">{{tablePhysicalModel(row)}}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.指标名称')" prop="IndicatorName"> </el-table-column>
          <el-table-column :label="$t('UI.最小值')" prop="LowestThreshold"> </el-table-column>
          <el-table-column :label="$t('UI.最大值')" prop="HighestThreshold"> </el-table-column>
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
        <el-pagination @size-change=" handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount">
        </el-pagination>
      </div>
    </div>
    <!-- 仪表编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId">
              <el-select v-model="formData.ProductId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InventoryList" :key="item.InventoryId" :value="item.InventoryId" :label="item.InventoryName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工厂模型') + ':'" prop="PhysicalModelType">
              <el-select v-model="formData.PhysicalModelType" filterable clearable :placeholder="$t('UI.请选择')" @change="selectPhysicalModelType">
                <el-option v-for="item in PhysicalModelTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工厂对象')" prop="PhysicalModelId">
              <el-select v-if="formData.PhysicalModelType==1003" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1002" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1001" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
              <el-select v-else-if="formData.PhysicalModelType==1000" v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
              <el-select v-else v-model="formData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.指标名称') + ':'" prop="IndicatorId">
              <el-select v-model="formData.IndicatorId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in IndicatorList" :key="item.IndicatorId" :value="item.IndicatorId" :label="item.IndicatorName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.最小值') + ':'" prop="LowestThreshold">
              <el-input v-model="formData.LowestThreshold" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.最大值') + ':'" prop="HighestThreshold">
              <el-input v-model="formData.HighestThreshold" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'IndicatorPhysicalToProduct',
  data() {
    return {
      suffix: 'ENM.IndicatorPhysicalToProduct.',
      activeName: "first",
      optionData0: [
        {
          label: this.$t('UI.指标名称'),
          value: "IndicatorName"
        },
      ],
      edit_loading: false,
      TotalCount: 0,
      loading: false,
      tableData: [],
      dialogName: "",
      editVisible: false,
      formData: {},
      searchData: {
        optionValue: "IndicatorName",
        PageIndex: 1,
        PageSize: 20,
      },
      ruleForm: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        LowestThreshold: [
          { required: true, message: this.$t('UI.请填写最小值'), trigger: "change" }
        ],
        HighestThreshold: [
          { required: true, message: this.$t('UI.请填写最大值'), trigger: "change" }
        ],
        IndicatorId: [
          { required: true, message: this.$t('UI.请选择指标'), trigger: "change" }
        ],
        PhysicalModelType: [
          { required: true, message: this.$t('UI.请选择工厂模型'), trigger: "change" }
        ],
        PhysicalModelId: [
          { required: true, message: this.$t('UI.请选择工厂对象'), trigger: "change" }
        ]
      },
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
      IndicatorList: [],
      InventoryList: []
    }
  },
  mounted() {
    this.getData()
    this.getIndicatorList()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getArea()
    this.getSite()
    this.getPhysicalModelType()
    this.getInventory()
  },
  methods: {
    tablePhysicalModelType(row) {
      let arr = this.PhysicalModelTypeList.filter(a => { return a.Key == row.PhysicalModelType })
      if (arr.length > 0) {
        return arr[0].Description
      }
    },
    tablePhysicalModel(row) {
      if (row.PhysicalModelType == 1000) {
        let arr = this.SiteList.filter(a => { return a.SiteId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].SiteName
        }
      }
      if (row.PhysicalModelType == 1001) {
        let arr = this.AreaList.filter(a => { return a.AreaId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].AreaName
        }
      }
      if (row.PhysicalModelType == 1002) {
        let arr = this.WorkCenterList.filter(a => { return a.WorkCenterId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].WorkCenterName
        }
      }
      if (row.PhysicalModelType == 1003) {
        let arr = this.WorkUnitList.filter(a => { return a.WorkUnitId == row.PhysicalModelId })
        if (arr.length > 0) {
          return arr[0].WorkUnitName
        }
      }
    },
    selectSearchPhysicalModelType() {
      this.searchData.PhysicalModelId = ""
    },
    selectPhysicalModelType() {
      this.formData.PhysicalModelId = ""
    },
    getWorkCenter() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getSite() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getIndicatorList() {
      var doc = this;
      var url = '/api/Indicator/GetList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.IndicatorList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });

    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "PhysicalModelType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            this.PhysicalModelTypeList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            resolve()
          }
        });
      })
    },
    getInventory: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.InventoryList = JSON.parse(res.data).Collection;
        }
      })
    },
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
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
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
      let doc = this
      var url = "/api/IndicatorPhysicalToProduct/GetList";
      this.loading = true
      this.tableData = [];
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      var filters = [];
      if (
        this.searchData.IndicatorName &&
        this.searchData.IndicatorName != ""
      ) {
        filters.push({
          FieldName: "IndicatorName",
          FieldValues: [this.searchData.IndicatorName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.PhysicalModelType &&
        this.searchData.PhysicalModelType != ""
      ) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.searchData.PhysicalModelType],
          Operator: "Equals"
        });
      }
      if (
        this.searchData.PhysicalModelId &&
        this.searchData.PhysicalModelId != ""
      ) {
        filters.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.searchData.PhysicalModelId],
          Operator: "Equals"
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
      sortFilter.filterConditions = filters;
      doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.tableData = result.Collection
          this.TotalCount = result.TotalCount
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },

    handleAdd() {
      this.dialogName = this.$t("UI.新增");
      this.editVisible = true;
      this.activeName = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.formData.resetFields();
      });
    },
    //编辑
    handleEdit(index, row) {
      this.dialogName = this.$t("UI.编辑");
      var doc = this;
      this.activeName = "first"
      doc.editVisible = true;
      var url = "/api/IndicatorPhysicalToProduct/GetById";
      doc.$http.get(url, { id: row.IndicatorPhysicalToProductId }).then((res) => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          doc.formData = JSON.parse(res.data);
        }
      });
    },

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/IndicatorPhysicalToProduct/DeleteById";
        doc.$http.get(url, { id: row.IndicatorPhysicalToProductId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    saveEdit() {
      this.$refs["formData"].validate((valid) => {
        if (valid) {
          var doc = this;
          var url = this.formData.IndicatorPhysicalToProductId
            ? "/api/IndicatorPhysicalToProduct/Update"
            : "/api/IndicatorPhysicalToProduct/Create";
          if (this.edit_loading) {
            return;
          }
          this.edit_loading = true;
          this.$http
            .post(url, JSON.stringify(this.formData))
            .then((res) => {
              this.edit_loading = false;
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false
                doc.getData()
              } else {
                doc.$message.error(this.resMessage(res));
              }
            })
            .catch(() => {
              this.edit_loading = false;
            });
        }
      });
    },
  }
}
</script>