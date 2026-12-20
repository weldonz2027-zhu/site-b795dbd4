// The words the site's own code writes, in every language the site serves.
// Page copy lives in content/*.json; tool labels, buttons, states, errors and
// the chrome's own words come from here by key.

const primary = {
  salaryLabel: "税前月薪",
  insuranceLabel: "个人五险一金",
  deductionLabel: "专项附加扣除",
  monthLabel: "现在是第几个月",
  otherLabel: "其他扣除",
  salaryUnit: "元",
  perMonth: "元/月",
  monthUnit: "{n} 月",
  monthShort: "{n} 月",
  toolLabel: "工资个税计算器",
  toolStart: "计算本月个税",
  toolNotReady: "先填税前月薪",
  toolError: "请填 0 或正数",
  emptyHint: "填好左边的数字，点「计算本月个税」，结果出现在这里。",
  resultTitle: "你的到手工资",
  takeHome: "本月到手",
  monthTax: "本月个税",
  cumulativeTax: "累计个税",
  annualTakeHome: "全年到手",
  annualTax: "全年个税",
  taxableLabel: "每月应纳税所得额",
  zeroTax: "本月应纳税额 0 元",
  bracketNote: "本月按 {rate} 预扣",
  jumpNote: "第 {month} 个月起按 {rate}",
  noJumpNote: "全年都在 3% 这一档",
  detailTitle: "12 个月逐月明细",
  colMonth: "月份",
  colCumTaxable: "累计应纳税所得额",
  colMonthTax: "当月个税",
  colCumTax: "累计个税",
  colTakeHome: "到手工资",
  exportDetail: "导出明细",
  copyLink: "复制链接",
  copied: "已复制",
  copyFailed: "复制失败，请从地址栏复制",
  exported: "已导出 CSV 文件",
  currentMonth: "当前",
  optionsLabel: "更多扣除",
  skipToContent: "跳到主要内容",
  menuLabel: "打开菜单",
  closeMenu: "关闭菜单",
  brandHome: "个人所得税计算器首页",
  footerTitle: "页面导航",
  shipsiteLink: "由 ShipSite 提供支持",
  resetInputs: "恢复示例",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {};

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
