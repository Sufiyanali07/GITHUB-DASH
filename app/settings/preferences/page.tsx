"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Palette, Monitor, Sun, Moon, Save, Bell, Eye, RefreshCw } from "lucide-react"

export default function Preferences() {
  const [theme, setTheme] = useState("system")
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [compactView, setCompactView] = useState(false)
  const [showPrivateRepos, setShowPrivateRepos] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState(5)

  const handleSave = () => {
    const preferences = {
      theme,
      autoRefresh,
      notifications,
      compactView,
      showPrivateRepos,
      refreshInterval
    }
    localStorage.setItem('dashboard_preferences', JSON.stringify(preferences))
    alert('Preferences saved successfully!')
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Preferences</h2>
        <Button onClick={handleSave} className="w-full sm:w-auto">
          <Save className="mr-2 h-4 w-4" />
          Save Preferences
        </Button>
      </div>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>Appearance</span>
          </CardTitle>
          <CardDescription>Customize the look and feel of your dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Theme</label>
            <div className="flex space-x-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
              >
                <Sun className="mr-2 h-4 w-4" />
                Light
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
              >
                <Moon className="mr-2 h-4 w-4" />
                Dark
              </Button>
              <Button
                variant={theme === "system" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("system")}
              >
                <Monitor className="mr-2 h-4 w-4" />
                System
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-medium">Compact View</label>
              <p className="text-xs text-muted-foreground">Show more content in less space</p>
            </div>
            <Switch checked={compactView} onCheckedChange={setCompactView} />
          </div>
        </CardContent>
      </Card>

      {/* Data & Display Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>Data & Display</span>
          </CardTitle>
          <CardDescription>Control what data is shown and how it&apos;s displayed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-medium">Show Private Repositories</label>
              <p className="text-xs text-muted-foreground">Display private repos in listings (requires token)</p>
            </div>
            <Switch checked={showPrivateRepos} onCheckedChange={setShowPrivateRepos} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-medium">Auto Refresh Data</label>
              <p className="text-xs text-muted-foreground">Automatically refresh data in the background</p>
            </div>
            <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
          </div>

          {autoRefresh && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Refresh Interval</label>
              <div className="flex space-x-2">
                {[1, 5, 10, 15, 30].map(interval => (
                  <Button
                    key={interval}
                    variant={refreshInterval === interval ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRefreshInterval(interval)}
                  >
                    {interval}m
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Current: Every {refreshInterval} minute{refreshInterval !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Notifications</span>
          </CardTitle>
          <CardDescription>Configure notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-medium">Enable Notifications</label>
              <p className="text-xs text-muted-foreground">Show browser notifications for updates</p>
            </div>
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </div>

          {notifications && (
            <div className="space-y-3 pl-4 border-l-2 border-muted">
              <div className="flex items-center justify-between">
                <span className="text-sm">New Stars</span>
                <Badge variant="outline">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">New Followers</span>
                <Badge variant="outline">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Repository Updates</span>
                <Badge variant="secondary">Disabled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">API Rate Limit Warnings</span>
                <Badge variant="outline">Enabled</Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <RefreshCw className="h-5 w-5" />
            <span>Performance</span>
          </CardTitle>
          <CardDescription>Optimize dashboard performance and data usage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Cache Settings</h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">API Cache Duration:</span>
                  <Badge variant="outline" className="text-xs">5 minutes</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Image Cache:</span>
                  <Badge variant="outline" className="text-xs">Enabled</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Data Limits</h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Max Repositories:</span>
                  <Badge variant="outline" className="text-xs">100</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Max Events:</span>
                  <Badge variant="outline" className="text-xs">50</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="outline" size="sm">
              Clear All Cache
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Export/Import Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Backup & Restore</CardTitle>
          <CardDescription>Export or import your dashboard preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              Export Settings
            </Button>
            <Button variant="outline" size="sm">
              Import Settings
            </Button>
            <Button variant="outline" size="sm">
              Reset to Defaults
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
