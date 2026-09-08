<template>
  <div v-dialogDrag>
    <div class="container">
      <!-- <el-button @click="handleAdd('Enterprise')" :disabled="DisabledBtn(suffix+'Add')" v-if="!EnterpriseForm">添加企业</el-button> -->
      <div>
        <div style="height:120px;display:flex;align-items: center;" v-if="false">
          <div style="width:120px">
            <div style="display:flex;flex-wrap:wrap;padding-top:0px;padding:10px">
              <el-popover trigger="click" placement="right">
                <template #reference>
                  <el-image style="width: 100px;height:100px; cursor:pointer" fit="scale-down" :src="getImg()">
                    <template #error>
                      <div class="image-slot" style="width: 100%;height: 100%;font-size: 40px;color: #c3c3c3;display: flex;align-items: center;justify-content:center;">
                        <i class="el-icon-picture"></i>
                      </div>
                    </template>
                  </el-image>
                </template>
                <el-image style="width: 200px;height:200px " fit="scale-down" :src="getImg()">
                  <template #error>
                    <div class="image-slot" style="width: 100%;height: 100%;font-size: 40px;color: #c3c3c3;display: flex;align-items: center;justify-content:center;">
                      <i class="el-icon-picture"></i>
                    </div>
                  </template>
                </el-image>
              </el-popover>
            </div>
          </div>
          <div style="width:calc(100% - 240px)">
            <el-descriptions class="description" title="" :column="3">
              <el-descriptions-item :label="$t('UI.企业编码') + ':'">{{EnterpriseForm.EnterpriseCode}}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.企业名称') + ':'">{{EnterpriseForm.EnterpriseName}}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.企业简称') + ':'">{{EnterpriseForm.EnterpriseShortName}}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.公司标语') + ':'" :span="3">{{EnterpriseForm.EnterpriseSlogan}}</el-descriptions-item>
              <el-descriptions-item :label="$t('UI.备注') + ':'" :span="3">{{EnterpriseForm.Memo}}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="btn-con1">
            <el-button @click.stop="handleEdit('Enterprise')" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
            <el-button @click.stop="handleAdd('Site')" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加工厂') }}</el-button>
          </div>
        </div>
        <div class="pane-layout">
          <div class="left-panel" style="width:400px;">
            <SearchToolbar :title="$t('UI.工厂模型')" :show-quick="false" :show-query="false" :show-refresh="false">
              <template #actions>
                <el-button class="add-action-btn tree-con-btn" @click="handleAdd('Enterprise')" :disabled="DisabledBtn(suffix+'Add')" v-if="treeData.length==0&&!loading">{{ $t('UI.添加企业') }}</el-button>
              </template>
            </SearchToolbar>
            <el-tree class="custom-tree" ref="tree" :key="'physical-model-tree-' + treeRenderKey" :indent="0" :data="treeData" :default-expanded-keys="treeDefaultExpandedKeys" :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'400px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
              <!--background:#f3f3f3 :props="defaultProps" -->
              <template #default="{ node, data }">
                <span class="custom-tree-node">
                  <span class="label-con">
                    <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                'tree-node-icon': true
              }" @click.stop="clickIcon(node)" />
                    <span class="custom-tree-node-o" v-if="node.level==1"><img :src="require('@/assets/img/Site.png')" />{{ node.data.SiteName }}</span>
                    <span class="custom-tree-node-o" v-else-if="node.level==2"><img :src="require('@/assets/img/Area.png')" />{{ node.data.AreaName }}</span>
                    <span class="custom-tree-node-o" v-else-if="node.level==3&&node.data.type=='WorkCenter'"><img :src="require('@/assets/img/WorkCenter.png')" />{{ node.data.WorkCenterName }}</span>
                    <span class="custom-tree-node-o" v-else-if="node.level==3&&node.data.type=='StorageZone'"><img :src="require('@/assets/img/StorageZone.png')" />{{ node.data.StorageZoneName }}</span>
                    <span class="custom-tree-node-o" v-else-if="node.level==4"><img :src="require('@/assets/img/WorkUnit.png')" />{{ node.data.WorkUnitName }}</span>
                  </span>
                  <span class="btn-con" v-if="node.level==2">
                    <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit('Area',node)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow('Area',node)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                  </span>
                  <span class="btn-con" v-if="node.level==3&&node.data.type=='WorkCenter'">
                    <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit('WorkCenter',node)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow('WorkCenter',node)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                  </span>
                  <span class="btn-con" v-if="node.level==3&&node.data.type=='StorageZone'">
                    <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit('StorageZone',node)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow('StorageZone',node)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                  </span>
                </span>
              </template>
            </el-tree>
          </div>
          <div class="right-panel" style="width:calc(100% - 400px);">
            <!-- <div style="height:220px;position:relative" v-if="clickType=='Enterprise'||treeData.length==0">
              <el-tabs v-model="activeName1">
                <el-tab-pane label="企业" name="Enterprise" v-if="clickType=='Enterprise'||treeData.length==0">
                  <Enterprise ref="Enterprise" :FilterId="FilterId" v-if="clickType=='Enterprise'||treeData.length==0" @updateList="updateList" @hiddenShow="hiddenShow"></Enterprise>
                </el-tab-pane>
              </el-tabs>
              <div style="position:absolute;top:6px;right:0" v-if="showEdit == false">
                <el-button @click="editEnterprise" type="primary" :disabled="DisabledBtn(suffix+'Edit')" class="dialog-footer-sure">{{$t('UI.编辑')}}</el-button>
              </div>
              <div style="position:absolute;top:6px;right:0" v-if="showEdit">
                <el-button @click="OwnerSubmit" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.保存')}}</el-button>
                <el-button @click="cancelSave">{{$t('UI.取消')}}</el-button>
              </div>
            </div> -->
            <div>
              <Site ref="site" :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight" v-if="clickType=='Enterprise'" @updateList="updateList"></Site>
              <Area :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight" v-if="clickType=='Site'" @updateList="updateList"></Area>
              <WorkUnit :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight" v-if="clickType=='WorkCenter'" @updateList="updateList"></WorkUnit>
              <StorageUnit :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight + 48" v-if="clickType=='StorageZone'&&StorageZoneList.filter(a=>{return a.StorageZoneId==FilterId&&a.HasStorageUnit}).length>0" @updateList="updateList"></StorageUnit>
              <EqUnit :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight + 48" v-if="clickType=='WorkUnit'" @updateList="updateList"></EqUnit>
              <el-tabs v-model="activeName" v-if="clickType=='Area'">
                <!-- <el-tab-pane label="企业" name="Enterprise" v-if="clickType=='Enterprise'||treeData.length==0">
                <Enterprise :FilterId="FilterId" v-if="clickType=='Enterprise'||treeData.length==0" @updateList="updateList"></Enterprise>
              </el-tab-pane> -->
                <!-- <el-tab-pane label="工厂" name="Site" v-if="clickType=='Enterprise'">
                </el-tab-pane>
                <el-tab-pane label="区域" name="Area" v-if="clickType=='Site'">
                </el-tab-pane> -->
                <el-tab-pane :label="$t('UI.生产中心')" name="WorkCenter" v-if="clickType=='Area'">
                  <WorkCenter :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight - 54 " v-if="clickType=='Area'" @updateList="updateList"></WorkCenter>
                </el-tab-pane>
                <el-tab-pane :label="$t('UI.存储区')" name="StorageZone" v-if="clickType=='Area'">
                  <StorageZone :FilterId="FilterId" :MaxHeight="$store.state.maxTableHeight - 54 " v-if="clickType=='Area'" @updateList="updateList"></StorageZone>
                </el-tab-pane>
                <!-- <el-tab-pane label="生产单元" name="WorkUnit" v-if="clickType=='WorkCenter'">
                </el-tab-pane>
                <el-tab-pane label="存储单元" name="StorageUnit" v-if="clickType=='StorageZone'&&StorageZoneList.filter(a=>{return a.StorageZoneId==FilterId&&a.HasStorageUnit}).length>0">
                </el-tab-pane>
                <el-tab-pane label="设备" name="EqUnit" v-if="clickType=='WorkUnit'">
                </el-tab-pane> -->
              </el-tabs>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" :label-width="formType=='StorageZone'?'120px':'100px'" :rules="ruleForm">
        <el-row :gutter="10" v-if="formType=='Enterprise'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码')+':'" prop="EnterpriseCode">
              <el-input v-model="formData.EnterpriseCode" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')+':'" prop="EnterpriseName">
              <el-input v-model="formData.EnterpriseName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.简称')+':'" prop="EnterpriseShortName">
              <el-input v-model="formData.EnterpriseShortName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.公司标语')+':'" prop="EnterpriseSlogan">
              <el-input v-model="formData.EnterpriseSlogan" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')+':'" prop="Memo">
              <el-input type="textarea" :autosize="{ minRows: 2}" v-model="formData.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="Logo:">
              <div class="upload-img">
                <div v-show="ImageUrl != ''" class="upload-delete">
                  <i class="el-icon-delete" @click="handleRemove()"> </i>
                </div>
                <el-upload class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :before-upload="beforeUpload" :on-success="handleSuccess" :http-request="imgUploadUrl">
                  <img v-if="ImageUrl" :src="ImageUrl" class="avatar" />
                  <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                </el-upload>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="formType=='Site'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="SiteCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.SiteCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="SiteName">
              <el-input v-model="formData.SiteName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="formType=='Area'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.工厂') + ':'" prop="SiteId">
              <el-select v-model="formData.SiteId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in SiteList" :key="index" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="AreaCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.AreaCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="AreaName">
              <el-input v-model="formData.AreaName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="formType=='WorkCenter'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.区域') + ':'" prop="AreaId">
              <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型') + ':'" prop="WorkCenterType">
              <el-select v-model="formData.WorkCenterType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in WorkCenterTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="WorkCenterCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.WorkCenterCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="WorkCenterName">
              <el-input v-model="formData.WorkCenterName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="formType=='StorageZone'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.区域') + ':'" prop="AreaId">
              <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="StorageZoneCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.StorageZoneCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="StorageZoneName">
              <el-input v-model="formData.StorageZoneName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储类型') + ':'" prop="StorageType">
              <el-select v-model="formData.StorageType" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                <el-option
                  v-for="(item, index) in StorageTypeList"
                  :key="index"
                  :value="item.EnumValue"
                  :label="item.DisplayName"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.是否有存储单元') + ':'" prop="HasStorageUnit">
              <el-switch v-model="formData.HasStorageUnit">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'" prop="Memo">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import Enterprise from "./Enterprise"
