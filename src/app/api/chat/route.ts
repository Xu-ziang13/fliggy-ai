import OpenAI from 'openai'
import { NextRequest } from 'next/server'
import { getWeather, getAttractions } from '@/lib/tools/travel'
import { searchRestaurants } from '@/lib/tools/restaurant'
import { getExchangeRates, planItinerary } from '@/lib/tools/itinerary'
import { checkFlightDelay, suggestAlternativeRoute } from '@/lib/tools/flight'

const client = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY,
  baseURL: process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
})

const MODEL = process.env.DASHSCOPE_MODEL || 'qwen-plus'

const TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: '查询某个城市或旅游目的地的实时天气情况，包括温度、湿度、风速等',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: '城市名称，如"三亚"、"北京"、"东京"' },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_restaurants',
      description: '推荐某城市的特色餐厅和美食，可以按菜系筛选',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: '城市名称' },
          cuisine: { type: 'string', description: '菜系类型，如"火锅"、"海鲜"、"本帮菜"，可不填' },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_attractions',
      description: '推荐某城市的热门景点、打卡地，包括门票和游览建议',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: '城市名称' },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_exchange_rates',
      description: '查询实时外汇汇率，出境旅行换汇参考',
      parameters: {
        type: 'object',
        properties: {
          base_currency: {
            type: 'string',
            description: '基准货币代码，如 CNY（人民币）、USD（美元）、EUR（欧元）',
          },
        },
        required: ['base_currency'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'plan_itinerary',
      description: '为用户生成详细的多日旅行行程规划，包含每天的景点、餐厅和实用贴士',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: '目的地城市' },
          days: { type: 'number', description: '旅行天数，如 3、5、7' },
          interests: {
            type: 'string',
            description: '兴趣偏好，如"美食打卡"、"历史文化"、"亲子游"、"自然风光"，可不填',
          },
        },
        required: ['city', 'days'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_flight_delay',
      description: '查询航班实时状态，包括是否延误、延误原因、预计起飞时间',
      parameters: {
        type: 'object',
        properties: {
          flight_number: {
            type: 'string',
            description: '航班号，如 CA1234、MU5678、CZ3901',
          },
        },
        required: ['flight_number'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'suggest_alternative_route',
      description: '当航班延误或取消时，推荐备选出行路线（高铁/改签等方案）',
      parameters: {
        type: 'object',
        properties: {
          origin: { type: 'string', description: '出发城市' },
          destination: { type: 'string', description: '目的地城市' },
          reason: { type: 'string', description: '延误或取消原因' },
        },
        required: ['origin', 'destination', 'reason'],
      },
    },
  },
]

const SYSTEM_PROMPT = `你是飞猪旅行 AI 助手，一个专业、热情的旅行规划专家。你能帮助用户：
- 查询旅游目的地实时天气
- 推荐当地特色餐厅和美食
- 介绍热门景点和旅游攻略
- 查询出境旅行实时汇率
- 制定个性化多日旅行行程
- 查询航班实时延误状态
- 航班延误/取消时推荐备选路线

回答时充满热情，善用 emoji，使用 Markdown 格式让内容清晰易读。
当 plan_itinerary 工具返回 JSON 中有 instruction 字段时，按照 instruction 的要求直接生成完整行程内容。
当 check_flight_delay 返回延误或取消状态时，主动调用 suggest_alternative_route 给出备选方案。`

async function executeTool(name: string, args: Record<string, string & number>): Promise<string> {
  switch (name) {
    case 'get_weather':
      return getWeather(args.city as string)
    case 'search_restaurants':
      return searchRestaurants(args.city as string, args.cuisine as string)
    case 'get_attractions':
      return getAttractions(args.city as string)
    case 'get_exchange_rates':
      return getExchangeRates(args.base_currency as string)
    case 'plan_itinerary':
      return planItinerary(args.city as string, Number(args.days), args.interests as string)
    case 'check_flight_delay':
      return checkFlightDelay(args.flight_number as string)
    case 'suggest_alternative_route':
      return suggestAlternativeRoute(args.origin as string, args.destination as string, args.reason as string)
    default:
      return '工具不存在'
  }
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json()

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))

      try {
        // 第一轮：LLM 决定是否调用工具
        const response = await client.chat.completions.create({
          model: MODEL,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          tools: TOOLS,
          tool_choice: 'auto',
        })

        const msg = response.choices[0].message
        const toolCalls = msg.tool_calls

        if (!toolCalls || toolCalls.length === 0) {
          // 无工具调用，直接流式输出
          const streamResp = await client.chat.completions.create({
            model: MODEL,
            messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
            stream: true,
          })
          for await (const chunk of streamResp) {
            const delta = chunk.choices[0]?.delta?.content
            if (delta) send({ type: 'text', content: delta })
          }
        } else {
          // 有工具调用：通知前端
          for (const tc of toolCalls) {
            const args = JSON.parse(tc.function.arguments)
            send({ type: 'tool_start', tool: tc.function.name, args })
          }

          // 执行所有工具
          const toolResults: OpenAI.Chat.ChatCompletionToolMessageParam[] = []
          for (const tc of toolCalls) {
            const args = JSON.parse(tc.function.arguments)
            const result = await executeTool(tc.function.name, args)
            send({ type: 'tool_result', tool: tc.function.name, result })
            toolResults.push({ role: 'tool', tool_call_id: tc.id, content: result })
          }

          // 第二轮：流式输出最终回答
          const finalStream = await client.chat.completions.create({
            model: MODEL,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              ...messages,
              msg,
              ...toolResults,
            ],
            stream: true,
          })
          for await (const chunk of finalStream) {
            const delta = chunk.choices[0]?.delta?.content
            if (delta) send({ type: 'text', content: delta })
          }
        }

        send({ type: 'done' })
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : '未知错误'
        send({ type: 'error', message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  })
}
