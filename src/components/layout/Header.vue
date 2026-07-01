<template>
  <div class="header">
    <div class="header-inner">
      <div :class="collapse ? 'header-left header-left-collapse' : 'header-left'">
        <el-popover title="" content="" placement="bottom" trigger="click" :disabled="!showPop">
          <template #reference>
            <span class="logo-wrap">
              <el-image class="logo" fit="contain" :src="$getPathByServerPath(EnterpriseLogo)">
                <template #error>
                  <div class="image-slot">
                    <el-image fit="contain" :src="require('../../assets/img/logo3.png')"></el-image>
                  </div>
                </template>
              </el-image>
            </span>
          </template>
          <div>
            <div class="enterpris-container">
              <div class="title">{{ $t('UI.企业信息') }}<el-button icon="el-icon-setting" type="text" @click="showEnterprise" style="fontSize:16px;position: absolute;right: 0;" :disabled="DisabledBtn('BAS.PhysicalModel.Edit')"></el-button></div>
              <el-image fit="contain" class="logo-img" :src="$getPathByServerPath(EnterpriseLogo)" v-if="EnterpriseLogo"></el-image>
              <div class="enterpris-text" style="margin-top: 10px;">{{ $t('UI.全称') }}：{{EnterpriseInfo.EnterpriseName}}</div>
              <div class="enterpris-text">{{ $t('UI.简称') }}：{{EnterpriseInfo.EnterpriseShortName}}</div>
              <div class="enterpris-text">{{ $t('UI.标语') }}：{{EnterpriseInfo.EnterpriseSlogan}}</div>
            </div>
            <div class="enterpris-container">
              <div class="title">{{ $t('UI.工厂信息') }}</div>
              <view class="enterpris-items" v-for="(item,index) in siteList" :key="item.SiteId" style="height: 58px;padding-right: 0;" @click="toHome(item)">
                <view class="enterpris-items-text" style="text-align: center;">{{item.SiteName}}</view>
                <view v-if="$store.state.defaultSiteId==item.SiteId" class="scutum-dangqian scutumfont" style="position: absolute;left:0;top:0;font-size: 35px;color:var(--color-theme1)"></view>
                <view v-else class="scutum-qiehuan scutumfont" style="position: absolute;left:10px;top:0;font-size: 25px;color:var(--color-theme1);height: 100%;line-height: 58px;"></view>
                <el-tooltip placement="bottom" effect="light">
                  <template #content>
                    <el-button text class="main-operation-button" @click.stop="handleEditSite( item)" :disabled="DisabledBtn('BAS.PhysicalModel.Edit')">
                      {{$t('UI.编辑')}}</el-button>
                    <el-button text class="main-operation-button" v-if="$store.state.defaultSiteId!=item.SiteId" @click.stop="deleteRowSite(item)" :disabled="DisabledBtn('BAS.PhysicalModel.Delete')">
                      {{$t('UI.删除')}}</el-button>
                  </template>
                  <div class="table-set-btn">
                    <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                  </div>
                </el-tooltip>
              </view>
              <button class="mybutton2" @click="addSite" :disabled="DisabledBtn('BAS.PhysicalModel.Add')">+</button>
            </div>
          </div>
        </el-popover>
      </div>
      <page-tags ref="pageTags" class="header-tabs" />
      <div class="header-right">
        <div class="header-user-con">
        <div style="margin-right:26px" class=" btn-item" v-show="YellowPage!=null&&YellowPage!='0'">
          <el-tooltip effect="dark" :content="$t('UI.超级黄页')" placement="bottom">
            <i class="s-icon-huaban14 s-iconfont" style="font-size:22px;cursor:pointer" @click="toDefault"></i>
          </el-tooltip>
        </div>
        <!-- 清除缓存 -->
        <!-- <div style="margin-right:26px">
          <el-tooltip effect="dark" content="清除缓存" placement="bottom">
            <i class="s-icon-xiangpica s-iconfont" style="font-size:22px;cursor:pointer" @click="toClear"></i>
          </el-tooltip>
        </div> -->
        <!-- <div class="more-action" style="margin-right:26px">
          <el-dropdown @command="handleToDown">
            <span class="el-dropdown-link">
              <i class="s-icon-cangpeitubiao_xiazaipandiandanxiazaidayinmoban s-iconfont" style="font-size:22px;cursor:pointer;color: rgba(255, 255, 255, 0.8)"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="Down0"> 操作手册(PC端) </el-dropdown-item>
                <el-dropdown-item command="Down1"> 操作手册(app端) </el-dropdown-item>
                <el-dropdown-item command="Down2">下载打印插件(64位)</el-dropdown-item>
                <el-dropdown-item command="Down3">下载打印插件(32位)</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div> -->
        <!-- 切换语言 -->
        <!-- <div class="btn-fullscreen btn-item" style="margin-right:26px" @click="changeLang">
          <i :class="lang=='en'?'s-icon-fuhao-zhongwen s-iconfont':'s-icon-fuhao-yingwen s-iconfont'" style="font-size:22px;cursor:pointer"></i>
        </div>
        <div style="margin-right:26px" class=" btn-item">
          <el-popover placement="bottom" trigger="hover">
            <template #reference>
              <i class="s-icon--shoujihaoshibie s-iconfont" style="font-size:22px;cursor:pointer"></i>
            </template>
            <div class="code-out0" id="outCode">
              <div class="code-out1">
                <div class="code-out2">
                  <div>
                    <div style="width:150px;height:150px" id="qrcode" ref="qrcode"></div>
                  </div>
                </div>
              </div>
              <div style="font-size: 15px;color: #333;width: 100%;text-align: center;">{{$t('UI.扫描二维码，下载体验数腾APP')}}</div>
            </div>
          </el-popover>
        </div> -->
        <!-- 全屏显示 -->
        <div class="btn-fullscreen btn-item" style="margin-right:26px" @click="handleFullScreen">
          <el-tooltip effect="light" :content="fullscreen ? $t('UI.取消全屏') : $t('UI.全屏')" placement="bottom">
            <i class="s-icon-quanping s-iconfont" style="font-size:20px;cursor:pointer"></i>
          </el-tooltip>
        </div>
        <!-- 消息中心 -->
        <!-- <div class="btn-bell btn-item" style="margin-right:26px" @click="toMessage">
          <el-tooltip effect="light" :content="message ? `${message}`+$t('UI.条未读消息') : $t('UI.暂无未读消息')" placement="bottom">
            <i class="s-icon-xiaoxizhongxin s-iconfont" @click="toInfo" style="font-size:20px;cursor:pointer"></i>
          </el-tooltip>
          <span class="btn-bell-badge" v-if="message"></span>
        </div> -->
        <!-- 更多操作 -->
        <div class="more-action">
          <el-dropdown @command="handleTags">
            <span class="el-dropdown-link">
              {{$t('UI.更多操作')}}<i class="s-iconfont s-icon-xiala"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="other"> {{$t('UI.关闭其他标签')}}</el-dropdown-item>
                <el-dropdown-item command="all"> {{$t('UI.关闭所有标签')}}</el-dropdown-item>
                <el-dropdown-item command="reload"> {{$t('UI.重载当前标签页')}}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <!-- 用户头像 -->
        <div class="user-avator">
          <el-avatar :src="$getPathByServerPath(EnterpriseLogo)">
            <img :src="noHeadPortrait" />
          </el-avatar>
          <!-- <img :src="HeadPortrait ? HeadPortrait : '../../assets/img/img.jpg'" /> -->
        </div>
        <!-- 用户名下拉菜单 -->
        <el-dropdown @command="handleCommand" style="min-width:85px">
          <span class="el-dropdown-link user-name">
            {{ username }}
            <i class="el-icon-caret-bottom"></i>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="info"> {{$t('UI.个人信息')}}</el-dropdown-item>
              <el-dropdown-item command="password"> {{$t('UI.修改密码')}}</el-dropdown-item>
              <el-dropdown-item command="loginout"> {{$t('UI.退出登录')}}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    </div>
    <!--个人信息 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.个人信息')" v-model="dialogShowInfo" :close-on-click-modal="false">
      <el-form ref="form" :model="UserForm" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.账号')">
              {{UserForm.UserCode}}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称')">
              {{UserForm.UserName}}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.固话')">
              {{UserForm.Telephone}}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.手机')">
              {{UserForm.MobilePhone}}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮箱')">
              {{UserForm.Email}}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              {{UserForm.Description}}
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogShowInfo = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!--修改密码 弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.修改密码')" v-model="dialogChangePsw" :close-on-click-modal="false">
      <el-form :model="PwdForm" label-width="100px" :rules="ruleFormReset" ref="formPassword">
        <el-form-item :label="$t('UI.旧密码') + ':'" prop="oldPwd">
          <el-input v-model="PwdForm.oldPwd" type="password" show-password placeholder=""></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.新密码') + ':'" prop="newPwd">
          <el-input v-model="PwdForm.newPwd" type="password" show-password placeholder=""></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.重复新密码') + ':'" prop="newPwdAg">
          <el-input v-model="PwdForm.newPwdAg" type="password" show-password placeholder=""></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="EditPsw" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogChangePsw = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 修改和新增工厂信息 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogTitleSite" v-model="dialogSite" :close-on-click-modal="false">
      <el-form ref="formSite" :model="siteForm" label-width="100px" :rules="ruleFormSite">
        <el-form-item prop="SiteCode" :label="$t('UI.工厂编码')">
          <div style="display: flex;">
            <el-input v-model="siteForm.SiteCode" :placeholder="$t('UI.工厂编码')" clearable>
            </el-input>
            <i style="width:50px;"></i>
          </div>
        </el-form-item>
        <el-form-item prop="SiteName" :label="$t('UI.工厂名称')">
          <div style="display: flex;">
            <el-input v-model="siteForm.SiteName" :placeholder="$t('UI.工厂名称')" clearable>
            </el-input>
            <i style="width:50px;"></i>
          </div>
        </el-form-item>
        <el-form-item prop="Longitude" :label="$t('UI.工厂经度')">
          <div style="display: flex;">
            <el-input v-model="siteForm.Longitude" :placeholder="$t('UI.工厂经度')" clearable>
            </el-input>
            <el-tooltip effect="light" :content="$t('UI.软件通过位置信息获取天气情况')" placement="top">
              <i class="scutum-dibiao scutumfont" @click="getLocation" style="width:50px;text-align: center;color:var(--color-theme1);cursor: pointer;"></i>
            </el-tooltip>

          </div>
        </el-form-item>
        <el-form-item prop="Latitude" :label="$t('UI.工厂纬度')">
          <div style="display: flex;">
            <el-input v-model="siteForm.Latitude" :placeholder="$t('UI.工厂纬度')" clearable>
            </el-input>
            <i style="width:50px;"></i>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSite" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogSite = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 修改企业信息 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogTitleEnterprise" v-model="dialogEnterprise" :close-on-click-modal="false">
      <el-form ref="formEnterprise" :model="enterpriseForm" label-width="100px" :rules="ruleFormEnterprise">

        <el-form-item prop="EnterpriseName" :label="$t('UI.企业名称')">
          <el-input v-model="enterpriseForm.EnterpriseName" :placeholder="$t('UI.企业名称')" clearable>
          </el-input>
        </el-form-item>
        <el-form-item prop="EnterpriseShortName" :label="$t('UI.企业简称')">
          <el-input v-model="enterpriseForm.EnterpriseShortName" :placeholder="$t('UI.企业简称')" clearable>
          </el-input>
        </el-form-item>
        <el-form-item prop="EnterpriseSlogan" :label="$t('UI.企业标语')">
          <el-input v-model="enterpriseForm.EnterpriseSlogan" :placeholder="$t('UI.企业标语')" clearable>
          </el-input>
        </el-form-item>
        <el-form-item prop="" :label="$t('UI.企业LOGO')">
          <div class="upload-img" style="width:150px">
            <div v-show="ImageUrl != ''" class="upload-delete" v-if="canEdit">
              <i class="el-icon-delete" @click="handleRemove()"> </i>
            </div>
            <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" accept=".jpg,.jpeg,.png,.x-icon" :before-upload="beforeUpload">
              <img v-if="ImageUrl!=''&&ImageUrl!=null" :src="ImageUrl" width="100" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEnterprise" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogEnterprise = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from "../../assets/js/bus";
