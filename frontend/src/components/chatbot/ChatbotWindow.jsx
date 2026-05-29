import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, MapPin, X } from 'lucide-react'
import api from '../../services/api'
import { useNavigate } from 'react-router-dom'

export default function ChatbotWindow({ onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      type: 'chat',
      content: "Hi! I'm your WanderNest travel assistant. Ask me anything — where to go, what packages suit you, budget tips, or just say hi! 👋"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { role: 'user', type: 'chat', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)

    // History = all prior messages except the initial bot greeting and the message we're about to send
    const history = next
      .slice(1, -1)
      .map(m => ({
        role: m.role,
        content: m.type === 'recommendations'
          ? '[Showed package recommendations]'
          : (m.reply || m.content || '')
      }))

    try {
      const res = await api.post('/chatbot/suggest', { message: text, history }, { timeout: 40000 })
      const data = res.data.data
      setMessages(prev => [...prev, { role: 'assistant', ...data }])
    } catch (err) {
      const isTimeout = err.code === 'ECONNABORTED' || err.message?.includes('timeout')
      setMessages(prev => [...prev, {
        role: 'assistant',
        type: 'chat',
        content: isTimeout
          ? "Sorry, that took too long. Please try again in a moment."
          : "I'm having trouble connecting right now. Please try again shortly."
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="w-[380px] bg-card rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[580px]">

      {/* Header */}
      <div className="bg-gradient-to-r from-rose-600 to-rose-800 px-4 py-3 text-white flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 rounded-full p-1.5">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-sm">WanderNest AI</p>
            <p className="text-[10px] text-rose-200">Your personal travel copilot</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3" style={{ scrollbarWidth: 'none' }}>
        {messages.map((msg, i) => (
          <ChatMessage key={i} msg={msg} onViewPackage={(id) => { navigate(`/packages/${id}`); onClose() }} />
        ))}
        {loading && (
          <div className="flex gap-2 items-end">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MapPin className="h-3 w-3 text-primary" />
            </div>
            <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips — only show when just the greeting is there */}
      {messages.length === 1 && !loading && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {["Beach holiday for family", "Adventure trekking", "Cultural heritage tour", "Budget trip under ₹10k"].map(s => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="text-xs text-primary bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-full px-2.5 py-1 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border px-3 py-2 flex gap-2 flex-shrink-0">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          rows={1}
          className="flex-1 text-sm border border-input bg-background rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring resize-none leading-5"
          style={{ maxHeight: '80px', overflowY: 'auto' }}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="bg-primary hover:bg-primary/90 disabled:opacity-40 text-primary-foreground rounded-xl p-2 transition-colors self-end flex-shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function ChatMessage({ msg, onViewPackage }) {
  const isUser = msg.role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-3 py-2 max-w-[78%]">
          <p className="text-sm">{msg.content}</p>
        </div>
      </div>
    )
  }

  // Assistant chat reply
  if (msg.type === 'chat') {
    return (
      <div className="flex gap-2 items-end">
        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <MapPin className="h-3 w-3 text-primary" />
        </div>
        <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2 max-w-[82%]">
          <p className="text-sm text-foreground leading-relaxed">{msg.reply || msg.content}</p>
        </div>
      </div>
    )
  }

  // Assistant recommendations
  if (msg.type === 'recommendations') {
    const recs = msg.recommendations || []
    return (
      <div className="flex gap-2 items-start">
        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
          <MapPin className="h-3 w-3 text-primary" />
        </div>
        <div className="flex-1 space-y-2 max-w-[82%]">
          {msg.note && (
            <p className="text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg px-2 py-1">{msg.note}</p>
          )}
          {!msg.note && (
            <p className="text-xs text-muted-foreground bg-muted rounded-2xl rounded-bl-sm px-3 py-2">Here are my top picks for you:</p>
          )}
          {recs.map((rec, i) => (
            <div key={i} className="border border-primary/20 rounded-xl p-2.5 bg-gradient-to-br from-primary/5 to-card">
              <div className="flex items-start gap-1.5 mb-1">
                <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                <p className="font-semibold text-sm text-foreground leading-tight">{rec.packageName}</p>
              </div>
              <p className="text-xs text-muted-foreground mb-1.5 leading-relaxed pl-5">{rec.reason}</p>
              <div className="flex items-center justify-between pl-5">
                <div className="flex gap-2 text-xs">
                  {rec.price && <span className="text-green-600 dark:text-green-400 font-semibold">₹{Number(rec.price).toLocaleString()}/person</span>}
                  {rec.duration && <span className="text-muted-foreground">{rec.duration}</span>}
                </div>
                <button
                  onClick={() => onViewPackage(rec.packageId)}
                  className="text-[11px] bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg px-2 py-0.5 transition-colors"
                >
                  View →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return null
}
