export type RenovationLevel = 'economy' | 'standard' | 'premium';

export interface QuoteResult {
  total: number;
}

const RATES: Record<RenovationLevel, number> = {
  economy: 800,   // 800 per sqm
  standard: 1200, // 1200 per sqm
  premium: 2000,  // 2000 per sqm
};

export const calculateQuote = (area: number, level: RenovationLevel): QuoteResult => {
  const rate = RATES[level];
  const total = area * rate;
  
  return {
    total,
  };
};

export const calculateManagementFee = (projectTotal: number): number => {
  if (projectTotal <= 0) return 0;
  // Base fee for up to 10000 is 500
  // For every additional 10000 (or part thereof), add 500
  const units = Math.ceil(projectTotal / 10000);
  return units * 500;
};

export const getLevelLabel = (level: RenovationLevel): string => {
  switch (level) {
    case 'economy': return '经济型';
    case 'standard': return '舒适型';
    case 'premium': return '豪华型';
    default: return '标准';
  }
};
