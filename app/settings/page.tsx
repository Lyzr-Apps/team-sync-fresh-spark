'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  FiSettings,
  FiUsers,
  FiTrendingUp,
  FiCalendar,
  FiCheckCircle,
  FiAlertCircle,
  FiMail,
  FiClock,
  FiSave
} from 'react-icons/fi'
import { SiSlack, SiGooglecalendar, SiAsana, SiGmail } from 'react-icons/si'
import Link from 'next/link'

interface Integration {
  id: string
  name: string
  icon: any
  status: 'connected' | 'disconnected' | 'error'
  description: string
}

export default function SettingsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'google-calendar',
      name: 'Google Calendar',
      icon: SiGooglecalendar,
      status: 'connected',
      description: 'Sync meeting schedules and agendas'
    },
    {
      id: 'asana',
      name: 'Asana',
      icon: SiAsana,
      status: 'connected',
      description: 'Track project tasks and deadlines'
    },
    {
      id: 'slack',
      name: 'Slack',
      icon: SiSlack,
      status: 'connected',
      description: 'Send digests and notifications'
    },
    {
      id: 'gmail',
      name: 'Gmail',
      icon: SiGmail,
      status: 'connected',
      description: 'Send email digests and updates'
    }
  ])

  const [settings, setSettings] = useState({
    dailyDigestEnabled: true,
    dailyDigestTime: '09:00',
    weeklyDigestEnabled: true,
    weeklyDigestDay: 'monday',
    defaultSlackChannel: 'general',
    defaultEmailRecipient: '',
    digestTone: 'professional',
    includeMeetingAgendas: true,
    includeProjectAlerts: true,
    includeActionItems: true,
    notifyOnBlockers: true
  })

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')

  const handleSaveSettings = () => {
    setSaveStatus('saving')

    // Simulate API call
    setTimeout(() => {
      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }, 1000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-400'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Connected</Badge>
      case 'error':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Error</Badge>
      default:
        return <Badge variant="outline">Disconnected</Badge>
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
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 cursor-pointer">
                <FiTrendingUp className="w-4 h-4" />
                <span className="font-medium text-sm">Dashboard</span>
              </div>
            </Link>
            <Link href="/settings">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-teal-50 text-teal-600 cursor-pointer">
                <FiSettings className="w-4 h-4" />
                <span className="font-medium text-sm">Settings</span>
              </div>
            </Link>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 lg:p-8 max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Settings</h1>
            <p className="text-muted-foreground">
              Manage your integrations, digest preferences, and notification settings
            </p>
          </div>

          {/* Integrations Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
              <CardDescription>
                Connect your tools to enable team management features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {integrations.map((integration) => {
                  const Icon = integration.icon
                  return (
                    <div
                      key={integration.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg bg-gray-100`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{integration.name}</h3>
                            {getStatusBadge(integration.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {integration.description}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant={integration.status === 'connected' ? 'outline' : 'default'}
                        size="sm"
                      >
                        {integration.status === 'connected' ? 'Manage' : 'Connect'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Digest Schedule Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Digest Schedule</CardTitle>
              <CardDescription>
                Configure when and how often digests are generated
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Daily Digest */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="daily-digest" className="text-base font-medium">
                      Daily Digest
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a daily summary of meetings and tasks
                    </p>
                  </div>
                  <Switch
                    id="daily-digest"
                    checked={settings.dailyDigestEnabled}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, dailyDigestEnabled: checked })
                    }
                  />
                </div>

                {settings.dailyDigestEnabled && (
                  <div className="ml-6 space-y-2">
                    <Label htmlFor="daily-time" className="text-sm">
                      Delivery Time
                    </Label>
                    <Input
                      id="daily-time"
                      type="time"
                      value={settings.dailyDigestTime}
                      onChange={(e) =>
                        setSettings({ ...settings, dailyDigestTime: e.target.value })
                      }
                      className="max-w-[200px]"
                    />
                  </div>
                )}
              </div>

              <Separator />

              {/* Weekly Digest */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="weekly-digest" className="text-base font-medium">
                      Weekly Digest
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a weekly summary every week
                    </p>
                  </div>
                  <Switch
                    id="weekly-digest"
                    checked={settings.weeklyDigestEnabled}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, weeklyDigestEnabled: checked })
                    }
                  />
                </div>

                {settings.weeklyDigestEnabled && (
                  <div className="ml-6 space-y-2">
                    <Label htmlFor="weekly-day" className="text-sm">
                      Delivery Day
                    </Label>
                    <Select
                      value={settings.weeklyDigestDay}
                      onValueChange={(value) =>
                        setSettings({ ...settings, weeklyDigestDay: value })
                      }
                    >
                      <SelectTrigger className="max-w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monday">Monday</SelectItem>
                        <SelectItem value="tuesday">Tuesday</SelectItem>
                        <SelectItem value="wednesday">Wednesday</SelectItem>
                        <SelectItem value="thursday">Thursday</SelectItem>
                        <SelectItem value="friday">Friday</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Delivery Defaults Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Delivery Defaults</CardTitle>
              <CardDescription>
                Set default channels and recipients for digest delivery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="slack-channel">Default Slack Channel</Label>
                <Input
                  id="slack-channel"
                  placeholder="general"
                  value={settings.defaultSlackChannel}
                  onChange={(e) =>
                    setSettings({ ...settings, defaultSlackChannel: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Channel name without the # symbol
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-recipient">Default Email Recipient</Label>
                <Input
                  id="email-recipient"
                  type="email"
                  placeholder="team@example.com"
                  value={settings.defaultEmailRecipient}
                  onChange={(e) =>
                    setSettings({ ...settings, defaultEmailRecipient: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Email address for digest delivery
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Digest Content Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Digest Content</CardTitle>
              <CardDescription>
                Customize what information is included in your digests
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="digest-tone">Tone</Label>
                <Select
                  value={settings.digestTone}
                  onValueChange={(value) =>
                    setSettings({ ...settings, digestTone: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="include-meetings" className="font-medium">
                      Meeting Agendas
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Include upcoming meeting agendas and details
                    </p>
                  </div>
                  <Switch
                    id="include-meetings"
                    checked={settings.includeMeetingAgendas}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, includeMeetingAgendas: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="include-alerts" className="font-medium">
                      Project Alerts
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Include project status and important updates
                    </p>
                  </div>
                  <Switch
                    id="include-alerts"
                    checked={settings.includeProjectAlerts}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, includeProjectAlerts: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="include-actions" className="font-medium">
                      Action Items
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Include pending tasks and action items
                    </p>
                  </div>
                  <Switch
                    id="include-actions"
                    checked={settings.includeActionItems}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, includeActionItems: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="notify-blockers" className="font-medium">
                      Blocker Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Send immediate alerts for project blockers
                    </p>
                  </div>
                  <Switch
                    id="notify-blockers"
                    checked={settings.notifyOnBlockers}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, notifyOnBlockers: checked })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex items-center justify-between">
            <div>
              {saveStatus === 'success' && (
                <div className="flex items-center gap-2 text-green-600">
                  <FiCheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Settings saved successfully</span>
                </div>
              )}
            </div>
            <Button
              onClick={handleSaveSettings}
              disabled={saveStatus === 'saving'}
              className="bg-teal-600 hover:bg-teal-700"
            >
              {saveStatus === 'saving' ? (
                <>
                  <FiClock className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave className="w-4 h-4 mr-2" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
