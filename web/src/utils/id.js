export function validateChineseIdNumber(id) {
  if (typeof id !== 'string') return false;
  const s = id.trim().toUpperCase();
  if (!/^\d{17}[\dX]$/.test(s)) return false;
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checks = ['1','0','X','9','8','7','6','5','4','3','2'];
  const sum = s.slice(0,17).split('').reduce((acc, ch, i) => acc + Number(ch) * weights[i], 0);
  return checks[sum % 11] === s[17];
}

export async function sha256Hex(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2,'0')).join('');
}
