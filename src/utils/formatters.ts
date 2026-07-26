/**
 * Format numeric amount to Vietnamese Dong string: e.g. 150000 -> "150.000 đ"
 */
export function formatVND(amount: number | null | undefined): string {
  if (amount == null || isNaN(amount)) return '0 đ';
  const formatted = Math.round(amount).toLocaleString('vi-VN');
  return `${formatted} đ`;
}

/**
 * Format ISO date string or Date object to dd/mm/yyyy
 */
export function formatDateVN(dateString: string | Date | null | undefined): string {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format ISO date string to HH:mm - dd/mm/yyyy
 */
export function formatDateTimeVN(dateString: string | Date | null | undefined): string {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${hours}:${minutes} - ${day}/${month}/${year}`;
}

/**
 * Generate Order ID in Vietnam time (GMT+7) with format: DH + yyMMddHHmmss
 * e.g., DH260726154907
 */
export function generateOrderId(): string {
  // Get current date in Vietnam time (UTC+7)
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const vnTime = new Date(utc + 3600000 * 7);

  const yy = String(vnTime.getFullYear()).slice(-2);
  const MM = String(vnTime.getMonth() + 1).padStart(2, '0');
  const dd = String(vnTime.getDate()).padStart(2, '0');
  const HH = String(vnTime.getHours()).padStart(2, '0');
  const mm = String(vnTime.getMinutes()).padStart(2, '0');
  const ss = String(vnTime.getSeconds()).padStart(2, '0');

  return `DH${yy}${MM}${dd}${HH}${mm}${ss}`;
}
