import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWeather, getWeatherByCity } from '../utils/weather';
import { getRecommendations } from '../utils/recommend';
import { IconCamera, IconPlus, IconSun } from '../components/icons';

export default function HomePage() {
  const nav = useNavigate();
  const [weather, setWeather] = useState(null);
  const [recs, setRecs] = useState({});   // { today: ..., tomorrow: ..., after: ... }
  const [activeDay, setActiveDay] = useState(0); // 0=今天, 1=明天, 2=后天
  const [loading, setLoading] = useState(true);
  const [cityInput, setCityInput] = useState('');
  const [searching, setSearching] = useState(false);

  const loadRecs = useCallback(async (w) => {
    const all = {};

    const r0 = await getRecommendations({ max: w.today.tempMax, min: w.today.tempMin });
    all.today = r0;

    if (w.forecast) {
      for (let i = 0; i < w.forecast.length; i++) {
        const t = w.forecast[i];
        const ri = await getRecommendations({ max: t.tempMax, min: t.tempMin });
        all[i === 0 ? 'tomorrow' : 'after'] = ri;
      }
    }
    setRecs(all);
  }, []);

  const loadWeather = useCallback(async () => {
    const w = await getWeather();
    setWeather(w);
    if (w && !w.error && w.today) await loadRecs(w);
    setLoading(false);
  }, [loadRecs]);

  useEffect(() => { loadWeather(); }, [loadWeather]);

  const handleSearchCity = async () => {
    if (!cityInput.trim() || searching) return;
    setSearching(true);
    const w = await getWeatherByCity(cityInput.trim());
    setWeather(w);
    if (w && !w.error && w.today) await loadRecs(w);
    setSearching(false);
  };

  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
  });

  // 构建天气预报 tabs
  const weatherTabs = [];
  if (weather?.today) {
    weatherTabs.push({
      key: 0, label: '今天', date: weather.today.date,
      icon: weather.today.icon, tempMax: weather.today.tempMax, tempMin: weather.today.tempMin,
      text: weather.today.text,
    });
  }
  if (weather?.forecast) {
    weather.forecast.forEach((d, i) => {
      weatherTabs.push({
        key: i + 1, label: i === 0 ? '明天' : '后天', date: d.date,
        icon: d.icon, tempMax: d.tempMax, tempMin: d.tempMin, text: d.text,
      });
    });
  }

  const currentRec = activeDay === 0 ? recs.today : activeDay === 1 ? recs.tomorrow : recs.after;

  return (
    <div className="page">
      <p style={{ fontSize: 13, color: 'var(--text-tertiary)', letterSpacing: 0.5, marginBottom: 8 }}>
        {today}
      </p>
      <h1 className="page-title" style={{ marginBottom: 24 }}>今日</h1>

      {/* 天气卡片 */}
      {loading ? (
        <WeatherSkeleton />
      ) : weather?.error ? (
        <div style={{
          padding: '20px 0', borderBottom: '1px solid var(--border)', marginBottom: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <IconSun size={36} color="var(--text-tertiary)" stroke={1} />
            <div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                {weather.error === 'city_not_found' ? '未找到该城市' : '无法自动定位'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                {weather.error === 'city_not_found'
                  ? '试试：北京、上海、广州、深圳、杭州...'
                  : '请输入你的城市名称'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchCity()}
              placeholder="例如：北京、上海、广州"
              style={{
                flex: 1, height: 40, padding: '0 12px',
                border: '1px solid var(--border)', borderRadius: 2,
                fontFamily: 'var(--font)', fontSize: 14, color: 'var(--text)',
                outline: 'none', background: 'var(--bg)',
              }}
            />
            <button
              className="btn btn-primary"
              style={{ height: 40, padding: '0 18px', fontSize: 13, borderRadius: 2 }}
              onClick={handleSearchCity}
              disabled={searching}
            >
              {searching ? '...' : '查询'}
            </button>
          </div>
        </div>
      ) : weatherTabs.length > 0 ? (
        <div style={{ borderBottom: '1px solid var(--border)', marginBottom: 24, paddingBottom: 20 }}>
          {/* 当前选中天的大温度 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <span style={{ fontSize: 36 }}>{weatherTabs[activeDay].icon}</span>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{weather.city}</div>
              <div style={{ fontSize: 28, fontWeight: 300, letterSpacing: -1 }}>
                {weatherTabs[activeDay].tempMax}° <span style={{ fontSize: 16, color: 'var(--text-tertiary)' }}>
                  / {weatherTabs[activeDay].tempMin}°
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                {weatherTabs[activeDay].text} · {weatherTabs[activeDay].label}
              </div>
            </div>
          </div>

          {/* 三天切换 tab */}
          <div style={{ display: 'flex', gap: 8 }}>
            {weatherTabs.map((t) => {
              const isOn = activeDay === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveDay(t.key)}
                  style={{
                    flex: 1, padding: '10px 8px',
                    border: isOn ? '1px solid var(--text)' : '1px solid var(--border)',
                    borderRadius: 2, background: isOn ? 'var(--bg-secondary)' : 'var(--bg)',
                    cursor: 'pointer', fontFamily: 'var(--font)',
                    transition: 'all 0.12s',
                  }}
                >
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 2 }}>{t.label}</div>
                  <div style={{ fontSize: 18 }}>{t.icon}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {t.tempMax}°/{t.tempMin}°
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 当前选中天的推荐 */}
      {currentRec && <RecSection label={weatherTabs[activeDay]?.label} rec={currentRec} nav={nav} />}

      {!currentRec && !loading && (
        <div className="empty-state" style={{ padding: '40px 20px' }}>
          <p>添加衣物后<br />这里会根据天气为你推荐</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => nav('/wardrobe/add')}>
          <IconCamera size={18} stroke={1.2} />
          拍照
        </button>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => nav('/outfits/add')}>
          <IconPlus size={18} stroke={1.2} />
          穿搭
        </button>
      </div>

      <div style={{ height: 32 }} />
    </div>
  );
}

function RecSection({ label, rec, nav }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5, marginBottom: 14 }}>
        {label}推荐 · {rec.thickness}
      </p>

      {rec.matchedOutfits.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 10 }}>推荐穿搭</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rec.matchedOutfits.slice(0, 3).map((o) => (
              <div
                key={o.id}
                className="card"
                style={{ cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'center' }}
                onClick={() => nav(`/outfits/${o.id}`)}
              >
                <div style={{ display: 'flex', gap: 3 }}>
                  {(o.clothes || []).slice(0, 3).map((c, i) => (
                    <div key={i} style={{
                      width: 44, height: 56, borderRadius: 2, overflow: 'hidden', background: 'var(--bg-secondary)',
                    }}>
                      <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14 }}>{o.name}</div>
                  {o.occasion && (
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{o.occasion}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rec.matchedClothes.length > 0 && (
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 10 }}>适合的单品</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {rec.matchedClothes.map((c) => (
              <div
                key={c.id}
                onClick={() => nav(`/wardrobe/${c.id}`)}
                style={{
                  cursor: 'pointer', borderRadius: 2, overflow: 'hidden',
                  aspectRatio: '3/4', background: 'var(--bg-secondary)',
                }}
              >
                <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ padding: '4px 6px', fontSize: 10, color: 'var(--text-tertiary)' }}>
                  {c.category} · {c.color}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rec.matchedOutfits.length === 0 && rec.matchedClothes.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', padding: '16px 0' }}>
          暂无匹配的衣物
        </p>
      )}
    </div>
  );
}

function WeatherSkeleton() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '20px 0', borderBottom: '1px solid var(--border)', marginBottom: 24,
    }}>
      <IconSun size={36} color="var(--text-tertiary)" stroke={1} />
      <div>
        <div style={{ width: 60, height: 14, background: 'var(--bg-secondary)', borderRadius: 2, marginBottom: 8 }} />
        <div style={{ width: 100, height: 28, background: 'var(--bg-secondary)', borderRadius: 2 }} />
      </div>
    </div>
  );
}
