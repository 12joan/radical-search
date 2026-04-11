export function cleanString(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s]/g, '')
    .replaceAll(/\s+/g, ' ')
}

export function parseTokenWithCount(
  value: string
): { token: string; count: number } | null {
  const matches = value.match(/(?<token>[^\d]+)(?<count>\d+)?/)
  if (!matches?.groups) return null
  const { token, count = '1' } = matches.groups
  return { token, count: parseInt(count, 10) }
}

export function expandCounts(query: string) {
  return query
    .split(' ')
    .flatMap(value => {
      const parsedToken = parseTokenWithCount(value)
      if (!parsedToken) return []
      const { token, count } = parsedToken
      return new Array(count).fill(token)
    })
    .join(' ')
}

export function capitalise(value: string) {
  return value.split(' ').map(capitaliseWord).join(' ')
}

export function capitaliseWord(value: string) {
  if (!value.length) return ''
  return value[0].toUpperCase() + value.slice(1)
}
