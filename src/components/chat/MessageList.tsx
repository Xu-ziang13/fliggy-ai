'use client'

import { cn } from '@/lib/utils'
import { Cloud, Utensils, MapPin, Loader2, DollarSign, CalendarDays, Copy, Check, PlaneTakeoff, RouteOff } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useState } from 'react'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  toolCalls?: { tool: string; args: Record<string, string> }[]
  streaming?: boolean
}

const TOOL_META: Record<string, { icon: React.ReactNode; label: string }> = {
  get_weather: { icon: <Cloud className="h-3.5 w-3.5" />, label: '查询天气' },
  search_restaurants: { icon: <Utensils className="h-3.5 w-3.5" />, label: '查找餐厅' },
  get_attractions: { icon: <MapPin className="h-3.5 w-3.5" />, label: '查找景点' },
  get_exchange_rates: { icon: <DollarSign className="h-3.5 w-3.5" />, label: '查询汇率' },
  plan_itinerary: { icon: <CalendarDays className="h-3.5 w-3.5" />, label: '规划行程' },
  check_flight_delay: { icon: <PlaneTakeoff className="h-3.5 w-3.5" />, label: '查询航班' },
  suggest_alternative_route: { icon: <RouteOff className="h-3.5 w-3.5" />, label: '备选路线' },
}

function ToolBadge({ tool, args }: { tool: string; args: Record<string, string> }) {
  const meta = TOOL_META[tool] || { icon: null, label: tool }
  const city = args.city || args.base_currency || ''
  const extra = args.cuisine ? `·${args.cuisine}` : args.days ? `·${args.days}天` : ''
  return (
    <span className="inline-flex items-center gap-1 text-xs text-orange-600 bg-orange-50 border border-orange-100 rounded-full px-2.5 py-1">
      {meta.icon}
      {meta.label}{city ? `：${city}${extra}` : ''}
    </span>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600"
      title="复制"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user'

  return (
    <div className={cn('flex gap-3 px-4 py-3 group', isUser && 'flex-row-reverse')}>
      {/* 头像 */}
      <div className={cn(
        'shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
        isUser
          ? 'bg-orange-500 text-white'
          : 'bg-gradient-to-br from-orange-400 to-pink-500 text-white'
      )}>
        {isUser ? '我' : '✈'}
      </div>

      <div className={cn('flex flex-col gap-1.5 max-w-[80%]', isUser && 'items-end')}>
        {/* 工具调用标签 */}
        {msg.toolCalls && msg.toolCalls.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {msg.toolCalls.map((tc, i) => (
              <ToolBadge key={i} tool={tc.tool} args={tc.args} />
            ))}
          </div>
        )}

        {/* 消息气泡 */}
        <div className={cn(
          'rounded-2xl px-4 py-2.5 text-sm leading-relaxed relative',
          isUser
            ? 'bg-orange-500 text-white rounded-tr-sm'
            : 'bg-white border border-zinc-100 text-zinc-800 rounded-tl-sm shadow-sm'
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : msg.content ? (
            <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-strong:text-zinc-900 prose-code:text-orange-600 prose-code:bg-orange-50 prose-code:px-1 prose-code:rounded prose-pre:bg-zinc-50 prose-pre:border prose-pre:border-zinc-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {msg.content}
              </ReactMarkdown>
              {msg.streaming && (
                <span className="inline-block w-0.5 h-4 bg-orange-400 animate-pulse ml-0.5 align-middle" />
              )}
            </div>
          ) : msg.streaming ? (
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              思考中...
            </span>
          ) : null}
        </div>

        {/* 复制按钮 */}
        {!isUser && msg.content && !msg.streaming && (
          <div className="flex items-center gap-1 px-1">
            <CopyButton text={msg.content} />
          </div>
        )}
      </div>
    </div>
  )
}

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div className="flex flex-col py-2">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} msg={msg} />
      ))}
    </div>
  )
}
