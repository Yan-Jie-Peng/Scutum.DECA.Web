import i18n from '../../language/i18n.js'
import moment from 'moment'//导入文件 
import hex_md5 from "md5";
import store from '../../store'
import { services } from "@/utils/request";
import ModuleFunctionJson from "@/assets/js/ModuleFunction"
let instance = services();
//获取文件路径(传入接口返回的文件Attachment的对象)
export function getPathByFile(file) {
  if (!file) {
    return
  }
  let ServerPath = file.ServerPath
  if (!ServerPath) {
    return
  }
  let newPath = ""
  let FileName = file.ServerFileName ? file.ServerFileName : file.FileName
  let name = FileName + file.FileType
  if (ServerPath.indexOf(name) == -1 && FileName && file.FileType) {
    newPath = this.$getPathByServerPath(ServerPath) + name
  } else {
    newPath = this.$getPathByServerPath(ServerPath)
  }
  return newPath
}
//获取文件路径(传入接口返回的ServerPath)
export function getPathByServerPath(ServerPath) {
  if (!ServerPath) {
    return
  }
  return store.state.baseFileURL + ServerPath.replace("/Upload/Attachment", "Files")
}
//上传附件
export function uploadAttachment(file, source) {
  let _this = this;
  file = file.raw ? file.raw : file;
  var tempFormData = new FormData();
  tempFormData.append("file", file, file.name); //上传blob对象
  let guid = this.$guid();
  return new Promise((resolve, reject) => {
    let imgType = "jpg" //默认是jpg格式
    let imgTypeList = file.name.split(".")
    imgType = "." + imgTypeList[imgTypeList.length - 1]
    instance({
      url:
        "/api/Server/Upload",
      method: "post",
      data: tempFormData,
      processData: false, // 告诉axios不要去处理发送的数据(重要参数)
      headers: {
        "Content-Type": "multipart/form-data"
      }
    })
      .then(res => {
        if (res.status == 200) {
          let data = res.data.replace(/^\"|\"$/g, '');
          resolve(data)
        } else {
          reject()
        }
      })
      .catch(e => {
        reject()
      });
  })
}

export function getRandomCode(length) {//随机生成长度为length的字符串
  length = length ? length : 5
  var data = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z']
  var nums = ''
  for (var i = 0; i < length; i++) {
    var r = parseInt(Math.random() * 61)
    nums += data[r]
  }
  return nums
}
export function guid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
    c
  ) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
