<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
          <!-- <el-button :disabled="DisabledBtn(suffix+'Add')" @click="importExcel">
            导入
          </el-button> -->
          <!-- <el-button @click="exportExcel">
            导出
          </el-button> -->
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" :filterable="true" :optionData="MoldList" value="MoldId" label="MoldName"></newOption>
            </div>
            <div class="t-search-out2">
              <el-input v-model="searchData.StorageCellName" :placeholder="$t('UI.位置')"></el-input>
            </div>
            <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
          <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-more-item">
              <newOption v-model="aaa" placeholder="" :disabled='false' filterable :optionData="optionData0"></newOption>
            </div>
            <div class="t-search-more-item">
              <el-input v-model="aaa" clearable></el-input>
            </div>
            <div class="m-more-action-row">
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight  + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="index" :label="$t('UI.序号')" width="100px">
          </el-table-column>
          <!-- <el-table-column prop="业务类型" label="业务类型" v-if="type!='init'">
            <template #default="{row}">
              {{getBusinessType(row)}}
            </template>
          </el-table-column> -->
          <el-table-column prop="MoldName" :label="$t('UI.模具')">
          </el-table-column>
          <el-table-column :label="$t('UI.位置')">
            <template #default="{row}">
              {{ row.StorageCellName?row.StorageCellName:row.StorageZoneName}}
            </template>
          </el-table-column>
          <el-table-column prop="OpUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="OpDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormatHM">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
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
    <!-- 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="type=='init'?'模具初始化':type=='in'?'模具入库':type=='out'?'模具出库':''" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <!-- <el-form-item label="业务类型" prop="BusinessType" v-if="type!='init'">
          <el-select :placeholder="$t('UI.请选择')" v-model="formData.BusinessType">
            <el-option v-for="(item, index) in MoldBusinessTypeList" :key="index" :value="(item.DictionaryKey)" :label="item.DictionaryValue">
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item :label="$t('UI.模具')" prop="MoldId">
          <!-- <el-select :placeholder="$t('UI.请选择')" v-model="formData.MoldId">
            <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldName">
            </el-option>
          </el-select> -->
          <el-input :placeholder="$t('UI.请选择')" v-model="formData.MoldName" readonly :disabled="!canEdit">
            <template #append>
              <el-button @click="showProduct" icon="el-icon-search"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.位置')" prop="MoldPositionId" v-if="editVisible">
          <!-- <el-select :placeholder="$t('UI.请选择')" v-model="formData.MoldPositionId" @change="changeMoldPosition" filterable>
            <el-option v-for="(item, index) in MoldPositionList" :key="index" :value="item.MoldPositionId" :label="item.MoldPositionCode">
            </el-option>
          </el-select> -->
          <el-cascader :options="MoldPositionList" v-model="formData.MoldPositionId" clearable :show-all-levels="false" />
        </el-form-item>
        <el-form-item prop="Memo" :label="$t('UI.备注')">
          <el-input v-model="formData.Memo" type="textarea" :autosize="{ minRows: 1 }">
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogMold v-model:visible="visibleMold" @setMold="
    setMold"></dialogMold>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
  </div>
</template>

