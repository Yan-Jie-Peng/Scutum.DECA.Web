<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" :shortcuts="shortcuts">
              </el-date-picker>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.能源')" clearable v-model="searchData.EnergyId">
                <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
            <el-button style="margin-left:10px" @click="resetSearch">{{ $t('UI.重置') }}</el-button>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight+58 + 'px' }">
        <el-table :height="$store.state.maxTableHeight+58" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column prop="Date" :label="$t('UI.日期')" min-width="120" class-name="class-name1">
          </el-table-column>
          <el-table-column :label="'区域_'+(index+1)" v-for="(item,index) in 5" :key="index" class-name="class-name1" min-width="120px">
            <template #default="{row}">
              <div style="display:flex;justify-content: space-between">
                <div></div>
                <i style="width:20px" class="el-icon-edit-outline" @click="handleEdit()"></i>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

    </div>

  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "WorkCenterEnergyPerformance",
  data() {
    return {
      suffix: 'EMS:WorkCenterEnergyPerformance:',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "0",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [this.$moment().add(-9, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      tableData: [{
        Date: "12.05"
      }, {
        Date: "12.06"
      }, {
        Date: "12.07"
      }, {
        Date: "12.08"
      }, {
        Date: "12.09"
      }],
      editVisible: false,
      EnergyList: [],
      currentTab: "7d",
      tableDate: [],
      shortcuts: [],
    };
  },
  created() { },
  components: {},
  async mounted() {
    await this.InitEnergyList()
    // if (this.EnergyList.length > 0) {
    this.getData();
    // }
    let doc = this
    const quarter = Math.floor((doc.$moment().month() + 1) / 3)//当前季度
    const firstDayOfQuarter = doc.$moment().quarter(quarter).startOf('quarter');//本季度第一天
    const lastDayOfQuarter = doc.$moment().quarter(quarter).endOf('quarter');//本季度最后一天
    this.shortcuts = [
      {
        text: this.$t('UI.今日'),
        value: function () {
          return [doc.$moment().format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本周'),
        value: function () {
          return [doc.$moment().locale('zh-cn').startOf("week").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本月'),
        value: function () {
          return [doc.$moment().startOf("month").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.当季'),
        value: function () {
          return [firstDayOfQuarter, lastDayOfQuarter]
        }
      },
      {
        text: this.$t('UI.当年'),
        value: function () {
          return [doc.$moment().startOf("year").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
    ]
  },
  methods: {

    InitEnergyList: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/EnergyMgmt/GetEnergyList";
        var sortFilter = {}
        var filter = [];
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.EnergyList = JSON.parse(res.data).Collection;
            // if (doc.EnergyList.length > 0) {
            //   this.searchData.EnergyId = doc.EnergyList[0].EnergyId
            // }
            resolve()
          }
        });
      })
    },
    resetSearch() {
      this.searchData = {
        EqIDs: this.EqList.length > 0 ? this.EqList.map(a => { return a.EqId }) : [],
        EnergyId: "",
        DataRangeList: [this.$moment().add(-9, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      }
    },
    //搜索
    refreshSearch() {
      this.getData();
    },
    toSearch(v1, v2) {
      this.getData();
    },
    getData() {
      // if (this.EnergyList.length == 0) {
      //   this.$message.warning(this.$t('UI.没有能源介质'))
      //   return
      // }

    },

    getValue0(value, num) {
      return parseFloat((value * num).toFixed(2))
    },
    getDatesInRange(start, end) {
      let dates = [];
      let currentDate = start.startOf('day');

      while (currentDate.isSameOrBefore(end)) {
        dates.push(this.$moment(currentDate.clone()).format("YYYY-MM-DD"));
        currentDate.add(1, 'days');
      }

      return dates;
    },
  }
};
</script>
<style scoped>
</style>
