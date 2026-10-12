<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.供应商')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.SupplierCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SupplierName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <span v-if="col.cellType === 'supplierType'">{{ getSupplierTypeText(row.SupplierType) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="SupplierCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.SupplierCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="SupplierName">
              <el-input v-model="formData.SupplierName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.短称') + ':'" prop="SupplierShortName">
              <el-input v-model="formData.SupplierShortName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型') + ':'" prop="SupplierType">
              <el-select v-model="formData.SupplierType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in SupplierTypeList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="title" v-if="false"><span>{{ $t('UI.公司信息') }}</span></div>
      <el-form ref="form" :model="Company" label-width="100px" v-if="false">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.税号') + ':'" prop="TaxId">
              <el-input :placeholder="$t('UI.输入文本')" v-model="Company.TaxId">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.网站地址') + ':'" prop="Website">
              <el-input v-model="Company.Website" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.法人') + ':'" prop="LegalPerson">
              <el-input v-model="Company.LegalPerson" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.开户行') + ':'" prop="BankName">
              <el-input :placeholder="$t('UI.输入文本')" v-model="Company.BankName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.账号') + ':'" prop="BankAccount">
              <el-input v-model="Company.BankAccount" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.经营范围') + ':'" prop="BusinessScope">
              <el-input v-model="Company.BusinessScope" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.注册资金') + '(' + $t('UI.万元') + ')'" prop="RegisteredCapital">
              <el-input-number :controls="false" :min='0' v-model="Company.RegisteredCapital" :placeholder="$t('UI.输入文本')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.邮编') + ':'" prop="ZipCode">
              <el-input v-model="Company.ZipCode" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.注册地址') + ':'" prop="RegisteredAddress">
              <el-input v-model="Company.RegisteredAddress" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.电话') + ':'" prop="Telephone">
              <el-input v-model="Company.Telephone" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.邮箱') + ':'" prop="Email">
              <el-input v-model="Company.Email" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="Company.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-if="false">
        <el-tab-pane :label="$t('UI.地址信息')" name="first">
          <el-table :data="CompanyAddress" :row-key="getRowKey" :expand-row-keys="expends" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
            <el-table-column type="expand">
              <template #default="props">
                <div v-if="props.row&&props.row.AddressInfo&&props.row.AddressInfo.length > 0">
                  <div v-for="(item, index) in props.row.AddressInfo" :key="index" class="expandItem">
                    <el-form label-position="left" inline class="demo-table-expand">
                      <el-form-item class="el-form-items" :label="$t('UI.地址')" style=" height: 23px !important; line-height: 23px !important;">
                        <el-tooltip :content="item.Address" placement="top">
                          <span class="addressSize">{{ item.Address }}</span>
                        </el-tooltip>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.邮编')" style=" height: 23px !important; line-height: 23px !important;">
                        <span>{{ item.ZipCode }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.联系人')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPerson
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.性别')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPersonSex
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.职位')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPersonJobTitle
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.电话')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.Telephone }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.手机')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.MobilePhone }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" :label="$t('UI.邮箱')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.EMail }}</span>
                      </el-form-item>
                    </el-form>
                    <div style="position: absolute;margin: auto;top: 0;  bottom: 0; height: 24px;right:0">
                      <el-tooltip :content="$t('UI.编辑')" placement="left">
                        <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-edit-outline" @click="
                            handleEditAddressChild(
                              index,
                              item,
                              props.$index,
                              props.row
                            )
                          "></el-button>
                      </el-tooltip>
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-delete" @click="handleDeleteChild(index, item, props.row)"></el-button>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="AddressType" :label="$t('UI.地址类型')" align="center">
            </el-table-column>
            <el-table-column prop="IsDefault" :label="$t('UI.默认')" width="150px">
              <template #default="scope">
                <el-switch v-model="scope.row.IsDefault" disabled> </el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')"> </el-table-column>
            <el-table-column align="center" width="160">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addAddress()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-plus" @click="handleAddAddress(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.编辑')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-edit-outline" @click="handleEditAddress(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading0" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogNameAddress" v-model="dialogAddAddressVisible" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.地址类型')" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.默认')">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" class="dialog-footer-sure" @click="addAddressSubmit" :loading="edit_loading1" v-if="dialogName != $t('UI.查看')">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddAddressVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogNameAddress" v-model="dialogEditAddressVisible" top="1vh" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.地址类型')" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.默认')">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="editAddressSubmit" :loading="edit_loading1" v-if="dialogName != $t('UI.查看')" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogEditAddressVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 地址详情弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogNameAddressChild" v-model="dialogAddAddressVisibleChild" top="1vh" :close-on-click-modal="false">
      <el-form ref="formAddressChild" :model="formAddressChild" label-width="100px" :rules="ruleFormAddressChild">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.地址')" prop="Address">
              <el-input v-model="formAddressChild.Address" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮箱')" prop="EMail">
              <el-input v-model="formAddressChild.EMail" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮编')" prop="ZipCode">
              <el-input v-model="formAddressChild.ZipCode" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.联系人')" prop="ContactPerson">
              <el-input v-model="formAddressChild.ContactPerson" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.性别')" prop="ContactPersonSex">
              <el-input v-model="formAddressChild.ContactPersonSex" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.职位')" prop="ContactPersonJobTitle">
              <el-input v-model="formAddressChild.ContactPersonJobTitle" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.电话')" prop="Telephone">
              <el-input v-model="formAddressChild.Telephone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.手机')" prop="MobilePhone">
              <el-input v-model="formAddressChild.MobilePhone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddressChild.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addAddressSubmitChild" class="dialog-footer-sure" :loading="edit_loading2" v-if="dialogName != $t('UI.查看')">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddAddressVisibleChild = false" class="dialog-footer-cancel">{{
            $t("UI.取消")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>
