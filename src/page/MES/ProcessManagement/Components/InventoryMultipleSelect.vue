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
          <!-- <input type="text" v-model="searchData.InventoryCode" :placeholder="$t('UI.产品编码')"> -->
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
    <div style="width:100%;text-align:right;padding-top:20px">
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
    name: {},//用于form表单里面，查看的时候回显selectName值
    width: {//宽度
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
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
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
    }

  },
  watch: {
    'modelValue': {
      deep: true,
      handler: function (newv, oldV) {
        if (!newv) {
          this.searchName = ""
        }
      }
    },
    'name': {
      deep: true,
      handler: function (newv, oldV) {
        if (newv) {
          setTimeout(() => {
            this.searchName = newv
          }, 100)
        }
      }
    },
    'tableData': {
      deep: true,
      handler: function (newv, oldV) {
        if (newv) {
          this.setSelectedData()
        }
      }
    },
    'selectedData0': {
      deep: true,
      handler: function (newv, oldV) {
        if (newv) {
          this.setSelectedData()
        }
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
  },
  methods: {
    setSelectedData() {
      let selectedData0 = JSON.parse(JSON.stringify(this.selectedData0 || []))
      this.selectedObj = {}
      selectedData0.forEach((item) => {
        if (this.type == 'Output') {
          item.InventoryId = item.ProductId
          item.InventoryCode = item.ProductCode
          item.InventoryName = item.ProductName
          item.InventoryModelNo = item.ProductModelNo
        }
        if (this.type == 'Input') {
          item.InventoryId = item.MaterialId
          item.InventoryCode = item.MaterialCode
          item.InventoryName = item.MaterialName
          item.InventoryModelNo = item.MaterialModelNo
        }
        if (item.InventoryId != null) {
          this.selectedObj[item.InventoryId] = item
        }
      })
      this.selectedData = Object.values(this.selectedObj)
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
        this.$refs.tableRef.clearSelection()
      })
    },
    //存货类型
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
        if (this.ProductId) {
          this.loading = true
          var url = "/api/ProcessMgmt/GetBomList";
          var sortFilter = {};
          var filters = [];
          filters.push({ FieldName: "ProductId", FieldValues: [this.ProductId], Operator: "Equals" });
          filters.push({ FieldName: "BomStatus", FieldValues: ["200"], Operator: "Equals" });
          sortFilter.filterConditions = filters;
          this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
            if (res.status == 200) {
              let result = res.data.Collection;
              if (result.length > 0) {
                this.$http.get("/api/ProcessMgmt/GetBomById?id=" + result[0].BomId).then(res => {
                  this.loading = false
                  if (res.status == 200) {
                    let result = res.data
                    let components = result.BomComponent.filter(a => a.IsSelf == true)
                    let json = []
                    components.forEach(item => {
                      let obj = {
                        InventoryId: item.MaterialId,
                        InventoryCode: item.MaterialCode,
                        InventoryName: item.MaterialName,
                        InventoryModelNo: item.MaterialModelNo,
                        NQuantity: item.NQuantity,
                        DQuantity: item.DQuantity,
                      }
                      json.push(obj)
                    })
                    this.tableData = json
                  } else {
                    this.$message.error(this.resMessage(res));
                  }
                })
              } else {
                this.loading = false
              }
            } else {
              this.loading = false
              this.$message.error(doc.resMessage(res));
            }
          })
        }
      } else {
        this.loading = true
        var url = "/api/MasterData/GetInventoryList";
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
        filter.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" })
        if (this.filters.length > 0) {//传入更多的查询条件
          this.filters.forEach(item => {
            filter.push(item)
          })
        }
        var sortFilter = {
          pageCondition: {
            PageIndex: this.searchData.PageIndex,
            PageSize: this.searchData.PageSize
          }
        };
        sortFilter.filterConditions = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            this.TotalCount = res.data.TotalCount;
            this.tableData = res.data.Collection;
          } else {
            this.$message.error(doc.resMessage(res));
          }
        });
      }
    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData().then(() => {
        this.$nextTick(() => {
          this.handleRowSelection()
        })
      });
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData().then(() => {
        this.$nextTick(() => {
          this.handleRowSelection()
        })
      });
    },
    clear() {
      this.searchName = ""
      this.$emit("update:modelValue", "");
      this.$emit("change", {})
    },
    rowClick(row) {
      // this.visiblePop = false
      // this.searchName = row.InventoryName
      // this.$emit("update:modelValue", row.InventoryId);
      // this.$emit("change", row)
    },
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
      ;(selection || []).forEach(item => {
        if (item && item.InventoryId != null) {
          kept[item.InventoryId] = item
        }
      })
      this.selectedObj = kept
      this.selectedData = Object.values(kept)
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
