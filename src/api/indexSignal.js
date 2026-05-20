import { serviceSignals } from '../utils/request'
let instance = serviceSignals()

export default {
  get(url, params, headers, timeout) {
    let options = {}
    if (params) {
      options.params = params
    }
    if (headers) {
      options.headers = headers
    }
    if (timeout) {
      options.timeout = timeout
    }
    return instance.get(url, options)
  },
  post(url, params, headers, timeout) {
    let options = {}
    if (headers) {
      options.headers = headers
    }
    if (timeout) {
      options.timeout = timeout
    }
    return instance.post(url, params, options)
  },
  put(url, params, headers, timeout) {
    let options = {}
    if (headers) {
      options.headers = headers
    }
    if (timeout) {
      options.timeout = timeout
    }
    return instance.put(url, params, options)
  },
  delete(url, params, headers, timeout) {
    let options = {}
    if (params) {
      options.params = params
    }
    if (headers) {
      options.headers = headers
    }
    if (timeout) {
      options.timeout = timeout
    }
    return instance.delete(url, options)
  },
}
