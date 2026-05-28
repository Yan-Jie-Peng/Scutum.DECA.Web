
import { hiprint } from '@/assets/plugins/hiprint/hiprint.bundle.js'
import vue from "../../../src/main.js"
//直接打印
export function print(templateId, printData) {
  vue.$http.get("/Api/ReportTemplate/GetById", {
    id: templateId
  }).then(res => {
    if (res.status == 200) {
      let result = JSON.parse(res.data);
      vue.formData = result
      let currentJson = (result.TemplateFile)
      let hiprintTemplate
      //初始化打印插件
      hiprint.init(
      );
      let _customPrintJson = JSON.parse(currentJson);
      hiprintTemplate = new hiprint.PrintTemplate({
        template: _customPrintJson,
      });
      hiprintTemplate.print2(printData, { printer: "", title: i18n.global.t('UI.打印') });
    } else {
      let str = vue.resMessage(res);
      vue.$message.error(str);
    }
  })
}
//预览打印
export function print1(templateId, printData) {
  vue.$http.get("/Api/ReportTemplate/GetById", {
    id: templateId
  }).then(res => {
    if (res.status == 200) {
      let result = JSON.parse(res.data);
      vue.formData = result
      let currentJson = (result.TemplateFile)
      let hiprintTemplate
      //初始化打印插件
      hiprint.init(
      );
      let _customPrintJson = JSON.parse(currentJson);
      hiprintTemplate = new hiprint.PrintTemplate({
        template: _customPrintJson,
      });
      hiprintTemplate.print(printData, { printer: "", title: i18n.global.t('UI.打印') });
    } else {
      let str = vue.resMessage(res);
      vue.$message.error(str);
    }
  })
}