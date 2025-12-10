import { roundToDecimal } from "./format.js";

/**
 * パーセンテージを文字列形式で計算
 */
export function calculatePercentage(value: number, total: number): string {
  if (total === 0 || isNaN(value) || isNaN(total)) {
    return "0%";
  }
  const percentage = (value / total) * 100;
  return `${roundToDecimal(percentage, 1)}%`;
}

/**
 * パーセンテージ値をフォーマット（小数 → パーセント文字列）
 * GA4は多くの場合、0.0〜1.0の小数で返す
 */
export function formatPercentageFromDecimal(decimal: number): string {
  if (isNaN(decimal)) {
    return "0%";
  }
  const percentage = decimal * 100;
  return `${roundToDecimal(percentage, 1)}%`;
}

/**
 * パーセンテージ値をフォーマット（整数/小数 → パーセント文字列）
 * 既にパーセント形式の数値の場合
 */
export function formatPercentage(value: number): string {
  if (isNaN(value)) {
    return "0%";
  }
  return `${roundToDecimal(value, 1)}%`;
}

/**
 * 配列内の各値に対してパーセンテージを計算
 */
export function calculatePercentages<T extends { [key: string]: unknown }>(
  items: T[],
  valueKey: keyof T,
  total?: number
): (T & { percentage: string })[] {
  const computedTotal = total ?? items.reduce((sum, item) => {
    const val = item[valueKey];
    return sum + (typeof val === "number" ? val : 0);
  }, 0);

  return items.map((item) => {
    const val = item[valueKey];
    const value = typeof val === "number" ? val : 0;
    return {
      ...item,
      percentage: calculatePercentage(value, computedTotal),
    };
  });
}

