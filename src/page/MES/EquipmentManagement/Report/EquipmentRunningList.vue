<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-3-btn ">
          <el-button @click="exportExcel" :loading="loadingExcel">{{ $t('UI.导出') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.EquipmentTypeId" :placeholder="$t('UI.设备类型')" :optionData="EquipmentTypeList" value="EquipmentTypeId" label="EquipmentTypeName" :isClear="false" @changeSelect="changeSelect"></newOption>
            </div>
            <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false" @changeSelect="changeSelect"></newOption>
            </div>
            <div class="t-search-out1" style="width:140px">
              <newOption v-model="searchData.EquipmentId" :placeholder="$t('UI.设备')" :optionData="filterEquipmentList" value="EquipmentId" label="EquipmentName"></newOption>
            </div>
            <div class="t-search-out2" style="width:250px">
              <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
              </el-date-picker>
            </div>

            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EquipmentName" :label="$t('UI.设备名称')">
          </el-table-column>
          <el-table-column prop="SummaryDate" :label="$t('UI.日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="IdlingDuration" :label="$t('UI.待机（min）')">
            <template #default={row}>{{ getNum(row.IdlingDuration)}}</template>
          </el-table-column>
          <el-table-column prop="RunningDuration" :label="$t('UI.生产（min）')">
            <template #default={row}>{{ getNum(row.RunningDuration)}}</template>
          </el-table-column>
          <el-table-column prop="FailedDuration" :label="$t('UI.故障（min）')">
            <template #default={row}>{{ getNum(row.FailedDuration)}}</template>
          </el-table-column>
          <el-table-column prop="OfflineDuration" :label="$t('UI.离线（min）')">
            <template #default={row}>{{ getNum(row.OfflineDuration)}}</template>
          </el-table-column>
          <el-table-column prop="OeeRate" :label="$t('UI.开动率')" align="right">
            <template #default={row}>
              {{ getNum(row.OeeRate*100)}}%
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.故障率')" align="right">
            <template #default={row}>{{ getFailed(row)}}</template>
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
  name: "EquipmentRunningList",
  data() {
    return {
      loadingExcel: false,
      canEdit: false, //是否可编辑
      loading: false,
      srcList: [],
      srcList1: [],
      EquipmentList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "EquipmentCode",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],

      editVisible: false,
      TotalCount: 0,
      formData: {},
      WorkCenterList: [],
      EquipmentTypeList: []
    };
  },
  created() {
  },
  computed: {
    filterEquipmentList() {
      let arr = this.EquipmentList
      if (this.searchData.EquipmentTypeId) {
        arr = arr.filter(a => {
          return a.EquipmentTypeId == this.searchData.EquipmentTypeId
        })
      }
      if (this.searchData.WorkCenterId) {
        arr = arr.filter(a => {
          return a.WorkCenterId == this.searchData.WorkCenterId
        })
      }
      return arr
    }
  },
  components: {},
  async mounted() {
    this.getEquipmentList()

    await this.getEquipmentTypes()
    await this.getWorkcenter()
    this.searchData.DataRange = [this.$moment().add(-6, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
    if (!this.searchData.EquipmentTypeId) {
      return
    }
    if (!this.searchData.WorkCenterId) {
      return
    }
    this.getData();
  },
  methods: {
    getNum(num) {
      return parseFloat(num.toFixed(2))
    },
    getFailed(row) {
      let total = row.FailedDuration + row.IdlingDuration + row.RunningDuration
      let num = total == 0 || row.FailedDuration == 0 ? 0 : parseFloat((row.FailedDuration / total * 100).toFixed(2))
      return num + "%"
    },
    changeSelect() {
      this.searchData.EquipmentId = ""
    },
    toSearch(v1, v2) {
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }

      this.searchData.PageIndex = 1;
      this.getData();
    },
    //设备类型
    getEquipmentTypes() {
      return new Promise(resolve => {
        this.$http.post("/api/EquipmentType/GetList", "{}").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.EquipmentTypeList = result;
            if (result.length > 0) {
              this.searchData.EquipmentTypeId = this.EquipmentTypeList[0].EquipmentTypeId
            }
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

    getWorkcenter() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        var filter = {};
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            doc.WorkCenterList = JSON.parse(res.data).Collection;
            if (doc.WorkCenterList.length > 0) {
              this.searchData.WorkCenterId = this.WorkCenterList[0].WorkCenterId
            }
            resolve()
          }
        });
      })
    },
    getEquipmentList() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/Equipment/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.EquipmentList = result
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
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
    //搜索
    refreshSearch() {
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({
        FieldName: "EquipmentTypeId",
        FieldValues: [this.searchData.EquipmentTypeId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "WorkCenterId",
        FieldValues: [this.searchData.WorkCenterId],
        Operator: "Equals"
      });
      if (this.searchData.EquipmentId) {
        filters.push({
          FieldName: "EquipmentId",
          FieldValues: [this.searchData.EquipmentId],
          Operator: "Equals"
        });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({ FieldName: 'SummaryDate', FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'SummaryDate', FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      this.loading = true
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Equipment/GetEquipmentDailySummary", JSON.stringify(sortFilter))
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
    },

    //导出
    exportExcel() {
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentCode", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({
        FieldName: "EquipmentTypeId",
        FieldValues: [this.searchData.EquipmentTypeId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "WorkCenterId",
        FieldValues: [this.searchData.WorkCenterId],
        Operator: "Equals"
      });
      if (this.searchData.EquipmentId) {
        filters.push({
          FieldName: "EquipmentId",
          FieldValues: [this.searchData.EquipmentId],
          Operator: "Equals"
        });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({ FieldName: 'SummaryDate', FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'SummaryDate', FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      this.loadingExcel = true
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Equipment/GetEquipmentDailySummary", JSON.stringify(sortFilter))
        .then(res => {
          this.loadingExcel = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            var aoa = [
              [this.$t('UI.设备名称'), this.$t('UI.日期'), this.$t('UI.待机（min）'), this.$t('UI.生产（min）'), this.$t('UI.故障（min）'), this.$t('UI.离线（min）'), this.$t('UI.开动率'), this.$t('UI.故障率')],
            ];
            for (var i = 0; i < result.length; i++) {
              let arr = [
                result[i].EquipmentName,
                result[i].SummaryDate ? this.$moment(result[i].SummaryDate).format("YYYY-MM-DD") : "",
                this.getNum(result[i].IdlingDuration),
                this.getNum(result[i].RunningDuration),
                this.getNum(result[i].FailedDuration),
                this.getNum(result[i].OfflineDuration),
                this.getNum(result[i].OeeRate * 100) + "%",
                this.getFailed(result[i])
              ]
              aoa.push(arr)
            }
            var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
            let excelNmae = this.$t('UI.设备运行统计') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
            this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
            this.$message.success(this.$t('UI.导出成功'))
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loadingExcel = false;
        });


    },

  }
};
</script>
<style scoped>
</style>
