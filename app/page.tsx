'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  FiCalendar,
  FiMessageSquare,
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiSend,
  FiMail,
  FiChevronDown,
  FiChevronRight,
  FiMenu,
  FiSettings,
  FiTrendingUp,
  FiUsers,
  FiLoader
} from 'react-icons/fi'
import { SiSlack } from 'react-icons/si'
import Link from 'next/link'

// Agent IDs
const AGENTS = {
  TEAM_COORDINATOR: '69851313d224cd4e4ce172a7',
  MEETING_INTELLIGENCE: '698512c912cb696a0603caac',
  PROJECT_MONITOR: '698512e3cf3bc9dccd672605',
  COMMUNICATION: '698512fbd224cd4e4ce172a6',
}

// TypeScript Interfaces based on actual test responses
interface DigestData {
  digest_summary: string
  meeting_summaries: string[]
  project_alerts: string[]
  action_items: string[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface DeliveryState {
  channel: string
  recipient: string
  platform: 'slack' | 'email'
  status: 'idle' | 'sending' | 'success' | 'error'
  message?: string
}

// Components

// Stat Card Component
function StatCard({ icon: Icon, label, value, color }: {
  icon: any
  label: string
  value: number | string
  color: string
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

// Meeting Card Component
function MeetingCard({ meeting, index }: { meeting: string, index: number }) {
  const [isOpen, setIsOpen] = useState(false)

  // Parse meeting string (from test data format)
  const lines = meeting.split('\n').filter(line => line.trim())
  const titleMatch = lines[0]?.match(/\*\*(.+?)\*\*/)
  const title = titleMatch ? titleMatch[1] : `Meeting ${index + 1}`
  const timeMatch = meeting.match(/Start Time: (.+?)(\n|$)/)
  const time = timeMatch ? timeMatch[1] : ''

  // Extract meeting type from title
  const getType = (title: string) => {
    if (title.toLowerCase().includes('standup')) return 'standup'
    if (title.toLowerCase().includes('1-on-1') || title.toLowerCase().includes('one-on-one')) return '1-on-1'
    if (title.toLowerCase().includes('review')) return 'review'
    return 'meeting'
  }

  const type = getType(title)

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'standup': return 'bg-blue-500'
      case '1-on-1': return 'bg-purple-500'
      case 'review': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-teal-50 rounded-lg">
                  <FiCalendar className="w-4 h-4 text-teal-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-sm font-semibold">{title}</CardTitle>
                  {time && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <FiClock className="w-3 h-3" />
                      {new Date(time).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`${getTypeBadgeColor(type)} text-white text-xs`}>
                  {type}
                </Badge>
                {isOpen ? (
                  <FiChevronDown className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {meeting}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

// Digest Section Component
function DigestSection({
  title,
  content,
  icon: Icon,
  defaultOpen = false
}: {
  title: string
  content: string[]
  icon: any
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className="w-5 h-5 text-teal-600" />
                <CardTitle className="text-base">{title}</CardTitle>
                <Badge variant="outline" className="ml-2">
                  {content.length}
                </Badge>
              </div>
              {isOpen ? (
                <FiChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <FiChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>
            <div className="space-y-3">
              {content.map((item, index) => (
                <div key={index} className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

// Action Item Component
function ActionItemsList({ items }: { items: string[] }) {
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set())

  const toggleItem = (index: number) => {
    const newChecked = new Set(checkedItems)
    if (newChecked.has(index)) {
      newChecked.delete(index)
    } else {
      newChecked.add(index)
    }
    setCheckedItems(newChecked)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FiCheckCircle className="w-5 h-5 text-teal-600" />
          <CardTitle className="text-base">Action Items</CardTitle>
          <Badge variant="outline" className="ml-2">
            {items.length - checkedItems.size} pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-start gap-3 p-2 rounded hover:bg-gray-50 transition-colors">
              <Checkbox
                checked={checkedItems.has(index)}
                onCheckedChange={() => toggleItem(index)}
                className="mt-0.5"
              />
              <span className={`text-sm flex-1 ${checkedItems.has(index) ? 'line-through text-muted-foreground' : ''}`}>
                {item}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Chat Drawer Component
function ChatDrawer({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const suggestedQueries = [
    "What's blocking the launch?",
    "Prepare agenda for tomorrow's standup",
    "Generate weekly digest",
    "Show upcoming meetings"
  ]

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const result = await callAIAgent(text, AGENTS.TEAM_COORDINATOR)

      let responseText = ''
      if (result.success && result.response.result) {
        // Handle structured response
        if (typeof result.response.result === 'object') {
          responseText = JSON.stringify(result.response.result, null, 2)
        } else {
          responseText = String(result.response.result)
        }
      } else {
        responseText = result.error || 'Sorry, I encountered an error processing your request.'
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: responseText,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-[500px] sm:max-w-[500px] flex flex-col p-0">
        <SheetHeader className="p-6 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <FiMessageSquare className="w-5 h-5 text-teal-600" />
            Team Assistant Chat
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                <FiMessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">Start a conversation with your team assistant</p>
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-medium">Try asking:</p>
                  {suggestedQueries.slice(0, 2).map((query, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => sendMessage(query)}
                    >
                      {query}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="text-sm whitespace-pre-wrap break-words">
                    {message.content}
                  </div>
                  <div className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-teal-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-3">
                  <FiLoader className="w-4 h-4 animate-spin text-gray-500" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {messages.length === 0 && (
          <div className="px-6 pb-4">
            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((query, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => sendMessage(query)}
                  disabled={loading}
                >
                  {query}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="p-6 pt-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about meetings, projects, or team status..."
              disabled={loading}
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !input.trim()} size="icon">
              <FiSend className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// Main Dashboard Component
export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [digestType, setDigestType] = useState<'daily' | 'weekly' | null>(null)
  const [digestData, setDigestData] = useState<DigestData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [delivery, setDelivery] = useState<DeliveryState>({
    channel: 'general',
    recipient: '',
    platform: 'slack',
    status: 'idle'
  })

  const today = new Date()
  const greeting = `Good ${today.getHours() < 12 ? 'Morning' : today.getHours() < 18 ? 'Afternoon' : 'Evening'}`

  const generateDigest = async (type: 'daily' | 'weekly') => {
    setLoading(true)
    setError(null)
    setDigestType(type)
    setDigestData(null)

    try {
      const message = type === 'daily'
        ? 'Generate a daily digest for today with meeting agendas, project status, and any urgent items'
        : 'Generate a weekly digest with all meetings, project status, and action items for this week'

      const result = await callAIAgent(message, AGENTS.TEAM_COORDINATOR)

      if (result.success && result.response.result) {
        const data = result.response.result as DigestData
        setDigestData(data)
      } else {
        setError(result.error || 'Failed to generate digest')
      }
    } catch (err) {
      setError('An error occurred while generating the digest')
    } finally {
      setLoading(false)
    }
  }

  const sendToSlack = async () => {
    if (!digestData) return

    setDelivery(prev => ({ ...prev, status: 'sending' }))

    try {
      const message = `Send this digest to Slack channel #${delivery.channel}:\n\n${JSON.stringify(digestData, null, 2)}`
      const result = await callAIAgent(message, AGENTS.COMMUNICATION)

      if (result.success) {
        setDelivery(prev => ({
          ...prev,
          status: 'success',
          message: 'Successfully sent to Slack!'
        }))
        setTimeout(() => {
          setDelivery(prev => ({ ...prev, status: 'idle', message: undefined }))
        }, 3000)
      } else {
        setDelivery(prev => ({
          ...prev,
          status: 'error',
          message: result.error || 'Failed to send to Slack'
        }))
      }
    } catch (err) {
      setDelivery(prev => ({
        ...prev,
        status: 'error',
        message: 'An error occurred'
      }))
    }
  }

  const sendToEmail = async () => {
    if (!digestData || !delivery.recipient) return

    setDelivery(prev => ({ ...prev, status: 'sending' }))

    try {
      const message = `Send this digest via email to ${delivery.recipient}:\n\n${JSON.stringify(digestData, null, 2)}`
      const result = await callAIAgent(message, AGENTS.COMMUNICATION)

      if (result.success) {
        setDelivery(prev => ({
          ...prev,
          status: 'success',
          message: 'Successfully sent via email!'
        }))
        setTimeout(() => {
          setDelivery(prev => ({ ...prev, status: 'idle', message: undefined }))
        }, 3000)
      } else {
        setDelivery(prev => ({
          ...prev,
          status: 'error',
          message: result.error || 'Failed to send email'
        }))
      }
    } catch (err) {
      setDelivery(prev => ({
        ...prev,
        status: 'error',
        message: 'An error occurred'
      }))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-20 hidden lg:block">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
              <FiUsers className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg">Team Manager</h1>
          </div>

          <nav className="space-y-2">
            <Link href="/">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-teal-50 text-teal-600 cursor-pointer">
                <FiTrendingUp className="w-4 h-4" />
                <span className="font-medium text-sm">Dashboard</span>
              </div>
            </Link>
            <Link href="/settings">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 cursor-pointer">
                <FiSettings className="w-4 h-4" />
                <span className="font-medium text-sm">Settings</span>
              </div>
            </Link>
          </nav>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-10 flex items-center px-4">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <FiMenu className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2 ml-4">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
            <FiUsers className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg">Team Manager</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-[1800px] mx-auto">
          {/* Header Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{greeting}!</CardTitle>
                  <CardDescription className="mt-1">
                    {today.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </CardDescription>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <StatCard icon={FiCalendar} label="Meetings" value={digestData?.meeting_summaries.length || 0} color="bg-blue-500" />
                  <StatCard icon={FiCheckCircle} label="Tasks" value={digestData?.action_items.length || 0} color="bg-green-500" />
                  <StatCard icon={FiAlertCircle} label="Alerts" value={digestData?.project_alerts.length || 0} color="bg-orange-500" />
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Quick Actions */}
          <div className="mb-6 flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => generateDigest('daily')}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 flex-1 sm:flex-none"
            >
              {loading && digestType === 'daily' ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FiCalendar className="w-4 h-4 mr-2" />
                  Generate Daily Digest
                </>
              )}
            </Button>
            <Button
              onClick={() => generateDigest('weekly')}
              disabled={loading}
              variant="outline"
              className="flex-1 sm:flex-none"
            >
              {loading && digestType === 'weekly' ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FiCalendar className="w-4 h-4 mr-2" />
                  Generate Weekly Digest
                </>
              )}
            </Button>
          </div>

          {/* Error Display */}
          {error && (
            <Card className="mb-6 border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <FiAlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-900">Error</p>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-1 space-y-4">
                <Skeleton className="h-[200px] w-full" />
                <Skeleton className="h-[200px] w-full" />
              </div>
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-[300px] w-full" />
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !digestData && (
            <Card className="mb-6">
              <CardContent className="p-12 text-center">
                <FiCalendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">No Digest Generated Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Click "Generate Daily Digest" or "Generate Weekly Digest" to get started
                </p>
                <Button onClick={() => generateDigest('daily')} className="bg-teal-600 hover:bg-teal-700">
                  <FiCalendar className="w-4 h-4 mr-2" />
                  Generate Daily Digest
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Digest Content */}
          {digestData && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Left Column - Meetings */}
                <div className="lg:col-span-1 space-y-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <FiCalendar className="w-5 h-5 text-teal-600" />
                    Upcoming Meetings
                  </h2>
                  {digestData.meeting_summaries.length > 0 ? (
                    digestData.meeting_summaries.map((meeting, index) => (
                      <MeetingCard key={index} meeting={meeting} index={index} />
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        <FiCalendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">No meetings scheduled</p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Center Column - Digest Content */}
                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-lg font-semibold">
                    {digestType === 'daily' ? 'Daily' : 'Weekly'} Digest
                  </h2>

                  {digestData.digest_summary && (
                    <Card className="bg-teal-50 border-teal-200">
                      <CardContent className="p-4">
                        <p className="text-sm text-teal-900">{digestData.digest_summary}</p>
                      </CardContent>
                    </Card>
                  )}

                  <DigestSection
                    title="Project Alerts"
                    content={digestData.project_alerts}
                    icon={FiAlertCircle}
                    defaultOpen={true}
                  />

                  <ActionItemsList items={digestData.action_items} />

                  {/* Delivery Options */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Deliver Digest</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Slack Delivery */}
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                            Slack Channel
                          </label>
                          <Input
                            value={delivery.channel}
                            onChange={(e) => setDelivery(prev => ({ ...prev, channel: e.target.value }))}
                            placeholder="general"
                            disabled={delivery.status === 'sending'}
                          />
                        </div>
                        <Button
                          onClick={sendToSlack}
                          disabled={delivery.status === 'sending' || !delivery.channel}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          {delivery.status === 'sending' && delivery.platform === 'slack' ? (
                            <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <SiSlack className="w-4 h-4 mr-2" />
                          )}
                          Send to Slack
                        </Button>
                      </div>

                      {/* Email Delivery */}
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                            Email Recipient
                          </label>
                          <Input
                            value={delivery.recipient}
                            onChange={(e) => setDelivery(prev => ({ ...prev, recipient: e.target.value }))}
                            placeholder="team@example.com"
                            disabled={delivery.status === 'sending'}
                          />
                        </div>
                        <Button
                          onClick={sendToEmail}
                          disabled={delivery.status === 'sending' || !delivery.recipient}
                          variant="outline"
                        >
                          {delivery.status === 'sending' && delivery.platform === 'email' ? (
                            <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <FiMail className="w-4 h-4 mr-2" />
                          )}
                          Send via Email
                        </Button>
                      </div>

                      {/* Delivery Status */}
                      {delivery.message && (
                        <div className={`p-3 rounded-lg text-sm ${
                          delivery.status === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {delivery.message}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Floating Chat Button */}
      <Button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg bg-teal-600 hover:bg-teal-700 z-10"
        size="icon"
      >
        <FiMessageSquare className="w-6 h-6" />
      </Button>

      {/* Chat Drawer */}
      <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  )
}
