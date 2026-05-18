export interface StartupData {
  initialCapital: number;
  initialCosts: {
    equipment: number;
    legal: number;
    branding: number;
    other: number;
  };
  recurringCosts: {
    salary: number;
    marketing: number;
    rent: number;
    software: number;
    other: number;
  };
  monthlyRevenue: number;
}

export interface CalculationResults {
  totalInitialCost: number;
  monthlyBurnRate: number;
  netMonthlyBurn: number;
  runwayMonths: number;
  breakEvenMonths: number;
  isProfitable: boolean;
}

export const calculateStartupMetrics = (data: StartupData): CalculationResults => {
  const totalInitialCost = Object.values(data.initialCosts).reduce((a, b) => a + b, 0);
  const monthlyBurnRate = Object.values(data.recurringCosts).reduce((a, b) => a + b, 0);
  const netMonthlyBurn = monthlyBurnRate - data.monthlyRevenue;
  
  const remainingCapital = data.initialCapital - totalInitialCost;
  
  let runwayMonths = 0;
  if (netMonthlyBurn > 0) {
    runwayMonths = remainingCapital / netMonthlyBurn;
  } else {
    runwayMonths = Infinity; // Infinite runway if profitable or breaking even
  }

  let breakEvenMonths = 0;
  if (data.monthlyRevenue > monthlyBurnRate) {
    const monthlyProfit = data.monthlyRevenue - monthlyBurnRate;
    breakEvenMonths = totalInitialCost / monthlyProfit;
  } else {
    breakEvenMonths = -1; // Never breaks even with current model
  }

  return {
    totalInitialCost,
    monthlyBurnRate,
    netMonthlyBurn,
    runwayMonths: Math.max(0, runwayMonths),
    breakEvenMonths,
    isProfitable: data.monthlyRevenue > monthlyBurnRate
  };
};

export const getInsights = (data: StartupData, results: CalculationResults): string[] => {
  const insights: string[] = [];

  // Financial Health
  if (results.runwayMonths < 6 && !results.isProfitable) {
    insights.push("Cảnh báo: Runway của bạn dưới 6 tháng. Bạn cần tối ưu chi phí hoặc gọi vốn gấp.");
  } else if (results.runwayMonths > 18) {
    insights.push("An toàn: Bạn có nguồn vốn dồi dào để thử nghiệm và phát triển trong dài hạn.");
  }

  // Scalability
  const fixedCosts = data.recurringCosts.rent + data.recurringCosts.salary;
  const variableCosts = data.recurringCosts.marketing + data.recurringCosts.software;
  if (fixedCosts > variableCosts * 2) {
    insights.push("Lưu ý: Chi phí cố định cao. Hãy cân nhắc mô hình linh hoạt hơn để giảm rủi ro giai đoạn đầu.");
  }

  // Revenue/Burn Ratio
  if (data.monthlyRevenue > 0 && data.monthlyRevenue < results.monthlyBurnRate * 0.2) {
    insights.push("Insight: Doanh thu hiện tại quá thấp so với chi phí vận hành. Hãy tập trung vào Product-Market Fit.");
  }

  if (results.breakEvenMonths > 24) {
    insights.push("Phân tích: Thời gian hòa vốn kéo dài (>2 năm). Đây là một cuộc chơi dài hơi, hãy đảm bảo sự kiên trì.");
  }

  if (insights.length === 0) {
    insights.push("Mô hình của bạn trông khá cân bằng. Hãy tiếp tục theo dõi các chỉ số thực tế.");
  }

  return insights;
};
