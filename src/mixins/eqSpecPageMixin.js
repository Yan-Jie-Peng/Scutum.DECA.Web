/**
 * 点检/保养规范页共用逻辑（MaintMgmt EqInspSpec / EqMaintSpec）
 * 组件需提供 specType: 'insp' | 'maint'
 */
import { getEqClassList } from '@/api/equipment/eqClass'
import {
  getEqInspSpecList, getEqInspSpecById, createEqInspSpec, updateEqInspSpec, deleteEqInspSpecById,
  reviewEqInspSpec, unReviewEqInspSpec, releaseEqInspSpec, unReleaseEqInspSpec, obsoleteEqInspSpec,
  getEqMaintSpecList, getEqMaintSpecById, createEqMaintSpec, updateEqMaintSpec, deleteEqMaintSpecById,
  reviewEqMaintSpec, unReviewEqMaintSpec, releaseEqMaintSpec, unReleaseEqMaintSpec, obsoleteEqMaintSpec,
} from '@/api/equipment/maint'
import {
  fromEqInspSpecDto, toEqInspSpecDto, fromEqMaintSpecDto, toEqMaintSpecDto, EQ_SPEC_STATUS, specStatusLabel,
} from '@/api/equipment/fieldMap'

export default {
  data() {
    return {
      eqClassList: [],
    }
  },
  methods: {
    _specApi() {
      const insp = this.specType === 'insp'
      return {
        list: insp ? getEqInspSpecList : getEqMaintSpecList,
        getById: insp ? getEqInspSpecById : getEqMaintSpecById,
        create: insp ? createEqInspSpec : createEqMaintSpec,
        update: insp ? updateEqInspSpec : updateEqMaintSpec,
        remove: insp ? deleteEqInspSpecById : deleteEqMaintSpecById,
        review: insp ? reviewEqInspSpec : reviewEqMaintSpec,
        unReview: insp ? unReviewEqInspSpec : unReviewEqMaintSpec,
        release: insp ? releaseEqInspSpec : releaseEqMaintSpec,
        unRelease: insp ? unReleaseEqInspSpec : unReleaseEqMaintSpec,
        obsolete: insp ? obsoleteEqInspSpec : obsoleteEqMaintSpec,
        fromDto: insp ? fromEqInspSpecDto : fromEqMaintSpecDto,
        toDto: insp ? toEqInspSpecDto : toEqMaintSpecDto,
        idField: insp ? 'EqInspSpecId' : 'EqMaintSpecId',
        codeField: insp ? 'EqInspSpecCode' : 'EqMaintSpecCode',
        nameField: insp ? 'EqInspSpecName' : 'EqMaintSpecName',
        statusField: insp ? 'EqInspSpecStatus' : 'EqMaintSpecStatus',
      }
    },
    initEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassList = JSON.parse(res.data).Collection || []
          this.EquipmentGroupList = this.eqClassList.map(c => ({
            EquipmentGroupId: c.EqClassId,
            EquipmentGroupName: c.EqClassName,
            EqClassId: c.EqClassId,
            EqClassName: c.EqClassName,
          }))
        }
      })
    },
    specStatusTagType(status) {
      const s = Number(status)
      if (s === EQ_SPEC_STATUS.DESIGN) return 'info'
      if (s === EQ_SPEC_STATUS.REVIEW) return 'warning'
      if (s === EQ_SPEC_STATUS.RELEASE) return 'success'
      if (s === EQ_SPEC_STATUS.OBSOLETE) return 'danger'
      return 'info'
    },
    specStatusText(status) {
      return this.$t(specStatusLabel(status))
    },
    specEditVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.DESIGN
    },
    specDeleteVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.DESIGN
    },
    specReviewVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.DESIGN
    },
    specUnReviewVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.REVIEW
    },
    specReleaseVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.REVIEW
    },
    specUnReleaseVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.RELEASE
    },
    specObsoleteVisible(row) {
      return Number(row[this._specApi().statusField]) === EQ_SPEC_STATUS.RELEASE
    },
    _specAction(actionFn, row) {
      const api = this._specApi()
      const id = row[api.idField]
      const userId = this.$store.state.UserId
      this.$confirmMsg(() => {
        actionFn(id, userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    specReview(row) { this._specAction(this._specApi().review, row) },
    specUnReview(row) { this._specAction(this._specApi().unReview, row) },
    specRelease(row) { this._specAction(this._specApi().release, row) },
    specUnRelease(row) { this._specAction(this._specApi().unRelease, row) },
    specObsolete(row) { this._specAction(this._specApi().obsolete, row) },
    specLoadById(row) {
      const api = this._specApi()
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
    specSaveEdit() {
      this.$refs['form'].validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        this.edit_loading = true
        const api = this._specApi()
        const dto = api.toDto(this.formData, this.$store.state.UserId)
        const req = dto[api.idField] ? api.update(dto) : api.create(dto)
        req.then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    specDeleteRow(row) {
      const api = this._specApi()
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
    specFetchList(sortFilter) {
      const api = this._specApi()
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
  },
}
