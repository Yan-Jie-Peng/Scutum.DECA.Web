<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.现存量')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" :placeholder="$t('UI.存储区')" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" :placeholder="$t('UI.存储单元')" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" :placeholder="$t('UI.存储单元格')" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.MaterialId" v-model:keyword="searchData.MaterialCode" :filters="InventoryFilters"></inventory-select>
          </div>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')">
          </el-table-column>
          <el-table-column prop="StorageUnitName" :label="$t('UI.存储单元')">
          </el-table-column>
          <el-table-column prop="StorageCellName" :label="$t('UI.存储单元格')">
          </el-table-column>
          <el-table-column prop="MaterialName" :label="$t('UI.物料')">
          </el-table-column>
          <el-table-column prop="BatchNo" :label="$t('UI.批次号')">
          </el-table-column>
          <el-table-column prop="Qty" :label="$t('UI.数量')">
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  name: 'OnsiteCurrentStock',
  data() {
    return {
      InventoryFilters: [],
      suffix: 'MTC.OnsiteCurrentStock.',
      activeName: "first",
      loadingInventory: true,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.现存量'),
      importVisible: false, //数据导入
      searchData: {
        QuickKeyword: "",
        StorageZoneId: "",
        StorageUnitId: "",
        StorageCellId: "",
        MaterialId: "",
        MaterialCode: "",
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {},
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      MaterialList: [],
      StorageZoneList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
    }
  },
  created() { },
  computed: {},
  watch: {
  },
  async mounted() {
    this.getData()
    this.getMaterialList()
    this.getStorageZoneList()
  },
  methods: {
    changeSStorageZone() {
      this.searchData.StorageUnitId = ""
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      } else {
        this.SStorageUnitList = []
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = arr[0].StorageCell
      }
    },
    getStorageUnitList(StorageZoneId) {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageUnitList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "StorageZoneId", FieldValues: [StorageZoneId], Operator: "Equals" })
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = res.data.Collection;
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res));
            reject()
          }
        });
      })
    },
    getStorageZoneList() {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageZoneList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.StorageZoneList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getMaterialList() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.MaterialList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //修改列表的查询时间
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
    handleQuickBlurSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "OnsiteCurrentStockId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.StorageZoneId &&
          this.searchData.StorageZoneId != ""
        ) {
          filters.push({
            FieldName: "StorageZoneId",
            FieldValues: [this.searchData.StorageZoneId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageUnitId &&
          this.searchData.StorageUnitId != ""
        ) {
          filters.push({
            FieldName: "StorageUnitId",
            FieldValues: [this.searchData.StorageUnitId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageCellId &&
          this.searchData.StorageCellId != ""
        ) {
          filters.push({
            FieldName: "StorageCellId",
            FieldValues: [this.searchData.StorageCellId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.MaterialId &&
          this.searchData.MaterialId != ""
        ) {
          filters.push({
            FieldName: "MaterialId",
            FieldValues: [this.searchData.MaterialId],
            Operator: "Equals"
          });
        } else if (
          this.searchData.MaterialCode &&
          this.searchData.MaterialCode != ""
        ) {
          filters.push({
            FieldName: "MaterialCode",
            FieldValues: [this.searchData.MaterialCode],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/RawMaterialMgmt/GetOnsiteCurrentStockList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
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
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
  },
}
</script>

<style scoped>
</style>