//table里面时间格式化
export function DateTimeFormat(row, column, cellValue, index) {
  let value = row[column.property];
  if (value != "undefined" && value != null && value.indexOf('0001') == -1) {
    var date = value.replace("T", " ");
    return moment(date).format("YYYY-MM-DD");
  }
}
//table里面日期时间格式化
export function DateTimeFormatHMS(row, column, cellValue, index) {
  let value = row[column.property];
  if (value != "undefined" && value != null && value.indexOf('0001') == -1) {
    var date = value.replace("T", " ");
    return moment(date).format("YYYY-MM-DD HH:mm:ss");
  }
}
//table里面日期时间格式化
export function DateTimeFormatHM(row, column, cellValue, index) {
  let value = row[column.property];
  if (value != "undefined" && value != null && value.indexOf('0001') == -1) {
    var date = value.replace("T", " ");
    return moment(date).format("YYYY-MM-DD HH:mm");
  }
}
//日期格式化YYYY-MM-DD
export function DateFormat(value) {
  return moment(value).format("YYYY-MM-DD");
}
//日期时间格式化YYYY-MM-DD HH:mm:ss
export function DateAndTimeFormat(value) {
  return moment(value).format("YYYY-MM-DD HH:mm:ss");
}
//删除
export function confirmMsg(callback) {
  this.$confirm(this.$t("UI.此操作将永久删除该记录，是否继续?"), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}

//同步
export function confirmERPSync(callback) {
  this.$confirm(i18n.global.t('UI.是否立即执行同步操作？同步过程中，不可以操作页面。'), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}
//审查
export function confirmCheckMsg(callback) {
  this.$confirm(this.$t("UI.确认审核?"), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}
//撤审
export function confirmUnCheckMsg(callback) {
  this.$confirm(this.$t("UI.确认撤销审核?"), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}
//完成
export function confirmCompleteMsg(callback) {
  this.$confirm(this.$t("UI.确认已完成?"), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}
//关闭
export function confirmCloseMsg(callback) {
  this.$confirm(this.$t("UI.关闭该单据，是否继续?"), this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.继续"),
    cancelButtonText: this.$t("UI.取消"),
    type: 'warning'
  }).then(() => {
    callback();
  }).catch(() => {
  });
}
// 带备注输入的确认（memo 可选）
export function confirmWithMemoMsg(message, callback) {
  this.$prompt(message, this.$t("UI.提示"), {
    confirmButtonText: this.$t("UI.确定"),
    cancelButtonText: this.$t("UI.取消"),
    inputPlaceholder: this.$t("UI.输入备注"),
    inputType: 'textarea',
  }).then(({ value }) => {
    callback(value || '');
  }).catch(() => {
  });
}
// 关闭单据（带备注）
export function confirmCloseWithMemoMsg(callback) {
  confirmWithMemoMsg.call(this, this.$t("UI.关闭该单据，是否继续?"), callback);
}
/**
 * 用于把用utf16编码的字符转换成实体字符，以供后台存储
 * @param  {string} str 将要转换的字符串，其中含有utf16字符将被自动检出
 * @return {string}     转换后的字符串，utf16字符将被转换成&#xxxx;形式的实体字符
 */
export function utf16toEntities(str) {
  var patt = /[\ud800-\udbff][\udc00-\udfff]/g // 检测utf16字符正则
  str = str.replace(patt, function (char) {
    var H, L, code
    if (char.length === 2) {
      H = char.charCodeAt(0) // 取出高位
      L = char.charCodeAt(1) // 取出低位
      code = (H - 0xd800) * 0x400 + 0x10000 + L - 0xdc00 // 转换算法
      return '&#' + code + ';'
    } else {
      return char
    }
  })
  return str
}
export function ProcessType(OrderProcess) {
  switch (parseInt(OrderProcess)) {
    case 100:
      return 'success'
      break;
    case 200:
      return 'primary'
      break;
    case 201:
      return 'unchecked'
      break;
    case 210:
      return 'warning'
      break;
    case 220:
      return 'suspended'
      break;
    case 221:
      return 'unsuspended'
      break;
    case 230:
      return 'stop'
      break;
    case 231:
      return 'warning'
      break;
    case 300:
      return 'danger'
      break;
    case 400:
      return 'info'
      break;
    case 410:
      return 'info'
      break;
  }
}

export function ProcessLabel(OrderProcess) {
  switch (parseInt(OrderProcess)) {
    case 100:
      return i18n.global.t('UI.创建')
      break;
    case 200:
      return i18n.global.t('UI.审核')
      break;
    case 201:
      return i18n.global.t('UI.撤审')
      break;
    case 210:
      return i18n.global.t('UI.执行')
      break;
    case 220:
      return i18n.global.t('UI.暂停')
      break;
    case 221:
      return i18n.global.t('UI.恢复')
      break;
    case 230:
      return i18n.global.t('UI.停止')
      break;
    case 240:
      return i18n.global.t('UI.调机')
      break;
    case 241:
      return i18n.global.t('UI.调机完成')
      break;
    case 250:
      return i18n.global.t('UI.清线')
      break;
    case 251:
      return i18n.global.t('UI.清线完成')
      break;
    case 231:
      return i18n.global.t('UI.再执行')
      break;
    case 300:
      return i18n.global.t('UI.完成')
      break;
    case 400:
      return i18n.global.t('UI.关闭')
      break;
    case 410:
      return i18n.global.t('UI.取消关闭')
      break;
  }
}
export function resMessage(message) {
  if (message) {
    if (message.msgContent) {
      return this.$t(message.msgContent)
    }
    else if (message.msgInnerContent) {
      return this.$t(message.msgInnerContent)
    }
    else if (message.exMsg || message.ExMsg) {
      return this.$t(message.exMsg || message.ExMsg)
    }
    else if (message.exInnerMsg || message.ExInnerMsg) {
      return this.$t(message.exInnerMsg || message.ExInnerMsg)
    }
    else {
      return this.$t(message)
    }
  } else {
    return ''
  }
}
const DATA_SCOPE_TYPE_AREA = 1
const DATA_ENTITY_ORDER = 0
const DATA_ENTITY_QUALITY = 1

function isAdminUser(store) {
  const userCode = store.state.UserCode || ''
  return userCode === store.state.accountCodeAdmin
    || userCode.toUpperCase() === store.state.accountCodeAdminUpper
}

export function getLoginSuccessInfo() {
  let doc = this
  return new Promise((resolve, reject) => {
    Promise.all([getPermission(), getSystemSetting(), getAcl(), getDataPermission()])
      .then(([]) => {
        resolve()
      }
      ).catch(e => {
        reject(e)
      })
    function getPermission() { //获取用户菜单
      return new Promise((resolve1, reject1) => {
        let url = doc.$store.state.UserCode.indexOf(doc.$store.state.accountCodeAdmin) > -1 ? "/api/SystemMgmt/GetNavItemList" : "/api/SystemMgmt/GetNavItemListByUserId?id=" + doc.$store.state.UserId + "&systemclient=Web"
        var sortFilter2 = {};
        sortFilter2.filterConditions = [];
        sortFilter2.filterConditions.push({ FieldName: "SystemClient", FieldValues: ["Web"], Operator: "Equals" });
        sortFilter2.filterConditions.push({ FieldName: 'NavItemType', FieldValues: ['100', '200'], Operator: 'Or' })
        sortFilter2.filterConditions.push({ FieldName: 'IsVisible', FieldValues: [true], Operator: 'Equals' })
        sortFilter2.sortConditions = [{ FieldName: "NavItemSN", Operator: "ASC" }];
        doc.$http.post(url, JSON.stringify(sortFilter2)).then(r1 => {
          if (r1.status == 200) {
            let result1 = doc.$store.state.UserCode.indexOf(doc.$store.state.accountCodeAdmin) > -1 ? r1.data.Collection : r1.data
            doc.$store.commit("setNav", JSON.stringify(result1));
            if (result1.length == 0) {
              reject1()
              doc.$alert(i18n.global.t('UI.当前账号没有任何菜单权限，请联系管理员添加菜单权限。'), i18n.global.t('UI.提示'), {
                cancelButtonText: i18n.global.t('UI.确定'),
              }).then(() => {
              }).catch(() => {
              });
              // doc.$router.push({ name: 'blankPage', params: { login: true } })
            } else {
              resolve1()
            }
          } else {
            reject1(r1)
          }
        }).catch(e => {
          reject1()
        })
      })
    }

    function getSystemSetting() {//系统设置项
      return new Promise((resolve1, reject1) => {
        resolve1()
        // doc.$http.post('/Api/SystemSetting/GetList', "{}").then(res => {
        //   if (res.status == 200) {
        //     let result = res.data.Collection
        //     let obj = {}
        //     result.forEach(item => {
        //       let value = item.KeyValue.toLowerCase() == "true" ? true : item.KeyValue.toLowerCase() == "false" ? false : item.KeyValue
        //       obj[item.KeyName] = value
        //     })
        //     doc.$store.commit("setSystemSetting", obj)
        //     resolve1()
        //   } else {
        //     reject1(res)
        //   }
        // })
      })

    }
    function getAcl() {//获取权限
      return new Promise((resolve1, reject1) => {
        doc.$http.get("/api/SystemMgmt/GetSystemFunctionPermission?visitorType=User&&visitorId=" + doc.$store.state.UserId).then(res => {
          if (res.status == 200) {
            let result = res.data
            let obj = {}
            result.forEach(item => {
              obj[item.SystemModuleCode + "." + item.SystemFunctionCode + "." + item.SystemRightCode] = true
            })
            doc.$store.commit("setAclPermission", obj)
            resolve1()
          } else {
            reject1(res)
          }
        }).catch(e => {
          reject1()
        })
      })

    }
    function getDataPermission() {
      return new Promise((resolve1, reject1) => {
        if (isAdminUser(doc.$store)) {
          doc.$store.commit('setDataAreaPermission', {
            orderMgmtAreaIds: [],
            qualityMgmtAreaIds: [],
          })
          resolve1()
          return
        }
        doc.$http.post('/api/SystemMgmt/GetDataPermissionByUserId?userId=' + doc.$store.state.UserId, '{}').then(res => {
          if (res.status == 200) {
            const rights = Array.isArray(res.data) ? res.data : []
            const areaRights = rights.filter(r => r.DataScopeType === DATA_SCOPE_TYPE_AREA)
            const orderMgmtAreaIds = [...new Set(
              areaRights
                .filter(r => r.DataEntityType === DATA_ENTITY_ORDER)
                .map(r => r.DataScopeId)
            )]
            const qualityMgmtAreaIds = [...new Set(
              areaRights
                .filter(r => r.DataEntityType === DATA_ENTITY_QUALITY)
                .map(r => r.DataScopeId)
            )]
            doc.$store.commit('setDataAreaPermission', {
              orderMgmtAreaIds,
              qualityMgmtAreaIds,
            })
            resolve1()
          } else {
            reject1(res)
          }
        }).catch(() => {
          reject1()
        })
      })
    }
  })
}
export function loginUser(username, password, needMd5) {//needMd5是否需要md5加密一下密码
  let md5Password = needMd5 ? hex_md5(password) : password
  return new Promise((resolve, reject) => {
    this.$http
      .get(
        "/api/SystemMgmt/Login",
        {
          userCode: username,
          passWord: md5Password
        },
        {
          Identifier: encodeURIComponent(username),
          Authorization: "Bearer"
        }
      )
      .then(res => {
        if (res.status == 200) {
          var info = res.data;
          //缓存数据
          this.$store.commit("setUserId", info.UserId);
          this.$store.commit("setUserCode", info.UserCode);
          this.$store.commit("setUserName", info.UserName);
          this.$store.commit("setRoleName", info.RoleName);
          this.$store.commit("setPassWord", md5Password);
          this.$store.commit("setToken", info.token);
          this.$store.commit("setAccountCode", info.AccountCode);

          let doc = this
          // doc.$store.dispatch("getLicense").then((res) => {
          if (doc.$store.state.defaultSiteId) {
            doc.$http.post("/api/FactoryModel/GetSiteList", "{}").then(res1 => {
              if (res1.status == 200) {
                let result = res1.data.Collection
                let obj = result.find(a => {//判断原来选的工厂是否还存在
                  return a.SiteId == doc.$store.state.defaultSiteId
                })
                if (obj) {
                  doc.$store.commit("setEnterpriseCode", obj.EnterpriseCode)
                  doc.$getLoginSuccessInfo().then(() => {
                    resolve()
                  }).catch(e => {
                    reject(e)
                  })
                } else {
                  resolve()
                }
              } else {
                reject(res1)
              }
            })
          } else {
            resolve()
          }
          // }).catch(err => {
          //   reject(err)
          // })



          // function getLicense() {
          //   return new Promise((resolve1, reject1) => {
          //     doc.$http.post("/api/server/getLicenseInfo").then(res0 => {
          //       if (res0.status == 200) {
          //         if (res0.data && res0.data.LicenseId) {
          //           resolve1()
          //         } else {
          //           doc.$router.replace("/LicenseImport")
          //         }
          //       } else {
          //         reject1(res0)
          //       }
          //     })

          //   })
          // }

        } else {
          reject(res)
        }
      })
      .catch(err => {
        reject()
      });
  })
}
export function To10(num) {//二进制转为十进制
  return parseInt(num, 2)
}
export function To2(num) {//十进制转为二进制
  return num.toString(2)
}
export function ToString4(num) {//数值转成4位数
  return String(num).padStart(4, '0');
}
/** 细码未命中时，可回退认的旧粗码（后端补客户库前过渡用；补齐后删除此表） */
const LEGACY_RIGHT_FALLBACK = {
  // Add: ['Edit'],
  // Delete: ['Edit'],
  // Import: ['Edit'],
  // Report: ['Edit', 'Audit'],
  // Close: ['Edit', 'Audit'],
  // Enable: ['Edit', 'Audit'],
  // UnEnable: ['Edit', 'Audit'],
  // Export: ['View', 'Audit'],
  // UnAudit: ['Audit'],
  // Release: ['Audit'],
  // UnRelease: ['Audit'],
  // Obsolete: ['Audit'],
  // Start: ['Audit', 'Exec'],
  // Complete: ['Audit', 'Exec'],
  // Submit: ['Audit'],
  // UnSubmit: ['Audit'],
  // Review: ['Audit'],
  // Judge: ['Audit'],
  // UnJudge: ['Audit'],
}

function resolveAclKeys(str) {
  const mapped = ModuleFunctionJson[str] || str
  const keys = [mapped]
  if (mapped !== str) keys.push(str)
  const parts = String(mapped).split('.')
  if (parts.length >= 3) {
    const right = parts[parts.length - 1]
    const prefix = parts.slice(0, -1).join('.') + '.'
    const legacy = LEGACY_RIGHT_FALLBACK[right] || []
    legacy.forEach(r => keys.push(prefix + r))
  }
  return keys
}

//根据acl权限，来判断操作按钮是否diabled
export function DisabledBtn(str) {
  // return false
  let AclPermission = store.state.AclPermission
  if (store.state.accountCodeAdmin == store.state.UserCode) {
    return false
  }
  if (!AclPermission) {
    return true
  }
  const keys = resolveAclKeys(str)
  for (let i = 0; i < keys.length; i++) {
    if (AclPermission[keys[i]]) {
      return false
    }
  }
  return true
}

//拖动表格列宽{ newWidth, oldWidth, column, event }
export function headerDragendUser(newWidth, oldWidth, column, event, headerSetting) {
  this.$refs[headerSetting].refreshDrag(newWidth, oldWidth, column, event)
}
//获取两个日期直接所有的日期
export function getDaysBetween(startDate, endDate) {
  let daysList = [];
  let SDate = moment(startDate);
  let EDate = moment(endDate);
  let xt;
  daysList.push(SDate.format("YYYY-MM-DD"));
  while (SDate.add(1, "days").isBefore(EDate)) { // 注意这里add方法处理后SDate对象已经改变。      
    daysList.push(SDate.format("YYYY-MM-DD"));
  }
  daysList.push(EDate.format("YYYY-MM-DD"));
  return daysList
}
//验证是数字(包含正负整数和小数)
export function isStrictNumber(str) {
  return /^-?\d+(\.\d+)?$/.test(str);
}