/**
 * Indicative sample currency table.
 *
 * `rate` is the approximate number of currency units per 1 USD. These are
 * deliberately static, indicative values for synthetic test fixtures — not live
 * exchange rates. Amounts are stored in USD and converted only for display.
 */
export const CURRENCIES = [
  {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    region: 'United States',
    rate: 1,
  },
  {
    code: 'CAD',
    name: 'Canadian Dollar',
    symbol: 'CA$',
    region: 'Canada',
    rate: 1.36,
  },
  {
    code: 'MXN',
    name: 'Mexican Peso',
    symbol: 'MX$',
    region: 'Mexico',
    rate: 17.2,
  },
  {
    code: 'BRL',
    name: 'Brazilian Real',
    symbol: 'R$',
    region: 'Brazil',
    rate: 5.05,
  },
  {
    code: 'GBP',
    name: 'British Pound Sterling',
    symbol: '£',
    region: 'United Kingdom',
    rate: 0.79,
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    region: 'European Union',
    rate: 0.92,
  },
  {
    code: 'BDT',
    name: 'Bangladeshi Taka',
    symbol: '৳',
    region: 'Bangladesh',
    rate: 110,
  },
];

export const DEFAULT_CURRENCY = 'USD';

export const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({
  ...currency,
  label: `${currency.code} — ${currency.name}`,
}));

export const getCurrency = (code) =>
  CURRENCIES.find((currency) => currency.code === String(code || '').toUpperCase()) ||
  CURRENCIES[0];

/**
 * Convert a USD amount into the target currency using the indicative rate.
 */
export const convertFromUsd = (amountUsd, code) => {
  const currency = getCurrency(code);
  const amount = Number(amountUsd);
  return (Number.isFinite(amount) ? amount : 0) * currency.rate;
};

/**
 * Format a USD amount in the selected currency for display on documents.
 * Amounts remain stored in USD; only the rendered value is converted.
 */
export const formatMoney = (amountUsd, code, options = {}) => {
  const currency = getCurrency(code);
  const decimals = Number.isInteger(options.decimals) ? options.decimals : 2;
  const converted = convertFromUsd(amountUsd, currency.code);

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(converted);
  } catch {
    return `${currency.symbol}${converted.toFixed(decimals)}`;
  }
};

/**
 * Currency code + display symbol, e.g. "GBP £".
 */
export const getCurrencyLabel = (code) => {
  const currency = getCurrency(code);
  return `${currency.code} ${currency.symbol}`;
};
