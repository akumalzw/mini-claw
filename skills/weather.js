/**
 * 天气技能 - 使用 wttr.in (无需 API Key)
 */
export class WeatherSkill {
  async execute(location = '北京') {
    try {
      const url = `https://wttr.in/${encodeURIComponent(location)}?format=j1`;
      const response = await fetch(url);
      const data = await response.json();
      
      const current = data.current_condition?.[0];
      const area = data.nearest_area?.[0];
      
      if (!current || !area) {
        return '未找到该地区的天气信息';
      }
      
      return `📍 ${area.areaName?.[0]?.value || location}
🌡️ 温度：${current.temp_C}°C (体感${currentFeelsLikeC}°C)
☁️ 天气：${current.weatherDesc?.[0]?.value}
💨 风速：${current.windspeedKmph} km/h
💧 湿度：${current.humidity}%
🌧️ 降水：${current.precipMM} mm`;
    } catch (err) {
      return `天气查询失败：${err.message}`;
    }
  }
}
