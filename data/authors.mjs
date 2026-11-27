export const AUTHORS = {
  linwangshu: { id: "linwangshu", name: "林望舒", role: "首席策略分析师", bio: "曾任卖方策略团队负责人，专注市场结构与仓位管理研究十二年。", focus: "策略/资金" },
  zhouzhenghong: { id: "zhouzhenghong", name: "周正弘", role: "宏观研究员", bio: "宏观框架的信奉者与怀疑者，长期跟踪货币、财政与产业政策的交叉验证。", focus: "宏观/政策" },
  guqing: { id: "guqing", name: "顾青", role: "行业研究员", bio: "产业调研派，一年走访四十余家工厂与展会，从车间里找投资线索。", focus: "制造业/科技" },
  shenqinan: { id: "shenqinan", name: "沈其南", role: "公司研究主编", bio: "财报侦探，擅长从附注与现金流里发现故事讲不圆的地方。", focus: "财报/公司" },
  xuqinghe: { id: "xuqinghe", name: "许清和", role: "基金理财主笔", bio: "FOF出身，相信资产配置的纪律比预测更有价值。", focus: "基金/配置" },
  gaoheming: { id: "gaoheming", name: "高鹤鸣", role: "环球市场观察员", bio: "在港工作八年后回到上海，关注全球资金流动与中资资产定价。", focus: "海外/汇率" },
  editorial: { id: "editorial", name: "华股网编辑部", role: "编辑部", bio: "华股网内容团队，负责快讯、图解与读者问答整理。", focus: "综合" }
};
export function getAuthor(id) {
  return AUTHORS[id] || AUTHORS.editorial;
}