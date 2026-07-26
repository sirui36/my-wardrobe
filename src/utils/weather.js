const API_KEY = import.meta.env.VITE_QWEATHER_KEY || '';
const API_HOST = 'https://mm4jacy7x2.re.qweatherapi.com';
const WEATHER_URL = `${API_HOST}/v7/weather/3d`;

/* 常用城市坐标映射（geo API 有安全限制，用本地数据兜底） */
const CITY_COORDS = {
  北京: [116.41, 39.90], 上海: [121.47, 31.23], 广州: [113.26, 23.13],
  深圳: [114.06, 22.54], 杭州: [120.15, 30.28], 南京: [118.80, 32.06],
  成都: [104.07, 30.57], 重庆: [106.55, 29.57], 武汉: [114.30, 30.60],
  西安: [108.94, 34.26], 郑州: [113.62, 34.75], 长沙: [112.94, 28.23],
  天津: [117.20, 39.13], 苏州: [120.59, 31.30], 青岛: [120.38, 36.07],
  大连: [121.61, 38.91], 厦门: [118.08, 24.48], 福州: [119.30, 26.08],
  济南: [117.00, 36.67], 沈阳: [123.43, 41.80], 哈尔滨: [126.53, 45.80],
  长春: [125.32, 43.90], 昆明: [102.83, 24.88], 贵阳: [106.71, 26.57],
  南宁: [108.37, 22.82], 海口: [110.32, 20.03], 合肥: [117.23, 31.82],
  南昌: [115.86, 28.68], 太原: [112.55, 37.87], 石家庄: [114.51, 38.04],
  兰州: [103.83, 36.06], 乌鲁木齐: [87.62, 43.82], 呼和浩特: [111.75, 40.84],
  拉萨: [91.17, 29.65], 西宁: [101.78, 36.62], 银川: [106.23, 38.49],
  宁波: [121.54, 29.87], 无锡: [120.31, 31.57], 东莞: [113.75, 23.05],
  佛山: [113.12, 23.03], 温州: [120.70, 28.00], 常州: [119.97, 31.81],
  绍兴: [120.58, 30.05], 嘉兴: [120.76, 30.75], 珠海: [113.58, 22.27],
  中山: [113.38, 22.52], 惠州: [114.42, 23.11], 三亚: [109.51, 18.25],
};

function lookupCityCoords(name) {
  // 精确匹配
  if (CITY_COORDS[name]) return { name, coords: CITY_COORDS[name] };
  // 去掉"市"字再试
  const short = name.replace(/市$/, '');
  if (CITY_COORDS[short]) return { name: short, coords: CITY_COORDS[short] };
  // 模糊匹配
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (name.includes(city) || city.includes(name)) {
      return { name: city, coords };
    }
  }
  return null;
}

/* 获取天气数据 */
async function fetchWeather(locationId) {
  const url = `${WEATHER_URL}?location=${encodeURIComponent(locationId)}&key=${API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.code === '200') return data.daily;
  return null;
}

function buildResult(cityName, daily) {
  return {
    city: cityName,
    today: {
      date: daily[0].fxDate,
      tempMax: parseInt(daily[0].tempMax),
      tempMin: parseInt(daily[0].tempMin),
      text: daily[0].textDay,
      icon: getWeatherIcon(daily[0].textDay),
    },
    forecast: daily.slice(1, 3).map((d) => ({
      date: d.fxDate,
      tempMax: parseInt(d.tempMax),
      tempMin: parseInt(d.tempMin),
      text: d.textDay,
      icon: getWeatherIcon(d.textDay),
    })),
  };
}

/* 主入口：优先 GPS 定位，否则用已保存城市 */
export async function getWeather() {
  if (!API_KEY) return { error: 'no_key' };

  // 先试 GPS 定位
  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        timeout: 5000, enableHighAccuracy: false,
      });
    });
    const { latitude, longitude } = pos.coords;
    const locStr = `${longitude.toFixed(2)},${latitude.toFixed(2)}`;
    const daily = await fetchWeather(locStr);
    if (daily) {
      const cityName = `${longitude.toFixed(2)},${latitude.toFixed(2)}`;
      localStorage.setItem('weather_city', cityName);
      return buildResult('当前位置', daily);
    }
  } catch { /* 定位失败 */ }

  // 回退：已保存的城市
  const saved = localStorage.getItem('weather_city');
  if (saved) {
    const daily = await fetchWeather(saved);
    if (daily) return buildResult('已保存位置', daily);
  }

  return { error: 'need_city' };
}

/* 手动输入城市 */
export async function getWeatherByCity(cityName) {
  if (!API_KEY) return { error: 'no_key' };

  const city = lookupCityCoords(cityName.trim());
  if (!city) return { error: 'city_not_found' };

  const [lon, lat] = city.coords;
  const locStr = `${lon.toFixed(2)},${lat.toFixed(2)}`;
  const daily = await fetchWeather(locStr);
  if (!daily) return { error: 'fetch_failed' };

  localStorage.setItem('weather_city', locStr);
  return buildResult(city.name, daily);
}

/* 天气文字 → 图标 */
function getWeatherIcon(text) {
  const map = {
    晴: '☀️', 多云: '⛅', 阴: '☁️',
    雨: '🌧️', 雪: '❄️', 雾: '🌫️',
    小雨: '🌧️', 中雨: '🌧️', 大雨: '⛈️',
    小雪: '❄️', 中雪: '❄️', 大雪: '❄️',
    阵雨: '🌦️', 雷阵雨: '⛈️',
  };
  for (const [k, v] of Object.entries(map)) {
    if (text.includes(k)) return v;
  }
  return '🌤️';
}