<script>
import dialogImport from "../../../components/common/dialogImport.vue";
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/supplier'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: "Supplier",
  components: { dialogImport, UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.Supplier.',
      loadingERPSync: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading0: false,
      edit_loading1: false,
      edit_loading2: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.客户'),
      dialogNameAddress: this.$t('UI.公司地址'),
      dialogNameAddressChild: this.$t('UI.地址信息'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        SupplierCode: "",
        SupplierName: "",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        SupplierCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        SupplierName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        SupplierShortName: [
          { required: true, message: this.$t('UI.请输入简称'), trigger: "change" }
        ],
        SupplierType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
      },
      ruleFormAddress: {
        AddressType: [
          { required: true, message: this.$t('UI.请输入地址类型'), trigger: "change" }
        ]
      },
      ruleFormAddressChild: {
        Address: [{ required: true, message: this.$t('UI.请输入地址'), trigger: "change" }]
      },
      editVisible: false,
      dialogAddAddressVisible: false,
      dialogEditAddressVisible: false,
      dialogAddAddressVisibleChild: false,
      TotalCount: 0,
      formData: {},
      Company: {
        CompanyName: "",
        TaxId: "",
        Website: "",
        LegalPerson: "",
        BankName: "",
        BankAccount: "",
        BusinessScope: "",
        RegisteredCapital: 0,
        ZipCode: "",
        RegisteredAddress: "",
        Telephone: "",
        Email: "",
        Memo: ""
      },
      CompanyAddress: [],
      formAddress: {},
      expends: [],
      formAddressChild: {},
      SupplierTypeList: [{ Key: 0, Description: this.$t('UI.其他') }, { Key: 1, Description: this.$t('UI.普通') }, { Key: 2, Description: this.$t('UI.能源') }],
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getSupplierTypeText(type) {
      const item = (this.SupplierTypeList || []).find(a => a.Key == type)
      return item ? item.Description : ''
    },
    ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/ERPSync/SupplierSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.同步成功'))
            doc.getData()
          } else {
            doc.getData()
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getData()
        })
      })
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    addAddressSubmitChild() {
      this.$refs["formAddressChild"].validate(valid => {
        if (valid) {
          let doc = this;
          if (
            doc.formAddressChild.Address == undefined ||
            doc.formAddressChild.Address == ""
          ) {
            doc.$message.warning(this.$t('UI.地址不能为空'));
            return;
          }
          if (this.edit_loading2) {
            return
          }
          this.edit_loading2 = true
          this.dialogAddAddressVisibleChild = false;
          if (this.formAddressChild.edit) {
            for (let n in doc.formAddressChild) {
              doc.CompanyAddress[doc.addressParentIndex].AddressInfo[
                this.addressChildIndex
              ][n] = doc.formAddressChild[n];
            }
          } else {
            doc.CompanyAddress[doc.addressParentIndex].AddressInfo.push(
              doc.formAddressChild
            );
          }
          console.log(doc.CompanyAddress);
          if (
            this.expends.indexOf(
              doc.CompanyAddress[doc.addressParentIndex].id
            ) < 0
          ) {
            this.expends.push(doc.CompanyAddress[doc.addressParentIndex].id);
          }
          this.$forceUpdate();
        }
      });
    },
    //编辑地址子表
    handleEditAddressChild(index, item, rowIndex, row) {
      this.dialogAddAddressVisibleChild = true;
      this.edit_loading2 = false
      this.addressParentIndex = rowIndex;
      this.addressChildIndex = index;
      this.formAddressChild = JSON.parse(JSON.stringify(item));
      this.formAddressChild.edit = true;
      // this.$set(this.formAddressChild, "edit", true);
    },
    //删除地址子表
    handleDeleteChild(index, item, row) {
      row.AddressInfo.splice(index, 1);
    },
    addAddress: function () {
      var doc = this;
      this.formAddress = {
        id: new Date().getTime(),
        CompanyAddressId: 0,
        AddressInfo: [],
        children: [],
        CompanyType: 3,
        IsDefault: false,
        Memo: ""
      };
      doc.dialogAddAddressVisible = true;
      this.$nextTick(function () {
        this.$refs.formAddress.resetFields();
      });
      this.edit_loading1 = false
    },
    handleEditAddress: function (index, row) {
      this.formAddress = JSON.parse(JSON.stringify(row));
      this.formAddress.index = index;
      this.dialogEditAddressVisible = true;
      this.edit_loading1 = false
    },
    editAddressSubmit: function () {
      this.$refs["formAddress"].validate(valid => {
        if (valid) {
          var doc = this;
          if (doc.formAddress.IsDefault == true) {
            for (var i = 0; i < this.CompanyAddress.length; i++) {
              if (i != doc.formAddress.index) {
                this.CompanyAddress[i].IsDefault = false;
              }
            }
          }
          doc.dialogEditAddressVisible = false;
          for (let n in doc.formAddress) {
            doc.CompanyAddress[doc.formAddress.index][n] = doc.formAddress[n];
          }
        }
      });
    },
    addAddressSubmit() {
      this.$refs["formAddress"].validate(valid => {
        if (valid) {

          var doc = this;
          if (
            doc.formAddress.AddressType == undefined ||
            doc.formAddress.AddressType == ""
          ) {
            doc.alertMsg(this.$t('UI.地址类型不能为空'), "warning");
            return;
          }
          if (this.edit_loading1) {
            return
          }
          this.edit_loading1 = true
          if (doc.formAddress.IsDefault == true) {
            for (var i = 0; i < this.CompanyAddress.length; i++) {
              this.CompanyAddress[i].IsDefault = false;
            }
          }
          doc.CompanyAddress.push(doc.formAddress);
          doc.dialogAddAddressVisible = false;
        }
      });
    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.SupplierCode = "";
      this.searchData.SupplierName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SupplierCode = "";
      this.searchData.SupplierName = "";
      this.refreshSearch();
    },
    getRowKey(row) {
      return row.id;
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SupplierId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "SupplierCode",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.SupplierName && this.searchData.SupplierName !== "") {
          filters.push({
            FieldName: "SupplierName",
            FieldValues: [this.searchData.SupplierName],
            Operator: "Contains"
          });
        }
        if (this.searchData.SupplierCode && this.searchData.SupplierCode !== "") {
          filters.push({
            FieldName: "SupplierCode",
            FieldValues: [this.searchData.SupplierCode],
            Operator: "Contains"
          });
        }
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MasterData/GetSupplierList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = res.data;
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MasterData/DeleteSupplierById";
        doc.$http.get(url, { id: row.SupplierId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //新增地址子表
    handleAddAddress(index, row) {
      this.formAddressChild = {
        id: new Date().getTime(),
        Address: "",
        EMail: "",
        ZipCode: "",
        ContactPerson: "",
        ContactPersonSex: "",
        ContactPersonJobTitle: "",
        Telephone: "",
        MobilePhone: "",
        Memo: ""
      };
      this.addressParentIndex = index;
      this.dialogAddAddressVisibleChild = true;
      this.$nextTick(function () {
        this.$refs.formAddressChild.resetFields();
      });
      this.edit_loading2 = false
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.CompanyAddress.splice(index, 1);
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.dialogNameAddress = this.$t('UI.公司地址');
      this.dialogNameAddressChild = this.$t('UI.地址信息');
      this.editVisible = true;
      this.edit_loading0 = false
      this.MemberId = row.MemberId;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        // doc.GetCompany(row.SupplierId);
        // doc.GetCompanyAddress(row.SupplierId);
        // this.formData.IsDelete = row.IsDelete ? 1 : 0;
        this.$refs.formData.resetFields();
        // this.$refs.multipleTable.clearSelection();
      });
    },
    GetCompany(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "CompanyId",
        FieldValues: [OwnerId],
        Operator: "Equals"
      });
      filters.push({ FieldName: "CompanyType", FieldValues: [3], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data;
          if (result.length == 1) {
            doc.Company = result[0];
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    GetCompanyAddress(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetAddressList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "CompanyId",
        FieldValues: [OwnerId],
        Operator: "Equals"
      });
      filters.push({ FieldName: "CompanyType", FieldValues: [3], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let arr = [];
          doc.CompanyAddress = res.data;
          doc.CompanyAddress.forEach(item => {
            item.id = item.CompanyAddressId;
            arr.push(item.CompanyAddressId);
          });
          doc.expends = arr;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          // doc.formData.CompanyInfo = doc.Company;
          // doc.formData.CompanyAddressList = doc.CompanyAddress;
          let url1 = doc.formData.SupplierId
            ? "/api/MasterData/UpdateSupplier"
            : "/api/MasterData/CreateSupplier";
          if (doc.edit_loading0) {
            return
          }
          doc.edit_loading0 = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.SupplierId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading0 = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading0 = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.dialogNameAddress = this.$t('UI.公司地址');
      this.dialogNameAddressChild = this.$t('UI.地址信息');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: ""
        };
        this.Company = {
          CompanyType: 3,
          CompanyName: "",
          TaxId: "",
          Website: "",
          LegalPerson: "",
          BankName: "",
          BankAccount: "",
          BusinessScope: "",
          RegisteredCapital: 0,
          ZipCode: "",
          RegisteredAddress: "",
          Telephone: "",
          Email: "",
          Memo: ""
        };
        this.CompanyAddress = [];
        this.$refs.formData.resetFields();
        this.$refs.multipleTable.clearSelection();
      });
    },
    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.downloadUrl + "/Supplier.xlsx";
      link.style = "visibility:hidden";
      link.download =
        this.$t('UI.供应商') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        newExcelData.push(excelData[i]);
      }
      var url = "/api/MasterData/CreateSupplierList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    //导出
    exportExcel() {
      var doc = this;
      var url = "/api/MasterData/GetSupplierList";
      var sortFilter = {};
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "SupplierCode",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.SupplierName && this.searchData.SupplierName !== "") {
          filters.push({
            FieldName: "SupplierName",
            FieldValues: [this.searchData.SupplierName],
            Operator: "Contains"
          });
        }
        if (this.searchData.SupplierCode && this.searchData.SupplierCode !== "") {
          filters.push({
            FieldName: "SupplierCode",
            FieldValues: [this.searchData.SupplierCode],
            Operator: "Contains"
          });
        }
      }

      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          var aoa = [
            ['SupplierCode', 'SupplierName', 'SupplierShortName', 'Memo'],
            [this.$t('UI.供应商编码'), this.$t('UI.供应商名称'), this.$t('UI.供应商简称'), this.$t('UI.备注')]
          ];
          for (var i = 0; i < result.length; i++) {
            let arr = [result[i].SupplierCode, result[i].SupplierName, result[i].SupplierShortName, result[i].Memo]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = this.$t('UI.供应商') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.demo-table-expand .el-form-item .el-form-item__content {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}

.expandItem {
  position: relative;
  overflow: auto;
}

.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}

.expandItem:last-child:after {
  display: none;
}
.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
