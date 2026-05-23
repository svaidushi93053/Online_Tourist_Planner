import { useState } from 'react'
import { Send, Loader2, MapPin, Star } from 'lucide-react'
import api from '../../services/api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function ChatbotWindow({ onClose }) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const navigate = useNavigate()

  const handleSend = async () => {
    if (!message.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const res = await api.post('/chatbot/suggest', { message })
      setResult(res.data.data)
    } catch {
      toast.error('AI service unavailable. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[600px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 text-white">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 rounded-full p-1.5">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-sm">KT Travel AI Assistant</p>
            <p className="text-xs text-blue-200">Describe your dream trip — I'll find the best packages!</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!result && !loading && (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">✈️</div>
            <p className="text-gray-600 text-sm">Tell me what kind of trip you're dreaming of!</p>
            <div className="mt-3 space-y-1.5">
              {[
                "Beach holiday for 5 days with family",
                "Adventure trekking in mountains",
                "Cultural heritage tour of India",
                "Romantic honeymoon getaway"
              ].map(s => (
                <button
                  key={s}
                  onClick={() => setMessage(s)}
                  className="block w-full text-left text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg px-3 py-1.5 transition-colors"
                >
                  💡 {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-sm text-gray-500">Finding your perfect packages...</p>
          </div>
        )}

        {result && (
          <div className="space-y-3">
            {result.note && (
              <p className="text-xs text-yellow-600 bg-yellow-50 rounded p-2">{result.note}</p>
            )}
            <p className="text-xs text-gray-500 font-medium">Top 3 recommendations for you:</p>
            {(result.recommendations || []).map((rec, i) => (
              <div
                key={i}
                className="border border-blue-100 rounded-xl p-3 bg-gradient-to-br from-blue-50 to-white hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <p className="font-semibold text-sm text-gray-900">{rec.packageName}</p>
                    </div>
                    <p className="text-xs text-gray-600 mb-2 leading-relaxed">{rec.reason}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      {rec.price && <span className="text-green-700 font-semibold">₹{rec.price}/person</span>}
                      {rec.duration && <span className="text-blue-600">{rec.duration}</span>}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => { navigate(`/packages/${rec.packageId}`); onClose() }}
                  className="mt-2 w-full text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-1.5 transition-colors"
                >
                  View Package →
                </button>
              </div>
            ))}
            <button
              onClick={() => { setResult(null); setMessage('') }}
              className="w-full text-xs text-gray-500 hover:text-gray-700 py-1"
            >
              Ask something else
            </button>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex gap-2">
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your travel plans..."
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={2}
          />
          <button
            onClick={handleSend}
            disabled={loading || !message.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg p-2 transition-colors self-end"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1 text-center">Powered by OpenRouter AI</p>
      </div>
    </div>
  )
}
