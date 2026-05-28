<template>
  <div class="container">
    <!-- <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-row class="t-search-container">
          <div class="t-search-out2">
            <el-input placeholder="名称" v-model="searchData.EnergyScadaName" clearable></el-input>
          </div>
          <div class="t-search-out2">
            <el-select placeholder="能源介质" v-model="searchData.EnergyId">
              <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
            </el-select>
          </div>
          <div class="t-search-out2">
            <el-select placeholder="能源区域" v-model="searchData.EnergyAreaId">
              <el-option v-for="item in EnergyAreaList" :key="item.EnergyAreaId" :value="item.EnergyAreaId" :label="item.EnergyAreaName"></el-option>
            </el-select>
          </div>
          <el-button @click="refreshSearch">查询</el-button>

        </el-row>
      </div>
    </div> -->
    <div id="antvContainer" style="position:relative;width:100%;height:100%">
      <antvShow ref="antvShow" :defaultWidth="defaultWidth" :defaultHeight="defaultHeight" v-if="isShow"></antvShow>
      <EnergyScadaConfig :FrameId="FrameId" @changeType="changeType" v-else></EnergyScadaConfig>
    </div>
    <div style="position:absolute;right:7px;top:20px;z-index:10" v-if="isShow">
      <i class="s-iconfont s-icon-xitongguanli" @click.stop="clickSetting()"></i>
    </div>
    <div ref="setting" class="btn-con" v-if="showSetting&&isShow">
      <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd()" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
      <el-button size="small" @click.stop="handleDesigner()" :disabled="DisabledBtn(suffix+'Edit')">
        <i class="s-iconfont s-icon-zutaisheji"></i>
      </el-button>
      <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit()" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
      <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow()" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
    </div>
    <el-dialog class="dialog-mini" :append-to-body="true" :title="$t('UI.组态')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.上级目录')" prop="ParentId">
              <el-tree-select v-model="formData.ParentId" :props="{ value: 'FrameId', label: 'FrameName',children: 'children'}" :data="FrameList" check-strictly filterable clearable node-key="FrameId" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="FrameName">
              <el-input v-model="formData.FrameName" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型')" prop="FrameType">
              <el-select v-model="formData.FrameType" placeholder="" clearable>
                <el-option v-for="(item, index) in FrameTypeList" :key="index" :label="item.Description" :value="item.Key"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from "../../../assets/js/bus";
