<template>
  <div class="">
    <div>
      <!-- 加一层el-form-item可以避免触发form表单里面验证必填 -->
      <el-form-item>
        <div style="display: flex;justify-content:right;width: 100%;">
          <el-select v-if="filterItems.indexOf('AreaId')>-1" v-model="searchData.AreaId" style="width:130px;margin-right:10px" filterable :placeholder="$t('UI.请选择区域')" @change="onAreaChange">
            <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
          </el-select>
          <el-input v-if="filterItems.indexOf('WorkCenterCode')>-1" v-model="searchData.WorkCenterCode" :placeholder="$t('UI.生产中心编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
          <!-- <input type="text" v-model="searchData.WorkCenterCode" placeholder="生产中心编码"> -->
          <el-input v-if="filterItems.indexOf('WorkCenterName')>-1" v-model="searchData.WorkCenterName" :placeholder="$t('UI.生产中心名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
          <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </div>
      </el-form-item>

      <el-table :data="tableData" ref="tableRef" max-height="400" :style="{width:width+'px'}" :loading="loading" cell-class-name="pop-cell1" row-key="WorkCenterId" @selection-change="handleSelectChange">
        <el-table-column type="selection" width="55" :reserve-selection="true" />
        <el-table-column property="WorkCenterCode" :label="$t('UI.生产中心编码')" />
        <el-table-column property="WorkCenterName" :label="$t('UI.生产中心名称')" />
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
      AreaList: [],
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
      default: 'UI.生产中心名称',
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["AreaId", "WorkCenterCode", 'WorkCenterName']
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
    this.getAreas()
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
        if (item && item.WorkCenterId != null) {
          this.selectedObj[item.WorkCenterId] = item
          this.selectedData.push(item)
        }
      })
      this.$nextTick(() => {
        this.handleRowSelection()
      })
    },
    idKey(id) {
      return id == null ? "" : String(id)
    },
    hasSelected(id) {
      const key = this.idKey(id)
      return Object.keys(this.selectedObj || {}).some(k => this.idKey(k) === key)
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
    //存货区域
    getAreas() {
      this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
      })).then(res => {
        if (res.status == 200) {
          let result = res.data.Collection || [];
          this.AreaList = result;
          if (!this.searchData.AreaId && result.length > 0) {
            this.searchData.AreaId = result[0].AreaId;
            this.getData();
          }
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    onAreaChange() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      if (!this.searchData.AreaId) {
        this.tableData = []
        this.TotalCount = 0
        return Promise.resolve()
      }
      this.loading = true
      this.suppressSelectionChange = true
      var url = "/api/FactoryModel/GetWorkCenterList";
      var filter = [];
      if (this.searchData.WorkCenterName) {
        filter.push({
          FieldName: "WorkCenterName",
          FieldValues: [this.searchData.WorkCenterName],
          Operator: "Contains"
        });
      }
      if (this.searchData.WorkCenterCode) {
        filter.push({
          FieldName: "WorkCenterCode",
          FieldValues: [this.searchData.WorkCenterCode],
          Operator: "Contains"
        });
      }
      filter.push({ FieldName: "AreaId", FieldValues: [this.searchData.AreaId], Operator: "Equals" });
      if (this.filters.length > 0) {//传入更多的查询条件
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCenterName", Operator: "ASC" }],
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
      if (!this.searchData.AreaId) {
        this.$message.warning(this.$t('UI.请选择区域'));
        return;
      }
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
      // this.searchName = row.WorkCenterName
      // this.$emit("update:modelValue", row.WorkCenterId);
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
    // 只同步当前页勾选，其它车间/页的已选项保留
    handleSelectChange(selection) {
      if (this.suppressSelectionChange) return
      const pageIdSet = new Set((this.tableData || []).map(r => this.idKey(r.WorkCenterId)))
      const kept = {}
      Object.keys(this.selectedObj || {}).forEach(key => {
        const item = this.selectedObj[key]
        if (!item || item.WorkCenterId == null) return
        if (!pageIdSet.has(this.idKey(item.WorkCenterId))) {
          kept[item.WorkCenterId] = item
        }
      })
      ;(selection || []).forEach(item => {
        if (item && item.WorkCenterId != null) {
          kept[item.WorkCenterId] = item
        }
      })
      this.selectedObj = kept
      this.selectedData = Object.values(kept)
    },

    // 按 selectedObj 恢复当前页勾选状态
    handleRowSelection() {
      if (!this.$refs.tableRef) {
        this.suppressSelectionChange = false
        return
      }
      this.suppressSelectionChange = true
      this.$refs.tableRef.clearSelection()
      this.tableData.forEach(item => {
        this.$refs.tableRef.toggleRowSelection(item, this.hasSelected(item.WorkCenterId))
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
