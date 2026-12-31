export function formatLocation({ city, state, country }) {
  const place = [city, state].filter(Boolean).join(', ')
  return place || country || ''
}
