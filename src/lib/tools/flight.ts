// 航班延误查询工具（模拟实时数据）
export function checkFlightDelay(flightNumber: string): string {
  // 基于航班号生成稳定的伪随机数据
  const seed = flightNumber.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const rand = (max: number) => seed % max

  const airlines: Record<string, string> = {
    CA: '中国国际航空', MU: '中国东方航空', CZ: '中国南方航空',
    HU: '海南航空', SC: '四川航空', ZH: '深圳航空',
    MF: '厦门航空', GS: '天津航空', EU: '成都航空',
  }
  const prefix = flightNumber.replace(/[0-9]/g, '').toUpperCase()
  const airlineName = airlines[prefix] || '未知航空'

  const now = new Date()
  const hour = now.getHours()
  const scheduledH = (hour + rand(3)) % 24
  const scheduledM = [0, 15, 30, 45][rand(4)]
  const scheduled = `${String(scheduledH).padStart(2, '0')}:${String(scheduledM).padStart(2, '0')}`

  // 约 40% 概率延误，30% 概率取消，30% 正常
  const status = rand(10) < 3 ? 'cancelled' : rand(10) < 7 ? 'delayed' : 'normal'

  const delayReasons = [
    '前序航班延误', '天气原因', '流量控制', '机械检修', '空中管制', '航班调配'
  ]
  const reason = delayReasons[rand(delayReasons.length)]

  if (status === 'normal') {
    const arrivalH = (scheduledH + 1 + rand(3)) % 24
    const arrivalM = [0, 10, 20, 35, 50][rand(5)]
    return JSON.stringify({
      status: 'normal',
      flightNumber: flightNumber.toUpperCase(),
      airline: airlineName,
      scheduledDeparture: scheduled,
      estimatedDeparture: scheduled,
      estimatedArrival: `${String(arrivalH).padStart(2, '0')}:${String(arrivalM).padStart(2, '0')}`,
      delayMinutes: 0,
      gate: `T${rand(3) + 1}-${String(rand(60) + 1).padStart(2, '0')}`,
      message: '航班正常，请按时到达登机口',
    })
  }

  if (status === 'cancelled') {
    return JSON.stringify({
      status: 'cancelled',
      flightNumber: flightNumber.toUpperCase(),
      airline: airlineName,
      scheduledDeparture: scheduled,
      reason,
      message: '航班已取消，请联系航空公司办理改签或退票',
      refundPolicy: '全额退款，或免费改签同日/次日航班',
    })
  }

  // delayed
  const delayMinutes = [30, 45, 60, 90, 120, 150, 180][rand(7)]
  const delayedH = Math.floor((scheduledH * 60 + scheduledM + delayMinutes) / 60) % 24
  const delayedM = (scheduledM + delayMinutes) % 60
  const delayed = `${String(delayedH).padStart(2, '0')}:${String(delayedM).padStart(2, '0')}`

  return JSON.stringify({
    status: 'delayed',
    flightNumber: flightNumber.toUpperCase(),
    airline: airlineName,
    scheduledDeparture: scheduled,
    estimatedDeparture: delayed,
    delayMinutes,
    reason,
    gate: `T${rand(3) + 1}-${String(rand(60) + 1).padStart(2, '0')}`,
    message: `航班延误约 ${delayMinutes} 分钟，原因：${reason}`,
  })
}

// 备选路线推荐工具
export function suggestAlternativeRoute(
  origin: string,
  destination: string,
  reason: string
): string {
  const now = new Date()
  const h = now.getHours()

  // 生成几个备选方案
  const alternatives = []

  // 方案1：改乘高铁
  const trainRoutes: Record<string, { duration: string; price: string; depart: string }> = {
    '北京-上海': { duration: '4h18m', price: '553 元起', depart: `${h + 1}:30` },
    '上海-北京': { duration: '4h18m', price: '553 元起', depart: `${h + 1}:00` },
    '北京-成都': { duration: '8h30m', price: '465 元起', depart: `${(h + 2) % 24}:00` },
    '上海-成都': { duration: '11h22m', price: '412 元起', depart: `${(h + 1) % 24}:30` },
    '广州-上海': { duration: '5h53m', price: '463 元起', depart: `${(h + 1) % 24}:15` },
  }
  const routeKey = `${origin}-${destination}`
  const trainInfo = trainRoutes[routeKey]
  if (trainInfo) {
    alternatives.push({
      type: '🚄 高铁',
      option: `${origin} → ${destination}`,
      depart: trainInfo.depart,
      duration: trainInfo.duration,
      price: trainInfo.price,
      tip: '准点率高，不受天气影响，推荐首选',
    })
  }

  // 方案2：改签次日航班
  const nextH = [7, 8, 9, 10, 14, 15, 16][Math.floor(Math.random() * 7)]
  const nextM = [0, 30][Math.floor(Math.random() * 2)]
  alternatives.push({
    type: '✈️ 改签航班',
    option: `明日 ${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')} 航班`,
    price: '免费改签（延误超 2 小时）',
    tip: '凭延误证明可免费改签，联系柜台或 App 办理',
  })

  // 方案3：改签当日其他航班
  const altH = (h + 3) % 24
  const altM = [0, 20, 40][Math.floor(Math.random() * 3)]
  alternatives.push({
    type: '✈️ 当日其他班次',
    option: `今日 ${String(altH).padStart(2, '0')}:${String(altM).padStart(2, '0')} 备用航班`,
    price: '免费改签或差价补票',
    tip: '座位有限，建议尽快办理',
  })

  const result = {
    origin,
    destination,
    delayReason: reason,
    alternatives,
    tips: [
      '延误超 2 小时可申请餐食补贴（部分航空）',
      '延误超 4 小时可申请全额退款或免费改签',
      '保留登机牌和延误证明，可用于理赔',
      '出行前可开通「航班延误险」，自动理赔',
    ],
  }

  return JSON.stringify(result)
}
