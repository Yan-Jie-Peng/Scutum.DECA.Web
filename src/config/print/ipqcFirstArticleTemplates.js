/** IPQC 首检报表打印模板（前端写死；后续加模板在此追加） */

export const IPQC_FIRST_ARTICLE_TEMPLATES = [
  {
    id: 'ipqc-fa-switch-rail',
    name: '开关轨道',
    layout: 'switch-rail',
    companyName: '进联电子科技（上海）有限公司',
    reportTitle: '（开关）首件报表',
    docNo: 'QR-0803-05',
    version: 'E版',
    /** 尺寸列（试装在 K 后）；匹配 InspItemName 全等 */
    dimColumns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', '试装'],
    sampleRowCount: 10,
    legend: [
      '高度规-H',
      '投影仪-P',
      '显微镜-MS',
      '硬度计-HR',
      '分厘卡-MM',
      '卡尺-N',
      '目视-E',
      '其他-O',
    ],
  },
]

export function getIpqcFirstArticleTemplate(id) {
  return IPQC_FIRST_ARTICLE_TEMPLATES.find((t) => t.id === id) || null
}
