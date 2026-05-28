<template>
  <div v-dialogDrag>
    <div class="container">
      <el-tabs v-model="tabIndex1" type="card" @tab-click="clickTab1">
        <el-tab-pane :label="item.CategoryName " :name="index+''" v-for="(item,index) in LogCategoryChildren" :key="index"></el-tab-pane>
      </el-tabs>
      <el-tabs v-model="activeName2" @tab-click="clickTab2">
        <el-tab-pane :name="index+''" v-for="(item,index) in LevelList" :key="index">
          <template #label>
            <span class="top-state-name">{{item.Name}}</span>

            （ <span class="top-state-num" :state="item.Key">{{item.Name==$t('UI.全部')&&!loadingAll?dataAll.length: item.Num}}</span>）
          </template>
        </el-tab-pane>
      </el-tabs>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight -60+ 'px' }">
        <el-table :height="$store.state.maxTableHeight-60" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="100">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="Message" :label="$t('UI.信息')">
          </el-table-column>
          <el-table-column prop="Level" :label="$t('UI.级别')" width="150">
            <template #default="{row}">
              <div class="   text-title-head" :name="row.Level"> {{row.Level}}</div>
            </template>
          </el-table-column>
          <el-table-column prop="Time" :label="$t('UI.时间')" :formatter="DateTimeFormatHMS" width="180">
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
  name: 'iiotlog',
  data() {
    return {
      loading: true,
      searchData: {
        PageSize: 20, //一页加载20条
        PageIndex: 1,
      },
      TotalCount: 1, //总页数
      tabIndex1: "0",
      activeName2: "0",
      LogCategoryChildren: [],
      LevelList: [],
      dataAll: [],
      dataList: [],
      loadingAll: true,
      currentItem: {
        Key: "All",
        Name: this.$t('UI.全部')
      },
    }
  },
  created() { },
  computed: {},
  async mounted() {
    await this.getLevel()
    this.getData1()
  },
  methods: {
    //级别
    getLevel() {
      return new Promise(resolve => {
        this.$http.get("/api/SystemMgmt/getLogLevel").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.LevelList = result
            this.LevelList.forEach(a => {
              a.Num = 0
            })
            this.LevelList.unshift({
              Key: "All",
              Name: this.$t('UI.全部')
            })
            resolve()
          }
        })
      })

    },
    getData1() {
      this.$http.get("/api/SystemMgmt/getLogCategoryTree?logType=DataAcq").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          if (result.length > 0) {
            this.LogCategoryChildren = result[0].Children

            if (this.LogCategoryChildren.length > 0) {
              this.clickTab1()
            }
          }

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    clickTab1() {
      if (this.LogCategoryChildren.length == 0) {
        return
      }
      this.$nextTick(function () {
        this.searchData.PageIndex = 1
        this.getData2()
        this.loadDataAll()

      })
    },
    clickTab2() {
      this.$nextTick(function () {
        this.currentItem = this.LevelList[parseInt(this.activeName2)]
        this.searchData.PageIndex = 1
        this.dataList = [];
        this.getData2()

      })

    },

    getData2() {
      var sortFilter = {};
      sortFilter.SortConditions = [{
        FieldName: 'Time',
        Operator: 'ASC'
      }]
      var filters = [];
      let BeginDateTime = this.LogCategoryChildren[parseInt(this.tabIndex1)].CategroyValue
      let EndDateTime = this.LogCategoryChildren[parseInt(this.tabIndex1)].CategroyValue

      filters.push({
        FieldName: 'BeginDateTime',
        FieldValues: [BeginDateTime],
        Operator: 'equals'
      });
      filters.push({
        FieldName: 'EndDateTime',
        FieldValues: [EndDateTime],
        Operator: 'equals'
      });
      if (this.currentItem.Name != this.$t('UI.全部')) {
        filters.push({
          FieldName: 'Level',
          FieldValues: [this.currentItem.Key],
          Operator: 'equals'
        });
      }
      sortFilter.FilterConditions = filters;
      sortFilter.PageCondition = {
        PageSize: this.searchData.PageSize,
        PageIndex: this.searchData.PageIndex
      }
      this.loading = true
      this.$http
        .post('/api/SystemMgmt/GetDataAcqlogList', JSON.stringify(sortFilter))
        .then(res => {
          this.loadingAll = false
          this.loading = false
          if (res.status == 200) {
            this.TotalCount = JSON.parse(res.data).TotalCount
            this.dataList = JSON.parse(res.data).Collection

          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
    },

    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData2();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData2();
    },
    loadDataAll() {
      if (this.LogCategoryChildren.length == 0) {
        return
      }
      var sortFilter = {};
      var filters = [];
      let BeginDateTime = this.LogCategoryChildren[parseInt(this.tabIndex1)].CategroyValue
      let EndDateTime = this.LogCategoryChildren[parseInt(this.tabIndex1)].CategroyValue

      filters.push({
        FieldName: 'BeginDateTime',
        FieldValues: [BeginDateTime],
        Operator: 'equals'
      });
      filters.push({
        FieldName: 'EndDateTime',
        FieldValues: [EndDateTime],
        Operator: 'equals'
      });
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/api/SystemMgmt/GetDataAcqlogList', JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.dataAll = result
            this.LevelList.forEach(a => {
              let arr = result.filter(b => {
                return b.Level == a.Name
              })
              a.Num = arr.length
            })
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
    },
  },
}
</script>

<style scoped>
.text-title-head {
  color: #333;
  display: inline-block;
}

.text-title-head[name="Info"],
.text-title-head[name="信息"] {
  padding: 0 10px;
  background-color: #666;
  color: #fff;
  font-weight: normal;
  border-radius: 3px;
  font-size: 12px;
  line-height: 24px;
}

.text-title-head[name="Error"],
.text-title-head[name="异常"] {
  padding: 0 10px;
  background-color: #f90000;
  color: #fff;
  font-weight: normal;
  border-radius: 3px;
  font-size: 12px;
  line-height: 24px;
}

.text-title-head[name="Trace"],
.text-title-head[name="追踪"],
.text-title-head[name="跟踪"] {
  padding: 0 10px;
  background-color: #3d3dff;
  color: #fff;
  font-weight: normal;
  border-radius: 3px;
  font-size: 12px;
  line-height: 24px;
}

.top-state-num {
  font-weight: normal;
}

.top-state-num[state|="Trace"] {
  color: #3d3dff;
}

.top-state-num[state|="Info"] {
  color: #666;
}

.top-state-num[state|="Error"] {
  color: #f90000;
}
</style>
