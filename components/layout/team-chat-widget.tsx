'use client'

import * as React from 'react'
import { MessageCircle, Send, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'

type ChatData = {
  currentUserId: string
  users: Array<{ id: string; name: string; department: string; role: string }>
  conversations: Array<{
    user: { id: string; name: string; department: string; role: string }
    conversationId: string
    messages: Array<{
      id: string
      fromUserId: string
      toUserId: string
      message: string
      createdAt: string
    }>
    lastMessage: {
      id: string
      message: string
      createdAt: string
    } | null
  }>
}

export function TeamChatWidget() {
  const [open, setOpen] = React.useState(false)
  const [data, setData] = React.useState<ChatData | null>(null)
  const [activeUserId, setActiveUserId] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState('')

  const loadChat = React.useCallback(async () => {
    try {
      const response = await fetch('/api/team/chat', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })

      if (!response.ok) return
      const payload = await response.json()
      setData(payload)
      setActiveUserId((current) => current ?? payload.users[0]?.id ?? null)
    } catch (error) {
      console.error('Chat yüklənmədi:', error)
    }
  }, [])

  React.useEffect(() => {
    if (!open) return
    void loadChat()
  }, [open, loadChat])

  const activeConversation = data?.conversations.find((conversation) => conversation.user.id === activeUserId) ?? null

  const sendMessage = async () => {
    if (!activeUserId || message.trim().length === 0) return

    await fetch('/api/team/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toUserId: activeUserId,
        message,
      }),
    })

    setMessage('')
    await loadChat()
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <Button className="rounded-full shadow-lg" size="icon" onClick={() => setOpen(true)}>
          <MessageCircle className="size-5" />
        </Button>
      ) : (
        <Card className="w-[360px] shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base">Komanda Mesajları</CardTitle>
            <Button variant="ghost" size="icon" className="size-8" onClick={() => setOpen(false)}>
              <X className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2 overflow-auto pb-1">
              {data?.users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setActiveUserId(user.id)}
                  className={`rounded-full border px-3 py-1 text-xs ${activeUserId === user.id ? 'bg-primary text-primary-foreground' : 'bg-background'}`}
                >
                  {user.name}
                </button>
              ))}
            </div>
            <ScrollArea className="h-72 rounded-lg border p-3">
              <div className="space-y-3">
                {activeConversation?.messages.map((item) => {
                  const isMine = item.fromUserId === data?.currentUserId
                  return (
                    <div key={item.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${isMine ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p>{item.message}</p>
                        <p className={`mt-1 text-[10px] ${isMine ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                          {new Date(item.createdAt).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  )
                })}
                {!activeConversation?.messages.length && (
                  <p className="text-sm text-muted-foreground">Mesaj yoxdur</p>
                )}
              </div>
            </ScrollArea>
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Mesaj yazın..."
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void sendMessage()
                  }
                }}
              />
              <Button size="icon" onClick={() => void sendMessage()}>
                <Send className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
