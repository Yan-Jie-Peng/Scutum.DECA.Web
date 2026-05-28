import routes from './router'
import { createRouter, createWebHashHistory } from 'vue-router'
import i18n from '../language/i18n.js'
import store from '../store'

import ModuleFunctionJson from "@/assets/js/ModuleFunction"

/** meta.title 存 'UI.xxx' 键，在此翻译 */
export function resolveRouteTitle(title) {
  if (title && typeof title === 'string' && title.startsWith('UI.')) {
    return i18n.global.t(title)
  }
  return title
}

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  let arr = store.state.navigation ? JSON.parse(store.state.navigation) : []
  let bool = true //此处没有做路由权限。如果做路由权限,bool由当前登录用户的所有菜单权限匹配当前路由来决定true还是false
  // arr.forEach(item => {
  //   let value = ModuleFunctionJson[item.SystemModule + ".View"]
  //   let AclPermission = store.state.AclPermission
  //   if (store.state.EnterpriseCode == "QianHong") {
  //     bool = true
  //   } else if (AclPermission[value] && to.path == item.NavItemAddress) {
  //     bool = true
  //   }
  // })
  if (to.meta.showTitle && to.meta.title) {
    document.title = resolveRouteTitle(to.meta.title)
  }
  if (arr.length == 0 && !to.meta.noRequireAuth) {
    next({ path: '/blankPage' }) //没有菜单权限
  } else if (bool || to.meta.noRequireAuth) {
    next()
  } else {
    next({ path: '/403' }) //没有权限，进入403页面
    // next()
  }
})
router.afterEach((to, from) => {
})

export default router;