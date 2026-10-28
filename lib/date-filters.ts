/**
 * Date range filter utilities for admin queries (Asia/Kolkata UTC+05:30)
 */

export type DateFilterType = "all" | "today" | "yesterday" | "7days" | "thisWeek" | "thisMonth";

export function getDateRangeQuery(filter: string | null | undefined, dateField = "createdAt"): Record<string, any> {
  if (!filter || filter === "all") return {};

  const now = new Date();
  // IST offset is +5.5 hours (+330 minutes)
  const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);

  const istYear = istNow.getUTCFullYear();
  const istMonth = istNow.getUTCMonth();
  const istDate = istNow.getUTCDate();
  const istDay = istNow.getUTCDay(); // 0 is Sunday, 1 is Monday

  // Start of today in UTC:
  const startOfTodayUtc = new Date(Date.UTC(istYear, istMonth, istDate) - IST_OFFSET_MS);
  const endOfTodayUtc = new Date(startOfTodayUtc.getTime() + 24 * 60 * 60 * 1000 - 1);

  switch (filter) {
    case "today": {
      return {
        [dateField]: {
          $gte: startOfTodayUtc,
          $lte: endOfTodayUtc,
        },
      };
    }

    case "yesterday": {
      const startOfYesterdayUtc = new Date(startOfTodayUtc.getTime() - 24 * 60 * 60 * 1000);
      const endOfYesterdayUtc = new Date(startOfTodayUtc.getTime() - 1);
      return {
        [dateField]: {
          $gte: startOfYesterdayUtc,
          $lte: endOfYesterdayUtc,
        },
      };
    }

    case "7days": {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return {
        [dateField]: {
          $gte: sevenDaysAgo,
          $lte: now,
        },
      };
    }

    case "thisWeek": {
      // Monday as first day of week:
      const dayOffset = istDay === 0 ? 6 : istDay - 1; // if Sunday, back 6 days, else back istDay - 1
      const startOfWeekUtc = new Date(Date.UTC(istYear, istMonth, istDate - dayOffset) - IST_OFFSET_MS);
      return {
        [dateField]: {
          $gte: startOfWeekUtc,
          $lte: now,
        },
      };
    }

    case "thisMonth": {
      const startOfMonthUtc = new Date(Date.UTC(istYear, istMonth, 1) - IST_OFFSET_MS);
      return {
        [dateField]: {
          $gte: startOfMonthUtc,
          $lte: now,
        },
      };
    }

    default:
      return {};
  }
}
