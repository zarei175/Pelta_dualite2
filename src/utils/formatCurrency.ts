export const formatCurrency = (amount: number): string => {
  // This uses the browser's built-in internationalization API to correctly
  // format numbers for the Persian locale.
  const formattedNumber = new Intl.NumberFormat('fa-IR').format(amount);
  return `${formattedNumber} ریال`;
};
