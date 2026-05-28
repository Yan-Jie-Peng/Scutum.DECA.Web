<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.看板管理')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 48 + 'px' }">
        <el-table :height="$store.state.maxTableHeight + 48" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="DashboardTypeName" :label="$t('UI.看板类型')">
          </el-table-column>
          <el-table-column prop="DashboardName" :label="$t('UI.看板名称')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.看板配置') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

    </div>

  </div>
</template>
<script>
import dashboardType from "./dashboardType.json"
export default {
  name: "DashboardList",
  data() {
    return {
      suffix: 'SYS.Dashboard.',
      loadingERPSync: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,

      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],

      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getDashboard()
  },
  methods: {
    // 编辑操作
    handleEdit(index, row) {
      this.$bus.$emit('refreshPath', { path: "/DashboardConfig", params: { name: row.DashboardTypeName, id: row.DashboardId } })
    },
    getDashboard() {
      var sortFilter = {
        SortConditions: [{
          "fieldName": "DashboardId",
          "operator": "ASC"
        }]
      };
      var filters = [];
      sortFilter.FilterConditions = filters;
      this.loading = true
      this.$http
        .post('/api/Dashboard/GetDashboardList', JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.tableData = result
            this.tableData.forEach(item => {
              let obj = dashboardType.find(a => { return a.type == item.DashboardType })
              if (obj) {
                item.DashboardTypeName = obj.name
              }
            })
          } else {
            this.$message.error(this.resMessage(res));

          }
        })
        .catch(() => {
          this.loading = false
        })
    },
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
  font-size: 12px;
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
</style>
