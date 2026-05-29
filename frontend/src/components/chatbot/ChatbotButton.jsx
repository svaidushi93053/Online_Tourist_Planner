import { useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import ChatbotWindow from './ChatbotWindow'

export default function ChatbotButton() {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && <ChatbotWindow onClose={() => setOpen(false)} />}
      <button
        onClick={() => setOpen(o => !o)}
        className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full p-4 shadow-2xl transition-all duration-200 hover:scale-110 flex items-center gap-2"
        title="AI Travel Assistant"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && <span className="text-sm font-medium pr-1">Travel AI</span>}
      </button>
    </div>
  )
}
