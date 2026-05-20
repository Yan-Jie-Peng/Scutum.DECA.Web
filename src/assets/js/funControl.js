import store from '../../store'
import http from '../../api/index.js'//ims
import router from "../../router";
import { createApp } from 'vue'
import App from '../../../src/App.vue'
const app = createApp(App)
let domArrs = []
router.beforeEach((to, from, next) => {
  domArrs = []
  next();
});
export default Vue => {
  /** 权限指令,对按钮权限的控制 **/
  Vue.directive('has', {
    mounted: function (el, binding) {
      let obj = { parent: el.parentNode, child: el, binding: binding, show: true }
      if (typeof binding.value == 'object') {
        //只要满足多个条件中的一个，就显示
        let flag = false
        for (let n in binding.value) {
          // 获取按钮权限
          if (app.config.globalProperties.$_has(binding.value[n])) {
            flag = true
          }
        }
        if (!flag) {
          //移除不匹配的按钮
          obj.show = false
          el.disabled = true
          // el.parentNode.removeChild(el)
        }
      } else {
        // 获取按钮权限
        if (!app.config.globalProperties.$_has(binding.value)) {
          //移除不匹配的按钮
          obj.show = false
          el.disabled = true
          // el.parentNode.removeChild(el)
        }
      }
      domArrs.push(obj)
    },

  })
  reloadBtns().then(res => {
    for (let i = 0; i < domArrs.length; i++) {
      let el = domArrs[i].child
      el.style.opacity = 1
      let binding = domArrs[i].binding
      if (typeof binding.value == 'object') {
        //只要满足多个条件中的一个，就显示
        let flag = false
        for (let n in binding.value) {
          // 获取按钮权限
          if (app.config.globalProperties.$_has(binding.value[n])) {
            flag = true
          }
        }
        if (!flag) {
          //移除不匹配的按钮
          if (domArrs[i].show) {
            el.parentNode.removeChild(el)
          }
        } else {
          if (!domArrs[i].show) {
            domArrs[i].parent.appendChild(el)
          }
        }
      } else {
        // 获取按钮权限
        if (!app.config.globalProperties.$_has(binding.value)) {
          //移除不匹配的按钮
          if (domArrs[i].show) {
            el.parentNode.removeChild(el)
          }
        } else {
          if (!domArrs[i].show) {
            domArrs[i].parent.appendChild(el)
          }
        }
      }
    }

  })

  app.config.globalProperties.$_has = function (value) {
    let isExist = true
    // 从浏览器缓存中获取权限数组
    var buttonpermsStr = store.state.btns
    if (buttonpermsStr === undefined || buttonpermsStr == null || buttonpermsStr == '') {
      return false
    } else {
      JSON.parse(buttonpermsStr).forEach(element => {
        //匹配缓存中的数据中有没有匹配的值
        if (element == value) {
          // 若在按钮中定义的权限字段能在后端返回的权限数组中能找到，则该按钮可显示
          isExist = true
        }
      })
    }
    return isExist
  }
  function reloadBtns() {
    return new Promise((resolve) => {
      setTimeout(function () {//加setTimeout是为了等所有的按钮都加到domArrs再执行
        if (!store.state.UserId && store.state.UserId != 0) {
          store.commit("setFun", "[]");
          resolve()
        } else {
          // http.get("/api/Acl/GetFunctionItem", {
          //   visitorId: store.state.UserId
          // }).then(res => {
          //   store.commit("setFun", JSON.parse(res.data));
          //   resolve()
          // })
        }
      }, 3000)
    })
  }
}