import EnergyScadaConfig from "./EnergyScadaConfig.vue"
import antvShow from "./antvShow.vue"
export default {
  name: "EnergyScada",
  data() {
    return {
      suffix: 'ENM:EnergyScada:',
      defaultWidth: 0,
      defaultHeight: 0,
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      EnergyList: [],
      EnergyAreaList: [],
      optionData0: [
        {
          label: this.$t('UI.名称'),
          value: "EnergyScadaName"
        },
      ],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      editVisible: false,
      TotalCount: 0,
      formData: {},
      currentScadaName: "",
      currentIndex: 0,
      showSetting: false,
      isShow: true,
      FrameTypeList: [{ Key: 1010, Description: this.$t('UI.目录') }, { Key: 1020, Description: this.$t('UI.菜单') }],
      ruleForm: {
        FrameName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        FrameType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
      },
    };
  },
  created() { },
  watch: {
    '$route'(to, from) {
      // 检查 to.query 或 to.params 来决定是否需要执行某些操作
      if (to.query.id !== this.FrameId) {
        this.FrameId = parseInt(to.query.id)
        this.getData().then(() => {
          if (to.query.type == "design") {
            this.isShow = false
          } else {
            this.isShow = true
            let arr = this.tableData.filter(a => { return a.FrameId == this.FrameId })
            if (arr.length > 0) {
              this.draw()
            }
          }
        });
      }
    }
  },
  components: { antvShow, EnergyScadaConfig },
  mounted() {
    let EnergyScadaTable = document.getElementById("antvContainer")
    this.defaultWidth = EnergyScadaTable.clientWidth
    this.defaultHeight = EnergyScadaTable.clientHeight
    let doc = this
    window.addEventListener("resize", function () {
      let EnergyScadaTable = document.getElementById("antvContainer")
      doc.defaultWidth = EnergyScadaTable.clientWidth
      doc.defaultHeight = EnergyScadaTable.clientHeight
    }
    )
    this.FrameId = parseInt(this.$route.query.id)
    this.getData().then(() => {
      if (this.$route.query.type == "design") {
        this.isShow = false
      } else {
        this.isShow = true
        let arr = this.tableData.filter(a => { return a.FrameId == this.FrameId })
        if (arr.length > 0) {
          this.draw()
        }
      }
    });
    document.addEventListener('click', this.handleClickOutside);
  },
  methods: {
    handleClickOutside(event) {
      if (this.$refs.setting && !this.$refs.setting.contains(event.target)) {
        this.showSetting = false
      }
    },
    clickSetting() {
      this.showSetting = true
    },
    handleDesigner() {
      this.isShow = false
    },
    changeType() {
      this.isShow = true
      this.draw()
    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.FrameId
            ? "/api/Scada/UpdateFrame"
            : "/api/Scada/CreateFrame";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let formData = JSON.parse(JSON.stringify(doc.formData))
          formData.ParentId = formData.ParentId ? formData.ParentId : 0
          this.$http.post(url1, JSON.stringify(formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData().then(() => {
                if (!formData.FrameId) {
                  let arr = this.tableData.filter(a => { return a.FrameName == formData.FrameName })
                  if (arr.length > 0) {
                    this.$router.push({ path: "/EnergyScada?id=" + arr[0].FrameId, query: { id: arr[0].FrameId, type: "design" } })
                  }
                }
              })
              bus.$emit("update-nav")
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs["formData"].resetFields();
        this.formData = {
          ParentId: this.FrameId ? this.FrameId : "",
          Content: "{}",
          FrameAddress: "",
          Memo: "",
        };
      });
    },
    handleEdit() {
      var doc = this;
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$http.get("/api/Scada/GetFrameById", {
          id: this.FrameId
        }).then(res => {
          this.loading = false
          if (res.status == 200) {
            doc.formData = JSON.parse(res.data);
            doc.formData.ParentId = doc.formData.ParentId ? doc.formData.ParentId : ""
          }
        })
      });
    },
    deleteRow() {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Scada/DeleteFrameById";
        doc.$http.get(url, { id: doc.FrameId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            bus.$emit("update-nav")
            bus.$emit("close_current_tags")
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "FrameId", Operator: "ASC" }],
      };
      this.loading = true;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Scada/GetFrameList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              console.log(result)
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
              this.FrameList = this.GetTree(this.tableData, 0)
              this.FrameList = JSON.parse(JSON.stringify(this.FrameList))
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
              reject()
            }
          })
          .catch(e => {
            this.loading = false;
            reject()
          });
      })
    },
    draw() {
      this.$nextTick(function () {
        this.$refs.antvShow.setCss()
        this.$nextTick(function () {
          this.loading = true
          this.$refs.antvShow.drawAntv(this.FrameId).then(r => {
            this.loading = false
          })
          this.$refs.antvShow.closeVoiceAll()
        })
      })
    },
    GetTree: function (data, parentId) {//循环获取父节点
      if (data) {
        var doc = this;
        var tree = [];
        var json = {};
        var children = data.filter(function (a) { return a.ParentId == parentId });
        for (var i in children) {
          json = {};
          json.FrameId = children[i].FrameId;
          json.FrameName = children[i].FrameName;
          json.ParentId = children[i].ParentId;
          json.children = doc.GetTree(data, children[i].FrameId);
          tree.push(json);
        }
        return tree;
      }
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
>>> .el-carousel__item.is-animating {
  transition-duration: unset;
}
.btn-con {
  position: absolute;
  right: 30px;
  top: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  padding: 5px 10px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}
.btn-con .el-button--small {
  padding: 2px;
  width: 18px;
  height: 18px !important;
  min-height: unset;
}
>>> .btn-con .el-icon {
  margin-right: 0 !important;
  font-size: 10px !important;
}
</style>
