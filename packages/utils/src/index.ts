export const invariant = (condition: unknown, message: string): asserts condition => {
  if (!condition) throw new Error(message);
};

export const createWarrantyNumber = (tenantCode: string, jobId: string) => {
  const suffix = jobId.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase();
  return `${tenantCode.toUpperCase()}-WAR-${new Date().getFullYear()}-${suffix}`;
};

export const addMonths = (date: Date, months: number) => {
  const value = new Date(date);
  value.setMonth(value.getMonth() + months);
  return value;
};

export const toMoney = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
