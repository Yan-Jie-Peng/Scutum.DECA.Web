<template>
  <div v-loading="loading">
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px', overflow: 'auto' }">
      <div v-if="tableData.length > 0">
        <el-col v-for="(item, index) in tableData" :key="index" style="padding-bottom: 10px;width:100%" :span="24">
          <el-card :body-style="{
              padding: '0px',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              position: 'relative'
            }">
            <div style="width:100px;float:left;height:100px;padding:10px;cursor:pointer ">
              <el-popover trigger="click" placement="right">
                <template #reference>
                  <el-image style="width: 100px;height:100px; cursor:pointer" fit="scale-down" :src="$getPathByServerPath(item.EnergyImage)">
                    <template #error>
                      <div class="image-slot">
                        <el-image style="width: 100px;height:100px;" fit="scale-down" :src="defaultImg"></el-image>
                      </div>
                    </template>
                  </el-image>
                </template>
                <el-image style="width: 200px;height:200px " fit="scale-down" :src="$getPathByServerPath(item.EnergyImage)">
                  <template #error>
                    <div class="image-slot">
                      <el-image style="width: 200px;height:200px;" fit="scale-down" :src="defaultImg"></el-image>
                    </div>
                  </template>
                </el-image>
              </el-popover>
            </div>
            <div style="padding: 14px;float:left;width:calc(100% - 199px)">
              <el-descriptions title="" :column="5" v-if="showDescriptions">
                <el-descriptions-item :label="$t('UI.编码') + ':'">{{
                  item.EnergyCode
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.名称') + ':'"><span style="color:#409EFF;cursor:pointer " @click.stop="handleShow(index, item)">{{ item.EnergyName }}</span></el-descriptions-item>
                <el-descriptions-item :label="$t('UI.单位') + ':'">{{
                  item.EnergyUnitName
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.热力学单位') + ':'">{{
                  item.ThermalUnitName
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.热力学系数') + ':'">{{
                  item.ThermalExchangeRate
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.碳排放单位') + ':'">{{
                  item.Co2eqUnitName
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.碳排放系数') + ':'">{{
                 item.Co2eqExchageRate
                }}</el-descriptions-item>
              </el-descriptions>
            </div>
            <div style="width:109px;position:relative" class="btns">
              <el-tooltip :content="$t('UI.查看')" placement="top">
                <el-button circle class="itemBtn" icon="el-icon-view" @click.stop="handleShow(index, item)"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.编辑')" placement="top">
                <el-button circle :disabled="DisabledBtn(suffix+'Edit')" class="itemBtn" icon="el-icon-edit-outline" @click.stop="handleEdit(index, item)"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.属性')" placement="bottom">
                <el-button circle class="itemBtn" icon="el-icon-operation" @click.stop="handleProp(index, item)"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.删除')" placement="bottom">
                <el-button :disabled="DisabledBtn(suffix+'Delete')" circle class="itemBtn" icon="el-icon-delete" @click.prevent="handleDelete(index, item)"></el-button>
              </el-tooltip>

            </div>
          </el-card>
        </el-col>
      </div>
      <div v-else style="color:#909399;line-height:60px;font-size:12px;text-align:center">{{ $t('UI.暂无数据') }}</div>
    </div>

    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>

  </div>
</template>

<script>
let defaultImg = require("@/assets/img/default.png")
export default {
  name: "",
  data() {
    return {
      suffix: 'ENM.Energy.',
      defaultImg: defaultImg,
      printList: [],
      CheckValue: false,
      TotalCount: 0,
      tableData: [],
      loading: false,
      searchData: {
        QuickKeyword: "",
        EnergyCode: "",
        EnergyName: "",
        PageIndex: 1,
        PageSize: 20
      },
      showDescriptions: true
    };
  },

  props: [],
  created() { },
  computed: {},
  mounted() {
    this.getData();
  },
  methods: {
    InitData() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      var doc = this;
      doc.loading = true;
      var url = "/api/EnergyMgmt/GetEnergyList";
      var sortFilter = {
        sortConditions: [{ FieldName: "EnergyId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        doc.loading = false;
      } else {
        if (doc.searchData.EnergyCode && doc.searchData.EnergyCode != "") {
          filters.push({
            FieldName: "EnergyCode",
            FieldValues: [doc.searchData.EnergyCode],
            Operator: "Contains"
          });
        }
        if (doc.searchData.EnergyName && doc.searchData.EnergyName != "") {
          filters.push({
            FieldName: "EnergyName",
            FieldValues: [doc.searchData.EnergyName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            this.showDescriptions = false;
            this.$nextTick(function () {
              this.showDescriptions = true;
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
      }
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
    handleEdit(index, item) {
      this.$emit("handleEdit0", index, item);
    },

    //删除
    handleDelete(index, item) {
      this.$emit("handleDelete0", index, item);
    },
    handleShow(index, item) {
      this.$emit("handleShow0", index, item);
    },
    handleProp(index, item) {
      this.$emit("handleProp0", index, item);
    },
  }
};
</script>
<style scoped>
>>> .el-descriptions__body tr td:nth-child(1) {
  width: 24%;
}
>>> .el-descriptions__body tr td:nth-child(2) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(3) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(4) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(5) {
  width: 19%;
}

.btns {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding-right: 40px;
  box-sizing: border-box;
}
.btns >>> .el-button + .el-button,
.el-checkbox.is-bordered + .el-checkbox.is-bordered {
  margin-left: 0px;
}
.btns >>> .el-button--small.is-circle {
  /* padding: 6px; */
  margin-bottom: 5px;
  margin-right: 5px;
}
>>> .el-tag:not(.el-tag--success):not(.el-tag--info):not(.el-tag--warning):not(
    .el-tag--danger
  ) {
  color: #409eff;
  background-color: #ecf5ff;
  border: 1px solid #d9ecff;
}
</style>