import hex_md5 from "md5";
import QRCode from 'qrcodejs2'
import PageTags from './Tags.vue'
// let win64 = require("../../../public/static/print_win_64.exe")
let defaultHeadPortrait = require("../../assets/img/logo3.png");
export default {
  components: { PageTags },
  data() {
    return {
      file: "",
      ImageUrl: "",
      canEdit: true,
      dialogEnterprise: false,
      dialogTitleEnterprise: "",
      enterpriseForm: {},
      ruleFormEnterprise: {
        EnterpriseName: [{ required: true, message: this.$t('UI.请输入企业名称'), trigger: "blur" }],
        EnterpriseShortName: [{ required: true, message: this.$t('UI.请输入企业简称'), trigger: "blur" }],
      },
      dialogSite: false,
      dialogTitleSite: "",
      edit_loading: false,
      siteForm: {},
      ruleFormSite: {
        SiteCode: [{ required: true, message: this.$t('UI.请输入工厂编码'), trigger: "blur" }],
        SiteName: [{ required: true, message: this.$t('UI.请输入工厂名称'), trigger: "blur" }],
      },
      lang: localStorage.lang || "cn",
      logoText: "",
      qrcode: "",
      ruleFormReset: {
        oldPwd: [
          { required: true, message: this.$t('UI.请输入旧密码'), trigger: "change" },
        ],
        newPwd: [
          { required: true, message: this.$t('UI.请输入新密码'), trigger: "change" },
        ],
        newPwdAg: [
          { required: true, message: this.$t('UI.请输入重复新密码'), trigger: "change" },
        ],
      },
      VersionName: "",
      date: "",
      week: "",
      collapse: false,
      fullscreen: false,
      name: "",
      message: 0,
      noHeadPortrait: "",
      YellowPage: this.$store.state.YellowPage,
      UserForm: {},
      dialogShowInfo: false,
      dialogChangePsw: false,
      PwdForm: {},
      EnterpriseSlogan: "-",
      EnterpriseName: "",
      EnterpriseShortName: "",
      EnterpriseLogo: "",
      OperationManualId: "",
      APPOperationManualId: "",
      ProductMode: "",
      SiteName: "",
      EnterpriseInfo: {},
      siteList: [],
      showPop: true,
    };
  },
  computed: {
    username() {
      let username = this.$store.state.UserName;
      if (username) {
        this.getSiteList()
        this.getSite();
        this.getEnterprise();
      }
      return username ? username : this.name;
    },
    HeadPortrait() {
      let HeadPortrait = this.$store.state.HeadPortraitCloud;
      let OBSUrl = this.$store.state.OBSUrlCloud;
      return HeadPortrait && HeadPortrait != "null"
        ? OBSUrl + HeadPortrait
        : defaultHeadPortrait;
    },
  },
  methods: {
    getLocation() {
      let doc = this
      if (!navigator.geolocation) {
        console.error(this.$t('UI.抱歉，您的浏览器不支持地理定位。'));
        return;
      }
      // 2. 调用定位接口
      navigator.geolocation.getCurrentPosition(
        // 成功回调 (原 showPosition)
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          doc.siteForm.Latitude = latitude
          doc.siteForm.Longitude = longitude
          // console.log(`获取成功！纬度: ${latitude}, 经度: ${longitude}, 精度: ${accuracy}米`);
        },
        // 失败回调 (原 showError)
        (error) => {
          const errorMsg = {
            [error.PERMISSION_DENIED]: this.$t('UI.用户拒绝了定位请求'),
            [error.POSITION_UNAVAILABLE]: this.$t('UI.位置信息不可用'),
            [error.TIMEOUT]: this.$t('UI.请求超时'),
            [0]: this.$t('UI.未知错误')
          };
          doc.$message.error(this.$t('UI.定位失败') + (errorMsg[error.code] || errorMsg[0]))
        },
        // 配置参数
        {
          enableHighAccuracy: true,// 是否需要高精度
          timeout: 8000,// 超时时间 (毫秒)
          maximumAge: 0// 缓存位置的有效期
        }
      );
    },
    changeLang() {
      if (localStorage.lang == 'en') {
        localStorage.setItem("lang", 'cn')
        this.lang = "cn"
      } else {
        localStorage.setItem("lang", 'en')
        this.lang = "en"
      }
      location.reload()
    },
    toDashboard() {
      this.$router.push("/home");
    },
    // 用户名下拉菜单选择事件
    handleCommand(command) {
      if (command == "loginout") {
        this.loginOut();
      }
      if (command == "info") {
        this.ShowUserInfo();
      }
      if (command == "password") {
        this.ShowChangePsw();
      }
    },
    loginOut() {
      this.$store.commit("loginOut");
      this.$router.push("/login");
    },
    ShowChangePsw: function () {
      this.dialogChangePsw = true;
      this.$nextTick(function () {
        this.$refs["formPassword"].resetFields();
        this.PwdForm = {};
      });
    },
    EditPsw() {
      let doc = this;
      this.$refs["formPassword"].validate((validate) => {
        if (validate) {
          if (this.PwdForm.newPwd != this.PwdForm.newPwdAg) {
            this.$message.warning(this.$t("UI.两次密码不同"));
            return;
          }
          //修改ims密码
          var url1 = "/api/SystemMgmt/ChangePassword";
          let p1 = function () {
            return new Promise(function (resolve, reject) {
              doc.$http
                .get(url1, {
                  id: doc.$store.state.UserId,
                  oldPwd: hex_md5(doc.PwdForm.oldPwd),
                  newPwd: hex_md5(doc.PwdForm.newPwd),
                })
                .then((res) => {
                  resolve(res);
                });
            });
          };
          Promise.all([p1()]).then(([e1]) => {
            if (e1.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.dialogChangePsw = false;
              this.loginOut();
            } else if (e1.status != 200) {
              let str = doc.resMessage(e1.message);
              this.$message.error(str);
            }
          });
        }
      });
    },
    ShowUserInfo() {
      var doc = this;
      var url = "/api/SystemMgmt/GetUserById";
      this.$http.get(url, { id: this.$store.state.UserId }).then((res) => {
        if (res.status == 200) {
          doc.UserForm = res.data;
          doc.dialogShowInfo = true;
        } else {
          doc.$message.error(this.resMessage(res));
        }
      });
    },
    handleTags(command) {
      command === "other"
        ? this.closeOther()
        : command === "reload"
          ? this.reloadPage()
          : this.closeAll();
    },
    handleToDown(command) {
      if (command == "Down0") {
        // pc端操作手册
        // window.open("https://fd-cloud.obs.cn-east-3.myhuaweicloud.com/ims-operationmanual/OperationManual.docx")
        window.open(
          "http://fdware.com/#/document?id=" + this.OperationManualId
        );
      } else if (command == "Down1") {
        // app操作手册
        // window.open("https://fd-cloud.obs.cn-east-3.myhuaweicloud.com/ims-appoperationmanual/OperationManual-APP.docx")
        window.open(
          "http://fdware.com/#/document?id=" + this.APPOperationManualId
        );
      } else if (command == "Down2") {
        //下载64位打印插件
        window.open(
          "https://ims-factory.obs.cn-east-3.myhuaweicloud.com/Tools/PrintPlugin/print_win_64.exe"
        );
      } else if (command == "Down3") {
        //下载32位打印插件
        window.open(
          "https://ims-factory.obs.cn-east-3.myhuaweicloud.com/Tools/PrintPlugin/print_win_32.exe"
        );
      }
    },

    // 关闭全部标签
    closeAll() {
      this.$refs.pageTags && this.$refs.pageTags.closeAll()
    },
    // 关闭其他标签
    closeOther() {
      this.$refs.pageTags && this.$refs.pageTags.closeOther()
    },
    //重载页面
    reloadPage() {
      this.$refs.pageTags && this.$refs.pageTags.reloadPage()
    },
    reloadPageTag(clearPath, params) {
      return this.$refs.pageTags ? this.$refs.pageTags.reloadPage(clearPath, params) : Promise.resolve()
    },
    setRouteTags(route) {
      this.$refs.pageTags && this.$refs.pageTags.setTags(route)
    },
    // 侧边栏折叠
    collapseChage() {
      this.collapse = !this.collapse;
      bus.$emit("collapse", this.collapse);
    },
    // 全屏事件
    handleFullScreen() {
      let element = document.documentElement;
      if (this.fullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
      } else {
        if (element.requestFullscreen) {
          element.requestFullscreen();
        } else if (element.webkitRequestFullScreen) {
          element.webkitRequestFullScreen();
        } else if (element.mozRequestFullScreen) {
          element.mozRequestFullScreen();
        } else if (element.msRequestFullscreen) {
          // IE11
          element.msRequestFullscreen();
        }
      }
      // this.fullscreen = !this.fullscreen
    },
    //官网
    toDefault() {
      window.open("/#/yellowPage");
    },
    //清除缓存
    toClear() { },
    //消息中心
    toInfo() { },
    //未读消息
    getMessage() {
      this.$http
        .get("/api/SystemMessage/GetUnReadCount", {
          UserId: this.$store.state.UserId,
        })
        .then((res) => {
          this.loading = false;
          if (res.status == 200) {
            var result = res.data;
            this.message = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })

        .catch((e) => {
          this.loading = false;
        });
    },
    toMessage() {
      this.$router.push("/SystemMessage");
    },
    //所有者
    getEnterprise() {
      return new Promise(resolve => {
        var filters = [];
        this.$http
          .get("/api/FactoryModel/GetEnterprise")
          .then((res) => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              if (result) {
                this.EnterpriseInfo = result
                this.EnterpriseSlogan = result.EnterpriseSlogan
                this.EnterpriseName = result.EnterpriseName ? result.EnterpriseName : result.EnterpriseName
                this.EnterpriseShortName = result.EnterpriseShortName ? result.EnterpriseShortName : result.EnterpriseShortName
                this.EnterpriseLogo = result.EnterpriseLogo ? result.EnterpriseLogo : result.EnterpriseLogo
              }
              resolve(result)
            }
          })
          .catch((e) => { });
      })

    },
    getSiteList() {
      var sortFilter = {};
      var filters = [];
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/api/FactoryModel/GetSiteList', JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = res.data.Collection
            this.siteList = result
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
    },
    getSite() {
      if (!this.$store.state.defaultSiteId) {
        this.loginOut();
        return
      }
      this.$http.get("/api/FactoryModel/getSiteById?id=" + this.$store.state.defaultSiteId).then(res => {
        if (res.status == 200) {
          var result = res.data;
          this.SiteName = result.SiteName
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    addSite() {
      this.dialogSite = true
      this.dialogTitleSite = this.$t('UI.新增')
      this.$nextTick(function () {
        this.siteForm = {
          EnterpriseId: this.EnterpriseInfo.EnterpriseId
        };
        this.$refs.formSite.resetFields();
      });
    },
    handleEditSite(row) {
      this.dialogSite = true
      this.dialogTitleSite = this.$t('UI.编辑')
      this.$nextTick(function () {
        this.siteForm = JSON.parse(JSON.stringify(row))
        this.$refs.formSite.resetFields();
      });
    },
    deleteRowSite(row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/FactoryModel/DeleteSiteById';
        doc.$http.get(url, { 'id': row.SiteId }).then(res => {
          if (res.status == 200) {
            doc.getSiteList();
            doc.getSite();
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    showEnterprise() {
      this.dialogEnterprise = true
      this.dialogTitleEnterprise = this.$t('UI.编辑')
      this.getEnterprise().then(result => {
        this.$nextTick(function () {
          this.enterpriseForm = {
            EnterpriseId: result.EnterpriseId,
            EnterpriseCode: result.EnterpriseCode,
            EnterpriseName: result.EnterpriseName,
            EnterpriseShortName: result.EnterpriseShortName,
            EnterpriseSlogan: result.EnterpriseSlogan,
            EnterpriseLogo: result.EnterpriseLogo,
          };

          this.ImageUrl = result.EnterpriseLogo ? this.$getPathByServerPath(result.EnterpriseLogo) : ""
          this.$refs.formEnterprise.resetFields();
        });
      })

    },

    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片格式必须为png,jpg,icon,bmp!"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片大小不能超过 2MB!"));
        return false;
      }
      return true;
    },
    //上传图片
    onChange(file, fileList) {
      this.ImageUrl = URL.createObjectURL(file.raw);
      this.file = file;
    },

    // 提交的时候上传图片
    submitUpload(file) {
      return new Promise((resolve, reject) => {
        this.$uploadAttachment(file, "equipment").then(res => {
          resolve(res);
        }).catch(() => {
          this.$message.error(this.$t('UI.上传图片失败'));
          reject()
        })
      });
    },
    //删除图片
    handleRemove() {
      this.file = "";
      this.ImageUrl = "";
      this.enterpriseForm.EnterpriseLogo = ''
    },
    saveEnterprise() {

      let doc = this;
      this.$refs["formEnterprise"].validate(valid => {
        if (valid) {
          doc.enterpriseForm.EnterpriseCode = doc.enterpriseForm.EnterpriseName
          doc.enterpriseForm.Memo = ""
          doc.enterpriseForm.EnterpriseSlogan = doc.enterpriseForm.EnterpriseSlogan ? doc.enterpriseForm.EnterpriseSlogan : ""
          if (doc.file != "") {
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                doc.enterpriseForm.EnterpriseLogo = r
              } else {
                doc.enterpriseForm.EnterpriseLogo = ""
              }
              toSave()

            });
          } else {
            toSave()
          }
          function toSave() {

            let url1 = "/api/FactoryModel/setEnterprise"
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            doc.$http.post(url1, JSON.stringify(doc.enterpriseForm)).then(res => {
              doc.edit_loading = false
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.dialogEnterprise = false;
                doc.getEnterprise()
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          }

        }
      });
    },
    // 保存编辑
    saveSite() {
      this.$refs["formSite"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.siteForm.SiteId
            ? "/api/FactoryModel/UpdateSite"
            : "/api/FactoryModel/CreateSite";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let siteForm = JSON.parse(JSON.stringify(doc.siteForm))
          siteForm.Longitude = siteForm.Longitude ? siteForm.Longitude : 0
          siteForm.Latitude = siteForm.Latitude ? siteForm.Latitude : 0
          this.$http.post(url1, JSON.stringify(siteForm)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.dialogSite = false;
              doc.getSiteList();
              doc.getSite();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    toHome(item) {
      this.showPop = false
      setTimeout(() => {
        this.showPop = true
      }, 1000)
      this.$store.commit("setDefaultSite", item)
      this.$getLoginSuccessInfo().then(() => {
        this.$router.push({ name: 'home', params: { login: true } })
      }).catch(err => {
        let str = this.resMessage(err.message);
        this.$message.error(str);
      })
    },
    GetProductMode() {
      this.$http
        .get("/api/Acl/GetProductMode", {
          tenantId: this.$store.state.TenantId,
        })
        .then((res) => {
          if (res.status == 200) {
            var result = res.data;
            this.ProductMode = result;
            this.$store.commit("setProductMode", this.ProductMode);
          }
        })
        .catch((e) => { });
    },
  },
  mounted() {
    bus.$on('collapse', (msg) => {
      this.collapse = msg
    })
    bus.$on("update-message", (msg) => {
      this.getMessage();
    });
    this.noHeadPortrait = defaultHeadPortrait;
    if (document.body.clientWidth < 1024) {
      this.collapseChage();
    }
    let doc = this;
    window.onresize = function () {
      var isFull = !!(
        document.webkitIsFullScreen ||
        document.mozFullScreen ||
        document.msFullscreenElement ||
        document.fullscreenElement
      ); //!document.webkitIsFullScreen都为true。因此用!!
      if (!isFull) {
        doc.fullscreen = false;
      } else {
        doc.fullscreen = true;
      }
    };
    // this.qrcode = new QRCode(document.getElementById("qrcode"), {
    //   text: "http://119.3.155.50:10099/H5/#/pages/downLoadApp",
    //   width: 150,
    //   height: 150,
    //   colorDark: "#000000",
    //   colorLight: "#ffffff",
    //   correctLevel: QRCode.CorrectLevel.H,
    // })
    this.logoText = this.$t('UI.Scutum 数腾')

    // this.getEnterprise()
    // this.getMessage()
    // this.getVersion()
  },
};
</script>
<style scoped>
.header {
  position: absolute;
  right: 0;
  left: 0;
  box-sizing: border-box;
  height: var(--header-height);
  font-size: 22px;
  background-color: #ffffff;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
  z-index: 2;
}
.header-inner {
  display: flex;
  align-items: center;
  height: 100%;
  padding-right: 16px;
  box-sizing: border-box;
}
.header-left {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  width: var(--sidebar-width);
  box-sizing: border-box;
}
.header-left-collapse {
  width: var(--sidebar-width-collapsed);
}
.logo-wrap {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  padding: 0 36px 0 36px;
  height: var(--header-height);
}
.header-tabs {
  flex: 1;
  min-width: 0;
  height: 100%;
}
.collapse-btn {
  float: left;
  padding: 0 21px;
  cursor: pointer;
  line-height: 70px;
}
.header .logo {
  height: 32px;
  width: auto;
  max-width: 120px;
  margin: 0;
  border-radius: 4px;
}
.image-slot {
  height: 100%;
  display: flex;
}
.image-slot .el-image {
  height: 100%;
}
.header-right {
  flex-shrink: 0;
  height: var(--header-height);
  padding-right: 8px;
}
.header-user-con {
  display: flex;
  height: 100%;
  align-items: center;
}
.btn-bell {
  position: relative;
  width: 30px;
  height: 100%;
  text-align: center;
  border-radius: 15px;
  cursor: pointer;
}
.btn-bell-badge {
  position: absolute;
  right: 3px;
  top: 13px;
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background: var(--color-theme1);
  color: #606266;
}
.btn-bell .el-icon-bell {
  color: #606266;
}
.user-name {
  margin-left: 8px;
  color: #303133;
}
.user-avator {
  margin-left: 20px;
}
.user-avator .el-avatar {
  display: block;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #ecf5ff;
}
>>> .el-avatar > img {
  object-fit: contain !important;
  width: 100%;
}
.el-dropdown-link {
  color: #606266;
  cursor: pointer;
  font-size: 14px;
}
.el-dropdown-menu__item {
  text-align: center;
}
.btn-item {
  color: #606266;
}
.btn-item i {
  color: #606266;
}
.el-dropdown-link {
  line-height: var(--header-height);
}
.btn-item:hover i,
.el-dropdown-link:hover {
  color: var(--color-theme1);
}
.more-action {
  margin-right: 8px;
}

.code-out0 {
  position: relative;
  width: 240px;
  height: 260px;
  box-sizing: border-box;
  border-radius: 20px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
}

.code-out1 {
  position: relative;
  width: 200px;
  margin-top: 20px;
  border-radius: 10px;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.code-out2 {
  position: relative;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
>>> .upload-img {
  width: 150px;
}
>>> .upload-img:hover .upload-delete {
  display: inline-flex;
}
>>> .upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 150px;
  height: 150px;
  top: 1px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
>>> .upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}

>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 150px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

>>> .avatar-uploader .el-upload:hover {
  border-color: var(--color-theme2);
}

>>> .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 150px;
  height: 150px;
  line-height: 150px;
  text-align: center;
}

>>> .avatar {
  display: block;
}
</style>
<style lang="less" scoped>
.enterpris-container {
  position: relative;
  width: 300px;
  border-radius: 10px;
  margin: auto;
  padding: 10px 20px;
  box-sizing: border-box;
  background-color: #f6f6f8;
  margin-bottom: 10px;

  .title {
    font-size: 18px;
    font-weight: bold;
  }
  .logo-img {
    width: 70px;
    height: 70px;
    display: block;
    margin: auto;
    margin-top: 5px;
  }

  .enterpris-text {
    font-size: 14px;
    margin-bottom: 8px;
  }
  .enterpris-items {
    position: relative;
    display: flex;
    align-items: center;
    font-size: 14px;
    padding: 0 30px 0 10px;
    box-sizing: border-box;
    margin-top: 8px;
    margin-bottom: 8px;
    cursor: pointer;
    width: 100%;
    height: 50px;
    background-color: #fff;
    border-radius: 3px;
  }

  .enterpris-items-text {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-left: 35px;
  }

  .enterpris-items .hp-icon-jiantou {
    position: absolute;
    right: 10px;
  }
  .enterpris-container1 .enterpris-items {
    background-color: #f6f6f8;
  }
  .mybutton2 {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    box-sizing: border-box;
    margin-top: 8px;
    width: 100%;
    height: 50px;
    background-color: #fff;
    border-radius: 3px;
    color: #494949;
    border: none;
    cursor: pointer;
  }
  /deep/.el-button:focus {
    border: none;
  }
}
</style>