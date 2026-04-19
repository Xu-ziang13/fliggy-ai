// 天气工具：使用 wttr.in 免费 API
export async function getWeather(city: string): Promise<string> {
  try {
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1&lang=zh`, {
      next: { revalidate: 1800 },
    })
    if (!res.ok) throw new Error('wttr.in 请求失败')
    const data = await res.json()
    const cur = data.current_condition?.[0]
    const area = data.nearest_area?.[0]
    if (!cur) return `无法获取 ${city} 的天气信息`

    const cityName = area?.areaName?.[0]?.value || city
    const temp = cur.temp_C
    const feelsLike = cur.FeelsLikeC
    const desc = cur.lang_zh?.[0]?.value || cur.weatherDesc?.[0]?.value || '未知'
    const humidity = cur.humidity
    const windSpeed = cur.windspeedKmph
    const visibility = cur.visibility

    const today = data.weather?.[0]
    const maxTemp = today?.maxtempC
    const minTemp = today?.mintempC

    return `📍 ${cityName} 实时天气
🌤 天气：${desc}
🌡 气温：${temp}°C（体感 ${feelsLike}°C）
📊 今日：${minTemp}°C ~ ${maxTemp}°C
💧 湿度：${humidity}%
🌬 风速：${windSpeed} km/h
👁 能见度：${visibility} km`
  } catch {
    return `抱歉，暂时无法获取 ${city} 的天气信息，请稍后再试。`
  }
}

// 景点推荐工具
export async function getAttractions(city: string): Promise<string> {
  const attractions: Record<string, { name: string; desc: string; tips: string }[]> = {
    三亚: [
      { name: '亚龙湾', desc: '中国最美海滩之一，水质清澈，沙滩细腻', tips: '建议早上 8-10 点前往，避开人流高峰' },
      { name: '天涯海角', desc: '著名地标景区，海景壮阔，历史文化浓厚', tips: '门票 90 元，游览约 2 小时' },
      { name: '蜈支洲岛', desc: '热带海岛，适合浮潜、水上运动', tips: '旺季需提前购票，来回船票约 100 元' },
    ],
    北京: [
      { name: '故宫', desc: '世界最大皇家宫殿群，历史文化瑰宝', tips: '网上提前预约，旺季需排队 1-2 小时' },
      { name: '颐和园', desc: '皇家园林，湖光山色，四季皆宜', tips: '门票 30 元，建议游览半天' },
      { name: '长城（八达岭）', desc: '世界文化遗产，登高望远视野极佳', tips: '建议工作日前往，旺季人较多' },
    ],
    上海: [
      { name: '外滩', desc: '万国建筑博览群，夜景尤为壮观', tips: '免费参观，傍晚 18-20 点夜景最佳' },
      { name: '迪士尼乐园', desc: '亚洲最大迪士尼，适合亲子出游', tips: '提前网购门票，工作日人少' },
      { name: '豫园', desc: '明代古典园林，周边小吃云集', tips: '园林门票 40 元，周边可免费逛' },
    ],
    成都: [
      { name: '大熊猫繁育研究基地', desc: '近距离观看国宝大熊猫', tips: '建议早上 8-10 点，熊猫最活跃' },
      { name: '宽窄巷子', desc: '历史文化街区，成都慢生活的缩影', tips: '免费参观，夜晚氛围更好' },
      { name: '都江堰', desc: '2000 年历史的水利工程，世界文化遗产', tips: '距成都 1 小时车程，门票 80 元' },
    ],
  }

  const defaultAttractions = [
    { name: '当地博物馆', desc: '了解当地历史文化的最佳去处', tips: '大多博物馆免费开放' },
    { name: '老城区', desc: '感受当地风土人情和历史建筑', tips: '建议步行游览，随意探索' },
    { name: '特色街道/夜市', desc: '品尝当地小吃，体验地道生活', tips: '傍晚后最热闹' },
  ]

  const list = attractions[city] || defaultAttractions
  const result = list.map((a, i) =>
    `${i + 1}. **${a.name}**\n   ${a.desc}\n   💡 ${a.tips}`
  ).join('\n\n')

  return `🏛 ${city} 热门景点推荐：\n\n${result}`
}
