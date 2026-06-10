import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqList } from '@/api/equipment/eq'
import {
  getEqInspSpecList, getEqInspSpecById, getEqInspOrderList, getEqInspOrderById,
  createEqInspOrder, updateEqInspOrder, deleteEqInspOrderById,
  startEqInspOrder, completeEqInspOrder, closeEqInspOrder,
  getEqMaintSpecList, getEqMaintSpecById, getEqMaintOrderList, getEqMaintOrderById,
  createEqMaintOrder, updateEqMaintOrder, deleteEqMaintOrderById,
  startEqMaintOrder, completeEqMaintOrder, closeEqMaintOrder,
} from '@/api/equipment/maint'
import { fromEqInspOrderDto, toEqInspOrderDto, fromEqMaintOrderDto, toEqMaintOrderDto } from '@/api/equipment/fieldMap'

export default {
  methods: {
    _orderApi() {
      const insp = this.orderType === 'insp'
      return {
        specList: insp ? getEqInspSpecList : getEqMaintSpecList,
        specGetById: insp ? getEqInspSpecById : getEqMaintSpecById,
        list: insp ? getEqInspOrderList : getEqMaintOrderList,
        getById: insp ? getEqInspOrderById : getEqMaintOrderById,
        create: insp ? createEqInspOrder : createEqMaintOrder,
        update: insp ? updateEqInspOrder : updateEqMaintOrder,
        remove: insp ? deleteEqInspOrderById : deleteEqMaintOrderById,
        start: insp ? startEqInspOrder : startEqMaintOrder,
        complete: insp ? completeEqInspOrder : completeEqMaintOrder,
        close: insp ? closeEqInspOrder : closeEqMaintOrder,
        fromDto: insp ? fromEqInspOrderDto : fromEqMaintOrderDto,
        toDto: insp ? toEqInspOrderDto : toEqMaintOrderDto,
        idField: insp ? 'EqInspOrderId' : 'EqMaintOrderId',
        specIdField: insp ? 'EqInspSpecId' : 'EqMaintSpecId',
        statusField: insp ? 'EqInspOrderStatus' : 'EqMaintOrderStatus',
      }
    },
    initOrderEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          const list = JSON.parse(res.data).Collection || []
          this.eqClassList = list
          this.EquipmentGroupList = list.map(c => ({
            EquipmentGroupId: c.EqClassId,
            EquipmentGroupName: c.EqClassName,
          }))
        }
      })
    },
    loadOrderEqList(eqClassId) {
      const filters = eqClassId
        ? [{ FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' }]
        : []
      return getEqList({ filterConditions: filters }).then(res => {
        if (res.status == 200) {
          this.EquipmentList = JSON.parse(res.data).Collection || []
        }
      })
    },
    orderFetchList(sortFilter) {
      const api = this._orderApi()
      this.loading = true
      api.list(sortFilter).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount
          this.tableData = (result.Collection || []).map(r => api.fromDto(r))
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    orderLoadById(row) {
      const api = this._orderApi()
      this.dialogLoading = true
      api.getById(row[api.idField]).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          const mapped = api.fromDto(JSON.parse(res.data))
          this.formData = mapped
          this.DetailItems = mapped.DetailItems || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    orderSave() {
      const api = this._orderApi()
      const dto = api.toDto({ ...this.formData, DetailItems: this.DetailItems }, this.$store.state.UserId)
      const req = dto[api.idField] ? api.update(dto) : api.create(dto)
      return req
    },
    orderAction(actionFn, row) {
      const api = this._orderApi()
      const userId = this.$store.state.UserId
      this.$confirmMsg(() => {
        actionFn(row[api.idField], userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    orderStart(row) { this.orderAction(this._orderApi().start, row) },
    orderComplete(row) { this.orderAction(this._orderApi().complete, row) },
    orderClose(row) { this.orderAction(this._orderApi().close, row) },
    orderDelete(row) {
      const api = this._orderApi()
      this.$confirmMsg(() => {
        api.remove(row[api.idField]).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
  },
}
