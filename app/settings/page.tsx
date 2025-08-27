"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Settings, Key, Bell, Palette, Shield, Save, Github, AlertCircle } from "lucide-react"

export default function SettingsPage() {
  const [useCustomToken, setUseCustomToken] = useState(false)
  const [githubToken, setGithubToken] = useState("")
  const [githubUsername, setGithubUsername] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")

  // Load saved settings on component mount
  useEffect(() => {
    const savedToken = localStorage.getItem("github_token")
    const savedUsername = localStorage.getItem("github_username")
    const savedUseCustom = localStorage.getItem("use_custom_token")
    
    if (savedToken) setGithubToken(savedToken)
    if (savedUsername) setGithubUsername(savedUsername)
    if (savedUseCustom) setUseCustomToken(savedUseCustom === "true")
  }, [])

  const handleSaveSettings = async () => {
    setIsLoading(true)
    setSaveStatus("saving")
    
    try {
      // Save to localStorage
      if (useCustomToken) {
        localStorage.setItem("github_token", githubToken)
        localStorage.setItem("github_username", githubUsername)
      } else {
        localStorage.removeItem("github_token")
        localStorage.removeItem("github_username")
      }
      localStorage.setItem("use_custom_token", useCustomToken.toString())
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setSaveStatus("saved")
      setTimeout(() => setSaveStatus("idle"), 2000)
    } catch (error) {
      setSaveStatus("error")
      setTimeout(() => setSaveStatus("idle"), 2000)
    } finally {
      setIsLoading(false)
    }
  }

  const validateToken = async () => {
    if (!githubToken) return
    
    setIsLoading(true)
    try {
      const response = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `token ${githubToken}`,
        },
      })
      
      if (response.ok) {
        const userData = await response.json()
        setGithubUsername(userData.login)
        setSaveStatus("saved")
      } else {
        setSaveStatus("error")
      }
    } catch (error) {
      setSaveStatus("error")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>General</span>
            </CardTitle>
            <CardDescription>Basic application settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">GitHub Username</label>
              <Input value="Sufiyanali07" disabled />
              <p className="text-xs text-muted-foreground">
                This is your GitHub username used for API calls
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Dashboard Theme</label>
              <div className="flex space-x-2">
                <Badge variant="default">Dark</Badge>
                <Badge variant="outline">Light</Badge>
                <Badge variant="outline">System</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* GitHub API Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Github className="h-5 w-5" />
              <span>GitHub API Configuration</span>
            </CardTitle>
            <CardDescription>Configure your GitHub API settings to view your own data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <label className="text-sm font-medium">Use Custom GitHub Token</label>
                <p className="text-xs text-muted-foreground">
                  Toggle to use your own GitHub API token instead of the default
                </p>
              </div>
              <Switch
                checked={useCustomToken}
                onCheckedChange={setUseCustomToken}
              />
            </div>

            {useCustomToken && (
              <div className="space-y-4 p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center space-x-2 text-amber-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Personal Configuration</span>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">GitHub Username</label>
                  <Input
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="your-github-username"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">GitHub Personal Access Token</label>
                  <Input
                    type="password"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxx"
                  />
                  <p className="text-xs text-muted-foreground">
                    Create a token at GitHub → Settings → Developer settings → Personal access tokens
                  </p>
                </div>

                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={validateToken}
                    disabled={!githubToken || isLoading}
                  >
                    <Key className="mr-2 h-4 w-4" />
                    {isLoading ? "Validating..." : "Validate Token"}
                  </Button>
                  <Button 
                    size="sm"
                    onClick={handleSaveSettings}
                    disabled={isLoading}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved!" : "Save Settings"}
                  </Button>
                </div>

                {saveStatus === "error" && (
                  <div className="flex items-center space-x-2 text-red-600 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>Failed to validate token. Please check your credentials.</span>
                  </div>
                )}
              </div>
            )}

            {!useCustomToken && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Configuration</label>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">Default API</Badge>
                  <span className="text-xs text-muted-foreground">Using demo data from Sufiyanali07</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Enable custom token above to view your own GitHub data
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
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
              <div>
                <p className="text-sm font-medium">New Stars</p>
                <p className="text-xs text-muted-foreground">Get notified when repositories are starred</p>
              </div>
              <Badge variant="outline">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">New Followers</p>
                <p className="text-xs text-muted-foreground">Get notified about new followers</p>
              </div>
              <Badge variant="outline">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Repository Updates</p>
                <p className="text-xs text-muted-foreground">Get notified about repository changes</p>
              </div>
              <Badge variant="secondary">Disabled</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Appearance</span>
            </CardTitle>
            <CardDescription>Customize the dashboard appearance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Color Scheme</label>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-8 bg-blue-500 rounded cursor-pointer border-2 border-blue-600"></div>
                <div className="h-8 bg-green-500 rounded cursor-pointer"></div>
                <div className="h-8 bg-purple-500 rounded cursor-pointer"></div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sidebar Position</label>
              <div className="flex space-x-2">
                <Badge variant="default">Left</Badge>
                <Badge variant="outline">Right</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Data & Privacy</span>
          </CardTitle>
          <CardDescription>Manage your data and privacy settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Data Storage</h4>
              <p className="text-xs text-muted-foreground">
                All data is fetched from GitHub API in real-time. No personal data is stored on our servers.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Cache Settings</h4>
              <p className="text-xs text-muted-foreground">
                API responses are cached for 5 minutes to improve performance and reduce API calls.
              </p>
              <Button variant="outline" size="sm">
                Clear Cache
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