<script>
import dialogImport from "@/components/common/dialogImport.vue";
export default {
  name: '',
  data() {
    return {
      canEdit: true,
      visibleMold: false,
      edit_loading: false,
      importVisible: false,
      ruleForm: {
        MoldPositionId: [
          { required: true, message: this.$t('UI.请选择位置'), trigger: "change" }
        ],
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],

      },
      editVisible: false,
      formData: {},
      TotalCount: 0,
      dataList: [],
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "MoldStockRecordCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "MoldStockRecordName"
        }
      ],
      searchData: {
        optionValue: "MoldStockRecordCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      MoldBusinessTypeList: [],
      MoldList: [],
      MoldPositionList: [
      ],
      StorageBizType: ""
    }
  },
  components: { dialogImport },
  props: ["type", "suffix"],
  created() { },
  computed: {},
  mounted() {
    // if (this.type == "init") {
    //   this.StorageBizType = 1
    // }
    if (this.type == "in") {
      this.StorageBizType = 1
    }
    if (this.type == "out") {
      this.StorageBizType = 2
    }
    this.InitData();
    // this.getMoldBusinessType()
    this.getMold()
    this.getMoldPosition()
  },
  methods: {
    showProduct() {
      this.visibleMold = true
    },
    setMold(val) {
      if (val && val.length > 0) {
        this.formData.MoldId = val[0].MoldId
        this.formData.MoldName = val[0].MoldName
        if (this.type == "out" && !this.formData.MoldPositionId) { //出库
          this.$http.get("/api/Mold/getById?id=" + val[0].MoldId).then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              if (result.CurrentPosSourceType == "MoldPosition") {
                this.$http.get("/api/MoldPosition/getPositionById?id=" + result.CurrentPosSourceId).then(res1 => {
                  if (res1.status == 200) {
                    let result1 = JSON.parse(res1.data)
                    this.formData.MoldPositionId = result1.MoldPositionId
                    this.formData.MoldPositionCode = result1.MoldPositionCode
                  }
                })
              }
            }
          })
        } else if (this.type == "in" && !this.formData.MoldPositionId) {//入库，默认带出位置
          this.$http.get("/api/Mold/getById?id=" + val[0].MoldId).then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              if (result.MoldDefaultPosition && result.MoldDefaultPosition.length > 0) {
                this.formData.MoldPositionId = result.MoldDefaultPosition[0].MoldPositionId
              }

            }
          })
        }
      }
    },
    changeMoldPosition() {
      if (!this.formData.MoldPositionId) {
        return
      }
      if (this.type == "out" && !this.formData.MoldId) { //出库
        this.$http.get("/api/MoldPosition/getPositionById?id=" + this.formData.MoldPositionId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result.CurrentMold.length == 1) {
              this.formData.MoldId = result.CurrentMold[0].MoldId
              this.formData.MoldName = result.CurrentMold[0].MoldName
              this.formData.MoldCode = result.CurrentMold[0].MoldCode
            }
          }
        })
      } else if (this.type == "in" && !this.formData.MoldId) { //入库，默认带出位置上的模具
        this.$http.get("/api/MoldPosition/getPositionById?id=" + this.formData.MoldPositionId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result.DefaultMold.length == 1) {
              this.formData.MoldId = result.DefaultMold[0].MoldId
              this.formData.MoldName = result.DefaultMold[0].MoldName
              this.formData.MoldCode = result.DefaultMold[0].MoldCode
            }
          }
        })
      }
    },
    getBusinessType(row) {
      if (row.BusinessType) {
        let arr = this.MoldBusinessTypeList.filter(a => { return a.DictionaryKey == row.BusinessType })
        if (arr.length > 0) {
          return arr[0].DictionaryValue
        }
      }
    },
    // getMoldBusinessType() {
    //   var url = "/api/Dictionary/GetByIndexCode";
    //   let indexCode;
    //   if (this.StorageBizType == 2) {
    //     indexCode = "MoldStockIn"
    //   }
    //   if (this.StorageBizType == 3) {
    //     indexCode = "MoldStockOut"
    //   }
    //   if (!indexCode) {
    //     return
    //   }
    //   this.$http.get(url, { indexCode: indexCode }).then(res => {
    //     if (res.status == 200) {
    //       this.MoldBusinessTypeList = JSON.parse(res.data);
    //       console.log(this.MoldBusinessTypeList)
    //     } else {
    //       this.$message.error(this.resMessage(res))
    //     }
    //   });
    // },
    getMold() {
      var doc = this;
      var url = "/api/Mold/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldList = JSON.parse(res.data).Collection;
        }
      });
    },

    getStorageUnit() {
      var doc = this;
      return new Promise(resolve => {
        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'StorageZoneId',
          Operator: 'ASC'
        }]
        var filter = [];

        sortFilter.FilterConditions = filter;

        let url = '/api/FactoryModel/GetStorageUnitList'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection
              resolve(result)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })

      })
    },
    getStorageZone() {
      var doc = this;
      return new Promise(resolve => {
        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'StorageZoneId',
          Operator: 'ASC'
        }]
        var filter = [];
        filter.push({
          FieldName: 'HasStorageUnit',
          FieldValues: [false],
          Operator: 'Equals'
        })
        sortFilter.FilterConditions = filter;

        let url = '/api/FactoryModel/GetStorageZoneList'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loadingIn = false
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection
              resolve(result)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })

      })
    },
    getMoldPosition() {
      Promise.all([this.getStorageZone(), this.getStorageUnit()]).then(([result1, result2]) => {
        let ids1 = result1.map(a => {
          return a.StorageZoneId
        })
        let arrUnit = result2.filter(a => {
          return ids1.indexOf(a.StorageZoneId) == -1
        })
        let arr0 = []
        //存储单元
        arrUnit.forEach(a => {
          let obj = {
            label: a.StorageUnitName,
            type: "StorageUnit",
            children: []
          }
          a.StorageCell.forEach(b => {
            obj.children.push({
              label: b.StorageCellName,
              type: "StorageCell",
              value: "StorageCell-" + a.StorageUnitId + '-' + b.StorageCellId
            })
          })
          arr0.push(obj)
        })
        //存储区
        let obj1 = {
          label: this.$t('UI.存储区'),
          type: "StorageZone",
          children: []
        }
        if (result1.length > 0) {
          result1.forEach(a => {
            obj1.children.push({
              label: a.StorageZoneName,
              type: "StorageZone",
              value: "StorageZone-" + a.StorageZoneId
            })
          })
          arr0.push(obj1)
        }
        this.MoldPositionList = arr0
      })


    },
    InitData: function () {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldStockRecord/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldStockRecordId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({
        FieldName: "StorageBizType",
        FieldValues: [this.StorageBizType],
        Operator: "Equals"
      });
      if (doc.searchData.StorageCellName && doc.searchData.StorageCellName != "") {
        filters.push({
          FieldName: "StorageCellName",
          FieldValues: [doc.searchData.StorageCellName],
          Operator: "Contains"
        });
      }
      if (doc.searchData.MoldId && doc.searchData.MoldId != "") {
        filters.push({
          FieldName: "MoldId",
          FieldValues: [doc.searchData.MoldId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.dataList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MoldStockRecord/DeleteById";
        doc.$http.get(url, { id: row.MoldStockRecordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let URL = this.formData.MoldStockRecordId
            ? "/api/moldStockRecord/Update"
            : "/api/moldStockRecord/Create";
          if (this.edit_loading) {
            return
          }
          this.formData.OpUserId = this.$store.state.UserId
          this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          doc.formData.StorageBizType = doc.StorageBizType
          let moldPotionId = this.formData.MoldPositionId[this.formData.MoldPositionId.length - 1]
          if (moldPotionId.indexOf("StorageCell") > -1) {
            doc.formData.StorageUnitId = moldPotionId.split('-')[1]
            doc.formData.StorageCellId = moldPotionId.split('-')[2]
            doc.formData.StorageZoneId = 0
          } else if (moldPotionId.indexOf("StorageZone") > -1) {
            doc.formData.StorageZoneId = moldPotionId.split('-')[1]
            doc.formData.StorageUnitId = 0
            doc.formData.StorageCellId = 0
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            this.edit_loading = false;

          });
        }
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          StorageBizType: this.StorageBizType,
        }
        this.$refs.form.resetFields();
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },

    // 编辑操作
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
      if (row.StorageCellName && row.StorageUnitName) {
        this.formData.MoldPositionId = "StorageCell-" + row.StorageUnitId + "-" + row.StorageCellId
      } else if (row.StorageZoneId) {
        this.formData.MoldPositionId = "StorageZone-" + row.StorageZoneId
      }

    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.downloadUrl + "/Inventory.xlsx";
      link.style = "visibility:hidden";
      link.download =
        this.$t('UI.模具初始化') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    submitImport(excelData) {
      this.importVisible = false;
      return
      if (excelData.length == 0) {
        this.$message.warn(this.$t('UI.请先上传导入文件'))
        return
      }
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        excelData[i].StartDate = this.$moment(
          new Date(Math.round((excelData[i].StartDate - 25569) * 86400 * 1000))
        ).format("YYYY-MM-DD");
        excelData[i].EndDate = this.$moment(
          new Date(Math.round((excelData[i].EndDate - 25569) * 86400 * 1000))
        ).format("YYYY-MM-DD");
        excelData[i].HasBatch = excelData[i].HasBatch == this.$t('UI.是') ? true : false;
        excelData[i].HasSN =
          excelData[i].HasSN == this.$t('UI.是') ? true : false;
        excelData[i].HasPackage =
          excelData[i].HasPackage == this.$t('UI.是') ? true : false;
        excelData[i].HasExpDate =
          excelData[i].HasExpDate == this.$t('UI.是') ? true : false;
        excelData[i].HasShelfLife =
          excelData[i].HasShelfLife == this.$t('UI.是') ? true : false;
        excelData[i].IsFIFO = excelData[i].IsFIFO == this.$t('UI.是') ? true : false;
        excelData[i].IsSelf = excelData[i].IsSelf == this.$t('UI.是') ? true : false;
        excelData[i].IsPurchase =
          excelData[i].IsPurchase == this.$t('UI.是') ? true : false;
        excelData[i].IsOutsourcing =
          excelData[i].IsOutsourcing == this.$t('UI.是') ? true : false;
        excelData[i].IsSale = excelData[i].IsSale == this.$t('UI.是') ? true : false;
        excelData[i].IsInspection =
          excelData[i].IsInspection == this.$t('UI.是') ? true : false;
        newExcelData.push(excelData[i]);
      }
      var url = "/api/MasterData/CreateInventoryList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.InitInventory();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },

    exportExcel() {
      var url = "/api/MoldStockRecord/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldStockRecordId", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({
        FieldName: "StorageBizType",
        FieldValues: [this.StorageBizType],
        Operator: "Equals"
      });
      if (this.searchData.MoldPositionId && this.searchData.MoldPositionId != "") {
        filters.push({
          FieldName: "MoldPositionId",
          FieldValues: [this.searchData.MoldPositionId],
          Operator: "Equals"
        });
      }
      if (this.searchData.MoldId && this.searchData.MoldId != "") {
        filters.push({
          FieldName: "MoldId",
          FieldValues: [this.searchData.MoldId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          var aoa = [

            [
              this.$t('UI.模具'),
              this.$t('UI.区位'),
              this.$t('UI.操作人'),
              this.$t('UI.操作时间'),
            ],
          ];

          for (var i = 0; i < result.length; i++) {

            let arr = [
              result[i].MoldName,
              result[i].MoldPositionName,
              result[i].OpUserName,
              this.$moment(result[i].OpDateTime).format("YYYY-MM-DD HH:mm"),

            ];
            aoa.push(arr);
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae =
            this.$t('UI.模具初始化') +
            this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
            ".xlsx";
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    }
  }
}
</script>

