import { getLocalStorage, setLocalStorage } from './utils.mjs';

function describeWeatherCode(code) {
  if (code === 0) return { label: 'Clear Sky', tip: 'High UV exposure — pack polarized eyewear and sun protection.' };
  if (code <= 3) return { label: 'Partly Cloudy', tip: 'Ideal trail conditions — breathable base layers recommended.' };
  if (code <= 48) return { label: 'Fog / Mist', tip: 'Low visibility on ridges — bring a field watch and navigation gear.' };
  if (code <= 67) return { label: 'Rain Showers', tip: 'Wet trail alert — pack waterproof footwear and dry bags.' };
  if (code <= 77) return { label: 'Snowfall', tip: 'Cold elevation conditions — insulated layers and traction gear essential.' };
  return { label: 'Stormy / Gusty', tip: 'Severe weather risk — check trail advisories before departure.' };
}

export default class WeatherWidget {
  constructor(dataSource, containerElement) {
    this.dataSource = dataSource;
    this.container = containerElement;
    this.defaultCity = getLocalStorage('tg-weather-location') || 'Denver';
  }

  async init() {
    if (!this.container) return;
    this.renderShell(this.defaultCity);
    this.bindEvents();
    await this.loadCity(this.defaultCity);
  }

  renderShell(initialCity) {
    this.container.innerHTML = `
      <div class="weather-header">
        <h2>Trail Weather Forecast</h2>
        <form id="weather-search-form" class="weather-form">
          <input type="text" id="weather-city-input" value="${initialCity}" placeholder="Enter trail city..." aria-label="Trail city or destination" />
          <button type="submit">Check</button>
        </form>
      </div>
      <div id="weather-output" class="weather-output">
        <p class="muted">Fetching live trail conditions...</p>
      </div>
    `;
  }

  bindEvents() {
    const form = this.container.querySelector('#weather-search-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const city = this.container.querySelector('#weather-city-input').value.trim();
      if (city) await this.loadCity(city);
    });
  }

  async loadCity(cityName) {
    const output = this.container.querySelector('#weather-output');
    output.innerHTML = `<p class="muted">Checking conditions for ${cityName}...</p>`;
    try {
      const data = await this.dataSource.getTrailWeather(cityName);
      setLocalStorage('tg-weather-location', data.location.name);
      const info = describeWeatherCode(data.current.weather_code);

      const daysHtml = data.daily.time
        .map((dateStr, idx) => {
          const dayName = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' });
          const hi = Math.round(data.daily.temperature_2m_max[idx]);
          const lo = Math.round(data.daily.temperature_2m_min[idx]);
          const rain = data.daily.precipitation_probability_max[idx] ?? 0;
          return `
            <div class="weather-day">
              <span>${dayName}</span>
              <strong>${hi}&deg; / ${lo}&deg;</strong>
              <small>${rain}% precip</small>
            </div>
          `;
        })
        .join('');

      output.innerHTML = `
        <div class="weather-current">
          <div>
            <p class="weather-loc">${data.location.name}, ${data.location.country}</p>
            <p class="weather-temp">${Math.round(data.current.temperature_2m)}&deg;F <span>${info.label}</span></p>
          </div>
          <p class="weather-wind">Wind: ${Math.round(data.current.wind_speed_10m)} mph</p>
        </div>
        <div class="weather-days">${daysHtml}</div>
        <p class="weather-tip"><strong>Gear Tip:</strong> ${info.tip}</p>
      `;
    } catch (err) {
      output.innerHTML = `<p class="weather-error">${err.message}</p>`;
    }
  }
}