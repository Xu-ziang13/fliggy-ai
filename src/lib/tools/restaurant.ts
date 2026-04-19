// 餐厅推荐工具（模拟数据，可接入大众点评/高德 API）
export async function searchRestaurants(city: string, cuisine?: string): Promise<string> {
  const restaurants: Record<string, { name: string; type: string; rating: string; price: string; must: string }[]> = {
    三亚: [
      { name: '鹿回头渔港海鲜广场', type: '海鲜', rating: '4.8⭐', price: '人均 150 元', must: '清蒸石斑、椰子鸡' },
      { name: '小渔村海鲜餐厅', type: '海鲜', rating: '4.6⭐', price: '人均 120 元', must: '白灼虾、炭烤生蚝' },
      { name: '椰香岛海南菜', type: '海南菜', rating: '4.7⭐', price: '人均 80 元', must: '文昌鸡、海南粉' },
      { name: 'The Cliff 悬崖餐厅', type: '西餐/海景', rating: '4.9⭐', price: '人均 400 元', must: '龙虾套餐、日落下午茶' },
    ],
    北京: [
      { name: '全聚德（王府井店）', type: '北京烤鸭', rating: '4.7⭐', price: '人均 200 元', must: '片皮鸭、鸭架汤' },
      { name: '簋街胡大饭馆', type: '小龙虾/川菜', rating: '4.6⭐', price: '人均 120 元', must: '麻辣小龙虾、麻辣香锅' },
      { name: '老北京炸酱面大王', type: '北京小吃', rating: '4.5⭐', price: '人均 40 元', must: '炸酱面、豆汁焦圈' },
      { name: '四季民福烤鸭', type: '北京烤鸭', rating: '4.8⭐', price: '人均 150 元', must: '挂炉烤鸭、芸豆卷' },
    ],
    上海: [
      { name: '南翔馒头店（城隍庙）', type: '上海小吃', rating: '4.6⭐', price: '人均 60 元', must: '小笼包、蟹粉小笼' },
      { name: '福1088', type: '沪菜', rating: '4.8⭐', price: '人均 300 元', must: '松鼠桂鱼、红烧肉' },
      { name: '老吉士酒家', type: '本帮菜', rating: '4.7⭐', price: '人均 120 元', must: '腌笃鲜、响油鳝糊' },
      { name: 'Lost Heaven 花马天堂', type: '云南菜/东南亚', rating: '4.7⭐', price: '人均 180 元', must: '过桥米线、菌子火锅' },
    ],
    成都: [
      { name: '龙抄手（春熙路店）', type: '川菜/小吃', rating: '4.6⭐', price: '人均 60 元', must: '抄手、担担面' },
      { name: '巴国布衣', type: '川菜', rating: '4.7⭐', price: '人均 120 元', must: '麻婆豆腐、夫妻肺片' },
      { name: '蜀九香火锅', type: '川式火锅', rating: '4.8⭐', price: '人均 100 元', must: '红汤锅底、毛肚、鸭肠' },
      { name: '文殊坊小吃街', type: '成都小吃', rating: '4.5⭐', price: '人均 40 元', must: '冒菜、钵钵鸡、糖油果子' },
    ],
  }

  const defaultList = [
    { name: '当地特色餐厅', type: '地方菜', rating: '4.5⭐', price: '人均 80-150 元', must: '各类地方特色菜肴' },
    { name: '老字号小吃店', type: '小吃', rating: '4.4⭐', price: '人均 30-60 元', must: '当地传统小吃' },
    { name: '夜市摊位', type: '地方小吃', rating: '4.3⭐', price: '人均 20-40 元', must: '烧烤、炒菜、各类零食' },
  ]

  let list = restaurants[city] || defaultList

  if (cuisine) {
    const filtered = list.filter(r =>
      r.type.includes(cuisine) || r.must.includes(cuisine) || r.name.includes(cuisine)
    )
    if (filtered.length > 0) list = filtered
  }

  const result = list.map((r, i) =>
    `${i + 1}. **${r.name}**\n   🍽 ${r.type} | ${r.rating} | ${r.price}\n   🌟 必点：${r.must}`
  ).join('\n\n')

  const cuisineTag = cuisine ? `（${cuisine}）` : ''
  return `🍜 ${city} 餐厅推荐${cuisineTag}：\n\n${result}\n\n💡 建议提前在大众点评/美团上预约，节假日人气餐厅需排队。`
}
