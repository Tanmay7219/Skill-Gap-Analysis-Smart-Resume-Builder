import { getCities, getCountries, getStatesByShort } from 'countrycitystatejson/client'

export const geographicCountries = getCountries()
  .map(({ name, shortName }) => ({ name, shortName }))
  .sort((left, right) => left.name.localeCompare(right.name))

export function getCountryCode(countryName) {
  return geographicCountries.find((country) => country.name === countryName)?.shortName
}

export function getStates(countryName) {
  const countryCode = getCountryCode(countryName)
  return countryCode ? getStatesByShort(countryCode) ?? [] : []
}

export async function getCitiesForState(countryName, stateName) {
  const countryCode = getCountryCode(countryName)
  if (!countryCode) throw new Error(`No geographic data is available for ${countryName}.`)

  const cities = await getCities(countryCode, stateName)
  if (cities === null) throw new Error(`Could not load cities for ${stateName}, ${countryName}.`)
  return cities
}

