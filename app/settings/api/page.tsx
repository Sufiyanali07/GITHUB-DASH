"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Key, Save, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react"

export default function APISettings() {
  const [token, setToken] = useState("")
  const [showToken, setShowToken] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    // In a real app, you would save this to localStorage or a secure backend
    localStorage.setItem('github_token', token)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleTest = async () => {
    if (!token) return
    
    try {
      const response = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      })
      
      if (response.ok) {
        alert('Token is valid!')
      } else {
        alert('Token is invalid or expired')
      }
    } catch (error) {
      alert('Error testing token')
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">API Settings</h2>
      </div>

      {/* GitHub Token Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Key className="h-5 w-5" />
            <span>GitHub Personal Access Token</span>
          </CardTitle>
          <CardDescription>
            Configure your GitHub Personal Access Token for enhanced API access
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Personal Access Token</label>
            <div className="flex space-x-2">
              <div className="relative flex-1">
                <Input
                  type={showToken ? "text" : "password"}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowToken(!showToken)}
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              <Button onClick={handleTest} disabled={!token}>
                Test
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Generate a token at{" "}
              <a 
                href="https://github.com/settings/tokens" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                GitHub Settings → Developer settings → Personal access tokens
              </a>
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Button onClick={handleSave} disabled={!token}>
              <Save className="mr-2 h-4 w-4" />
              Save Token
            </Button>
            {saved && (
              <div className="flex items-center space-x-1 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Saved successfully!</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rate Limits */}
      <Card>
        <CardHeader>
          <CardTitle>API Rate Limits</CardTitle>
          <CardDescription>Current GitHub API rate limit status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Without Token</h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Rate Limit:</span>
                  <Badge variant="secondary">60 requests/hour</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Search API:</span>
                  <Badge variant="secondary">10 requests/minute</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">With Token</h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Rate Limit:</span>
                  <Badge variant="default">5,000 requests/hour</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Search API:</span>
                  <Badge variant="default">30 requests/minute</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Required Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Required Token Permissions</CardTitle>
          <CardDescription>Scopes needed for full dashboard functionality</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Repository Access</h4>
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">repo</Badge>
                <p className="text-xs text-muted-foreground">Access to public and private repositories</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">User Information</h4>
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">user</Badge>
                <p className="text-xs text-muted-foreground">Access to user profile information</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Notifications</h4>
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">notifications</Badge>
                <p className="text-xs text-muted-foreground">Access to notifications</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Organizations</h4>
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">read:org</Badge>
                <p className="text-xs text-muted-foreground">Read organization membership</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-yellow-800">
            <AlertCircle className="h-5 w-5" />
            <span>Security Notice</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-yellow-700">
          <ul className="space-y-1 text-sm">
            <li>• Never share your personal access token with others</li>
            <li>• Tokens are stored locally in your browser</li>
            <li>• Regularly rotate your tokens for security</li>
            <li>• Use fine-grained tokens when possible</li>
            <li>• Revoke unused tokens from GitHub settings</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
