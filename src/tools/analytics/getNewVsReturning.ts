import { getPropertyId, formatPropertyPath, executeReport } from "../../client.js";
import { periodToDateRange } from "../../utils/date.js";
import { formatDuration } from "../../utils/format.js";
import {
  calculatePercentage,
  formatPercentageFromDecimal,
} from "../../utils/percentage.js";
import type {
  GetNewVsReturningInput,
  GetNewVsReturningOutput,
  UserTypeData,
} from "../../types.js";

/**
 * 新規ユーザー vs リピーターの分析
 */
export async function getNewVsReturning(
  input: GetNewVsReturningInput
): Promise<GetNewVsReturningOutput> {
  const propertyId = getPropertyId(input.propertyId);
  const property = formatPropertyPath(propertyId);
  const dateRange = periodToDateRange(input.period);

  const response = await executeReport({
    property,
    dateRanges: [dateRange],
    dimensions: [{ name: "newVsReturning" }],
    metrics: [
      { name: "totalUsers" },
      { name: "sessions" },
      { name: "averageSessionDuration" },
      { name: "bounceRate" },
    ],
  });

  // 合計ユーザー数を取得
  const totalUsers =
    response.totals?.[0]?.metricValues?.[0]?.value
      ? parseFloat(response.totals[0].metricValues[0].value)
      : 0;

  // デフォルト値
  const defaultUserData: UserTypeData = {
    count: 0,
    percentage: "0%",
    sessions: 0,
    avgSessionDuration: "0秒",
    bounceRate: "0%",
  };

  let newUsers: UserTypeData = { ...defaultUserData };
  let returningUsers: UserTypeData = { ...defaultUserData };

  for (const row of response.rows || []) {
    const userType = row.dimensionValues?.[0]?.value || "";
    const metricValues = row.metricValues || [];

    const getValue = (index: number): number => {
      const value = metricValues[index]?.value;
      return value ? parseFloat(value) : 0;
    };

    const count = Math.round(getValue(0));
    const userData: UserTypeData = {
      count,
      percentage: calculatePercentage(count, totalUsers),
      sessions: Math.round(getValue(1)),
      avgSessionDuration: formatDuration(getValue(2)),
      bounceRate: formatPercentageFromDecimal(getValue(3)),
    };

    if (userType === "new") {
      newUsers = userData;
    } else if (userType === "returning") {
      returningUsers = userData;
    }
  }

  return {
    newUsers,
    returningUsers,
  };
}

