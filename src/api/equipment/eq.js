import http from '../index'

const FM = '/api/FactoryModel'

export function getEqList(condition) {
  return http.post(`${FM}/GetEqList`, JSON.stringify(condition || {}))
}

export function getEqById(id) {
  return http.post(`${FM}/GetEqById?id=${id}`)
}

export function createEq(dto) {
  return http.post(`${FM}/CreateEq`, JSON.stringify(dto))
}

export function updateEq(dto) {
  return http.post(`${FM}/UpdateEq`, JSON.stringify(dto))
}

export function deleteEqById(id) {
  return http.get(`${FM}/DeleteEqById`, { id })
}

export function enableEq(id) {
  return http.get(`${FM}/EnableEqById`, { id })
}

export function disableEq(id) {
  return http.get(`${FM}/DisableEqById`, { id })
}

export function createWorkUnitEq(dto, workUnitId, isHost) {
  return http.post(
    `${FM}/CreateWorkUnitEq?workUnitId=${workUnitId}&isHost=${isHost}`,
    JSON.stringify(dto)
  )
}

export function updateWorkUnitEq(dto, workUnitId, isHost) {
  return http.post(
    `${FM}/UpdateWorkUnitEq?workUnitId=${workUnitId}&isHost=${isHost}`,
    JSON.stringify(dto)
  )
}

export function getWorkCenterList(condition) {
  return http.post(`${FM}/GetWorkCenterList`, JSON.stringify(condition || {}))
}
