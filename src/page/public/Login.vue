<template>
  <div class="login-wrap" v-loading="loadingPage" v-show="showPage">
    <div class="ms-head">
      <div class="ms-title">
        {{EnterpriseName?EnterpriseName:$t('UI.数腾管理平台软件')}}
        <div style="position: absolute;right:120px;top:0;height:46px;display:flex;align-items:center;">
          <el-popover class="box-item" title="" content="" placement="bottom" :visible="showIp">
            <template #reference>
              <div style="color:#333;cursor:pointer" @click="showIp = !showIp">
                {{$t("UI.访问设置")}}<i class="s-iconfont s-icon-xiala" style="font-size:10px;margin-left:4px"></i>
              </div>
            </template>
            <div style="width:200px">
              <el-radio-group v-model="formDataIP.HttpType">
                <el-radio label="http" value="http">http</el-radio>
                <el-radio label="https" value="https">https</el-radio>
              </el-radio-group>
              <el-form ref="formDataIP" :model="formDataIP" label-width="0px" :rules="ruleFormIP">
                <el-form-item label="" prop="HttpIP" style="margin-bottom:0px">
                  <el-input :placeholder="$t('UI.IP地址')" v-model="formDataIP.HttpIP" class="ip-input"></el-input>
                </el-form-item>
                <el-form-item label="" prop="HttpPort" style="margin-bottom:0px">
                  <el-input :placeholder="$t('UI.端口号')" v-model="formDataIP.HttpPort" class="ip-input"></el-input>
                </el-form-item>
              </el-form>
              <div style="display:flex;margin-top:10px;justify-content:center">
                <el-button type="primary" @click="saveIP">{{ $t('UI.保存') }}</el-button>
                <el-button @click="showIp=false">{{ $t('UI.取消') }}</el-button>
              </div>
            </div>
          </el-popover>
        </div>
        <div style="position: absolute;right:20px;top:0;height:46px;display:flex;align-items:center;">
          <el-popover class="box-item" title="" content="" placement="bottom" :visible="showLan">
            <template #reference>
              <div style="color:#333;cursor:pointer" @click="showLan=!showLan">
                {{lang=='en'?'English':$t('UI.简体中文')}}<i class="s-iconfont s-icon-xiala" style="font-size:10px;margin-left:4px"></i>
              </div>
            </template>
            <div style="font-size:13px;cursor:pointer;margin-bottom:8px" class="lan-item" @click="handleTags('cn')">{{ $t('UI.简体中文') }}</div>
            <div style="font-size:13px;cursor:pointer" class="lan-item" @click="handleTags('en')">English</div>
          </el-popover>

          <!-- <span @click="license" style="cursor:pointer;padding-right:20px">{{ $t('UI.授权') }}</span> -->
          <!-- <el-dropdown @command="handleTags">
            <span class="el-dropdown-link" style="color:#333">
              {{lang=='en'?'English':$t('UI.简体中文')}}<i class="s-iconfont s-icon-xiala" style="font-size:10px;margin-left:4px"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="cn">{{ $t('UI.简体中文') }}</el-dropdown-item>
                <el-dropdown-item command="en">English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown> -->
        </div>
      </div>
    </div>
    <div style="position: relative;width:100%;height:calc(100% - 46px)">
      <div class="ms-login-out">
        <!-- 登录框 -->
        <div class="ms-login" v-if="actionStep==1">
          <div>
            <div class="ms-login-title" v-if="activeTab == 'pwd'" @click="changeLang">{{ $t('UI.账号登录') }}</div>
            <div class="ms-login-title" v-if="activeTab == 'mobile'">{{ $t('UI.验证码登录') }}</div>
            <el-form :model="formData" :rules="rules" ref="login" label-width="0px" class="ms-content">
              <!-- 账号密码登录 -->
              <div v-if="!showMobile">
                <el-form-item prop="username">
                  <el-input v-model="formData.username" :placeholder="$t('UI.账号')" clearable tabindex="1" autocomplete="off">
                    <!-- <el-button slot="prepend"></el-button> -->
                  </el-input>
                </el-form-item>
                <el-form-item prop="password">
                  <el-input type="password" :placeholder="$t('UI.密码')" show-password tabindex="2" autocomplete="new-password" v-model="formData.password" clearable @keyup.enter="submitForm()">
                    <!-- <el-button slot="prepend"></el-button> -->
                  </el-input>
                </el-form-item>
              </div>

              <div class="tips" v-if="false">
                <el-checkbox v-model="checked"></el-checkbox>{{ $t('UI.我已阅读并同意') }}<span @click="toAgreement" style="cursor:pointer">《{{ $t('UI.用户协议') }}》</span>{{ $t('UI.和') }}<span @click="toPolicy" style="cursor:pointer">《{{ $t('UI.隐私政策') }}》</span>
              </div>
              <div class="login-btn">
                <div class="tips-password">
                  <el-checkbox v-model="rememberPassword" @change="changeRememberPassword">{{$t("UI.记住密码")}}</el-checkbox>
                  <el-checkbox v-model="autoLogin" @change="changeAutoLogin" style="margin-left:15px">{{$t("UI.自动登录")}}</el-checkbox>
                </div>
                <!-- 账号密码登录 -->
                <el-button v-if="!showMobile" @click="submitForm()" :loading="loading" style=" border-radius: 4px;color:#ffffff;width:100%;height:48px;">{{$t("UI.登录")}}</el-button>
              </div>
              <div class="registerDiv" v-if="false">
                <span style="float:left;cursor:pointer;color: #191919;" @click="mobileLogin()" v-if="!showMobile">{{ $t('UI.手机号码登录') }}</span>
                <span style="float:left;cursor:pointer;color: #191919;" @click="accountLogin()" v-else>{{ $t('UI.账号密码登录') }}</span>

                <span style="float:right;cursor:pointer;color: #191919;" @click="forget()">{{ $t('UI.忘记密码') }}</span>
              </div>
            </el-form>
          </div>

        </div>
        <!--admin账号，并且没有建过公司，进入创建公司页面 -->
        <div class="ms-login ms-login2" v-if="actionStep==2">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title">{{ $t('UI.创建企业') }}</div>
          <el-form :model="formData3" :rules="ruleForm3" ref="login3" label-width="88px" class="ms-content ms-content2">
            <el-form-item prop="EnterpriseId" label="" label-width="0">
              <el-input v-model="formData3.EnterpriseId" :placeholder="$t('UI.企业ID')" clearable>
              </el-input>
            </el-form-item>
            <el-form-item prop="EnterpriseName" label="" label-width="0">
              <el-input v-model="formData3.EnterpriseName" :placeholder="$t('UI.企业名称')" clearable>
              </el-input>
            </el-form-item>
            <el-form-item prop="EnterpriseShortName" label="" label-width="0">
              <el-input v-model="formData3.EnterpriseShortName" :placeholder="$t('UI.企业简称')" clearable>
              </el-input>
            </el-form-item>
            <el-form-item prop="EnterpriseSlogan" label="" label-width="0">
              <el-input v-model="formData3.EnterpriseSlogan" :placeholder="$t('UI.企业标语')" clearable>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('UI.企业LOGO')">
              <div class="upload-img" style="width:110px">
                <div v-show="ImageUrl != ''" class="upload-delete">
                  <i class="el-icon-delete" @click="handleRemove()"> </i>
                </div>
                <el-upload class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" :http-request="imgUploadUrl" accept=".jpg,.jpeg,.png">
                  <img v-if="ImageUrl" :src="ImageUrl" width="100" class="avatar" />
                  <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                </el-upload>
              </div>
            </el-form-item>
            <div class="login-btn">
              <el-button @click="submitEnterprise()" :loading="loading" style=" border-radius: 4px;color:#ffffff;width:100%;height:48px;">{{ $t('UI.保存') }}</el-button>
            </div>
          </el-form>
        </div>
        <!--非admin账号，并且没有建过公司，显示未创建公司 -->
        <div class="ms-login ms-login2" v-if="actionStep==3">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title" style="padding-bottom:30px">{{ $t('UI.未创建公司') }}</div>
        </div>
        <!--admin账号, 显示公司信息和工厂，选择工厂和创建工厂 -->
        <div class="ms-login ms-login2" v-if="actionStep==4" style="padding-bottom:30px;max-height:90%;overflow: auto;">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title ms-login-title2" style="margin-bottom:10px">{{ $t('UI.企业信息') }}</div>
          <el-image :src="$getPathByServerPath(EnterpriseInfo.EnterpriseLogo)" style="width:70px;height:70px" v-if="EnterpriseInfo.EnterpriseLogo"></el-image>
          <div class="text1">{{ $t('UI.全称') }}：{{EnterpriseInfo.EnterpriseName}}</div>
          <div class="text1">{{ $t('UI.简称') }}：{{EnterpriseInfo.EnterpriseShortName}}</div>
          <div class="text1">{{ $t('UI.标语') }}：{{EnterpriseInfo.EnterpriseSlogan}}</div>
          <div class="ms-login-title ms-login-title2" style="margin-bottom:10px" v-if="siteList.length>0">{{ $t('UI.工厂信息') }}</div>
          <div class="text2-item" v-for="(item,index) in siteList" :key="index" @click="toSite(item)">
            <span>{{item.SiteName}}</span>
            <i class="scutum-xiangyou scutumfont"></i>
          </div>
          <div class="text2-item" v-if="actionAdmin==1" @click="addSite">
            <i class="scutum-tianjia1 scutumfont"></i>
          </div>
          <template v-if="actionAdmin==2">
            <div>
              <div class="ms-login-title ms-login-title2" style="margin-bottom:10px">{{ $t('UI.创建工厂') }}</div>
              <el-checkbox-group v-model="checkList" style="text-align:left;padding-left:20px;margin-bottom:10px" @change="changeCheckBox">
                <el-checkbox :label="$t('UI.是否根据企业信息自动创建工厂信息')" value="1" />
              </el-checkbox-group>
              <el-form :model="formData4" :rules="ruleForm4" ref="login4" label-width="88px" class="ms-content ms-content2" style="padding:0 20px">
                <el-form-item prop="SiteCode" label="" label-width="0">
                  <el-input v-model="formData4.SiteCode" :placeholder="$t('UI.工厂编码')" clearable>
                  </el-input>
                </el-form-item>
                <el-form-item prop="SiteName" label="" label-width="0">
                  <el-input v-model="formData4.SiteName" :placeholder="$t('UI.工厂名称')" clearable>
                  </el-input>
                </el-form-item>
                <div class="login-btn">
                  <el-button @click="submitSite()" :loading="loading" style=" border-radius: 4px;color:#ffffff;width:100%;height:48px;">{{ $t('UI.保存') }}</el-button>
                </div>
              </el-form>
            </div>
          </template>
        </div>
        <!--非admin账号，并且没有建过工厂，显示未创建工厂 -->
        <div class="ms-login ms-login2" v-if="actionStep==5">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title" style="padding-bottom:30px">{{ $t('UI.未创建工厂') }}</div>
        </div>
        <!-- 选择工厂进入 -->
        <div class="ms-login ms-login2" v-if="actionStep==6" style="padding-bottom:30px;max-height:90%;overflow: auto;">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title ms-login-title2" style="margin-bottom:10px">{{ $t('UI.您可以进入以下工厂') }}</div>
          <div class="text2-item" v-for="(item,index) in siteList" :key="index" @click="toSite(item)">
            <span>{{item.SiteName}}</span>
            <i class="scutum-xiangyou scutumfont"></i>
          </div>
        </div>
        <!--授权过期，下载授权 -->
        <div class="ms-login ms-login2" v-if="actionStep==7">
          <div class="back-text" @click="backLogin"><i class="scutum-fanhui1 scutumfont"></i>{{ $t('UI.返回') }}</div>
          <div class="ms-login-title" style="padding-bottom:30px">{{LicenseMessage}}</div>
          <div class="login-btn" style="padding:0 45px">
            <el-button @click="downloadAndUpload()" :loading="loading" style=" border-radius: 4px;color:#ffffff;width:100%;height:48px;">{{ $t('UI.下载并上传') }}</el-button>
          </div>
        </div>
      </div>
    </div>

    <div class="ms-footer" v-if="false">
      <div class="ms-v">
        <span class="ms-p">©2021 Powered By Scutum.Cloud &emsp;&emsp;<a href="https://beian.miit.gov.cn">{{ $t('UI.沪ICP备 20018446号') }}</a></span>
        <div class="ms-p-r">
          <span @click="toAgreement">{{$t('UI.用户协议')}}</span>&emsp;|&emsp;<span @click="toPolicy">{{$t('UI.隐私政策')}}
          </span>
        </div>
      </div>
    </div>
    <el-dialog :title="$t('UI.授权')" v-model="licenseVisible" class="dialog-mini" :close-on-click-modal="false" :append-to-body="false">
      <el-form label-width="100px">
        <el-row :gutter="10">
          <el-form-item :label="$t('UI.上传文件')">
            <!-- -->
            <el-upload ref="upload" action="" accept=".lic" :show-file-list="true" :limit="1" :file-list="fileList" :http-request="imgUploadUrl" :on-change="changeFile" :before-upload="beforeUploadFile">
              <el-button plain>{{ $t('UI.请选择授权文件') }}</el-button>
              <!-- <div class="el-upload__tip">{{ $t('UI.上传lic格式的文件') }}</div> -->
            </el-upload>
          </el-form-item>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitImport" class='dialog-footer-sure'>{{ $t('UI.确 定') }}</el-button>
          <el-button @click="licenseVisible = false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import QRCode from "qrcodejs2";
