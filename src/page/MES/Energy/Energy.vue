<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="能源介质" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.EnergyCode" placeholder="编码" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EnergyName" placeholder="名称" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.Func_Create_Title")
          }}</el-button>
        </template>
      </SearchToolbar>
      <EnergyList ref="EnergyList1" type="1" @handleEdit0="handleEdit" @handleShow0="handleShow" @handleProp0="handleProp" @handleDelete0="handleDelete"></EnergyList>
    </div>
    <!-- 新增和编辑 -->
    <el-dialog :title="dialogName" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-small">
      <div v-loading="loadingAdd">
        <el-row>
          <div class="upload-img" style="width:210px">
            <div v-show="ImageUrl != ''" class="upload-delete" v-if="canEdit">
              <i class="el-icon-delete" @click="handleRemove()"> </i>
            </div>
            <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" accept=".jpg,.jpeg,.png,.x-icon" :before-upload="beforeUpload">
              <img v-if="ImageUrl!=''&&ImageUrl!=null" :src="ImageUrl" width="100" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </div>
          <div style="width: calc(100% - 210px) ">
            <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
              <el-row>
                <el-col :span="24" v-if="!formData.EnergyId">
                  <el-form-item label="选择模板:" prop="EnergyTmpl">
                    <el-select :disabled="!canEdit" v-model="formData.EnergyTmpl" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="changeEnergyTmpl">
                      <el-option v-for="item in EnergyTmplList" :key="item.EnergyCode" :value="item.EnergyCode" :label="item.EnergyName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="编码:" prop="EnergyCode">
                    <el-input v-model="formData.EnergyCode" :disabled="!canEdit" maxlength="25" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="名称:" prop="EnergyName">
                    <el-input v-model="formData.EnergyName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="24">
                  <el-form-item label="单位:" prop="EnergyUnitId">
                    <el-select :disabled="!canEdit" v-model="formData.EnergyUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="热力学单位:" prop="ThermalUnitId">
                    <el-select :disabled="!canEdit" v-model="formData.ThermalUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :span="24">
                  <el-form-item label="热力学系数:" prop="ThermalExchangeRate">
                    <el-input-number v-model="formData.ThermalExchangeRate" :disabled="!canEdit" :min="0" autocomplete="off" placeholder="输入数字"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="碳排放单位:" prop="Co2eqUnitId">
                    <el-select :disabled="!canEdit" v-model="formData.Co2eqUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                      <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="碳排放系数:" prop="Co2eqExchageRate">
                    <el-input-number v-model="formData.Co2eqExchageRate" :disabled="!canEdit" :min="0" autocomplete="off" placeholder="输入数字"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
                    <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </el-row>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{
            $t("UI.Func_Close_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog :title="dialogName" v-model="dialogPropVisible" :close-on-click-modal="false" class="dialog-small">
      <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
        <!-- <el-row>
          <el-col :span="12">
            <el-form-item label="编码:" prop="EnergyCode">
              <el-input v-model="formData.EnergyCode" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称:" prop="EnergyName">
              <el-input v-model="formData.EnergyName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位:" prop="EnergyUnitId">
              <el-select :disabled="!canEdit" v-model="formData.EnergyUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="热力学单位:" prop="ThermalUnitId">
              <el-select :disabled="!canEdit" v-model="formData.ThermalUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="热力学系数:" prop="ThermalExchangeRate">
              <el-input-number v-model="formData.ThermalExchangeRate" :disabled="!canEdit" :min="0" autocomplete="off" placeholder="输入数字"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="碳排放单位:" prop="Co2eqUnitId">
              <el-select :disabled="!canEdit" v-model="formData.Co2eqUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="item in UnitList" :key="item.UnitId" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="碳排放系数:" prop="Co2eqExchageRate">
              <el-input-number v-model="formData.Co2eqExchageRate" :disabled="!canEdit" :min="0" autocomplete="off" placeholder="输入数字"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row> -->
        <!-- <el-tabs>
          <el-tab-pane label="能源属性"> -->
        <EnergyPriceProp v-if="dialogPropVisible" :EnergyId="EnergyId"></EnergyPriceProp>
        <!-- </el-tab-pane>
        </el-tabs> -->
      </el-form>
    </el-dialog>
  </div>
</template>
<script>
import EnergyList from "./EnergyList.vue";
import EnergyPriceProp from "./EnergyPriceProp.vue";
export default {
  name: "Energy",
  data() {
    return {
      suffix: 'ENM.Energy.',
      edit_loading: false,
      importVisible: false,
      file: "",
      ruleForm: {
        EnergyCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        EnergyName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        EnergyUnitId: [
          { required: true, message: "请填写单位", trigger: "change" }
        ],
        ThermalUnitId: [
          { required: true, message: "请选择热力学单位", trigger: "change" }
        ],
        ThermalExchangeRate: [
          { required: true, message: "请填写热力学系数", trigger: "change" }
        ],
        Co2eqUnitId: [
          { required: true, message: "请填写碳排放单位", trigger: "change" }
        ],
        Co2eqExchageRate: [
          { required: true, message: "请选择碳排放系数", trigger: "change" }
        ],
      },
      formData: {},
      ImageUrl: "",
      canEdit: true,
      dialogAddVisible: false,
      activeName: "0",
      activeName1: "",
      searchData: {
        QuickKeyword: "",
        EnergyCode: "",
        EnergyName: "",
        PageIndex: 1,
        PageSize: 20
      },
      loadingAdd: false,
      UnitList: [],
      dialogName: "",
      dialogPropVisible: false,
      EnergyId: "",
      EnergyTmplList: []
    };
  },
  created() { },
  computed: {
  },

  mounted() {
    this.getUnitList()
    this.getEnergyTmpl()
  },
  components: { EnergyList, EnergyPriceProp },
  methods: {
    changeEnergyTmpl() {
      let arr = this.EnergyTmplList.filter(a => { return a.EnergyCode == this.formData.EnergyTmpl })
      if (arr.length > 0) {
        this.formData.EnergyName = arr[0].EnergyName
        this.formData.EnergyCode = arr[0].EnergyCode
        this.formData.ThermalExchangeRate = arr[0].ThermalExchangeRate
        this.formData.Co2eqExchageRate = arr[0].Co2eqExchageRate	//能耗单位
        let unit1 = this.UnitList.find(a => {
          return a.UnitCode == arr[0].EnergyUnitCode
        })
        if (unit1) {
          this.formData.EnergyUnitId = unit1.UnitId
        }
        //热力学单位
        let unit2 = this.UnitList.find(a => {
          return a.UnitCode == arr[0].ThermalUnitCode
        })
        if (unit2) {
          this.formData.ThermalUnitId = unit2.UnitId
        }
        //碳排放单位
        let unit3 = this.UnitList.find(a => {
          return a.UnitCode == arr[0].Co2eqUnitCode
        })
        if (unit3) {
          this.formData.Co2eqUnitId = unit3.UnitId
        }
        if (arr[0].EnergyImage) {
          this.ImageUrl = this.$getPathByServerPath("EnergyImages/" + arr[0].EnergyImage)
        }
      }
    },
    getEnergyTmpl() {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyTmpl";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EnergyTmplList = JSON.parse(res.data);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getUnitList() {
      var doc = this;
      var url = "/api/MasterData/GetUnitList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.UnitList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    refreshSearch() {
      this.$refs.EnergyList1.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.EnergyList1.searchData.PageIndex = 1;
      this.$refs.EnergyList1.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.EnergyCode = "";
      this.searchData.EnergyName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.EnergyCode = "";
      this.searchData.EnergyName = "";
      this.refreshSearch();
    },
    getData() { },
    handleAdd() {
      this.dialogName = this.$t("UI.Func_Add_Title");
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.formData = {
        EnergyImage: "",
        Memo: ""

      }
    },
    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },

    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.Msg_NavigationItem_ImageType"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.Msg_NavigationItem_ImageSize"));
        return false;
      }
      return true;
    },
    //上传图片
    onChange(file, fileList) {
      this.ImageUrl = URL.createObjectURL(file.raw);
      this.file = file;
    },

    // 提交的时候上传图片
    submitUpload(file) {
      return new Promise((resolve, reject) => {
        this.$uploadAttachment(file, "energy").then(res => {
          resolve(res)
        }).catch(() => {
          this.$message.error("上传失败，请重新上传");
          reject()
        })
      });
    },
    //删除图片
    handleRemove() {
      this.file = "";
      this.ImageUrl = "";
      this.formData.OperationImageContent = "";
      // this.formData.EnergyImage = [];
      this.formData.EnergyImage = ""
    },

    handleEdit(index, row) {
      this.dialogName = this.$t("UI.Func_Update_Title");
      this.deleteImgs = [];
      this.canEdit = true;
      this.getById(row);
    },
    handleShow(index, row) {
      let doc = this
      this.dialogName = "查看"
      this.deleteImgs = [];
      this.canEdit = false;
      this.getById(row);
    },
    handleProp(index, row) {
      let doc = this
      this.dialogName = "能源属性"
      this.deleteImgs = [];
      this.canEdit = false;
      this.EnergyId = row.EnergyId
      this.dialogPropVisible = true
      // var url = "/api/EnergyMgmt/GetEnergyById";
      // this.$http.get(url, { id: row.EnergyId }).then(res => {
      //   if (res.status == 200) {
      //     doc.formData = JSON.parse(res.data);
      //   } else {
      //     doc.$message.error(doc.resMessage(res));
      //   }
      // });
    },
    handleDelete(index, row) {

      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/EnergyMgmt/DeleteEnergyById";
        doc.$http.get(url, { id: row.EnergyId }).then(res => {
          if (res.status == 200) {
            doc.$refs.EnergyList1.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getById(row) {
      var doc = this;
      doc.dialogAddVisible = true;
      doc.loadingAdd = true;
      doc.file = "";
      doc.ImageUrl = "";
      var url = "/api/EnergyMgmt/GetEnergyById";
      this.$http.get(url, { id: row.EnergyId }).then(res => {
        doc.loadingAdd = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);

          if (doc.formData.EnergyImage) {
            doc.ImageUrl = doc.$getPathByServerPath(doc.formData.EnergyImage)
            doc.formData.OperationImageContent = doc.formData.EnergyImage;
          } else {
            doc.ImageUrl = ""
            doc.formData.OperationImageContent = "";
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //提交
    saveSubmit() {
      var doc = this;
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }

        if (this.formData.EnergyId) {
          //编辑
          if (doc.file != "") {
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                // var images = [];
                // var imgJson = {};
                // imgJson.ServerPath = r;
                // images.push(imgJson);
                // doc.formData.EnergyImage = images;
                doc.formData.EnergyImage = r
              } else {
                // doc.formData.EnergyImage = [];
                doc.formData.EnergyImage = ""
              }
              let url = "/api/EnergyMgmt/UpdateEnergy";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                if (res.status == 200) {
                  doc.$refs.EnergyList1.getData();
                  doc.$message.success(doc.$t("UI.Msg_System_Success"));
                  doc.dialogAddVisible = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
            });
          } else {
            let url = "/api/EnergyMgmt/UpdateEnergy";
            let formData = JSON.parse(JSON.stringify(doc.formData))
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_Success"));
                doc.dialogAddVisible = false;
                doc.$refs.EnergyList1.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
        } else {
          if (doc.file != "") {
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                // var images = [];
                // var imgJson = {};
                // imgJson.ServerPath = r;
                // images.push(imgJson);
                // doc.formData.EnergyImage = images;
                doc.formData.EnergyImage = r
              } else {
                // doc.formData.EnergyImage = [];
                doc.formData.EnergyImage = ""
              }
              let url = "/api/EnergyMgmt/CreateEnergy";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                doc.edit_loading = false
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.Msg_System_Success"));
                  doc.dialogAddVisible = false;
                  doc.$refs.EnergyList1.searchData.PageIndex = 1;
                  doc.$refs.EnergyList1.getData();
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              }).catch(() => {

                doc.edit_loading = false
              });
            }).catch(() => {
              doc.edit_loading = false
            });
          } else {
            let url = "/api/EnergyMgmt/CreateEnergy";
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            let formData = JSON.parse(JSON.stringify(doc.formData))
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              doc.edit_loading = false;
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_Success"));
                doc.dialogAddVisible = false;
                doc.$refs.EnergyList1.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            }).catch(() => {
              doc.edit_loading = false;
            });
          }
        }
      });
    },
    submitImport() { }
  }
};
</script>
<style scoped>
>>> .upload-img {
  width: 210px;
}
>>> .upload-img:hover .upload-delete {
  display: inline-flex;
}
>>> .upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 210px;
  height: 210px;
  top: 1px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
>>> .upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}

>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 210px;
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
}

>>> .avatar-uploader .el-upload:hover {
  border-color: var(--color-theme2);
}

>>> .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 210px;
  height: 210px;
  line-height: 210px;
  text-align: center;
}

>>> .avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
>>> .dialog-small {
  min-width: 520px !important;
}
</style>
