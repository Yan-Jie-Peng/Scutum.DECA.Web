import http from '../index'

const MM = '/api/MaintMgmt'

function postAction(action, params) {
  const qs = Object.keys(params)
    .map(k => `${k}=${encodeURIComponent(params[k])}`)
    .join('&')
  return http.post(`${MM}/${action}?${qs}`)
}

// ---------- 枚举 ----------
export const getEqSpecStatusList = () => http.post(`${MM}/GetEqSpecStatusList`)
export const getEqInspOrderStatusList = () => http.post(`${MM}/GetEqInspOrderStatusList`)
export const getEqMaintOrderStatusList = () => http.post(`${MM}/GetEqMaintOrderStatusList`)
export const getEqRepairReqStatusList = () => http.post(`${MM}/GetEqRepairReqStatusList`)
export const getEqRepairOrderStatusList = () => http.post(`${MM}/GetEqRepairOrderStatusList`)
export const getDefectSeverityList = () => http.post(`${MM}/GetDefectSeverityList`)

// ---------- EqFailure ----------
export const getEqFailureList = (c) => http.post(`${MM}/GetEqFailureList`, JSON.stringify(c || {}))
export const getEqFailureById = (id) => http.get(`${MM}/GetEqFailureById`, { id })
export const createEqFailure = (d) => http.post(`${MM}/CreateEqFailure`, JSON.stringify(d))
export const updateEqFailure = (d) => http.post(`${MM}/UpdateEqFailure`, JSON.stringify(d))
export const deleteEqFailureById = (id) => http.get(`${MM}/DeleteEqFailureById`, { id })

// ---------- EqInspSpec ----------
export const getEqInspSpecList = (c) => http.post(`${MM}/GetEqInspSpecList`, JSON.stringify(c || {}))
export const getEqInspSpecById = (id) => http.get(`${MM}/GetEqInspSpecById`, { id })
export const createEqInspSpec = (d) => http.post(`${MM}/CreateEqInspSpec`, JSON.stringify(d))
export const updateEqInspSpec = (d) => http.post(`${MM}/UpdateEqInspSpec`, JSON.stringify(d))
export const deleteEqInspSpecById = (id) => http.get(`${MM}/DeleteEqInspSpecById`, { id })
export const reviewEqInspSpec = (id, userId) => postAction('ReviewEqInspSpec', { id, userId })
export const unReviewEqInspSpec = (id, userId) => postAction('UnReviewEqInspSpec', { id, userId })
export const releaseEqInspSpec = (id, userId) => postAction('ReleaseEqInspSpec', { id, userId })
export const unReleaseEqInspSpec = (id, userId) => postAction('UnReleaseEqInspSpec', { id, userId })
export const obsoleteEqInspSpec = (id, userId) => postAction('ObsoleteEqInspSpec', { id, userId })

// ---------- EqMaintSpec ----------
export const getEqMaintSpecList = (c) => http.post(`${MM}/GetEqMaintSpecList`, JSON.stringify(c || {}))
export const getEqMaintSpecById = (id) => http.get(`${MM}/GetEqMaintSpecById`, { id })
export const createEqMaintSpec = (d) => http.post(`${MM}/CreateEqMaintSpec`, JSON.stringify(d))
export const updateEqMaintSpec = (d) => http.post(`${MM}/UpdateEqMaintSpec`, JSON.stringify(d))
export const deleteEqMaintSpecById = (id) => http.get(`${MM}/DeleteEqMaintSpecById`, { id })
export const reviewEqMaintSpec = (id, userId) => postAction('ReviewEqMaintSpec', { id, userId })
export const unReviewEqMaintSpec = (id, userId) => postAction('UnReviewEqMaintSpec', { id, userId })
export const releaseEqMaintSpec = (id, userId) => postAction('ReleaseEqMaintSpec', { id, userId })
export const unReleaseEqMaintSpec = (id, userId) => postAction('UnReleaseEqMaintSpec', { id, userId })
export const obsoleteEqMaintSpec = (id, userId) => postAction('ObsoleteEqMaintSpec', { id, userId })

