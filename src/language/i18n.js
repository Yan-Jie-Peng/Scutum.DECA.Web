
import { createI18n } from 'vue-i18n'
import messages from './index.js'
const i18n = createI18n({
  legacy: true,
  globalInjection: true,
  locale: localStorage.lang || 'cn',
  messages
})
export default i18n