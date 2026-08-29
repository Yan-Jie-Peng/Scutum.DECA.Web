<template>
  <div class="">
    <div>
      <!-- 加一层el-form-item可以避免触发form表单里面验证必填 -->
      <el-form-item v-if="putType != 1">
        <div style="display: flex;justify-content:right;width: 100%;">
          <el-select v-if="filterItems.indexOf('InventoryTypeId')>-1" v-model="searchData.InventoryTypeId" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.类型')">
            <el-option v-for="item in InventoryTypeList" :key="item.InventoryTypeId" :value="item.InventoryTypeId" :label="item.InventoryTypeName"></el-option>
          </el-select>
          <el-input v-if="filterItems.indexOf('InventoryCode')>-1" v-model="searchData.InventoryCode" :placeholder="$t('UI.产品编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
          <el-input v-if="filterItems.indexOf('InventoryName')>-1" v-model="searchData.InventoryName" :placeholder="$t('UI.产品名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
          <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </div>
      </el-form-item>

      <el-table :data="tableData" ref="tableRef" max-height="400" :style="{width:width+'px'}" :loading="loading" cell-class-name="pop-cell1" row-key="InventoryId" @selection-change="handleSelectChange">
        <el-table-column type="selection" width="55" :reserve-selection="true" />
        <el-table-column property="InventoryCode" :label="$t('UI.产品编码')" />
        <el-table-column property="InventoryName" :label="$t('UI.产品名称')" />
        <el-table-column property="InventoryModelNo" :label="$t('UI.产品规格')" />
        <el-table-column property="" :label="$t('UI.配比(存货数量/产品数量)')" v-if="putType == 1">
          <template #default="{row}">
            {{ row.NQuantity }} / {{ row.DQuantity }}
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination" v-if="putType != 1">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total,  prev, pager, next" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <div v-if="!hideActions" style="width:100%;text-align:right;padding-top:20px">
      <el-button type="info" @click="saveEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
      <el-button @click="cancel" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      InventoryTypeList: [],
      TotalCount: 0,
      loading: false,
      searchName: "",
      selectedData: [],
      selectedObj: {},
      suppressSelectionChange: false,
    }
  },
  props: {
    disabled: {
      default: false
    },
    name: {},
    width: {
      default: 500
    },
    modelValue: {
      default: "",
    },
    placeholder: {
      default: 'UI.产品名称',
    },
    ProductId: {
      default: "",
    },
    putType: {
      default: "",
    },
    type: {
      default: "",
    },
    filters: {
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {
      default: function () {
        return ["InventoryTypeId", "InventoryCode", 'InventoryName']
      },
      type: Array
    },
    selectedData0: {
      default: function () {
        return []
      },
      type: Array
    },
    hideActions: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    'modelValue': {
      deep: true,
      handler: function (newv) {
        if (!newv) {
          this.searchName = ""
        }
      }
    },
    'name': {
      deep: true,
      handler: function (newv) {
        if (newv) {
          setTimeout(() => {
            this.searchName = newv
          }, 100)
        }
      }
    },
    'selectedData0': {
      deep: true,
      handler: function (newv) {
        this.initSelectionFromProps(newv)
      }
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.getData()
    this.getInventoryTypes()
    let doc = this
    document.body.onclick = function () {
      doc.visiblePop = false
    }
    if (this.name) {
      this.searchName = this.name
    }
    this.initSelectionFromProps(this.selectedData0)
  },
  methods: {
    normalizePropItem(item) {
      const row = { ...(item || {}) }
      if (this.type == 'Output') {
        row.InventoryId = row.ProductId
        row.InventoryCode = row.ProductCode
        row.InventoryName = row.ProductName
        row.InventoryModelNo = row.ProductModelNo
      }
      if (this.type == 'Input') {
        row.InventoryId = row.MaterialId
        row.InventoryCode = row.MaterialCode
        row.InventoryName = row.MaterialName
        row.InventoryModelNo = row.MaterialModelNo
      }
      return row
    },
    initSelectionFromProps(list) {
      this.selectedObj = {}
      this.selectedData = []
        ; (list || []).forEach((item) => {
          const row = this.normalizePropItem(item)
          if (row && row.InventoryId != null) {
            this.selectedObj[row.InventoryId] = row
            this.selectedData.push(row)
          }
        })
      this.$nextTick(() => {
        this.handleRowSelection()
      })
    },
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      this.selectedData = []
      this.selectedObj = {}
      this.$nextTick(() => {
        this.$refs.tableRef && this.$refs.tableRef.clearSelection()
      })
    },
    getInventoryTypes() {
      this.$http.post("/api/MasterData/GetInventoryTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.InventoryTypeList = result;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getData() {
      if (this.putType == 1) {
        if (!this.ProductId) {
          this.tableData = []
          this.TotalCount = 0
          return Promise.resolve()
        }
        this.loading = true
        this.suppressSelectionChange = true
        var url = "/api/ProcessMgmt/GetBomList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "ProductId", FieldValues: [this.ProductId], Operator: "Equals" });
        filters.push({ FieldName: "BomStatus", FieldValues: ["200"], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        return new Promise((resolve, reject) => {
          this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
            if (res.status == 200) {
              let result = res.data.Collection;
              if (result.length > 0) {
                this.$http.get("/api/ProcessMgmt/GetBomById?id=" + result[0].BomId).then(res2 => {
                  this.loading = false
                  if (res2.status == 200) {
                    let bom = res2.data
                    let components = bom.BomComponent.filter(a => a.IsSelf == true)
                    let json = []
                    components.forEach(item => {
                      json.push({
                        InventoryId: item.MaterialId,
                        InventoryCode: item.MaterialCode,
                        InventoryName: item.MaterialName,
                        InventoryModelNo: item.MaterialModelNo,
                        NQuantity: item.NQuantity,
                        DQuantity: item.DQuantity,
                      })
                    })
                    this.tableData = json
                    this.$nextTick(() => {
                      this.handleRowSelection()
                    })
                    resolve()
                  } else {
                    this.suppressSelectionChange = false
                    this.$message.error(this.resMessage(res2));
                    reject()
                  }
                }).catch(() => {
                  this.loading = false
                  this.suppressSelectionChange = false
                  reject()
                })
              } else {
                this.loading = false
                this.tableData = []
                this.suppressSelectionChange = false
                resolve()
              }
            } else {
              this.loading = false
              this.suppressSelectionChange = false
              this.$message.error(this.resMessage(res));
              reject()
            }
          }).catch(() => {
            this.loading = false
            this.suppressSelectionChange = false
            reject()
          })
        })
      }

      this.loading = true
      this.suppressSelectionChange = true
      var listUrl = "/api/MasterData/GetInventoryList";
      var filter = [];
      if (this.searchData.InventoryName) {
        filter.push({
          FieldName: "InventoryName",
          FieldValues: [this.searchData.InventoryName],
          Operator: "Contains"
        });
      }
      if (this.searchData.InventoryCode) {
        filter.push({
          FieldName: "InventoryCode",
          FieldValues: [this.searchData.InventoryCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.InventoryTypeId) {
        filter.push({ FieldName: "InventoryTypeId", FieldValues: [this.searchData.InventoryTypeId], Operator: "Equals" });
      }
      // filter.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" })
      if (this.filters.length > 0) {
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      var listSortFilter = {
        sortConditions: [{ FieldName: "InventoryCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      listSortFilter.filterConditions = filter;
      return new Promise((resolve, reject) => {
        this.$http.post(listUrl, JSON.stringify(listSortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            this.TotalCount = res.data.TotalCount;
            this.tableData = res.data.Collection;
            this.$nextTick(() => {
              this.handleRowSelection()
            })
            resolve()
          } else {
            this.suppressSelectionChange = false
            this.$message.error(this.resMessage(res));
            reject()
          }
        }).catch(() => {
          this.loading = false
          this.suppressSelectionChange = false
          reject()
        });
      })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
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
    clear() {
      this.searchName = ""
      this.$emit("update:modelValue", "");
      this.$emit("change", {})
    },
    rowClick() { },
    saveEdit() {
      if (this.type == 'Output' && this.selectedData.length > 1) {
        this.$message.error(this.$t('UI.产出不能超过1个'))
        return
      }
      if (this.type == 'Output') {
        this.selectedData.forEach(item => {
          item.ProductId = item.InventoryId
          item.ProductCode = item.InventoryCode
          item.ProductName = item.InventoryName
          item.ProductModelNo = item.InventoryModelNo
          item.DQuantity = this.putType == 1 ? item.DQuantity : 1
        })
      }
      if (this.type == 'Input') {
        this.selectedData.forEach(item => {
          item.MaterialId = item.InventoryId
          item.MaterialCode = item.InventoryCode
          item.MaterialName = item.InventoryName
          item.MaterialModelNo = item.InventoryModelNo
          item.DQuantity = this.putType == 1 ? item.DQuantity : 1
        })
      }
      this.$emit("handleChange", this.selectedData)
      this.visiblePop = false
    },
    cancel() {
      this.$emit("cancelChange")
      this.visiblePop = false
    },
    idKey(id) {
      return id == null ? "" : String(id)
    },
    hasSelected(id) {
      const key = this.idKey(id)
      return Object.keys(this.selectedObj || {}).some(k => this.idKey(k) === key)
    },
    // 只同步当前页勾选，其它页已选项保留
    handleSelectChange(selection) {
      if (this.suppressSelectionChange) return
      const pageIdSet = new Set((this.tableData || []).map(r => this.idKey(r.InventoryId)))
      const kept = {}
      Object.keys(this.selectedObj || {}).forEach(key => {
        const item = this.selectedObj[key]
        if (!item || item.InventoryId == null) return
        if (!pageIdSet.has(this.idKey(item.InventoryId))) {
          kept[item.InventoryId] = item
        }
      })
        ; (selection || []).forEach(item => {
          if (item && item.InventoryId != null) {
            kept[item.InventoryId] = item
          }
        })
      this.selectedObj = kept
      this.selectedData = Object.values(kept)
      this.$emit("selectionChange", this.selectedData)
    },
    handleRowSelection() {
      if (!this.$refs.tableRef) {
        this.suppressSelectionChange = false
        return
      }
      this.suppressSelectionChange = true
      this.$refs.tableRef.clearSelection()
      this.tableData.forEach(item => {
        this.$refs.tableRef.toggleRowSelection(item, this.hasSelected(item.InventoryId))
      })
      this.$nextTick(() => {
        this.suppressSelectionChange = false
      })
    }
  },
}
</script>

<style scoped>
@import "./search.less";
</style>
