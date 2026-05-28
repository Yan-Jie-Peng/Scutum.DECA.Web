<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.工厂模型')" :show-quick="false" :show-query="false" :show-refresh="false">
          </SearchToolbar>
          <el-tree ref="tree" :data="treeData" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
            <!--background:#f3f3f3 :props="defaultProps" -->
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span v-if="node.level==1">{{ node.data.SiteName }}</span>
                <span v-else-if="node.level==2">{{ node.data.AreaName }}</span>
                <span v-else-if="node.level==3">{{ node.data.WorkCenterName }}</span>
                <span v-else-if="node.level==4">{{ node.data.WorkUnitName }}</span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
          <EnergyConsumptionAnalysisList v-if="PhysicalModelId" :PhysicalModelId="PhysicalModelId" :PhysicalModelType="PhysicalModelType"></EnergyConsumptionAnalysisList>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import EnergyConsumptionAnalysisList from "./EnergyConsumptionAnalysisList"
export default {
  name: "EnergyConsumptionAnalysis",
  data() {
    return {
      suffix: 'ENM.EnergyConsumptionAnalysis.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [],
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      searchData: {
        optionValue: "ProcedureCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      treeData: [],
      editType: "",
      PhysicalModelType: "",
      PhysicalModelId: "",
      ruleForm: {},
      editVisible: false,
      TotalCount: 0,
      formData: {},
      currentNodeKey: "",
      ImageUrl: "",
      file: "",
      EnterpriseForm: {},
      formType: "",
      showEdit: false,
      SiteList: [],
      AreaList: [],
      WorkCenterList: [],
      WorkUnitList: [],
    };
  },
  created() { },
  components: { EnergyConsumptionAnalysisList },
  mounted() {
    this.getData();
  },
  methods: {
    clickNode(data, node) {
      console.log(node)
      this.PhysicalModelType = ""
      this.activeName = ""
      this.PhysicalModelId = ""
      this.currentNodeKey = node.data.id
      this.$nextTick(() => {
        if (node.level == 1) {
          this.PhysicalModelType = 1000
          this.PhysicalModelId = node.data.SiteId
        }
        if (node.level == 2) {
          this.PhysicalModelType = 1001
          this.PhysicalModelId = node.data.AreaId
        }
        if (node.level == 3) {
          this.PhysicalModelType = 1002
          this.PhysicalModelId = node.data.WorkCenterId
        }
        if (node.level == 4) {
          this.PhysicalModelType = 1003
          this.PhysicalModelId = node.data.WorkUnitId
        }
      })
    },
    updateList(id) {
      if (id == this.currentNodeKey) {
        this.currentNodeKey = ""
      }
      this.getData()
    },
    getData() {
      this.loading = true
      Promise.all([this.getSite(), this.getArea(), this.getWorkCenter(), this.getWorkUnit()]).then(([r2, r3, r4, r5]) => {
        this.loading = false
        r2.forEach(item2 => {
          item2.id = "Site" + item2.SiteId
          let arr3 = r3.filter(a3 => { return a3.SiteId == item2.SiteId })
          arr3.forEach(item3 => {
            item3.id = "Area" + item3.AreaId
            let arr4 = r4.filter(a4 => { return a4.AreaId == item3.AreaId })
            arr4.forEach(item4 => {
              item4.id = "WorkCenter" + item4.WorkCenterId
              let arr5 = r5.filter(a5 => { return a5.WorkCenterId == item4.WorkCenterId })
              arr5.forEach(item5 => {
                item5.id = "WorkUnit" + item5.formData
              })
              item4.children = arr5
            })
            item3.children = arr4
          });
          item2.children = arr3
        })
        this.treeData = r2
        if (r2.length > 0) {
          if (!this.currentNodeKey) {
            this.currentNodeKey = r2[0].id
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
            this.PhysicalModelType = 1000
            this.PhysicalModelId = r2[0].SiteId
          } else {
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
          }
        }
      })
    },
    getEnterprise() {
      return new Promise((resolve, reject) => {
        this.$http
          .get("/api/FactoryModel/GetEnterprise")
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.EnterpriseForm = result
              resolve(result)
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
      })
    },
    getSite() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SiteCode", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {
        sortConditions: [{ FieldName: "AreaCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkCenter() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
  }
};
</script>
<style scoped>
>>> .el-descriptions__table tr .el-descriptions__cell {
  width: 25%;
  line-height: 18px;
}
/* >>> .el-form-item__label {
  font-size: 14px !important;
  justify-content: flex-start !important;
} */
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
>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9 !important;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  height: 128px;
}
.avatar-uploader {
  height: 128px;
}
.el-upload--text {
  width: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  line-height: 128px;
  text-align: center;
}
.el-icon-picture-outline.avatar-uploader-icon {
  font-size: 160px;
}
.avatar {
  height: 128px;
  width: 128px;
  display: block;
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

.demo-table-expand .el-form-item {
  margin-right: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.demo-table-expand .el-form-item .el-form-item__content {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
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
.upload-img {
  width: 128px;
  position: relative;
}
.upload-img:hover .upload-delete {
  display: inline-flex;
}
.upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 128px;
  height: 128px;
  top: 0px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
.upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}
.addressSize {
  font-size: 14px;
}
.text-show {
  font-size: 14px;
  color: #333;
  height: 28px;
  line-height: 28px;
}
.btn-con1 {
  width: 120px;
  text-align: center;
}
.btn-con1 .el-button + .el-button {
  margin-left: 0;
  margin-top: 10px;
}

/* 左侧树形 */
.tree-con-btn {
  background: var(--color-theme2);
  border-color: var(--color-theme2);
  border-radius: 2px;
  color: #ffffff;
  height: 28px;
  font-size: 14px;
}
.tree-con-btn:hover {
  background: var(--color-theme2);
  border-color: var(--color-theme2);
  color: #ffffff;
}
.tree-con-btn:focus {
  background: var(--color-theme2);
  border-color: var(--color-theme2) !important;
  color: #ffffff;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  height: 100%;
}
.custom-tree-node .el-button--small {
  padding: 2px;
  width: 24px;
  height: 24px !important;
  min-height: unset;
}
.custom-tree-node .btn-con {
  display: none;
}
.custom-tree-node:hover .btn-con {
  display: block;
}
>>> .el-tree-node__content {
  height: 38px;
}
.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  /* background-color: var(--color-theme3);
  color: #ffffff; */
}
.el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content
  .el-tree-node__expand-icon {
  /* color: #ffffff; */
}
.el-tree-node__expand-icon.is-leaf {
  color: transparent !important;
}
.el-tree-node__expand-icon {
  font-size: 14px;
}
</style>
