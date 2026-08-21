/** 接真后端保持 false；本地无后端可改为 true */
export const USE_MOCK = false

import * as mock from '../mock/qaQuestionMock'

const API = '/api/SystemMgmt'

function currentUser(vm) {
  return {
    UserId: vm.$store.state.UserId,
    UserName: vm.$store.state.UserName,
    UserCode: vm.$store.state.UserCode
  }
}

export function canDeleteByCreateBy(createBy, userId) {
  return String(createBy) === String(userId)
}

export function isAttended(question, userId) {
  const list = (question && question.QuestionAttention) || []
  return list.some(a => String(a.UserId) === String(userId))
}

export function formatDateTime(val) {
  if (!val) return ''
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(val)) {
    return val.replace('T', ' ').slice(0, 19)
  }
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** 标准答案置顶，其余按创建时间升序 */
export function sortAnswers(answers) {
  return [...(answers || [])].sort((a, b) => {
    const ap = !!a.IsStandardAnswer
    const bp = !!b.IsStandardAnswer
    if (ap !== bp) return ap ? -1 : 1
    const at = a.CreateAt || ''
    const bt = b.CreateAt || ''
    return at > bt ? 1 : -1
  })
}

export function getQuestionList(vm, params) {
  if (USE_MOCK) return mock.getQuestionList(params, currentUser(vm))

  const queryCondition = {
    sortConditions: [{ FieldName: 'CreateAt', Operator: 'DESC' }],
    pageCondition: {
      PageIndex: params.PageIndex || 1,
      PageSize: params.PageSize || 20
    },
    filterConditions: []
  }
  const keyword = (params.Keyword || '').trim()
  if (keyword) {
    queryCondition.filterConditions.push({
      FieldName: 'QuestionDescription',
      FieldValues: [keyword],
      Operator: 'Contains'
    })
  }
  return vm.$http.post(`${API}/GetQuestionList`, JSON.stringify(queryCondition))
}

export function getQuestionById(vm, id) {
  if (USE_MOCK) return mock.getQuestionById(id, currentUser(vm))
  return vm.$http.get(`${API}/GetQuestionById`, { id })
}

export function createQuestion(vm, payload) {
  if (USE_MOCK) return mock.createQuestion(payload, currentUser(vm))
  return vm.$http.post(
    `${API}/CreateQuestion`,
    JSON.stringify({
      TitleName: payload.TitleName || '',
      QuestionDescription: payload.QuestionDescription || '',
      IsPublic: false,
      IsEnable: true,
      CreateBy: vm.$store.state.UserId,
      Memo: payload.Memo || '',
      Attachment: payload.Attachment || []
    })
  )
}

/** 停用问题（逻辑删除） */
export function disableQuestionById(vm, id) {
  if (USE_MOCK) return mock.disableQuestionById(id, currentUser(vm))
  return vm.$http.get(`${API}/DisableQuestionById`, { id })
}

export function createAnswer(vm, payload) {
  if (USE_MOCK) return mock.createAnswer(payload, currentUser(vm))
  return vm.$http.post(
    `${API}/CreateAnswer`,
    JSON.stringify({
      QuestionId: payload.QuestionId,
      AnswerContent: payload.AnswerContent || '',
      CreateBy: vm.$store.state.UserId,
      Memo: payload.Memo || '',
      Attachment: payload.Attachment || []
    })
  )
}

export function deleteAnswerById(vm, id) {
  if (USE_MOCK) return mock.deleteAnswerById(id, currentUser(vm))
  return vm.$http.get(`${API}/DeleteAnswerById`, {
    id,
    userId: vm.$store.state.UserId
  })
}

/** 关注=点赞 / 取消关注 */
export function toggleQuestionAttend(vm, question) {
  const userId = vm.$store.state.UserId
  const liked = isAttended(question, userId)

  const applyLocal = () => {
    const list = Array.isArray(question.QuestionAttention)
      ? [...question.QuestionAttention]
      : []
    if (liked) {
      question.QuestionAttention = list.filter(a => String(a.UserId) !== String(userId))
    } else {
      list.push({
        QuestionId: question.QuestionId,
        UserId: userId,
        UserName: vm.$store.state.UserName,
        UserCode: vm.$store.state.UserCode
      })
      question.QuestionAttention = list
    }
  }

  if (USE_MOCK) {
    return mock.toggleQuestionAttend(question.QuestionId, currentUser(vm)).then(res => {
      if (res.status == 200) applyLocal()
      return res
    })
  }

  const url = liked ? `${API}/CancelAttendQuestion` : `${API}/AttendQuestion`
  return vm.$http.get(url, { questionId: question.QuestionId, userId }).then(res => {
    if (res.status == 200) applyLocal()
    return res
  })
}

/** 设置/取消标准答案（置顶） */
export function setAnswerStandard(vm, answerId, isStandardAnswer) {
  if (USE_MOCK) return mock.setAnswerStandard(answerId, isStandardAnswer, currentUser(vm))
  return vm.$http.get(`${API}/SetAnswerStandard`, { id: answerId, isStandardAnswer })
}
