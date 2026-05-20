 
import SmCrypto from 'sm-crypto'
// const SM4_KEY = 'h1xwperkljrtdad8xoclvoev7wudmbdl'
const SM4_KEY='TOfOk0tsMxMWNvRwAYP5Yh1Mj3OoonCx'
 /**
 * SM4加密
 * */
let sm4JsEncrypt = content => {
    if (!content || content === null) return null
    const sm4 = SmCrypto.sm4
    return sm4.encrypt(content, SM4_KEY)
  }

  /**
   * SM4解密
   * */
let sm4JsDecrypt = content => {
  if (!content || content === null) {
    return null
  } else {
    let str="";
    const sm4 = SmCrypto.sm4
    try {
      str=sm4.decrypt(content, SM4_KEY)
    } catch (err) {
      console.log(err)
    }
    return str
  }
}
let SM4= {
  sm4JsEncrypt,
  sm4JsDecrypt
}
export default SM4