import { services } from "@/utils/request";
let instance = services();
let timerS;
export default {
  data: function () {
    return {
      checkList: [],
      EnterpriseInfo: {},
      siteList: [],
      submitUrl: "",
      ImageUrl: "",
      actionAdmin: 1,//1 显示添加工厂的加号按钮；2 显示新建工厂的输入框和保存
      actionStep: 1,
      showLan: false,
      showIp: false,
      formDataIP: {
        HttpType: "http"
      },
      ruleFormIP: {
        HttpIP: [{ required: true, message: this.$t('UI.请输入IP地址'), trigger: "blur" }],

      },
      showPage: false,
      rememberPassword: false,
      autoLogin: false,
      lang: localStorage.lang || "cn",
      loading2: false,
      formData2: { password: "", repeatPassword: "" },
      ruleForm2: {
        password: [{ required: true, message: this.$t('UI.请输入密码'), trigger: "blur" }],
        repeatPassword: [
          { required: true, message: this.$t('UI.请输入重复密码'), trigger: "blur" }
        ]
      },
      formData3: {},
      ruleForm3: {
        EnterpriseId: [{ required: true, message: this.$t('UI.请输入企业ID'), trigger: "blur" }],
        EnterpriseName: [{ required: true, message: this.$t('UI.请输入企业名称'), trigger: "blur" }],
        EnterpriseShortName: [{ required: true, message: this.$t('UI.请输入企业简称'), trigger: "blur" }],
      },
      formData4: {},
      ruleForm4: {
        SiteCode: [{ required: true, message: this.$t('UI.请输入工厂编码'), trigger: "blur" }],
        SiteName: [{ required: true, message: this.$t('UI.请输入工厂名称'), trigger: "blur" }],
      },
      dialogVisible: false,
      timer: "",
      ClickValidateBtn: true, //倒计时60S内不可以再次点击
      textBtn: this.$t('UI.获取验证码'),
      showMobile: false,
      loading: false,
      checked: true,
      formData: {
        username: "",
        password: "",
        mobile: "",
        code: ""
      },
      rules: {
        username: [{ required: true, message: " ", trigger: "blur" }],
        password: [{ required: true, message: " ", trigger: "blur" }],
        mobile: [{ required: true, message: " ", trigger: "blur" }],
        code: [{ required: true, message: " ", trigger: "blur" }],

      },
      isChecked: true,
      activeTab: "pwd",
      uuid: "",
      showRefresh: false,
      showError: false,
      MyMar: null,
      loadingPage: false,
      licenseVisible: false,
      file: null,
      fileList: [],
      EnterpriseLogo: "",
      EnterpriseName: "",
      LicenseMessage: ""
    };
  },
  mounted() {
    // Set initial language for i18n
    this.$i18n.locale = this.lang;
    // localStorage.removeItem("WebDefaultSiteId")
    // localStorage.removeItem("WebDefaultSiteName")
    // localStorage.removeItem("WebDefaultSiteCode")
    // console.log(this.$store.state.defaultSiteId)
    if (this.$store.state.HttpType) {
      this.formDataIP.HttpType = this.$store.state.HttpType
    } else {
      this.formDataIP.HttpType = "http"
    }
    if (this.$store.state.HttpIP) {
      this.formDataIP.HttpIP = this.$store.state.HttpIP
    }
    if (this.$store.state.HttpPort) {
      this.formDataIP.HttpPort = this.$store.state.HttpPort
    }
    if (this.$store.state.HttpIP && this.formDataIP.HttpType) {
      this.$store.commit("setHttpType", this.formDataIP.HttpType)
      this.$store.commit("setHttpIP", this.formDataIP.HttpIP)
      this.$store.commit("setHttpPort", this.formDataIP.HttpPort ? this.formDataIP.HttpPort : "")
      let api;
      if (this.formDataIP.HttpPort) {
        api = this.formDataIP.HttpType + "://" + this.formDataIP.HttpIP + ":" + this.formDataIP.HttpPort + "/"
      } else {
        api = this.formDataIP.HttpType + "://" + this.formDataIP.HttpIP + "/"
      }
      this.$store.commit("setBaseURL", api)
    } else {
      this.loadingPage = false
      this.showPage = true
      return
    }


    this.rememberPassword = localStorage.getItem("rememberPassword") == "true" ? true : null
    this.autoLogin = localStorage.getItem("autoLogin") == "true" ? true : null
    if (this.rememberPassword && this.$store.state.UserCode && this.$store.state.passWordOriginal) {//记住密码
      this.formData.username = this.$store.state.UserCode
      this.formData.password = this.$store.state.passWordOriginal
    }
    if (this.autoLogin && this.$store.state.UserCode && this.$store.state.UserId && this.$store.state.passWordOriginal) {//自动登录
      this.loadingPage = true
      this.formData.username = this.$store.state.UserCode
      this.formData.password = this.$store.state.passWordOriginal
      this.saveLogin()
    } else {
      this.loadingPage = false
      this.showPage = true
    }
    if (!this.autoLogin && !this.rememberPassword) {
      this.$store.commit("loginOut");
    }
  },
  methods: {
    changeCheckBox(e) {
      if (e.length > 0) {
        this.formData4.SiteName = this.EnterpriseInfo.EnterpriseName
        this.formData4.SiteCode = this.EnterpriseInfo.EnterpriseCode
      }
    },
    backLogin() {
      this.actionStep = 1
      this.formData3 = {}
      this.formData4 = {}
    },
    //删除图片
    handleRemove() {

      this.submitUrl = "";
      this.ImageUrl = "";
    },
    //上传图片
    onChange(file, fileList) {

      this.$uploadAttachment(file).then(res => {
        this.submitUrl = res
        this.ImageUrl = this.$getPathByServerPath(this.submitUrl)
      }).catch(() => {
        this.$message.error(this.$t('UI.上传失败，请重新上传'));
      })

    },
    saveIP() {
      this.$refs["formDataIP"].validate(valid => {
        if (valid) {
          this.$store.commit("setHttpType", this.formDataIP.HttpType)
          this.$store.commit("setHttpIP", this.formDataIP.HttpIP)
          this.$store.commit("setHttpPort", this.formDataIP.HttpPort ? this.formDataIP.HttpPort : "")
          let api;
          if (this.formDataIP.HttpPort) {
            api = this.formDataIP.HttpType + "://" + this.formDataIP.HttpIP + ":" + this.formDataIP.HttpPort + "/"
          } else {
            api = this.formDataIP.HttpType + "://" + this.formDataIP.HttpIP + "/"
          }
          this.$store.commit("setBaseURL", api)
          this.showIp = false
          this.$message.success(this.$t('UI.保存成功'))
          setTimeout(() => {
            location.reload()
          }, 1000)

          // this.$store.dispatch("getLicense").then(res => {
          //   this.$message.success(this.$t('UI.保存成功'))
          // }).catch(e => {
          //   console.log(e)
          //   let str = this.resMessage(e);
          //   this.$message.error(str);
          // })

        }
      })
    },
    license() {
      this.licenseVisible = true
      this.$nextTick(() => {
        this.$refs.upload.clearFiles()
      })
    },
    beforeUploadFile(file) {
      var doc = this;
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      if (extension !== 'lic') {
        this.$message.warning(this.$t('UI.上传lic格式的文件'))
        return false;
      }
      // if (size > 5) {
      //   this.$message.warning(this.$t('UI.文件大小不得超过5M'))
      //   return false;
      // }
    },
    imgUploadUrl() { },
    changeFile(file, fileList) {
      this.file = file.raw
    },
    submitImport() {
      if (!this.file) {
        this.$message.warning(this.$t('UI.请上传文件'))
        return
      }
      var tempFormData = new FormData();
      tempFormData.append("licenseFile", this.file, this.file.name); //上传blob对象
      instance({
        url: "/api/Server/UploadLicenseFile",
        method: "post",
        data: tempFormData,
        processData: false, // 告诉axios不要去处理发送的数据(重要参数)
        headers: {
          "Content-Type": "multipart/form-data"
        }
      })
        .then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.上传授权文件成功'))
            this.$refs.upload.clearFiles()
            this.licenseVisible = false
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.$message.error(this.$t('UI.上传失败，请重新上传'));
        });
    },
    changeAutoLogin() {
      this.$nextTick(function () {
        if (this.autoLogin) {
          this.rememberPassword = true
        }
      })
    },
    changeRememberPassword() {
      this.$nextTick(function () {
        if (!this.rememberPassword) {
          this.autoLogin = false
        }
      })
    },
    handleTags(command) {
      if (command == 'cn') {
        this.$i18n.locale = 'cn'
        this.lang = "cn"
        localStorage.setItem("lang", "cn")
      } else if (command == "en") {
        this.$i18n.locale = 'en'
        this.lang = "en"
        localStorage.setItem("lang", "en")
      }
      location.reload();
    },
    toAgreement() {
      this.$router.push("/agreement");
    },
    toPolicy() {
      this.$router.push("/privacyPolicy");
    },
    //账号密码登录
    submitForm() {
      if (!localStorage.getItem('baseURL')) {
        this.$message.warning(this.$t('UI.请进行访问设置'));
        return
      }
      this.$refs.login.validate(valid => {
        if (valid) {
          this.loading = true;
          this.saveLogin()
        } else {
          this.$message.warning(this.$t('UI.请输入用户名和密码'));
          return false;
        }
      });
    },
    saveLogin() {
      if (!localStorage.getItem('baseURL')) {
        return
      }
      this.$loginUser(this.formData.username, this.formData.password, true).then(res => {
        this.loadingPage = false
        this.loading = false;
        this.loading2 = false
        this.showPage = true
        this.$store.commit("setRememberPassword", this.rememberPassword ? this.rememberPassword : null);
        this.$store.commit("setAutoLogin", this.autoLogin ? this.autoLogin : null);
        if (this.rememberPassword || this.autoLogin) {
          this.$store.commit("setPassWordOriginal", this.formData.password);
        }
        this.getEnterPrise()
      }).catch(res => {
        this.showPage = true
        this.loadingPage = false
        this.loading = false;
        this.uuid = "";
        this.MyMar = null;
        this.showError = true;
        if (res && Array.isArray(res)) {
          if (res[0] && res[0] == 0) {
            let str = this.resMessage(res[0]);
            this.$message.error(str);
          } else if (res[0] && res[0] == 1) {
            this.LicenseMessage = res[1] ? res[1] : this.$t('UI.授权不存在，是否下载授权并上传')
            this.getEnterPrise(1)
          }
        } else if (res) {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getDownloadFile(EnterpriseId) {
      return new Promise((resolve, reject) => {
        let url = this.$store.state.baseCloudURL + "/api/License/Download?fileName=" + EnterpriseId + ".lic"
        this.$http.get(url).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result) {
              resolve(result)
            } else {
              reject(this.$t('UI.暂无授权文件，请生成'))
            }
          } else {
            reject(this.resMessage(res))
          }
        })
      })
    },
    uploadLicenseFile(result, EnterpriseId) {
      return new Promise(resolve => {
        const blob = this.base64ToBlob(result, "application/octet-stream");
        var tempFormData = new FormData();
        tempFormData.append("licenseFile", blob, EnterpriseId + ".lic"); //上传blob对象
        instance({
          url: "/api/Server/UploadLicenseFile",
          method: "post",
          data: tempFormData,
          processData: false, // 告诉axios不要去处理发送的数据(重要参数)
          headers: {
            "Content-Type": "multipart/form-data"
          }
        })
          .then(res => {
            if (res.status == 200) {
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.$message.error(this.$t('UI.上传失败，请重新上传'));
          });
      })
    },
    //下载并上传文件
    downloadAndUpload() {
      this.getDownloadFile(this.EnterpriseInfo.EnterpriseId).then(res => {
        this.uploadLicenseFile(res, this.EnterpriseInfo.EnterpriseId).then(() => {
          this.$message.success(this.$t('UI.上传授权文件成功'))
          this.getEnterPrise()
        })
      }).catch(err => {
        this.$message.error(err);
      })
    },
    base64ToBlob(base64Data, contentType) {
      // 将Base64编码的字符串转换为Uint8Array
      const binaryString = window.atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // 创建Blob对象
      return new Blob([bytes], { type: contentType });
    },
    //获取公司信息
    getEnterPrise(n) {

      this.$http.get("/api/FactoryModel/GetEnterprise").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          //授权下载获取EnterpriseId
          if (n == 1 && result) {
            this.EnterpriseInfo = result
            this.actionStep = 7
            return
          }
          // result = ""/////
          if (!result && this.formData.username == this.$store.state.accountCodeAdmin) { //admin账号，并且没有建过公司，进入创建公司页面
            this.actionStep = 2
          } else if (!result && this.formData.username != this.$store.state.accountCodeAdmin) { //非admin账号，并且没有公司，提示未创建公司
            this.actionStep = 3
          } else if (result) {
            this.EnterpriseInfo = result
            this.getSite(result.EnterpriseId, "").then(res => {
              // this.siteList = []///////
              if (this.siteList.length > 0) {//已经建过工厂了
                if (this.$store.state.defaultSiteId) {
                  let obj = this.siteList.find(a => {
                    return a.SiteId == this.$store.state.defaultSiteId
                  })
                  if (obj) {
                    this.$router.push({ name: 'home', params: { login: true } })
                  } else {
                    this.actionStep = 6
                  }
                } else if (this.siteList.length == 1) {
                  this.$store.commit("setDefaultSite", this.siteList[0])
                  this.$getLoginSuccessInfo().then(() => {
                    this.$router.push({ name: 'home', params: { login: true } })
                  }).catch(err => {
                    let str = this.resMessage(err.message);
                    this.$message.error(str);
                  })
                }
                else {
                  this.actionStep = 6
                }
              } else {//还未建过工厂
                if (this.formData.username != this.$store.state.accountCodeAdmin) {//非管理员
                  this.actionStep = 5
                } else {
                  this.formData4.EnterpriseId = result.EnterpriseId
                  this.actionStep = 4
                  this.actionAdmin = 2
                }
              }

            })
          }
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    //获取工厂信息
    getSite(EnterpriseId, EnterpriseCode) {
      var sortFilter = {};
      var filters = [];

      sortFilter.FilterConditions = filters;
      // if (EnterpriseId) {
      //   filters.push({
      //     FieldName: 'EnterpriseId',
      //     FieldValues: [EnterpriseId],
      //     Operator: 'equals'
      //   });
      // }
      // if (EnterpriseCode) {
      //   filters.push({
      //     FieldName: 'EnterpriseCode',
      //     FieldValues: [EnterpriseCode],
      //     Operator: 'equals'
      //   });
      // }
      return new Promise(resolve => {
        this.$http
          .post('/api/FactoryModel/GetSiteList', JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection
              this.siteList = result
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
      })

    },
    //保存企业
    submitEnterprise() {
      this.$refs.login3.validate(valid => {
        if (valid) {
          // if (this.submitUrl != "") {
          this.formData3.EnterpriseLogo = this.submitUrl
          // }
          this.formData3.EnterpriseCode = this.formData3.EnterpriseName
          this.formData3.EnterpriseSlogan = this.formData3.EnterpriseSlogan ? this.formData3.EnterpriseSlogan : ""
          this.getDownloadFile(this.formData3.EnterpriseId).then(resfile => {

            this.$http.post("/api/FactoryModel/SetEnterprise", JSON.stringify(this.formData3)).then(res => {
              if (res.status == 200) {
                this.uploadLicenseFile(resfile, this.formData3.EnterpriseId).then(res1 => {
                  this.$message.success(this.$t('UI.保存成功'))
                  this.$store.dispatch("getLicense").then(() => {
                    this.$http.get("/api/FactoryModel/GetEnterprise").then(res => {
                      if (res.status == 200) {
                        let result = JSON.parse(res.data)
                        this.EnterpriseInfo = result
                        //EMS版本建完企业同步建工厂
                        if (this.$store.state.currentProductEdition == 4) {
                          let formData = {
                            EnterpriseId: this.EnterpriseInfo.EnterpriseId,
                            SiteCode: this.EnterpriseInfo.EnterpriseCode,
                            SiteName: this.EnterpriseInfo.EnterpriseName,
                            Memo: ""
                          }
                          this.$http.post("/api/FactoryModel/CreateSite", JSON.stringify(formData)).then(res => {
                            if (res.status == 200) {
                              this.getSite(this.EnterpriseInfo.EnterpriseId).then(res => {
                                this.actionStep = 6
                              })
                            } else {
                              doc.$message.error(doc.resMessage(res));
                            }
                          });
                        } else {
                          this.getSite(this.EnterpriseInfo.EnterpriseId).then(res => {
                            this.actionStep = 4
                            this.actionAdmin = 1
                          })
                        }
                      }
                    })
                  }).catch(res => {
                    if (res && Array.isArray(res)) {
                      if (res[0] && res[0] == 0) {
                        let str = this.resMessage(res[0]);
                        this.$message.error(str);
                      } else if (res[0] && res[0] == 1) {
                        this.LicenseMessage = res[1] ? res[1] : this.$t('UI.授权不存在，是否下载授权并上传')
                        this.getEnterPrise(1)
                      }
                    } else if (res) {
                      let str = this.resMessage(res);
                      this.$message.error(str);
                    }
                  })
                })

              } else {
                let str = this.resMessage(res);
                this.$message.error(str);
              }
            })
          }).catch(err => {
            this.$message.error(err);
          })

        }
      });
    },
    addSite() {
      this.actionAdmin = 2
      this.formData4 = {
        EnterpriseId: this.EnterpriseInfo.EnterpriseId
      }
    },
    //保存工厂
    submitSite() {
      this.$refs.login4.validate(valid => {
        if (valid) {
          this.$http.post("/api/FactoryModel/CreateSite", JSON.stringify(this.formData4)).then(res => {
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.getSite("", this.formData3.EnterpriseCode)
              this.actionAdmin = 1
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })

        }
      });

    },
    //选择工厂进入首页
    toSite(item) {
      this.$store.commit("setDefaultSite", item)
      this.$getLoginSuccessInfo().then(() => {
        this.$router.push({ name: 'home', params: { login: true } })
      }).catch(err => {
        let str = this.resMessage(err.message);
        this.$message.error(str);
      })
    },
    //没有设置密码的用户完善用户密码
    saveForm2() {
      this.$refs.form2.validate(valid => {
        if (valid) {
          if (this.formData2.password != this.formData2.repeatPassword) {
            this.$message.warning(this.$t('UI.两次密码输入不一致'));
            return;
          }
          //调接口
          this.dialogVisible = false;
          this.$message.success(this.$t('UI.登录成功'));
        }
      });
    },
    forget() {
      this.$message.warning(this.$t('UI.请联系系统管理员'));
    },
    //手机号码登录
    mobileLogin() {
      this.showMobile = true;
    },
    //账号密码登录
    accountLogin() {
      this.showMobile = false;
    },
    //登录方式切换
    tabClick(param) {
      this.activeTab = param;
      if (param == "mobile") {
        this.showMobile = true
      } else {
        this.showMobile = false
      }
      if (param == "scan") {
        this.getQRCode();
      } else {
        if (this.MyMar != null) {
          clearInterval(this.MyMar);
          this.MyMar = null;
        }
      }
    },
    getQRCode() {
      this.uuid = this.guid();
      this.$httpCloud
        .get("/api/ScanInformation/CreateGUId?scanInformationGUId=" + this.uuid)
        .then(res => {
          if (res.status == 200) {
            this.showRefresh = false;
            this.showError = false;
            let qrcodeObj = this.$refs.qrcode;
            $(qrcodeObj).html("");
            new QRCode(qrcodeObj, {
              text: this.uuid, // 二维码内容
              width: 200,
              height: 200,
              colorDark: "#333333", // 二维码颜色
              colorLight: "#ffffff", // 二维码背景色
              correctLevel: QRCode.CorrectLevel.L // 容错率，L/M/H
            });
            this.MyMar = setInterval(this.Marquee, 1000);
            setTimeout(() => {
              clearInterval(this.MyMar);
              this.uuid = "";
              this.MyMar = null;
              this.showRefresh = true;
            }, 120000);
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(err => {
          this.loading = false;
        });
    },
    refreshQRCode() {
      this.getQRCode();
    },
    Marquee() {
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

    // /获取所有点位值
    getAllTag() {
      // var url = "/api/Iot/GetNewestTags";
      // this.$httpSignal.post(url).then(res => {
      var url = "/api/DeviceTag/GetNewestTags";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.$store.commit("setTagValue", result)
          // result.forEach(item => {
          //   // if (item.Status == "Good") {
          //   this.allTagValueGoodObj[item.TagFullName] = item.TagValue
          //   this.allTagStatusGoodObj[item.TagFullName] = item.Status
          //   this.allTagTimeGoodObj[item.TagFullName] = item.Time
          //   // this.allTagValueGoodObj['Mqtt_QH.EBOX0056230507.A19'] = 12
          //   // } else {
          //   //   this.allTagValueGoodObj[item.TagFullName] = "-"
          //   //   this.allTagStatusGoodObj[item.TagFullName] = "-"
          //   //   this.allTagTimeGoodObj[item.TagFullName] = "-"
          //   // }
          // })
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },

    // start() {
    //   let doc = this

    //   if (!this.signalr) {
    //     return
    //   }
    //   try {
    //     if (this.signalr.connection.connectionState == 1) {//已经连接状态
    //       return
    //     }
    //     this.signalr.start().then(() => {
    //       this.StartRun()
    //       console.log(this.$t('UI.已连接'));
    //       this.signalr.onclose(async () => {
    //         console.log("onclose");

    //       })
    //     }).catch(e => {
    //       console.log(e)
    //       console.log(this.$t('UI.连接失败1'));
    //       this.restart()
    //     })
    //   } catch (err) {
    //     console.log(err)
    //     // store.commit("setStateOn", false);
    //     console.log(this.$t('UI.连接失败2'));
    //     this.restart()
    //   }
    // },
    // restart() {
    //   if (this.signalrStop) {
    //     return
    //   }
    //   console.log(this.$t('UI.重新连接..'))
    //   this.signalrBad()
    //   let doc = this
    //   if (timerS) {
    //     clearTimeout(timerS)
    //   }
    //   timerS = setTimeout(async () => { await doc.start() }, 3000)
    // },
    // //连接失败
    // signalrBad() {
    //   this.$store.commit("setTagValueBad",)
    // },
    // //连接signalr
    // StartRun() {
    //   let doc = this
    //   if (!doc.signalr) {//
    //     return
    //   }
    //   doc.signalr.off("DynamicTag");
    //   doc.signalr.on("DynamicTag", data => {
    //     // console.log("------------DynamicTag------------------")
    //     let jsonArr = JSON.parse(data)
    //     this.$store.commit("setTagValue", jsonArr)
    //   });
    // },
  }
};
</script>

<style scoped>
.login-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #e9eef4;
  /* background-image: url(../../assets/img/bg_06.jpg); */
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  font-size: 15px;
  text-align: center;
}
.ms-head {
  height: 46px;
  background: #fff;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}
.ms-title {
  width: 100%;
  height: 46px;
  line-height: 46px;
  text-align: left;
  font-size: 14px;
  font-weight: bold;
  color: #333;
  padding-left: 20px;
  box-sizing: border-box;
  /* border-bottom: 1px solid #ddd; */
}
.ms-title img {
  width: 40px;
  height: 40px;
  vertical-align: middle;
}
.logo {
  float: left;
  /* width: 35px; */
  margin-top: 8px;
  height: 30px;
  margin-right: 10px;
  /* background: #ffffff; */
  /* border-radius: 4px; */
}
.image-slot {
  height: 100%;
  display: flex;
}
.image-slot .el-image {
  height: 100%;
}

.ms-href {
  font-size: 14px;
  line-height: 46px;
  float: right;
  padding-right: 30px;
  cursor: pointer;
}
.ms-login-out {
  position: relative;
  max-width: 1260px;
  height: calc(100% - 46px);
  display: flex;
  align-items: center;
  margin: auto;
}
.login-back-img {
  position: absolute;
  top: 0;
  /* top: calc((100% - 529px) / 2); */
  left: 4%;
  /* width: 961px;
  height: 529px; */
  width: 50%;
  min-width: 800px;
  height: 100%;
  background-image: url(../../assets/img/bg_06.png);
  background-size: contain;
  background-repeat: no-repeat;
  background-position: left center;
}
.ms-login {
  position: relative;
  width: 470px;
  /* margin: -190px 0 0 -255px; */
  border-radius: 5px;
  background: #ffffff;
  border: 1px solid #e5e8ed;
  /* box-shadow: 1px 1px 10px rgba(0, 0, 0, 0.1); */
  overflow: hidden;
  left: 0;
  right: 0;
  margin: auto;
}
.ms-login2 {
  padding-top: 28px;
}
div::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 4px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 4px;
}
div::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: rgba(209, 209, 209, 0.4);
  border-radius: 6px;
}
div::-webkit-scrollbar-thumb:hover {
  /*滚动条里面小方块*/
  background: rgba(14, 13, 13, 0.2);
}
.ms-tab {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  height: 65px;
  border-bottom: 1px solid #e5e8ed;
}
.ms-tab-item {
  color: #999999;
  height: 100%;
  line-height: 65px;
  cursor: pointer;
}
.ms-tab-item-active {
  color: #333333;
  border-bottom: 3px solid var(--color-theme1);
}
.ms-login-title {
  font-size: 24px;
  color: #333333;
  padding-top: 30px;
  text-align: center;
}
.ms-content {
  padding: 30px 45px;
}
.ms-content2 >>> .el-form-item__label {
  height: 48px !important;
  line-height: 48px !important;
}
.ms-content2 >>> .el-form-item {
  margin-bottom: 18px !important;
}
.login-btn {
  text-align: center;
}
.login-btn button {
  width: 100%;
  height: 36px;
  margin-bottom: 10px;
  font-size: 16px;
  background-color: #414657 !important;
}
.login-tips {
  font-size: 12px;
  line-height: 30px;
  color: #89919b;
}
>>> .el-input__wrapper {
  height: 48px !important;
  line-height: 48px !important;
  border-radius: 4px !important;
  border: 1px solid #dcdfe6 !important;
  padding: 0 24px;
  box-shadow: none;
}
>>> .el-input__inner:not(.multi-select .el-input__inner) {
  height: 48px !important;
}
>>> .el-input__icon {
  height: 48px;
}
.el-form-item,
>>> .el-input__wrapper,
.el-input {
  width: 100% !important;
}
.el-form-item {
  margin-bottom: 28px;
}
.el-form-item:last-child {
  margin-bottom: 36px;
}
.registerDiv {
  margin-top: 15px;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}
.tips {
  font-size: 12px;
  color: #89919b;
  margin: 20px 0 10px 10px;
  margin-bottom: 10px;
}
.tips-password {
  font-size: 12px;
  color: #89919b;
  margin-bottom: 10px;
  display: flex;
  justify-content: right;
  align-items: center;
}
.tips-password >>> .el-checkbox {
  margin-right: 5px !important;
}
.tips span {
  color: #007aff;
}
>>> .el-checkbox__input.is-checked .el-checkbox__inner,
.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background-color: #6b7493;
  border-color: #6b7493;
}
>>> uni-checkbox .uni-checkbox-input {
  width: 14px;
  height: 14px;
  margin-right: 5px;
}

>>> uni-checkbox .uni-checkbox-input.uni-checkbox-input-checked:before {
  font-size: 15px;
}
.validateText >>> .el-input-group__append {
  padding: 0 0px;
}
.ms-scan-title {
  font-size: 14px;
  color: #333333;
  padding-top: 30px;
}
.ms-qrcode {
  width: 200px;
  height: 200px;
  margin: 30px auto 48px;
  position: relative;
}
.refresh {
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  text-align: center;
  background-color: rgb(0, 0, 0, 0.95);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.refresh-btn {
  cursor: pointer;
  padding: 10px 30px;
  background: var(--color-theme1);
  border-radius: 5px;
  width: 40px;
  margin: 10px auto;
}
.ms-footer {
  position: fixed;
  bottom: 0;
  width: 100%;
  height: 46px;
  line-height: 46px;
  text-align: left;
  background: #fff;
  color: #333;
  box-sizing: border-box;
}
.ms-p {
  font-size: 12px;
  padding-left: 30px;
}
.ms-p a {
  color: #333;
}
.ms-p-r {
  float: right;
  font-size: 12px;
  line-height: 46px;
  padding-right: 30px;
}
.ms-p-r span {
  color: #333;
  cursor: pointer;
}
.qrcode-icon {
  position: absolute;
  width: 40px;
  height: 40px;
  right: 9px;
  top: 9px;
  cursor: pointer;
}
.get-code {
  width: 120px;
  float: right;
  height: 46px;
  margin-top: 1px;
  line-height: 46px;
  font-size: 16px;
  color: #ffffff;
  background-color: #dc3040;
  border-radius: 2px;
  cursor: pointer;
}
.get-code-disabled {
  background-color: #e0717c;
  cursor: default;
}
>>> .el-upload {
  display: flex;
  justify-content: flex-start;
}
.lan-item:hover {
  color: var(--color-theme2);
}
.ip-input >>> .el-input__wrapper {
  height: 30px !important;
  line-height: 30px !important;
  margin-top: 13px;
  padding: 0 8px !important;
}
.ip-input
  >>> .el-input__wrapper
  .el-input__inner:not(.multi-select .el-input__inner) {
  height: 30px !important;
}

.upload-img {
  width: 110px;
}
.upload-img:hover .upload-delete {
  display: inline-flex;
}
.upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 110px;
  height: 110px;
  top: 1px;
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

.avatar-uploader >>> .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  height: 110px;
  display: flex;
  align-items: center;
}
.el-upload--text {
  width: 110px;
}
.avatar-uploader >>> .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 110px;
  height: 110px;
  line-height: 110px;
  text-align: center;
}

.avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
.text1 {
  font-size: 15px;
  line-height: 25px;
  text-align: left;
  padding-left: 20px;
}
.ms-login-title2 {
  text-align: left;
  padding-left: 20px;
  padding-top: 20px;
}
.text2-item {
  position: relative;
  cursor: pointer;
  text-align: left;
  width: calc(100% - 40px);
  margin: auto;
  font-size: 15px;
  line-height: 60px;
  border: 1px solid #dfdfdf;
  border-radius: 4px;
  box-sizing: border-box;
  padding-left: 20px;
  margin-top: 14px;
}
.text2-item .scutum-xiangyou {
  position: absolute;
  right: 20px;
  line-height: 60px;
}
.text2-item .scutum-tianjia1 {
  text-align: center;
  display: block;
}
.back-text {
  position: absolute;
  background-color: #fff;
  left: 0px;
  top: 0px;
  padding-top: 20px;
  padding-left: 20px;
  box-sizing: border-box;
  z-index: 1;
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
  text-align: left;
}
.back-text .scutumfont {
  font-size: 11px;
  margin-right: 6px;
  line-height: 20px;
}
</style>
