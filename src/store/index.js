
import bus from '../assets/js/bus'
import SM4 from "../assets/js/sm4.js"
import { createStore } from 'vuex'
import { dictionary } from '../../public/dictionary'
import routes from '../router'
import http from '../api/index.js'
import { ElMessage } from 'element-plus';
import { services } from "@/utils/request";
import { resMessage } from "../assets/js/public"
import moment from 'moment'//导入文件 
import i18n from '../language/i18n.js'
let timerLicense
export default createStore({
  state: {
    accountCodeAdminUpper: "ADMIN", //超级管理员的账号大写，拥有所有权限
    accountCodeAdmin: "admin", //超级管理员的账号，拥有所有权限
    accountPasswordAdmin: "000000", //超级管理员的密码
    HttpType: localStorage.getItem('HttpType') ? localStorage.getItem('HttpType') : "http",
    HttpIP: localStorage.getItem('HttpIP') ? localStorage.getItem('HttpIP') : "",
    HttpPort: localStorage.getItem('HttpPort') ? localStorage.getItem('HttpPort') : "",
    allTagValueGoodObj: {},//所有点位的值
    allTagStatusGoodObj: {},
    allTagTimeGoodObj: {},
    rememberPassword: localStorage.getItem('rememberPassword'),//记住密码
    autoLogin: localStorage.getItem('autoLogin'),//自动登录
    maxTableHeight: window.innerHeight - 176,
    OBSUrl: "https://ims-factory.obs.cn-east-3.myhuaweicloud.com/",
    OBSUrlCloud: "https://fd-cloud.obs.cn-east-3.myhuaweicloud.com/",
    keepAlive: [],
    baseURL: localStorage.getItem('baseURL') || (window.global_config && window.global_config.API_DOMAIN_URL) || "",
    baseFileURL: localStorage.getItem('baseURL') ? localStorage.getItem('baseURL') : "",
    // baseURL: process.env.NODE_ENV == "development" ? process.env.VUE_APP_IMS : window.global_config.API_DOMAIN_URL, //ims根域名
    // baseFileURL: process.env.NODE_ENV == "development" ? process.env.VUE_APP_IMS : window.global_config.API_DOMAIN_URL, //图片文件的前缀
    UserCodeCloud: localStorage.getItem('UserCodeCloud'),//cloud用户名（手机号）
    UserIDCloud: parseInt(localStorage.getItem('UserIDCloud')),//cloud
    UserNameCloud: localStorage.getItem('UserNameCloud'),//cloud
    tokenCloud: SM4.sm4JsDecrypt(localStorage.getItem('tokenCloud')),//cloud
    HeadPortraitCloud: localStorage.getItem('HeadPortraitCloud'),//cloud头像
    UserCode: localStorage.getItem('UserCode'),//IMS用户名（手机号）
    UserId: localStorage.getItem('UserId') ? parseInt(localStorage.getItem('UserId')) : "",//IMS
    UserName: localStorage.getItem('UserName'),//IMS
    AccountCode: localStorage.getItem('AccountCode'),//IMS数据库名
    token: localStorage.getItem('token'),//IMS
    password: SM4.sm4JsDecrypt(localStorage.getItem('password')),//IMS
    passWordOriginal: localStorage.getItem('passWordOriginal'),//原始的密码，没有md5加密的
    btns: localStorage.getItem('btns'),//IMS按钮权限
    RoleName: localStorage.getItem('RoleName'),//ims角色名
    HeadPortrait: localStorage.getItem('HeadPortrait'),//ims头像
    navigation: localStorage.getItem('navigation'),//ims菜单
    // TenantId: parseInt(localStorage.getItem('TenantId')),//ims TenantId：
    TenantId: 76,
    enum: localStorage.getItem('enum'),
    ProductionLineClass: localStorage.getItem('ProductionLineClass') ? localStorage.getItem('ProductionLineClass') : "",//产线class (PL0001)
    ProductionLineTypeName: localStorage.getItem('ProductionLineTypeName') ? localStorage.getItem('ProductionLineTypeName') : "",//产线class(虚拟)
    ProductMode: localStorage.getItem('ProductMode'),//标准版1，专业版2
    prefix: '/', //文件前缀 本地测试的时候可以改成服务器地址
    showTips: true,//显示上面的说明文字,
    YellowPage: localStorage.getItem('YellowPage'),//超级黄页的值，是否有超级黄页
    downloadUrl: "https://ims-factory.obs.cn-east-3.myhuaweicloud.com/Template",
    EditTemplate: localStorage.getItem('EditTemplate'),
    ReportSourceList: [{ name: '测试数据源', value: "/api/ReportTemplate/PrintDataTestlist" },],
    ERPSyncLoading: 'UI.同步中，请耐心等待...',
    leftType: "IIOT",//左侧菜单分类 IIOT  MES
    navType: localStorage.getItem('navType'),//菜单路由所属的大类
    SystemSettingArgs: localStorage.getItem('SystemSettingArgs') ? JSON.parse(localStorage.getItem('SystemSettingArgs')) : {},//系统设置项
    AclPermission: localStorage.getItem('AclPermission') ? JSON.parse(localStorage.getItem('AclPermission')) : "",//功能权限
    orderMgmtAreaIds: localStorage.getItem('OrderMgmtAreaIds') ? JSON.parse(localStorage.getItem('OrderMgmtAreaIds')) : [],//生产数据域区域权限
    qualityMgmtAreaIds: localStorage.getItem('QualityMgmtAreaIds') ? JSON.parse(localStorage.getItem('QualityMgmtAreaIds')) : [],//质量数据域区域权限
    EnterpriseCode: localStorage.getItem('EnterpriseCode') ? localStorage.getItem('EnterpriseCode') : "",
    statusFamenList: dictionary.statusFamenList,//组态-阀门状态的下拉
    statusList: dictionary.statusList,//组态-状态的下拉
    modeList: dictionary.modeList,//组态-模式的下拉
    interactiveList: dictionary.interactiveList,////组态动作-交互
    errorCodeList: dictionary.errorCodeList,////任务异常信息
    msgTypeList: dictionary.msgTypeList,
    defaultSiteId: localStorage.getItem('WebDefaultSiteId') ? localStorage.getItem('WebDefaultSiteId') : "", //默认已经进入的工厂ID
    defaultSiteName: localStorage.getItem('WebDefaultSiteName') ? localStorage.getItem('WebDefaultSiteName') : "",
    defaultSiteCode: localStorage.getItem('WebDefaultSiteCode') ? localStorage.getItem('WebDefaultSiteCode') : "",
    currentProductEdition: localStorage.getItem('currentProductEdition') ? localStorage.getItem('currentProductEdition') : "",//当前用户的版本 //1 ESS ;2 STD; 3 Pro ;4 EMS
    baseCloudURL: "https://api.scutum.cloud",
  },
  // 只有 mutations 可以更新 state
  // 但 mutations 必须是同步方法，如果是异步使用 actions
  mutations: {
    //点位值
    setTagValue(state, data) {
      let allTagValueGoodObj = state.allTagValueGoodObj
      let allTagStatusGoodObj = state.allTagStatusGoodObj
      let allTagTimeGoodObj = state.allTagTimeGoodObj
      data.forEach(item => {
        // if (item.Status == "Good") {
        allTagValueGoodObj[item.TagFullName] = item.RealtimeValue
        allTagStatusGoodObj[item.TagFullName] = item.Status
        allTagTimeGoodObj[item.TagFullName] = item.Time
        // this.allTagValueGoodObj['Mqtt_QH.EBOX0056230507.A19'] = 12
        // } else {
        //   this.allTagValueGoodObj[item.TagFullName] = "-"
        //   this.allTagStatusGoodObj[item.TagFullName] = "-"
        //   this.allTagTimeGoodObj[item.TagFullName] = "-"
        // }
      })
      state.allTagValueGoodObj = allTagValueGoodObj
      state.allTagStatusGoodObj = allTagStatusGoodObj
      state.allTagTimeGoodObj = allTagTimeGoodObj
    },
    //连接signalr失败
    setTagValueBad(state) {
      for (let n in state.allTagValueGoodObj) {
        state.allTagValueGoodObj[n] = "-"
      }
      for (let n in state.allTagStatusGoodObj) {
        state.allTagStatusGoodObj[n] = "-"
      }
      for (let n in state.allTagTimeGoodObj) {
        state.allTagTimeGoodObj[n] = "-"
      }
    },
    setHttpType(state, data) {
      localStorage.setItem('HttpType', data)
      state.HttpType = data
    },
    setHttpIP(state, data) {
      localStorage.setItem('HttpIP', data)
      state.HttpIP = data
    },
    setHttpPort(state, data) {
      localStorage.setItem('HttpPort', data)
      state.HttpPort = data
    },
    setBaseURL(state, data) {
      localStorage.setItem('baseURL', data)
      state.baseURL = data
      localStorage.setItem('baseFileURL', data)
      state.baseFileURL = data
      services().defaults.baseURL = data
    },
    //记住密码
    setRememberPassword(state, data) {
      localStorage.setItem('rememberPassword', data)
      state.rememberPassword = data
    },
    //自动登录
    setAutoLogin(state, data) {
      localStorage.setItem('autoLogin', data)
      state.autoLogin = data
    },
    setPassWordOriginal(state, data) {
      localStorage.setItem('passWordOriginal', data)
      state.passWordOriginal = data
    },
    //点击左侧菜单大分类
    setLeftType(state, data) {
      state.leftType = data
      bus.$emit("setLeftType", data)
    },
    setMaxTableHeight(state, data) {
      state.maxTableHeight = data
    },
    ADD_KEEP_ALIVE: (state, keepAlive) => {
      state.keepAlive = Array.from(new Set(state.keepAlive.concat(keepAlive)))
    },
    DUE_KEEP_ALIVE: (state, keepAlive) => {
      bus.$on('tags', msg => {
        for (let i = 0; i < msg.length; i++) {
          if (keepAlive.indexOf(msg[i].name) >= 0) {
            msg.splice(i, 1)
          }
        }
      })
    },
    setEditTemplate(state, data) {
      localStorage.setItem('EditTemplate', data)
      state.EditTemplate = data
    },
    setYellowPage(state, data) {
      localStorage.setItem('YellowPage', data)
      state.YellowPage = data
    },
    setUserId(state, data) {
      localStorage.setItem('UserId', data)
      state.UserId = data
    },
    setUserCode(state, data) {
      localStorage.setItem('UserCode', data)
      state.UserCode = data
    },
    setUserName(state, data) {
      localStorage.setItem('UserName', data)
      state.UserName = data
    },
    setRoleName(state, data) {
      localStorage.setItem('RoleName', data)
      state.RoleName = data
    },
    setToken(state, data) {
      localStorage.setItem('token', data)
      state.token = data
    },
    setPassWord(state, data) {
      localStorage.setItem('password', SM4.sm4JsEncrypt(data))
      state.password = data
    },
    setHeadPortrait(state, data) {
      localStorage.setItem('HeadPortrait', data)
      state.HeadPortrait = data
    },
    setEnum(state, data) {
      localStorage.setItem('enum', data)
      state.enum = data
    },
    setAccountCode(state, data) {
      localStorage.setItem('AccountCode', data)
      state.AccountCode = data
    },
    //菜单权限
    setNav(state, data) {
      let data0 = JSON.parse(data)
      // if (state.ProductMode == 1) {//标准版的，不开放工艺路线菜单
      //   data0 = data0.filter(a => {
      //     return a.NavItemAddress != 'ProcessFlow' && a.NavItemAddress != 'ProcessFlowSet'
      //   })
      // }
      localStorage.setItem('navigation', JSON.stringify(data0))
      state.navigation = JSON.stringify(data0)
      let NavTypeObj = {}
      data0.forEach(item => {
        if (item.NavItemAddress) {
          NavTypeObj[item.NavItemAddress] = item.NavigationItemType
        }
      })
      localStorage.setItem('navType', JSON.stringify(NavTypeObj))
      state.navType = JSON.stringify(NavTypeObj)

    },
    //按钮权限
    setFun(state, data) {
      localStorage.setItem('btns', data)
      state.btns = data
    },
    //TenantId
    setTenantId(state, data) {
      // localStorage.setItem('TenantId', data)
      // state.TenantId = data
    },


    setUserIDCloud(state, data) {
      localStorage.setItem('UserIDCloud', data)
      state.UserIDCloud = data
    },
    setUserCodeCloud(state, data) {
      localStorage.setItem('UserCodeCloud', data)
      state.UserCodeCloud = data
    },
    setUserNameCloud(state, data) {
      localStorage.setItem('UserNameCloud', data)
      state.UserNameCloud = data
    },
    setTokenCloud(state, data) {
      localStorage.setItem('tokenCloud', SM4.sm4JsEncrypt(data))
      state.tokenCloud = data
    },
    setHeadPortraitCloud(state, data) {
      localStorage.setItem('HeadPortraitCloud', data)
      state.HeadPortraitCloud = data
    },

    setShowTips(state, data) {
      state.showTips = data
    },
    setProductionLineClass(state, data) {
      localStorage.setItem('ProductionLineClass', data)
      state.ProductionLineClass = data
    },
    setProductionLineTypeName(state, data) {
      localStorage.setItem('ProductionLineTypeName', data)
      state.ProductionLineTypeName = data
    },
    setProductMode(state, data) {
      localStorage.setItem('ProductMode', data)
      state.ProductMode = data
    },
    //系统设置项
    setSystemSetting(state, data) {
      localStorage.setItem('SystemSettingArgs', JSON.stringify(data))
      state.SystemSettingArgs = data
    },
    //功能权限
    setAclPermission(state, data) {
      localStorage.setItem('AclPermission', JSON.stringify(data))
      state.AclPermission = data
    },
    //数据域区域权限
    setDataAreaPermission(state, data) {
      const orderMgmtAreaIds = data?.orderMgmtAreaIds || []
      const qualityMgmtAreaIds = data?.qualityMgmtAreaIds || []
      localStorage.setItem('OrderMgmtAreaIds', JSON.stringify(orderMgmtAreaIds))
      localStorage.setItem('QualityMgmtAreaIds', JSON.stringify(qualityMgmtAreaIds))
      state.orderMgmtAreaIds = orderMgmtAreaIds
      state.qualityMgmtAreaIds = qualityMgmtAreaIds
    },
    setEnterpriseCode(state, data) {
      localStorage.setItem('EnterpriseCode', data)
      state.EnterpriseCode = data
    },
    //默认进入的工厂
    setDefaultSite(state, data) {
      if (data) {
        state.defaultSiteName = data['SiteName']
        localStorage.setItem("WebDefaultSiteName", data['SiteName'])
        state.defaultSiteId = data['SiteId']
        localStorage.setItem("WebDefaultSiteId", data['SiteId'])
        state.defaultSiteCode = data['SiteCode']
        localStorage.setItem("WebDefaultSiteCode", data['SiteCode'])
      } else {
        state.defaultSiteName = ""
        localStorage.removeItem("WebDefaultSiteName")
        state.defaultSiteId = ""
        localStorage.removeItem("WebDefaultSiteId")
        state.defaultSiteCode = ""
        localStorage.removeItem("WebDefaultSiteCode")
      }
    },
    //退出登录
    loginOut(state) {
      localStorage.setItem('currentProductEdition', "")
      state.currentProductEdition = ""
      // localStorage.setItem('defaultSiteName', "")
      // state.defaultSiteName = ""
      // localStorage.setItem('defaultSiteId', "")
      // state.defaultSiteId = ""
      // localStorage.setItem('defaultSiteCode', "")
      // state.defaultSiteCode = ""
      localStorage.setItem('AclPermission', "")
      state.AclPermission = ""
      localStorage.setItem('OrderMgmtAreaIds', '[]')
      localStorage.setItem('QualityMgmtAreaIds', '[]')
      state.orderMgmtAreaIds = []
      state.qualityMgmtAreaIds = []
      localStorage.setItem('UserId', "")
      state.UserId = ""
      localStorage.setItem('RoleName', "")
      state.RoleName = ""
      localStorage.setItem('token', "")
      state.token = ""
      localStorage.setItem('HeadPortrait', "")
      state.HeadPortrait = ""
      localStorage.setItem('navigation', "")
      state.navigation = ""

      localStorage.setItem('navType', "")
      state.navType = ""
      localStorage.setItem('btns', "")
      state.btns = ""

      localStorage.setItem('password', "")
      state.password = ""
      localStorage.setItem('UserIDCloud', "")
      state.UserIDCloud = ""
      localStorage.setItem('UserNameCloud', "")
      state.UserNameCloud = ""
      localStorage.setItem('UserCodeCloud', "")
      state.UserCodeCloud = ""
      localStorage.setItem('tokenCloud', "")
      state.tokenCloud = ""
      localStorage.setItem('ProductionLineClass', "")
      state.ProductionLineClass = ""
      localStorage.setItem('ProductionLineTypeName', "")
      state.ProductionLineTypeName = ""
      localStorage.setItem('ProductMode', "")
      state.ProductMode = ""
      localStorage.setItem('passWordOriginal', "")
      state.passWordOriginal = ""
      localStorage.setItem('UserName', "")
      state.UserName = ""
      localStorage.setItem('UserCode', "")
      state.UserCode = ""
      localStorage.setItem('rememberPassword', "")
      state.rememberPassword = ""
      localStorage.setItem('autoLogin', "")
      state.autoLogin = ""

    }
  },
  actions: {
    // actions 异步获取数据后调用 mutations 更新 state
    // updateUserInfo(context) {
    // axios.get("/api/getUserInfo")
    //     .then(res => {
    //         context.commit('setUserId', res.data);
    //     });
    // },

    timerGetLicense(context) { //定时检查权限
      if (timerLicense) {
        clearTimeout(timerLicense)
      }
      timerLicense = setTimeout(() => {
        context.dispatch("getLicense").then((res) => { }).catch(err => {
          ElMessage.error(err[1] ? err[1] : err)
          context.commit('loginOut');
          routes.replace("/login")
        })
      }, 12 * 60 * 60 * 1000) //每隔12小时获取授权  12 * 60 * 60 * 1000
    },
    //获取授权
    getLicense(context) {
      if (timerLicense) {
        clearTimeout(timerLicense)
      }
      return new Promise((resolve, reject) => {
        let url = '/api/server/getLicenseInfo'
        http.post(url)
          .then(res => {
            if (res.status == 200) {
              let result = res.data
              if (result) {
                localStorage.setItem('currentProductEdition', result.ProductEditionId)
                context.state.currentProductEdition = result.ProductEditionId
              } else {
                localStorage.setItem('currentProductEdition', "")
                context.state.currentProductEdition = ""
              }
              if (result.ExpirationDate) {
                let ExpirationDate = moment(result.ExpirationDate).format("YYYY-MM-DD")
                let today = moment().format("YYYY-MM-DD")
                if (moment(today).isAfter(moment(ExpirationDate))) { //授权过期
                  reject([1, i18n.global.t('UI.授权到期，是否下载授权并上传')])
                } else {
                  resolve(true)
                  context.dispatch("timerGetLicense")
                }
              } else {
                reject([1, i18n.global.t('UI.授权到期，是否下载授权并上传')]) //授权过期
              }
            } else {
              reject([1, i18n.global.t('UI.没有授权，是否下载授权并上传')])
            }
          })
          .catch(err => {
            reject([0, i18n.global.t('UI.访问地址连接失败，请检查')])
          });
      })

    },
  },
  modules: {},
})
