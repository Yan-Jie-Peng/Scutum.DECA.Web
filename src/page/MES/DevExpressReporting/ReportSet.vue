<template>
  <div class="report-designer-container">
    <div ref="designerRef" data-bind="dxReportDesigner: $data" class="report-designer"></div>
  </div>
</template>

<script>
// 1. 引入并全局暴露 jQuery (DevExpress 强依赖)
import * as $ from 'jquery';
import * as ko from 'knockout';
window.$ = window.jQuery = $;

// 2. 引入 DevExpress 报表设计器核心逻辑
import 'devexpress-reporting/dx-reportdesigner';

export default {
  name: 'ReportDesigner',
  data() {
    return {
      doDesignerSave: null,//用来存放 DevExpress 的保存函数
    };
  },
  props: {
    PrintTemplateId: "",
    actionType: ''
  },
  mounted() {
    // 确保 DOM 渲染完成后，执行 Knockout 绑定
    this.$nextTick(() => {
      this.initDesigner();

    })
    window.addEventListener('keydown', this.handleGlobalKeyDown);
  },
  beforeUnmount() {
    // 【重要】组件销毁前必须清理 Knockout 节点，防止内存泄漏和路由切换卡顿
    if (this.$refs.designerRef) {
      ko.cleanNode(this.$refs.designerRef);
    }
    window.removeEventListener('keydown', this.handleGlobalKeyDown);
  },
  methods: {
    initDesigner() {
      let doc = this
      if (!this.$refs.designerRef || !this.PrintTemplateId) return;
      let PrintTemplateId = this.PrintTemplateId
      // 组装要传递给设计器的配置对象
      // 后端通信配置
      let requestOptions = {
        // 【必填】你的后端服务基础地址
        host: this.$store.state.baseURL,
        // 对应后端的 DXXRD 路由接口 (获取设计器模型)
        getDesignerModelAction: `/api/reporting/GetReportDesignerModel?reportUrl=${PrintTemplateId}`
      }
      const designerOptions = {
        reportUrl: ko.observable("TestReport"),  // 你要设计或加载的报表名称 (后端需要能识别这个名字)
        requestOptions: requestOptions,
        callbacks: {// 事件回调配置 (可选)
          OnServerError: function (s, e) {
            doc.$message.error(this.$t('UI.DevExpress 服务端报错'), e.Error.data)
          },
          // 2. 新增：拦截菜单初始化，拿到官方的 Save 动作
          CustomizeMenuActions: (s, e) => {
            // "dxrd-save" 是 DevExpress 内部“保存”按钮的固定 ID
            const saveAction = e.GetById("dxrd-save");
            if (saveAction) {
              // 将保存按钮绑定的核心执行函数，赋值给我们的 Vue 变量
              this.doDesignerSave = saveAction.clickAction;
            }
          },
          ReportSaved: (s, e) => {
            // 可选：在这里结合 Element Plus 弹一个保存成功的提示
            // console.log("【前端捕获】快捷键保存触发成功！");
          },
          // 报表打开/初始化完毕后的回调
          ReportOpened: (s, e) => {
            if (e.Report && (!e.Url || e.Url === "" || doc.actionType == 'add')) {
              // 2. 设置纸张类型为：自定义 (Custom)
              // e.Report.paperKind("Custom");

              // 3. 【强烈建议】顺便设置一个 MES 标签的默认大小，比如 100mm x 50mm
              // 假设你要 100mm x 50mm 的标签.通过换算，输入百分之一英寸的数值
              // e.Report.pageWidth(parseInt(100 / 25.4 * 100));  // 100mm 
              // e.Report.pageHeight(parseInt(100 / 25.4 * 100)); // 50mm

              // 4. 【强烈建议】顺便把上下左右的边距全部清零 (工业标签不需要 A4 纸的留白)
              // e.Report.margins.left(0);
              // e.Report.margins.right(0);
              // e.Report.margins.top(0);
              // e.Report.margins.bottom(0);

              // console.log("✅ 前端默认属性已注入：毫米单位、自定义尺寸、零边距");
            }
          }
        }
      };

      // 使用 Knockout 将配置绑定到 ref 对应的 div 上
      ko.applyBindings(designerOptions, this.$refs.designerRef);
    },
    // 处理快捷键的核心逻辑
    handleGlobalKeyDown(e) {
      // 兼容 Windows 的 Ctrl+S 和 Mac 的 Cmd+S
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {

        // 【关键】阻止浏览器默认的“保存网页 HTML”行为
        e.preventDefault();

        // 如果设计器已经加载完毕，且拿到了保存函数，则执行它
        if (this.doDesignerSave) {
          this.doDesignerSave();
        }
      }
    }
  }
};
</script>

<style scoped>
/* 确保设计器容器占满全屏或指定高度 */
.report-designer-container {
  position: fixed;
  top: 50px;
  bottom: 0;
  left: 0;
  right: 0;
  overflow: hidden;
}
.report-designer {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>
<style>
.dx-overlay-wrapper {
  z-index: 9999 !important;
}

.dxrd-designer .dx-overlay-wrapper {
  z-index: 10000 !important;
}
</style>