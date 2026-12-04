const PRODUCTS_BASE_URL = 'https://dummyjson.com/products';
const GEOCODE_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
async function convertToJson(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'HTTP Error ' + res.status);
  return data;
}
export default class ExternalServices {
  static getOutdoorCategories() {
    return [
      { slug: 'mens-shoes', label: 'Trail Footwear' },
      { slug: 'womens-bags', label: 'Packs & Bags' },
      { slug: 'sunglasses', label: 'Eyewear' },
      { slug: 'mens-watches', label: 'Field Watches' },
      { slug: 'sports-accessories', label: 'Sports & Trail Gear' },
      { slug: 'mens-shirts', label: 'Base Layers' }
    ];
  }
  async getProductsByCategory(category) {
    const res = await fetch(PRODUCTS_BASE_URL + '/category/' + encodeURIComponent(category));
    const data = await convertToJson(res);
    return data.products;
  }
  async getAllOutdoorProducts() {
    const categories = ExternalServices.getOutdoorCategories();
    const results = await Promise.all(categories.map((cat) => this.getProductsByCategory(cat.slug)));
    return results.flat();
  }
  async searchProducts(query) {
    const res = await fetch(PRODUCTS_BASE_URL + '/search?q=' + encodeURIComponent(query));
    const data = await convertToJson(res);
    return data.products;
  }
  async getProductById(id) {
    const res = await fetch(PRODUCTS_BASE_URL + '/' + encodeURIComponent(id));
    return convertToJson(res);
  }
  async getTrailWeather(cityName) {
    const geoRes = await fetch(GEOCODE_BASE_URL + '?name=' + encodeURIComponent(cityName) + '&count=1&language=en&format=json');
    const geoData = await convertToJson(geoRes);
    if (!geoData.results || geoData.results.length === 0) throw new Error('Location "' + cityName + '" not found.');
    const { name, country, latitude, longitude } = geoData.results[0];
    const weatherUrl = WEATHER_BASE_URL + '?latitude=' + latitude + '&longitude=' + longitude + '&current=temperature_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=3';
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await convertToJson(weatherRes);
    return { location: { name, country, latitude, longitude }, current: weatherData.current, daily: weatherData.daily };
  }
}
