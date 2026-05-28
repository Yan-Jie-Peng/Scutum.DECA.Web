<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.OperationStatus" :placeholder="$t('UI.请求状态')" filterable value="value" label="label" :optionData="OperationStatusList" @changeSelect="refreshSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div style="margin-right:8px">
              <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.起始操作时间')" :end-placeholder="$t('UI.截止操作时间')" @change="changeDate">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="SystemModule" :label="$t('UI.系统模块')">
          </el-table-column>
          <el-table-column prop="OperationType" :label="$t('UI.操作类型')" min-width="80">
          </el-table-column>
          <el-table-column prop="RequestMode" :label="$t('UI.请求方式')" min-width="80">
          </el-table-column>
          <el-table-column prop="Operator" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="IP" :label="$t('UI.IP地址')" min-width="140">
          </el-table-column>
          <el-table-column prop="RequestPath" :label="$t('UI.请求地址')" min-width="240">
            <template #default="{row}">
              {{encryptPath(row.RequestPath)}}
            </template>
          </el-table-column>
          <el-table-column prop="IsSuccess" :label="$t('UI.操作状态')">
            <template #default="{row}">
              <el-tag v-if="row.IsSuccess" class="el-tag--200">{{ $t('UI.成功') }}</el-tag>
              <el-tag v-else class="el-tag--400">{{ $t('UI.失败') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ExceptionMsg" :label="$t('UI.操作信息')" min-width="200">
            <template #default="{row}">
              <span v-if="row.IsSuccess">{{ $t('UI.操作成功') }}</span>
              <el-tooltip v-else class="item" effect="dark" :disabled="row.isShowTooltip" :content="row.ExceptionMsg" placement="bottom">
                <p class="over-flow" @mouseover="onMouseOver(row)">
                  <span ref="tooltip">{{ row.ExceptionMsg }}</span>
                </p>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="LogDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormatHMS" min-width="140">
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
  name: "OperateLog",
  data() {
    return {
      SystemSettingTypeList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.系统模块'),
          value: "SystemModule"
        },
        {
          label: this.$t('UI.操作人'),
          value: "Operator"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "SystemModule",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],
      OperationStatusList: [{ value: 200, label: this.$t('UI.成功') }, { value: 100, label: this.$t('UI.失败') }],
      editVisible: false,
      WarehouseList: [],
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.searchData.DataRange[0] = this.$moment().format("YYYY-MM-DD")
    this.searchData.DataRange[1] = this.$moment().format("YYYY-MM-DD")
    this.getData();
  },
  methods: {
    encryptPath(val) {
      if (val) {
        let p = val.substr(4)
        return '***' + p
      }
    },
    onMouseOver(row) {
      let parentWidth = this.$refs['tooltip'].parentNode.offsetWidth;
      let contentWidth = this.$refs['tooltip'].offsetWidth;
      // 判断是否禁用tooltip功能
      row.isShowTooltip = contentWidth <= parentWidth;
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      if (this.searchData.DataRange == [] || this.searchData.DataRange == null) {
        this.$nextTick(() => {
          this.searchData.DataRange = [this.$moment().format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
          this.getData();
        })
      } else {
        this.getData();
      }
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    //重置
    resetSearch() {
      this.searchData.optionValue = "SystemModule"
      this.$refs.newOptionInput1.deleteInput()
      this.searchData.DataRange[0] = this.$moment().format("YYYY-MM-DD")
      this.searchData.DataRange[1] = this.$moment().format("YYYY-MM-DD")
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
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
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.SystemModule && this.searchData.SystemModule != "") {
        filters.push({
          FieldName: "SystemModule",
          FieldValues: [this.searchData.SystemModule],
          Operator: "Contains"
        });
      }
      if (this.searchData.Operator && this.searchData.Operator != "") {
        filters.push({
          FieldName: "Operator",
          FieldValues: [this.searchData.Operator],
          Operator: "Contains"
        });
      }
      if (this.searchData.OperationStatus) {
        if (this.searchData.OperationStatus == 200) {
          filters.push({
            FieldName: "IsSuccess",
            FieldValues: [true],
            Operator: "Equals"
          });
        } else {
          filters.push({
            FieldName: "IsSuccess",
            FieldValues: [false],
            Operator: "Equals"
          });
        }
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        var url = "/api/OperateLog/GetOperateLogList?start=" + this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD") + '&end=' + this.$moment(this.searchData.DataRange[1]).add(1, 'days').format("YYYY-MM-DD")
      } else {
        url = "/api/OperateLog/GetOperateLogList"
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post(url, JSON.stringify(sortFilter))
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

    // 触发搜索按钮
    handleSearch() {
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
      this.searchData.PageIndex = val;
      this.getData();
    },

  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
.over-flow {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
