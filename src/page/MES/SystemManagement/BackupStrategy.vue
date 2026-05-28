<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn "></div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-form ref="form" :model="form" label-width="100px" :rules="ruleForm" style="height:190px">
          <el-col style="width:100%;float:left">
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item :label="$t('UI.默认备份策略')" prop="BackupStrategy.BackupStrategyName">
                  <el-input v-if="showEdit" v-model="form.BackupStrategy.BackupStrategyName" clearable :disabled="showEdit == false">
                  </el-input>
                  <div v-else class="text-show">{{form.BackupStrategy.BackupStrategyName?form.BackupStrategy.BackupStrategyName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.开始时间')" prop="BackupStrategy.StartDateTime">
                  <el-date-picker v-if="showEdit" v-model="form.BackupStrategy.StartDateTime" clearable type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="showEdit == false">
                  </el-date-picker>
                  <div v-else class="text-show">{{form.BackupStrategy.StartDateTime?$moment(form.BackupStrategy.StartDateTime).format('YYYY-MM-DD HH:mm:ss'):"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.结束时间')" prop="BackupStrategy.EndDateTime">
                  <el-date-picker v-if="showEdit" v-model="form.BackupStrategy.EndDateTime" clearable type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="showEdit == false">
                  </el-date-picker>
                  <div v-else class="text-show">{{form.BackupStrategy.EndDateTime?$moment(form.BackupStrategy.EndDateTime).format('YYYY-MM-DD HH:mm:ss'):"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.间隔天数')" prop="BackupStrategy.IntervalDays">
                  <el-input-number :min="0" :precision="0" v-if="showEdit" v-model="form.BackupStrategy.IntervalDays" clearable :disabled="showEdit == false">
                  </el-input-number>
                  <div v-else class="text-show">{{form.BackupStrategy.IntervalDays?form.BackupStrategy.IntervalDays:"-"}}</div>
                </el-form-item>
              </el-col>
              <!-- <el-col :span="24">
                <el-form-item label="最后修改时间" prop="BackupStrategy.LastBackupDateTime">
                  <el-date-picker v-if="showEdit" v-model="form.BackupStrategy.LastBackupDateTime" clearable type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="showEdit == false">
                  </el-date-picker>
                  <div v-else class="text-show">{{form.BackupStrategy.LastBackupDateTime?$moment(form.BackupStrategy.LastBackupDateTime).format('YYYY-MM-DD HH:mm:ss'):"-"}}</div>
                </el-form-item>
              </el-col> -->
              <div style="width:310px;height:1px;background:#dfe1e6;margin-bottom: 15px;"></div>
              <el-col :span="24">
                <el-form-item :label="$t('UI.默认保存策略')" prop="PreservationStrategy.PreservationStrategyName">
                  <el-input v-if="showEdit" v-model="form.PreservationStrategy.PreservationStrategyName" clearable :disabled="showEdit == false">
                  </el-input>
                  <div v-else class="text-show">{{form.PreservationStrategy.PreservationStrategyName?form.PreservationStrategy.PreservationStrategyName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.保存天数')" prop="PreservationStrategy.RetentionDays">
                  <el-input-number :min="0" :precision="0" v-if="showEdit" v-model="form.PreservationStrategy.RetentionDays" clearable :disabled="showEdit == false">
                  </el-input-number>
                  <div v-else class="text-show">{{form.PreservationStrategy.RetentionDays?form.PreservationStrategy.RetentionDays:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24" style="margin-top:20px">
                <div class="dialog-footer" style="padding-left:100px" v-if="showEdit == false">
                  <el-button @click="showEdit = true" type="primary" :disabled="DisabledBtn(suffix+'Edit')" class="dialog-footer-sure">{{$t('UI.编辑')}}</el-button>
                </div>
                <div class="dialog-footer" style="padding-left:100px" v-if="showEdit">
                  <el-button @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.保存')}}</el-button>
                  <el-button @click="cancelSave">{{$t('UI.取消')}}</el-button>
                </div>
              </el-col>
            </el-row>
          </el-col>

        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "BackupStrategy",
  data() {
    return {
      suffix: 'System:BackupStrategy:',
      showEdit: false,
      currentPage: 1,
      total: 0,
      edit_loading: false, //防止重复提交
      loading: false,
      dialogName: "",
      tableData: [],
      ruleForm: {
        'BackupStrategy.BackupStrategyName': [
          { required: true, message: this.$t('UI.请输入默认备份策略'), trigger: "change" }
        ],
        'BackupStrategy.StartDateTime': [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "change" }
        ],
        'BackupStrategy.IntervalDays': [
          { required: true, message: this.$t('UI.请输入间隔天数'), trigger: "change" }
        ],
        'PreservationStrategy.PreservationStrategyName': [
          { required: true, message: this.$t('UI.请输入默认保存策略'), trigger: "change" }
        ],
        'PreservationStrategy.RetentionDays': [
          { required: true, message: this.$t('UI.请输入保存天数'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      form: {
        BackupStrategy: {
          BackupStrategyName: "",
          StartDateTime: "",
          EndDateTime: "",
          IntervalDays: "",
          // LastBackupDateTime: "",
        },
        PreservationStrategy: {
          PreservationStrategyName: "",
          RetentionDays: ""
        }
      },
      formOld: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
  },
  methods: {
    cancelSave() {
      this.showEdit = false
      this.form = JSON.parse(JSON.stringify(this.formOld))
    },
    getData() {
      let doc = this;
      this.loading = true;
      this.$http
        .post("/api/BackupDatabase/GetByLanguage?language=zh-CN")
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            console.log(result)
            if (result && result.length > 0) {
              doc.form = result[0];
              this.formOld = JSON.parse(JSON.stringify(this.form))
            } else {
              doc.form = {
                BackupStrategy: {
                  BackupStrategyName: "",
                  StartDateTime: "",
                  EndDateTime: "",
                  IntervalDays: "",
                  // LastBackupDateTime: "",
                },
                PreservationStrategy: {
                  PreservationStrategyName: "",
                  RetentionDays: ""
                }
              };
              this.formOld = {
                BackupStrategy: {
                  BackupStrategyName: "",
                  StartDateTime: "",
                  EndDateTime: "",
                  IntervalDays: "",
                  // LastBackupDateTime: "",
                },
                PreservationStrategy: {
                  PreservationStrategyName: "",
                  RetentionDays: ""
                }
              }
            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          var doc = this;
          let url = "/api/BackupDatabase/Update?language=zh-CN"
          doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.getData();
              doc.showEdit = false;
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
  }
};
</script>
<style scoped>
.el-form-item {
  width: 300px;
}
</style>
