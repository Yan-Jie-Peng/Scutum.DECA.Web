<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container" v-show="!loading1">

            <div class="t-search-out2">
              <el-input v-model="searchHostName" placeholder="服务地址" @keyup.enter="refreshSearch()"></el-input>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              刷新
            </div>
            <div class="t-refresh-out t-refresh-out1" @click="setEnableDaqMonitor" v-show="show1">
              {{EnableDaqMonitor?"取消监控":"监控"}}
            </div>
            <div class="t-refresh-out t-refresh-out2" @click="toClear">
              清空
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight +50+ 'px' }">
        <div class="board-content" v-loading="loading0">
          <div class="content-item" v-for="(item,index) in tableData" :key="index" @click="showDialog(item)">
            <div class="block-head">
              <div class="block-text">{{item}} </div>
              <i class="s-icon-xiaoxi s-iconfont"></i>
            </div>
            <div>
            </div>
          </div>
          <div v-show="tableData.length==0&&!loading0" style="width:100%;height:100%;display: flex;justify-content: center;    align-items: center;color:#909399">暂无数据</div>
        </div>
      </div>

    </div>
    <el-dialog class="dialog-medium" :append-to-body="false" :title="searchLog" v-model="editVisible" :close-on-click-modal="false">
      <el-table :max-height="$store.state.maxTableHeight-200" :data="dialogList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
        <el-table-column prop="LogTime" label="时间" :formatter="DateTimeFormatHMS">
        </el-table-column>
        <el-table-column prop="ActionName" label="操作">
        </el-table-column>
        <el-table-column prop="LogMessage" label="信息">
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from '../../../assets/js/bus'
export default {
  name: "ServiceDiagnosis",
  data() {
    return {
      searchHostName: "",
      loading0: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,

      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],

      editVisible: false,
      TotalCount: 0,
      formData: {},
      ChannelList: [],
      EnableDaqMonitor: false,
      show1: false,
      loading1: true,
      dialogList: [],
      searchLog: ""
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getSystemSetting()
    this.getData();
    bus.$on('update-enableDaqMonitor', e => {
      this.getSystemSetting()
    })
  },
  methods: {
    showDialog(item) {
      this.searchLog = item
      this.editVisible = true
      this.dialogList = []
      this.searchData.PageIndex = 1;
      this.getLog()

    },
    getLog() {
      var sortFilter = {
        sortConditions: [{ FieldName: "LogTime", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({
        FieldName: "HostName",
        FieldValues: [this.searchLog],
        Operator: "Equals"
      });

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/DataAcquisition/GetLog", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.dialogList = result.Collection;
            // console.log(this.dialogList)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    setEnableDaqMonitor() {
      let doc = this
      let text = this.EnableDaqMonitor ? "确定取消监控吗？" : "确定监控吗？"
      this.$confirm(text, this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        let url = doc.EnableDaqMonitor ? "/api/DataAcquisition/DisableDaqMonitor" : "/api/DataAcquisition/EnableDaqMonitor"
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            doc.$message.success("操作成功");
            doc.getSystemSetting()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    toClear() {
      let doc = this
      this.$confirm("确定清空吗？", this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        let url = "/api/DataAcquisition/ClearLog"
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            doc.$message.success("清空成功");
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })

      }).catch(() => {
      });
    },
    getSystemSetting() {
      let doc = this
      doc.$http.post('/Api/SystemSetting/GetList', "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          let obj = result.find(a => {
            return a.KeyName == "EnableDaqMonitor"
          })
          if (obj) {
            this.show1 = true
            this.formData = obj
          } else {
            this.show1 = false
            this.formData = {}
          }
          if (obj && obj.KeyValue.toLowerCase() == "true") {
            this.EnableDaqMonitor = true
          } else {
            this.EnableDaqMonitor = false
          }
          this.loading1 = false
        }
      })
    },
    // InitChanel: function () {
    //   var doc = this;
    //   var url = '/api/Iot/GetChannelList';
    //   var sortFilter = {};
    //   this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
    //     if (res.status == 200) {
    //       doc.ChannelList = JSON.parse(res.data).Collection;
    //     }
    //   });
    // },
    //搜索
    refreshSearch() {
      this.getSystemSetting()
      this.getData();
    },

    getData() {
      //查询条件
      var sortFilter = {
      };

      this.loading0 = true;
      this.$http
        .post("/api/DataAcquisition/GetDaqClients", JSON.stringify(sortFilter))
        .then(res => {
          this.loading0 = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (this.searchHostName) {
              result = result.filter(a => {
                return a.indexOf(this.searchHostName) > -1
              })
            }
            this.tableData = result
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading0 = false;
        });
    },

    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getLog();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getLog();
    },
  }
};
</script>
<style scoped>
.board-content {
  position: relative;
  width: 100%;
  height: calc(100% - 10px);
  margin-top: 4px;
  padding: 5px;
  box-sizing: border-box;
  overflow: auto;
}

.block-head {
  position: relative;
  text-align: center;
  font-size: 14px;
  line-height: 20px;
}
.block-text {
  position: relative;
  width: calc(100% - 24px);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.s-icon-xiaoxi {
  position: absolute;
  cursor: pointer;
  display: block;
  right: 6px;
  top: 0;
  font-size: 20px;
  line-height: 20px;
}
.content-item {
  position: relative;
  cursor: pointer;
  float: left;
  width: calc((100% - 40px) / 5);
  background-color: #fff;
  margin-right: 10px;
  margin-bottom: 10px;
  padding: 10px;
  box-sizing: border-box;
  border: 2px solid #bdbdbd;
  border-radius: 5px;
}

.content-item:nth-of-type(5n) {
  margin-right: 0;
}
.t-refresh-out1 {
  background-color: var(--el-color-primary);
  margin-left: 10px;
  width: auto;
  padding: 0 12px;
}
.t-refresh-out2 {
  background-color: #25b04c;
  margin-left: 10px;
}
</style>
