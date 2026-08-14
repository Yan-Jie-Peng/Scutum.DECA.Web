<template>
  <div class="">
    <div>
      <!-- 加一层el-form-item可以避免触发form表单里面验证必填 -->
      <el-form-item>
        <div style="display: flex;justify-content:right;width: 100%;">
          <el-select v-if="filterItems.indexOf('ToolingTypeId')>-1" v-model="searchData.ToolingTypeId" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.类型')">
            <el-option v-for="item in ToolingTypeList" :key="item.ToolingTypeId" :value="item.ToolingTypeId" :label="item.ToolingTypeName"></el-option>
          </el-select>
          <el-input v-if="filterItems.indexOf('ToolingCode')>-1" v-model="searchData.ToolingCode" :placeholder="$t('UI.工具编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
          <!-- <input type="text" v-model="searchData.ToolingCode" placeholder="工具编码"> -->
          <el-input v-if="filterItems.indexOf('ToolingName')>-1" v-model="searchData.ToolingName" :placeholder="$t('UI.工具名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
          <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </div>
      </el-form-item>

      <el-table :data="tableData" ref="tableRef" max-height="400" :style="{width:width+'px'}" :loading="loading" cell-class-name="pop-cell1" row-key="ToolingId" @selection-change="handleSelectChange">
        <el-table-column type="selection" width="55" :reserve-selection="true" />
        <el-table-column property="ToolingTypeName" :label="$t('UI.工具类型')" />
        <el-table-column property="ToolingCode" :label="$t('UI.工具编码')" />
        <el-table-column property="ToolingName" :label="$t('UI.工具名称')" />
      </el-table>
      <div class="pagination">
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
      ToolingTypeList: [],
      TotalCount: 0,
      loading: false,
      searchName: "",
      selectedObj: {},
      selectedData: [],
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
      default: 'UI.工具名称',
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["ToolingTypeId", "ToolingCode", 'ToolingName']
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
    this.getToolingTypes()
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
    initSelectionFromProps(list) {
      this.selectedObj = {}
      this.selectedData = []
      ;(list || []).forEach(item => {
        if (item && item.ToolingId != null) {
          this.selectedObj[item.ToolingId] = item
          this.selectedData.push(item)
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
        this.$refs.tableRef.clearSelection()
      })
    },
    //存货类型
    getToolingTypes() {
      this.$http.post("/api/ToolingMgmt/GetToolingTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.ToolingTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getData() {
      this.loading = true
      this.suppressSelectionChange = true
      var url = "/api/ToolingMgmt/GetToolingList";
      var filter = [];
      if (this.searchData.ToolingName) {
        filter.push({
          FieldName: "ToolingName",
          FieldValues: [this.searchData.ToolingName],
          Operator: "Contains"
        });
      }
      if (this.searchData.ToolingCode) {
        filter.push({
          FieldName: "ToolingCode",
          FieldValues: [this.searchData.ToolingCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.ToolingTypeId) {
        filter.push({ FieldName: "ToolingTypeId", FieldValues: [this.searchData.ToolingTypeId], Operator: "Equals" });
      }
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
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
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

    //搜索
    refreshSearch() {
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
    clear() {
      this.searchName = ""
      this.$emit("update:modelValue", "");
      this.$emit("change", {})
    },
    rowClick(row) {
      // this.visiblePop = false
      // this.searchName = row.ToolingName
      // this.$emit("update:modelValue", row.ToolingId);
      // this.$emit("change", row)
    },
    saveEdit() {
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
    // 只同步当前页勾选，其它页/筛选下的已选项保留
    handleSelectChange(selection) {
      if (this.suppressSelectionChange) return
      const pageIdSet = new Set((this.tableData || []).map(r => this.idKey(r.ToolingId)))
      const kept = {}
      Object.keys(this.selectedObj || {}).forEach(key => {
        const item = this.selectedObj[key]
        if (!item || item.ToolingId == null) return
        if (!pageIdSet.has(this.idKey(item.ToolingId))) {
          kept[item.ToolingId] = item
        }
      })
      ;(selection || []).forEach(item => {
        if (item && item.ToolingId != null) {
          kept[item.ToolingId] = item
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
        this.$refs.tableRef.toggleRowSelection(item, this.hasSelected(item.ToolingId))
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
