"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Calendar, TrendingUp, GitBranch, Star, Users, Activity } from "lucide-react"

interface Repository {
  id: number
  name: string
  language: string | null
  stargazers_count: number
  forks_count: number
  created_at: string
  updated_at: string
}

interface UserData {
  login: string
  name: string
  followers: number
  following: number
  public_repos: number
  created_at: string
}

export default function Reports() {
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [reposResponse, userResponse] = await Promise.all([
        fetch('/api/repositories'),
        fetch('/api/user')
      ])

      const reposResult = await reposResponse.json()
      const userResult = await userResponse.json()

      if (reposResult.success) {
        setRepositories(reposResult.data)
      }
      if (userResult.success) {
        setUserData(userResult.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Report calculations
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()
  
  const reposThisYear = repositories.filter(repo => 
    new Date(repo.created_at).getFullYear() === currentYear
  ).length

  const reposThisMonth = repositories.filter(repo => {
    const repoDate = new Date(repo.created_at)
    return repoDate.getFullYear() === currentYear && repoDate.getMonth() === currentMonth
  }).length

  const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forks_count, 0)

  const languageDistribution = repositories.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const mostActiveMonth = repositories.reduce((acc, repo) => {
    const month = new Date(repo.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topActiveMonth = Object.entries(mostActiveMonth)
    .sort(([,a], [,b]) => b - a)[0]

  const generateReport = () => {
    const reportData = {
      user: userData,
      repositories: repositories.length,
      totalStars,
      totalForks,
      reposThisYear,
      reposThisMonth,
      languages: Object.keys(languageDistribution).length,
      topLanguage: Object.entries(languageDistribution).sort(([,a], [,b]) => b - a)[0]?.[0],
      mostActiveMonth: topActiveMonth?.[0],
      generatedAt: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `github-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading reports...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
          <Button onClick={generateReport} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button onClick={fetchData} className="w-full sm:w-auto">
            <FileText className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Report */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>GitHub Activity Summary</span>
          </CardTitle>
          <CardDescription>
            Comprehensive overview of your GitHub presence and activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h4 className="font-semibold">Account Overview</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Username:</span>
                  <span className="font-medium">@{userData?.login}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account Created:</span>
                  <span className="font-medium">
                    {userData?.created_at ? new Date(userData.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Followers:</span>
                  <span className="font-medium">{userData?.followers || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Following:</span>
                  <span className="font-medium">{userData?.following || 0}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Repository Statistics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Repositories:</span>
                  <span className="font-medium">{repositories.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created This Year:</span>
                  <span className="font-medium">{reposThisYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created This Month:</span>
                  <span className="font-medium">{reposThisMonth}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Stars Received:</span>
                  <span className="font-medium">{totalStars}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Forks:</span>
                  <span className="font-medium">{totalForks}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Reports */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Growth Report */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Growth Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Repositories</span>
                <Badge variant="secondary">{repositories.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">This Year</span>
                <Badge variant={reposThisYear > 0 ? "default" : "secondary"}>
                  +{reposThisYear}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">This Month</span>
                <Badge variant={reposThisMonth > 0 ? "default" : "secondary"}>
                  +{reposThisMonth}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Avg Stars/Repo</span>
                <Badge variant="outline">
                  {repositories.length > 0 ? (totalStars / repositories.length).toFixed(1) : '0'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language Report */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <GitBranch className="h-4 w-4" />
              <span>Language Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Languages</span>
                <Badge variant="secondary">{Object.keys(languageDistribution).length}</Badge>
              </div>
              {Object.entries(languageDistribution)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 4)
                .map(([lang, count]) => (
                  <div key={lang} className="flex items-center justify-between">
                    <span className="text-sm">{lang}</span>
                    <Badge variant="outline">{count} repos</Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Report */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>Activity Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Most Active Month</span>
                <Badge variant="secondary" className="text-xs">
                  {topActiveMonth?.[0]?.split(' ')[0] || 'N/A'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Repos Created</span>
                <Badge variant="outline">{topActiveMonth?.[1] || 0}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Community Impact</span>
                <Badge variant="default">{totalStars + totalForks}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Network Size</span>
                <Badge variant="outline">{(userData?.followers || 0) + (userData?.following || 0)}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
          <CardDescription>Download your GitHub data in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={generateReport}>
              <Download className="mr-2 h-4 w-4" />
              JSON Report
            </Button>
            <Button variant="outline" disabled>
              <Download className="mr-2 h-4 w-4" />
              CSV Export (Coming Soon)
            </Button>
            <Button variant="outline" disabled>
              <Download className="mr-2 h-4 w-4" />
              PDF Report (Coming Soon)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
