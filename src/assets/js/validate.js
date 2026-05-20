//正则验证手机号
export function regularMobile(val) {
  var reg = /^1\d{10}$/ //验证手机号
  return reg.test(val)
}

//验证功能权限
export function hasFunction(num) {
  let isExist=false
  var buttonpermsStr = this.$store.state.btns
  if (buttonpermsStr === undefined || buttonpermsStr == null || buttonpermsStr == '') {
    isExist=false
  } else {
    JSON.parse(buttonpermsStr).forEach(element => {
      //匹配缓存中的数据中有没有匹配的值
      if (element == num) {
        // 若在按钮中定义的权限字段能在后端返回的权限数组中能找到，则该按钮可显示
        isExist = true
      }
    })
  }
  return isExist
}
