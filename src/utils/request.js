import axios from 'axios'
import store from '../store'
import router from '../router'
import { ElMessage } from 'element-plus';
let message_401 = 0
const CLOUD_API_HOST = 'api.scutum.cloud'

function isCloudApi(config) {
  const url = config.url || ''
  return url.includes(CLOUD_API_HOST)
}

const PRODUCTION_AREA_API_PREFIXES = [
  '/api/OrderMgmt/',
  '/api/Aps/',
  '/api/FactoryModel/',
]

function isAdminUser() {
  const userCode = store.state.UserCode || ''
  return userCode === store.state.accountCodeAdmin
    || userCode.toUpperCase() === store.state.accountCodeAdminUpper
}

function shouldAttachProductionAreaHeader(url = '') {
  return PRODUCTION_AREA_API_PREFIXES.some(prefix => url.includes(prefix))
}

function buildAreaHeader(areaIds = []) {
  const ids = areaIds.filter(id => id > 0)
  return ids.length > 0 ? ids.join(',') : '0'
}

// 本地 MES 接口：后端信封字段改为 PascalCase，统一转回页面沿用的 camelCase
function normalizeApiBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body
  }
  if ('Status' in body || 'Data' in body || 'Code' in body) {
    return {
      status: body.Status,
      data: body.Data,
      code: body.Code,
      exCode: body.ExCode,
      exMsg: body.ExMsg,
      exInnerMsg: body.ExInnerMsg,
    }
  }
  return body
}

// 优先使用用户登录时保存的地址，无则读取config.js默认配置
const defaultBaseURL = (window.global_config && window.global_config.API_DOMAIN_URL) || ''
const service = axios.create({
  baseURL: localStorage.getItem('baseURL') || defaultBaseURL, //根域名
})
// IMS
service.defaults.timeout = 300000//超时时间
// 设置 post、put 默认 Content-Type
service.defaults.headers.post['Content-Type'] = 'application/json'
service.defaults.headers.put['Content-Type'] = 'application/json'
service.interceptors.request.use(
  config => {
    let User = store.state.UserId
    let Site = store.state.defaultSiteId
    let token = store.state.token
    let lang = localStorage.getItem("lang") == 'zh' ? "zh-CN" : localStorage.getItem("lang") == "en" ? "en" : "zh-CN"
    let obj1 = {
      User: User, // 加请求头
      Site: Site,
      Authorization: 'Bearer ' + token,
      "Accept-Language": lang
    }
    const requestUrl = config.url || ''
    if (!isCloudApi(config) && !isAdminUser() && shouldAttachProductionAreaHeader(requestUrl)) {
      obj1.Area = buildAreaHeader(store.state.orderMgmtAreaIds)
    }
    config.headers = Object.assign({}, obj1, config.headers)
    // config.headers.Authorization = 'Bearer ' + token
    if (config.method === 'post' || config.method === 'put') {
      // post、put 提交时，将对象转换为string
      // config.data = JSON.stringify(config.data)
    } else if (config.method === 'get') {
      // 给GET 请求后追加时间戳， 解决IE GET 请求缓存问题
      let symbol = config.url.indexOf('?') >= 0 ? '&' : '?'
      config.url += symbol + 't_=' + Date.now()
    }
    return config
  },
  error => {
    console.log(error)
    return Promise.reject()
  }
)

service.interceptors.response.use(
  response => {
    if (response.headers && response.headers.authorization) {//生成新的token//////
      let token = response.headers.authorization
      service.defaults.headers['Authorization'] = 'Bearer ' + token,
        store.commit("setToken", token);
    }
    if (response.status === 200) {
      const body = response.data
      if (isCloudApi(response.config)) {
        return body
      }
      return normalizeApiBody(body)
    } else if (response.status === 403) {
      router.replace({
        path: '/403',
      })
    } else {
      ElMessage({
        message: '请求出错',
        type: 'error',
      })
      Promise.reject()
    }
  },
  error => {
    if (error.toString().indexOf('timeout of') >= 0) {
      ElMessage({
        message: '请求超时',
        type: 'error',
      })
    } else if (error.toString().indexOf('401') >= 0) {
      //401 Unauthorized
      if (message_401 == 0) {
        message_401 = message_401 + 1
        ElMessage({
          message: '登录失效，请重新登录',
          type: 'error',
        })
      }
      router.replace('/login')
    } else {
      console.log(error)
      ElMessage({
        message: '请求出错',
        type: 'error',
      })
    }
    return Promise.reject()
  }
)

export function services() {
  return service
}
