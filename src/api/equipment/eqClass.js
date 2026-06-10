import http from '../index'

const MM = '/api/MaintMgmt'

export function getEqClassList(condition) {
  return http.post(`${MM}/GetEqClassList`, JSON.stringify(condition || {}))
}

export function getEqClassById(id) {
  return http.get(`${MM}/GetEqClassById`, { id })
}

export function createEqClass(dto) {
  return http.post(`${MM}/CreateEqClass`, JSON.stringify(dto))
}

export function updateEqClass(dto) {
  return http.post(`${MM}/UpdateEqClass`, JSON.stringify(dto))
}

export function deleteEqClassById(id) {
  return http.get(`${MM}/DeleteEqClassById`, { id })
}
