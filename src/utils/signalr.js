import * as signalR from "@aspnet/signalr"
import bus from '../assets/js/bus'
let timerS = null
// import store from '../store'
// 先声明自己开发的插件对象 MyPlugin const MyPlugin={}
let signal;
if (window.global_config && window.global_config.VUE_APP_Signal) {
  signal = new signalR.HubConnectionBuilder()
    .withUrl(window.global_config.VUE_APP_Signal, {
      skipNegotiation: true,
      transport: signalR.HttpTransportType.WebSockets
    })
    .configureLogging(signalR.LogLevel.Information)
    .build()
  signal.keepAliveIntervalInMilliseconds = 12e4;
  signal.serverTimeoutInMilliseconds = 24e4;
}
// signal.keepAliveIntervalInMilliseconds = 3000;
// signal.serverTimeoutInMilliseconds = 24 * 60 * 60 * 1000;
// const signal = new signalR.HubConnectionBuilder()
//   .withUrl('http://192.168.124.25:64501/hub')
//   .build()

//  自动重连
async function start() {
  try {
    await signal.start().then(() => {
      console.log(i18n.global.t('UI.已连接'));

    }).catch(e => {
      console.log(i18n.global.t('UI.连接失败1'));
      restart()
    })
  } catch (err) {
    console.log(i18n.global.t('UI.连接失败2'));
    restart()
  }
}
// if (process.env.NODE_ENV != 'development') {
// start()
// }
// signal.onclose(async () => {
//   // store.commit("setStateOn", false);
//   console.log("onclose");
//   // if(router.currentRoute.value.path.indexOf('controlHome') > -1){
//   // await start()
//   // }
// })
function restart() {
  console.log(i18n.global.t('UI.重新连接..'))
  bus.$emit('signalrBad')
  let doc = this
  if (timerS) {
    clearTimeout(timerS)
  }
  timerS = setTimeout(async () => { await start() }, 3000)
}
export default signal
// export default {
//   install: function (Vue) {
//     // Vue.prototype.signalr = signal
//   }
// }
