// 工资个税累计预扣预缴：全部在浏览器里计算，输入不上传。
// 规则：《个人所得税法》按年划分的七级超额累进税率与速算扣除数。

export const BASIC_DEDUCTION = 5000;

export const BRACKETS = [
  { rate: 0.03, quick: 0, upTo: 36000, label: "3%" },
  { rate: 0.1, quick: 2520, upTo: 144000, label: "10%" },
  { rate: 0.2, quick: 16920, upTo: 300000, label: "20%" },
  { rate: 0.25, quick: 31920, upTo: 420000, label: "25%" },
  { rate: 0.3, quick: 52920, upTo: 660000, label: "30%" },
  { rate: 0.35, quick: 85920, upTo: 960000, label: "35%" },
  { rate: 0.45, quick: 181920, upTo: Infinity, label: "45%" },
] as const;

export type TaxInputs = {
  salary: number;
  insurance: number;
  deduction: number;
  other: number;
  month: number; // 1..12
};

export type TaxRow = {
  month: number;
  cumulativeTaxable: number;
  monthTax: number;
  cumulativeTax: number;
  takeHome: number;
  bracket: number; // index into BRACKETS
};

export type TaxResult = {
  taxable: number; // 每月应纳税所得额
  rows: TaxRow[];
  monthTax: number;
  takeHome: number;
  cumulativeTax: number;
  annualTax: number;
  annualTakeHome: number;
  /** 从这些月份起税率升到新档（跳档月）。 */
  jumps: Array<{ month: number; rate: number; label: string }>;
  currentBracket: number;
};

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function cumulativeTax(cumulativeTaxable: number): number {
  const t = Math.max(0, cumulativeTaxable);
  for (const b of BRACKETS) {
    if (t <= b.upTo) return round2(t * b.rate - b.quick);
  }
  return round2(t * 0.45 - 181920);
}

export function bracketOf(cumulativeTaxable: number): number {
  const t = Math.max(0, cumulativeTaxable);
  return BRACKETS.findIndex((b) => t <= b.upTo);
}

export function computeTax(input: TaxInputs): TaxResult {
  const taxable = Math.max(0, input.salary - input.insurance - input.deduction - input.other - BASIC_DEDUCTION);
  const rows: TaxRow[] = [];
  let prior = 0;
  for (let m = 1; m <= 12; m++) {
    const cumulativeTaxable = taxable * m;
    const cumulative = cumulativeTax(cumulativeTaxable);
    const monthTax = round2(Math.max(0, cumulative - prior));
    rows.push({
      month: m,
      cumulativeTaxable,
      monthTax,
      cumulativeTax: cumulative,
      takeHome: round2(input.salary - input.insurance - monthTax),
      bracket: bracketOf(cumulativeTaxable),
    });
    prior = cumulative;
  }
  const jumps: TaxResult["jumps"] = [];
  rows.forEach((row, i) => {
    if (i > 0 && row.bracket > rows[i - 1].bracket) {
      jumps.push({ month: row.month, rate: BRACKETS[row.bracket].rate, label: BRACKETS[row.bracket].label });
    }
  });
  const current = rows[input.month - 1];
  const annualTax = rows[11].cumulativeTax;
  return {
    taxable,
    rows,
    monthTax: current.monthTax,
    takeHome: current.takeHome,
    cumulativeTax: current.cumulativeTax,
    annualTax,
    annualTakeHome: round2((input.salary - input.insurance) * 12 - annualTax),
    jumps,
    currentBracket: current.bracket,
  };
}

/** Parse the form's raw strings. Returns null when a value is empty, and the id of the first invalid field. */
export function parseInputs(raw: Record<string, string>):
  | { ok: true; input: TaxInputs }
  | { ok: false; field: string } {
  const pick = (id: string) => {
    const s = (raw[id] ?? "").trim();
    if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return null;
    return Number(s);
  };
  const salary = pick("monthly-salary");
  const insurance = pick("monthly-insurance");
  const deduction = pick("monthly-deduction");
  const other = pick("other-deduction");
  const month = Number((raw["month-index"] ?? "1").trim());
  const values = { "monthly-salary": salary, "monthly-insurance": insurance, "monthly-deduction": deduction, "other-deduction": other };
  for (const [id, v] of Object.entries(values)) {
    if (v === null || v < 0) return { ok: false, field: id };
  }
  if (!(month >= 1 && month <= 12)) return { ok: false, field: "month-index" };
  return {
    ok: true,
    input: {
      salary: salary as number,
      insurance: insurance as number,
      deduction: deduction as number,
      other: other as number,
      month: Math.round(month),
    },
  };
}

export function formatAmount(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
