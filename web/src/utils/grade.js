// Parse class_name like "三年级1班" to a grade index 1..6 (or 0 if unknown)
const map = { '一年级': 1, '二年级': 2, '三年级': 3, '四年级': 4, '五年级': 5, '六年级': 6 }

export function gradeIndexFromClassName(className) {
  if (!className) return 0
  const m = className.match(/(一|二|三|四|五|六)年级/)
  if (!m) return 0
  const key = `${m[1]}年级`
  return map[key] || 0
}
