# 衣柜管理 App — API 说明

> 版本：v1.0 | 更新：2026-07-26

---

## 一、天气 API 方案

### 方案 A：和风天气（推荐）

- 官网：https://dev.qweather.com
- 免费额度：每天 1000 次调用（个人使用完全够）
- 需要：手机号注册 → 创建应用 → 获取 API Key

**注册步骤**：
1. 打开 https://dev.qweather.com
2. 手机号注册
3. 控制台 → 创建应用 → 选择"免费订阅"
4. 获取 API Key

**主要用到的接口**：

| 接口 | 说明 |
|------|------|
| 城市搜索 | `https://geoapi.qweather.com/v2/city/lookup?location=北京&key=YOUR_KEY` |
| 实时天气 | `https://devapi.qweather.com/v7/weather/now?location=城市ID&key=YOUR_KEY` |
| 3天预报 | `https://devapi.qweather.com/v7/weather/3d?location=城市ID&key=YOUR_KEY` |

### 方案 B：OpenWeatherMap

- 官网：https://openweathermap.org/api
- 免费额度：每天 1000 次调用
- 需要：邮箱注册 → 获取 API Key

---

## 二、温度推荐映射规则

```javascript
// 默认温度阈值（用户可在设置中调整）
const TEMP_RULES = {
  thin:   { min: 25, max: 50 },  // 薄款：≥ 25°C
  medium: { min: 15, max: 25 },  // 适中：15-25°C
  thick:  { min: -20, max: 15 }, // 加厚：≤ 15°C
};
```

**推荐逻辑**：
1. 获取当日最高/最低温度
2. 取平均温度匹配规则
3. 筛选合适厚薄的衣服
4. 查找包含这些衣服的已有穿搭
5. 有穿搭推荐穿搭，无穿搭推荐单件

---

## 三、定位方案

使用浏览器原生 Geolocation API：

```javascript
navigator.geolocation.getCurrentPosition(
  (pos) => {
    const { latitude, longitude } = pos.coords;
    // 用经纬度查询城市 → 查询天气
  },
  (err) => {
    // 用户拒绝定位 → 手动输入城市名
  }
);
```

降级策略：用户拒绝定位 → 手动输入/选择城市 → 存到 localStorage 记住选择。

---

## 四、API Key 管理

在项目根目录创建 `.env` 文件：

```
VITE_WEATHER_API_KEY=你的和风天气key
```

代码中使用 `import.meta.env.VITE_WEATHER_API_KEY` 读取。
