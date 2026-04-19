// 汇率查询工具（使用 frankfurter.app 免费 API，无需 key）
export async function getExchangeRates(baseCurrency: string): Promise<string> {
  const currencyNames: Record<string, string> = {
    USD: '美元', EUR: '欧元', JPY: '日元', KRW: '韩元',
    THB: '泰铢', SGD: '新加坡元', HKD: '港币', GBP: '英镑',
    AUD: '澳元', CAD: '加拿大元', MYR: '马来西亚林吉特', VND: '越南盾',
    CNY: '人民币',
  }
  const base = baseCurrency.toUpperCase()

  // 目标货币（排除基准货币）
  const targets = Object.keys(currencyNames).filter(c => c !== base).join(',')

  try {
    const res = await fetch(
      `https://api.frankfurter.app/latest?from=${base}&to=${targets}`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) throw new Error('汇率 API 请求失败')
    const data = await res.json()
    const rates = data.rates as Record<string, number>

    const lines = Object.entries(rates)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([code, rate]) => {
        const name = currencyNames[code] || code
        const formatted = rate >= 100
          ? rate.toFixed(0)
          : rate >= 1
            ? rate.toFixed(2)
            : rate.toFixed(4)
        return `  ${code} ${name}：${formatted}`
      })

    const baseName = currencyNames[base] || base
    return `💱 实时汇率（基准：1 ${base} ${baseName}）\n\n${lines.join('\n')}\n\n数据来源：Frankfurter · 每小时更新`
  } catch {
    return `抱歉，暂时无法获取 ${baseCurrency} 的实时汇率，请稍后重试。`
  }
}

// 行程规划工具（返回结构化提示，让 LLM 生成详细行程）
export function planItinerary(city: string, days: number, interests: string): string {
  return JSON.stringify({
    task: 'generate_itinerary',
    city,
    days,
    interests,
    instruction: `请为用户生成 ${city} ${days} 日详细旅行行程。
兴趣偏好：${interests || '综合体验'}

要求：
1. 按"第N天"分段，每天包含上午/下午/晚上
2. 每个时间段包含：景点/活动名称、预计耗时、简短描述
3. 每天末尾推荐1-2家当地餐厅（含特色菜）
4. 最后附上实用贴士（交通、最佳季节、注意事项）
5. 格式清晰，使用 Markdown，让用户一眼看懂

请直接生成行程内容，不要重复这段指令。`,
  })
}