// ---------- EqInspOrder ----------
export const getEqInspOrderList = (c) => http.post(`${MM}/GetEqInspOrderList`, JSON.stringify(c || {}))
export const getEqInspOrderById = (id) => http.get(`${MM}/GetEqInspOrderById`, { id })
export const createEqInspOrder = (d) => http.post(`${MM}/CreateEqInspOrder`, JSON.stringify(d))
export const updateEqInspOrder = (d) => http.post(`${MM}/UpdateEqInspOrder`, JSON.stringify(d))
export const deleteEqInspOrderById = (id) => http.get(`${MM}/DeleteEqInspOrderById`, { id })
export const startEqInspOrder = (id, userId) => postAction('StartEqInspOrder', { id, userId })
export const completeEqInspOrder = (id, userId) => postAction('CompleteEqInspOrder', { id, userId })
export const closeEqInspOrder = (id, userId) => postAction('CloseEqInspOrder', { id, userId })

// ---------- EqMaintOrder ----------
export const getEqMaintOrderList = (c) => http.post(`${MM}/GetEqMaintOrderList`, JSON.stringify(c || {}))
export const getEqMaintOrderById = (id) => http.get(`${MM}/GetEqMaintOrderById`, { id })
export const createEqMaintOrder = (d) => http.post(`${MM}/CreateEqMaintOrder`, JSON.stringify(d))
export const updateEqMaintOrder = (d) => http.post(`${MM}/UpdateEqMaintOrder`, JSON.stringify(d))
export const deleteEqMaintOrderById = (id) => http.get(`${MM}/DeleteEqMaintOrderById`, { id })
export const startEqMaintOrder = (id, userId) => postAction('StartEqMaintOrder', { id, userId })
export const completeEqMaintOrder = (id, userId) => postAction('CompleteEqMaintOrder', { id, userId })
export const closeEqMaintOrder = (id, userId) => postAction('CloseEqMaintOrder', { id, userId })

// ---------- EqRepairReq ----------
export const getEqRepairReqList = (c) => http.post(`${MM}/GetEqRepairReqList`, JSON.stringify(c || {}))
export const getEqRepairReqById = (id) => http.get(`${MM}/GetEqRepairReqById`, { id })
export const createEqRepairReq = (d) => http.post(`${MM}/CreateEqRepairReq`, JSON.stringify(d))
export const updateEqRepairReq = (d) => http.post(`${MM}/UpdateEqRepairReq`, JSON.stringify(d))
export const deleteEqRepairReqById = (id) => http.get(`${MM}/DeleteEqRepairReqById`, { id })
export const approveEqRepairReq = (id, userId) => postAction('ApproveEqRepairReq', { id, userId })
export const unApproveEqRepairReq = (id, userId) => postAction('UnApproveEqRepairReq', { id, userId })
export const createEqRepairOrderFromReq = (eqRepairReqId, dto) =>
  http.post(`${MM}/CreateEqRepairOrderFromReq?eqRepairReqId=${eqRepairReqId}`, JSON.stringify(dto))

// ---------- EqRepairOrder ----------
export const getEqRepairOrderList = (c) => http.post(`${MM}/GetEqRepairOrderList`, JSON.stringify(c || {}))
export const getEqRepairOrderById = (id) => http.get(`${MM}/GetEqRepairOrderById`, { id })
export const updateEqRepairOrder = (d) => http.post(`${MM}/UpdateEqRepairOrder`, JSON.stringify(d))
export const startEqRepairOrder = (id, userId) => postAction('StartEqRepairOrder', { id, userId })
export const completeEqRepairOrder = (id, userId) => postAction('CompleteEqRepairOrder', { id, userId })
export const closeEqRepairOrder = (id, userId) => postAction('CloseEqRepairOrder', { id, userId })
