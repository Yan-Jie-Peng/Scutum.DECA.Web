import * as mock from '../mock/qaExchangeMock'

/** 接真后端时改为 false */
export const USE_MOCK = true

function currentUser(vm) {
  return {
    UserId: vm.$store.state.UserId,
    UserName: vm.$store.state.UserName,
    UserCode: vm.$store.state.UserCode
  }
}

function unwrapHttp(res) {
  return res
}

export function getQuestionList(vm, params) {
  if (USE_MOCK) return mock.getQuestionList(params, currentUser(vm))
  return vm.$http
    .post('/api/QaExchange/GetQuestionList', JSON.stringify(params))
    .then(unwrapHttp)
}

export function createQuestion(vm, payload) {
  if (USE_MOCK) return mock.createQuestion(payload, currentUser(vm))
  return vm.$http
    .post('/api/QaExchange/CreateQuestion', JSON.stringify(payload))
    .then(unwrapHttp)
}

export function deleteQuestionById(vm, id) {
  if (USE_MOCK) return mock.deleteQuestionById(id, currentUser(vm))
  return vm.$http.get('/api/QaExchange/DeleteQuestionById', { id }).then(unwrapHttp)
}

export function getReplyList(vm, params) {
  if (USE_MOCK) return mock.getReplyList(params, currentUser(vm))
  return vm.$http
    .post('/api/QaExchange/GetReplyList', JSON.stringify(params))
    .then(unwrapHttp)
}

export function createReply(vm, payload) {
  if (USE_MOCK) return mock.createReply(payload, currentUser(vm))
  return vm.$http
    .post('/api/QaExchange/CreateReply', JSON.stringify(payload))
    .then(unwrapHttp)
}

export function deleteReplyById(vm, id) {
  if (USE_MOCK) return mock.deleteReplyById(id, currentUser(vm))
  return vm.$http.get('/api/QaExchange/DeleteReplyById', { id }).then(unwrapHttp)
}
