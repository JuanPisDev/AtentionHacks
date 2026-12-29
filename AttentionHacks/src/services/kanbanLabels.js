const columns = [
  ['To Do', 'Por hacer'],
  ['Doing', 'En curso'],
  ['Done', 'Hecho'],
]

export const defaultColumns = columns.map(([name]) => name)

export function columnLabel(title, language = document.documentElement.lang) {
  if (!/^es(-|$)/i.test(language)) return title
  return columns.find(([name]) => name.toLowerCase() === title.trim().toLowerCase())?.[1] ?? title
}

export function isDoing(title) {
  return columns[1].some(name => name.toLowerCase() === title.trim().toLowerCase())
}

export function defaultColumnLabels() {
  const [first, second, third] = defaultColumns.map(name => columnLabel(name))
  return [first, second].join(', ') + ' y ' + third
}
