'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatInput } from './ChatInput'
import { MessageList, Message } from './MessageList'
import { Plane, Trash2 } from 'lucide-react'

const SUGGESTIONS = [
  '三亚五月份天气怎么样？',
  '帮我规划成都5日游行程',
  '查一下 CA1234 航班延误情况',
  '出发去日本，帮我查一下汇率',
]

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(async (text: string) => {
    if (loading) return

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text }
    const assistantId = (Date.now() + 1).toString()
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '', streaming: true }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setLoading(true)

    const history = [...messages, userMsg].map(({ role, content }) => ({ role, content }))

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const json = JSON.parse(line.slice(6))

          if (json.type === 'tool_start') {
            setMessages((prev) => prev.map((m) =>
              m.id === assistantId
                ? { ...m, toolCalls: [...(m.toolCalls || []), { tool: json.tool, args: json.args }] }
                : m
            ))
          } else if (json.type === 'text') {
            setMessages((prev) => prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + json.content } : m
            ))
          } else if (json.type === 'done') {
            setMessages((prev) => prev.map((m) =>
              m.id === assistantId ? { ...m, streaming: false } : m
            ))
          } else if (json.type === 'error') {
            setMessages((prev) => prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `抱歉，出现了错误：${json.message}`, streaming: false }
                : m
            ))
          }
        }
      }
    } catch {
      setMessages((prev) => prev.map((m) =>
        m.id === assistantId
          ? { ...m, content: '网络错误，请稍后重试。', streaming: false }
          : m
      ))
    } finally {
      setLoading(false)
    }
  }, [loading, messages])

  return (
    <div className="flex flex-col h-screen bg-zinc-50">
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-6 py-4 bg-white border-b border-zinc-100 shadow-sm">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
          <Plane className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-zinc-900">飞猪旅行 AI 助手</h1>
          <p className="text-xs text-zinc-400">天气 · 餐厅 · 景点 · 汇率 · 行程规划</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-red-500 transition-colors"
              title="清空对话"
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </button>
          )}
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-zinc-400">在线</span>
          </span>
        </div>
      </header>

      {/* Messages */}
      <ScrollArea className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[60vh] px-6 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Plane className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-zinc-800 mb-2">你好，旅行者！✈️</h2>
              <p className="text-sm text-zinc-500">我是你的专属旅行助手，可以帮你查天气、找餐厅、推荐景点</p>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left text-sm px-3 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <MessageList messages={messages} />
        )}
        <div ref={bottomRef} />
      </ScrollArea>

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={loading} />
    </div>
  )
}
