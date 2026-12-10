export function formatAmount(amount: number, currency = "SDG"): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatShortDate(value: Date): string {
  return value.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

export function formatMonthLabel(value: Date): string {
  return value.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function formatShortMonth(value: Date): string {
  return value.toLocaleDateString(undefined, { month: "short" });
}
