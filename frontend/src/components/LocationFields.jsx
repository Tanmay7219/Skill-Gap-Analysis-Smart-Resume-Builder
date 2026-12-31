import { useEffect, useState } from 'react'
import { geographicCountries, getCitiesForState, getStates } from '../data/geography'

function optionList(options, selected) {
  return options.includes(selected) || !selected ? options : [selected, ...options]
}

export default function LocationFields({ country, state, city, onChange, compact = false }) {
  const [cityData, setCityData] = useState({ key: '', cities: [], error: '' })
  const states = getStates(country)
  const selectedStateKey = country && state ? `${country}:${state}` : ''
  const cities = cityData.key === selectedStateKey ? cityData.cities : []
  const cityError = cityData.key === selectedStateKey ? cityData.error : ''
  const loadingCities = Boolean(selectedStateKey) && cityData.key !== selectedStateKey

  useEffect(() => {
    let active = true
    if (!selectedStateKey) return () => { active = false }
    getCitiesForState(country, state)
      .then((nextCities) => {
        if (active) setCityData({ key: selectedStateKey, cities: nextCities, error: '' })
      })
      .catch((error) => {
        if (active) setCityData({ key: selectedStateKey, cities: [], error: error.message })
      })

    return () => { active = false }
  }, [country, selectedStateKey, state])

  function changeCountry(value) {
    onChange({ country: value, state: '', city: '' })
  }

  function changeState(value) {
    onChange({ state: value, city: '' })
  }

  return (
    <div className={`location-fields${compact ? ' compact' : ''}`}>
      <label>
        Country
        <select value={country} onChange={(event) => changeCountry(event.target.value)} required={!compact}>
          <option value="">Select country</option>
          {optionList(geographicCountries.map(({ name }) => name), country).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        State / Province
        <select value={state} onChange={(event) => changeState(event.target.value)} disabled={!country || states.length === 0} required={!compact}>
          <option value="">Select state or province</option>
          {optionList(states, state).map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <label>
        City
        <select value={city} onChange={(event) => onChange({ city: event.target.value })} disabled={!state || loadingCities || Boolean(cityError)} required={!compact}>
          <option value="">{loadingCities ? 'Loading cities...' : 'Select city'}</option>
          {optionList(cities, city).map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      {cityError && <p className="location-error" role="alert">{cityError}</p>}
    </div>
  )
}