import Site from "./Site"
import Area from "./Area"
import WorkCenter from "./WorkCenter"
import StorageZone from "./StorageZone"
import WorkUnit from "./WorkUnit"
import StorageUnit from "./StorageUnit"
import EqUnit from "./EqUnit"
export default {
  name: "PhysicalModel",
  data() {
    return {
      suffix: 'BAS.LogicalResource.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "ProcedureCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "ProcedureName"
        }
      ],
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "",
      activeName1: "Enterprise",
      searchData: {
        optionValue: "ProcedureCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      treeData: [],
      treeDefaultExpandedKeys: [],
      treeRenderKey: 0,
      // defaultProps: {
      //   children: 'children',
      //   label: 'label',
      // },
      editType: "",
      clickType: "",
      FilterId: "",
      ruleForm: {
        EnterpriseCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        EnterpriseName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        EnterpriseShortName: [
          { required: true, message: this.$t('UI.请输入简称'), trigger: "change" }
        ],
        SiteCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        SiteName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],

        SiteId: [
          { required: true, message: this.$t('UI.请选择工厂'), trigger: "change" }
        ],
        AreaCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        AreaName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],

        AreaId: [
          { required: true, message: this.$t('UI.请选择区域'), trigger: "change" }
        ],
        WorkCenterType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        WorkCenterCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        WorkCenterName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],

        AreaId: [
          { required: true, message: this.$t('UI.请选择区域'), trigger: "change" }
        ],
        StorageZoneCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        StorageZoneName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        StorageType: [
          { required: true, message: this.$t('UI.请选择存储类型'), trigger: "change" }
        ],
      },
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
      StorageZoneList: [],
      WorkUnitList: [],
      WorkCenterTypeList: [],
      StorageTypeList: []
    };
  },
  created() { },
  components: { Enterprise, Site, Area, WorkCenter, StorageZone, WorkUnit, StorageUnit, EqUnit },
  mounted() {
    this.getWorkCenterType()
    this.getStorageTypeList()
    this.getData();
  },
  methods: {
    editEnterprise() {
      this.showEdit = true
      this.$refs.Enterprise.showEdit = true
    },
    hiddenShow() {
      this.showEdit = false
    },
    OwnerSubmit() {
      this.$refs.Enterprise.OwnerSubmit()
    },
    cancelSave() {
      this.$refs.Enterprise.cancelSave()
    },
    getImg() {
      if (this.EnterpriseForm.EnterpriseLogo) {
        return this.$getPathByServerPath(this.EnterpriseForm.EnterpriseLogo)
      }
    },
    imgUploadUrl(file) {
      this.ImageUrl = window.URL.createObjectURL(file.file);
      this.file = file.file;
    },
    handleRemove() {
      var doc = this;
      doc.ImageUrl = "";
      doc.formData.EnterpriseLogo = ""
    },
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 10;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.$message.warning(this.$t('UI.不支持的图片格式'));
        return false;
      }
      if (!isLt2M) {
        this.$message.warning(this.$t('UI.图片大小不能超过10M'));
        return false;
      }
      return true;
    },
    // 文件上传成功时的钩子
    handleSuccess(res, file) {
    },
    clickIcon(node) {
      node.expanded = !node.expanded
    },
    clickNode(data, node) {
      console.log(node)
      this.clickType = ""
      this.activeName = ""
      this.FilterId = ""
      this.currentNodeKey = node.data.id
      this.$nextTick(() => {
        if (node.level == 1) {
          this.clickType = "Site"
          this.activeName = "Area"
          this.FilterId = node.data.SiteId
        }
        if (node.level == 2) {
          this.clickType = "Area"
          this.activeName = "WorkCenter"
          this.FilterId = node.data.AreaId
        }
        if (node.level == 3 && node.data.type == "WorkCenter") {
          this.clickType = "WorkCenter"
          this.activeName = "WorkUnit"
          this.FilterId = node.data.WorkCenterId
        }
        if (node.level == 3 && node.data.type == "StorageZone") {
          this.clickType = "StorageZone"
          this.activeName = "StorageUnit"
          this.FilterId = node.data.StorageZoneId
        }
        if (node.level == 4 && node.data.type == "WorkUnit") {
          this.clickType = "WorkUnit"
          this.activeName = "EqUnit"
          this.FilterId = node.data.WorkUnitId
        }
      })
    },
    updateList(id) {
      if (id == this.currentNodeKey) {
        this.currentNodeKey = ""
      }
      this.getData()
    },
    syncTreeDefaultExpandedKeys(sites) {
      this.treeDefaultExpandedKeys = (sites || []).map(item => item.id)
      this.treeRenderKey += 1
    },
    getData() {
      // this.treeData = []
      // return
      //, this.getWorkUnit()this.getEnterprise(), 
      this.loading = true
      Promise.all([this.getSite(), this.getArea(), this.getWorkCenter(), this.getStorageZone(), this.getWorkUnit()]).then(([r2, r3, r4, r5, r6]) => {
        this.loading = false
        if (r2) {
          let arr2 = r2
          arr2.forEach(item2 => {
            item2.id = "Site" + item2.SiteId
            item2.type = "Site"
            let arr3 = r3.filter(a3 => { return a3.SiteId == item2.SiteId })
            arr3.forEach(item3 => {
              item3.id = "Area" + item3.AreaId
              item3.type = "Area"
              let arr4 = r4.filter(a4 => { return a4.AreaId == item3.AreaId })
              arr4.forEach(item4 => {
                item4.id = "WorkCenter" + item4.WorkCenterId
                item4.type = "WorkCenter"
                let arr6 = r6.filter(a6 => { return a6.WorkCenterId == item4.WorkCenterId })
                arr6.forEach(item6 => {
                  item6.id = "WorkUnit" + item6.WorkUnitId
                  item6.type = "WorkUnit"
                })
                item4.children = arr6
              })
              let arr5 = r5.filter(a5 => { return a5.AreaId == item3.AreaId })
              arr5.forEach(item5 => {
                item5.id = "StorageZone" + item5.StorageZoneId
                item5.type = "StorageZone"
              })
              item3.children = arr4.concat(arr5)
            });
            item2.children = arr3
          })
          this.treeData = arr2
          this.syncTreeDefaultExpandedKeys(arr2)
          console.log(this.treeData)
          if (arr2.length > 0) {
            if (!this.currentNodeKey) {
              this.currentNodeKey = arr2[0].id
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
              });
              this.clickType = "Site"
              this.activeName = "Area"
              this.FilterId = arr2[0].SiteId
            } else {
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
              });
            }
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
              let result = res.data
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
              this.SiteList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = res.data.Collection
              resolve(res.data.Collection)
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
              this.WorkCenterList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getStorageZone() {
      var sortFilter = {
        sortConditions: [{ FieldName: "StorageZoneCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetStorageZoneList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.StorageZoneList = res.data.Collection
              resolve(res.data.Collection)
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
              this.WorkUnitList = res.data.Collection
              resolve(res.data.Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkCenterType() {
      this.$http
        .post("/api/FactoryModel/GetWorkCenterTypeList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.WorkCenterTypeList = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getStorageTypeList() {
      this.$http
        .post('/api/FactoryModel/GetStorageTypeList', JSON.stringify({}))
        .then((res) => {
          if (res.status == 200) {
            this.StorageTypeList = Array.isArray(res.data) ? res.data : ((res.data && res.data.Collection) || [])
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {})
    },
    deleteRow(type, node) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (type == "Site") {
          var url = "/api/FactoryModel/DeleteSiteById";
          doc.$http.get(url, { id: node.data.SiteId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              if (node.data.id == doc.currentNodeKey) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "Area") {
          var url = "/api/FactoryModel/DeleteAreaById";
          doc.$http.get(url, { id: node.data.AreaId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              if (node.data.id == doc.currentNodeKey) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "WorkCenter") {
          var url = "/api/FactoryModel/DeleteWorkCenterById";
          doc.$http.get(url, { id: node.data.WorkCenterId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              if (node.data.id == doc.currentNodeKey) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (type == "StorageZone") {
          var url = "/api/FactoryModel/DeleteStorageZoneById";
          doc.$http.get(url, { id: node.data.StorageZoneId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
              if (node.data.id == doc.currentNodeKey) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(type, node) {
      var doc = this;
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.formType = type
      this.$nextTick(function () {
        if (type == "Enterprise") {
          this.dialogName = this.$t('UI.企业')
          this.$http
            .get("/api/FactoryModel/GetEnterprise")
            .then(res => {
              if (res.status == 200) {
                let result = res.data
                if (result) {
                  doc.formData = result;
                  if (doc.formData.EnterpriseLogo != "") {
                    doc.ImageUrl = doc.$getPathByServerPath(doc.formData.EnterpriseLogo)
                  } else {
                    doc.ImageUrl = "";
                  }
                }
              } else {
                let str = this.resMessage(res);
                this.$message.error(str);
              }
            })
        }
        if (type == "Site") {
          this.dialogName = this.$t('UI.工厂')
          doc.formData = JSON.parse(JSON.stringify(node.data));
        }
        if (type == "Area") {
          this.dialogName = this.$t('UI.区域')
          doc.formData = JSON.parse(JSON.stringify(node.data));
        }
        if (type == "WorkCenter") {
          this.dialogName = this.$t('UI.生产中心')
          doc.formData = JSON.parse(JSON.stringify(node.data));
        }
        if (type == "StorageZone") {
          this.dialogName = this.$t('UI.存储区')
          doc.formData = JSON.parse(JSON.stringify(node.data));
        }
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formType == 'Enterprise') {
            var url = '/api/FactoryModel/SetEnterprise'
            var data = new FormData()
            doc.deletelist = [];
            let formSite = {
              EnterpriseId: doc.formData.EnterpriseId,
              SiteCode: doc.formData.EnterpriseCode,
              SiteName: doc.formData.EnterpriseName,
              Memo: ""
            }
            this.edit_loading = true
            if (doc.file) {
              data.append("file", doc.file, doc.file.name);
              if (data.getAll("file").length > 0) {
                this.$uploadAttachment(doc.file, "Enterprise").then(res => {
                  doc.formData.EnterpriseLogo = res
                  doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
                    this.edit_loading = false
                    if (res.status == 200) {
                      doc.$message.success(doc.$t("UI.保存成功"));
                      doc.getData();
                      doc.saveSite(formSite)
                      doc.file = '';
                      doc.editVisible = false
                    } else {
                      doc.$message.error(doc.resMessage(res));
                    }

                  });
                }).catch(() => {
                  this.edit_loading = false
                  this.$message.error(this.$t('UI.上传失败，请重新上传'));
                })
              } else {
                doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
                  this.edit_loading = false
                  if (res.status == 200) {
                    doc.$message.success(doc.$t("UI.保存成功"));
                    doc.getData();
                    doc.saveSite(formSite)
                    doc.editVisible = false
                  } else {
                    doc.$message.error(doc.resMessage(res));
                  }
                });
              }
            } else {
              if (!doc.ImageUrl) {
                doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
                  this.edit_loading = false
                  if (res.status == 200) {
                    doc.$message.success(doc.$t("UI.保存成功"));
                    doc.getData();
                    doc.saveSite(formSite)
                    doc.editVisible = false
                  } else {
                    doc.$message.error(doc.resMessage(res));
                  }
                });
              } else {
                doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
                  this.edit_loading = false
                  if (res.status == 200) {
                    doc.$message.success(doc.$t("UI.保存成功"));
                    doc.getData();
                    doc.saveSite(formSite)
                    doc.editVisible = false
                  } else {
                    doc.$message.error(doc.resMessage(res));
                  }
                });
              }
            }
          }
          if (this.formType == 'Site') {
            let url1 = doc.formData.SiteId
              ? "/api/FactoryModel/UpdateSite"
              : "/api/FactoryModel/CreateSite";
            if (this.edit_loading) {
              return
            }
            this.edit_loading = true
            this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false;
                doc.getData();
                doc.$emit("updateList")
              } else {
                doc.edit_loading = false
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
          if (this.formType == 'Area') {
            let url1 = doc.formData.AreaId
              ? "/api/FactoryModel/UpdateArea"
              : "/api/FactoryModel/CreateArea";
            if (this.edit_loading) {
              return
            }
            this.edit_loading = true
            this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false;
                doc.getData();
                doc.$emit("updateList")
              } else {
                doc.edit_loading = false
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
          if (this.formType == 'WorkCenter') {
            let url1 = doc.formData.WorkCenterId
              ? "/api/FactoryModel/UpdateWorkCenter"
              : "/api/FactoryModel/CreateWorkCenter";
            if (this.edit_loading) {
              return
            }
            this.edit_loading = true
            this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false;
                doc.getData();
                doc.$emit("updateList")
              } else {
                doc.edit_loading = false
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
          if (this.formType == 'StorageZone') {
            let url1 = doc.formData.StorageZoneId
              ? "/api/FactoryModel/UpdateStorageZone"
              : "/api/FactoryModel/CreateStorageZone";
            if (this.edit_loading) {
              return
            }
            this.edit_loading = true
            this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false;
                doc.getData();
                doc.$emit("updateList")
              } else {
                doc.edit_loading = false
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
        }
      });
    },
    saveSite(formSite) {
      if (this.$store.state.currentProductEdition != 4) {
        return
      }
      let doc = this;
      let sortFilter = {
        filterConditions: [{
          FieldName: "EnterpriseId",
          FieldValues: [formSite.EnterpriseId],
          Operator: "Equals"
        }]
      }
      this.$http.post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = res.data.Collection
          if (result.length > 0) {
            formSite.SiteId = result[0].SiteId
            this.$http.post("/api/FactoryModel/UpdateSite", JSON.stringify(formSite)).then(res1 => {
              if (res1.status == 200) {
                doc.getData();
                doc.$refs.site.getData()
              } else {
                doc.$message.error(doc.resMessage(res1.message));
              }
            });
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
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
    //添加
    handleAdd(type) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.$forceUpdate();
      this.formType = type
      this.$nextTick(function () {
        if (type == "Enterprise") {
          this.dialogName = this.$t('UI.企业')
          this.formData = {
            EnterpriseSlogan: "",
            EnterpriseLogo: "",
            Memo: ""
          }
        }
        if (type == "Site") {
          this.dialogName = this.$t('UI.工厂')
          this.formData = {
            Memo: "",
            EnterpriseId: this.EnterpriseForm.EnterpriseId
          }
        }
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
:deep(.el-descriptions__table tr .el-descriptions__cell) {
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
:deep(.el-transfer-panel:first-child) {
  margin-left: 50px !important;
}
:deep(.avatar-uploader .el-upload) {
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
:deep(.el-tree-node__content) {
  height: 38px;
}
.el-tree-node__expand-icon.is-leaf {
  color: transparent !important;
}
.el-tree-node__expand-icon {
  font-size: 14px;
}
.custom-tree-node-o {
  display: flex;
}
.custom-tree-node img {
  width: 20px;
  height: 20px;
  margin: 0 10px 0 5px;
}
</style>
