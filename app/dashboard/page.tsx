"use client"

import { useState, useEffect } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GitBranch, Star, GitFork, Eye, Users, Calendar, Activity } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { fetchUserRepositories, fetchUserProfile, getCurrentUsername, isUsingCustomConfig } from "@/lib/github-api"

interface Repository {
  id: number
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  updated_at: string
}

interface UserProfile {
  login: string
  name: string
  bio: string | null
  location: string | null
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export default function Dashboard() {
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [userData] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const currentUser = getCurrentUsername()
      const [reposData] = await Promise.all([
        fetchUserRepositories(currentUser),
        fetchUserProfile(currentUser)
      ])
      
      setRepositories(reposData || [])
      
      // Update page title based on current user
      if (isUsingCustomConfig()) {
        document.title = `${currentUser}'s GitHub Dashboard`
      }
    } catch (error) {
      console.error('Error fetching GitHub data:', error)
      // Fallback to mock data on error
      const mockRepos = [
        { id: 1, name: "react-dashboard", description: "Modern dashboard built with React", language: "TypeScript", stargazers_count: 245, forks_count: 32, updated_at: "2024-01-15" },
        { id: 2, name: "node-api", description: "RESTful API with Node.js", language: "JavaScript", stargazers_count: 89, forks_count: 12, updated_at: "2024-01-10" },
        { id: 3, name: "python-ml", description: "Machine learning toolkit", language: "Python", stargazers_count: 156, forks_count: 28, updated_at: "2024-01-08" },
        { id: 4, name: "go-microservice", description: "Microservice architecture", language: "Go", stargazers_count: 78, forks_count: 15, updated_at: "2024-01-05" },
        { id: 5, name: "rust-cli", description: "Command line tool in Rust", language: "Rust", stargazers_count: 134, forks_count: 19, updated_at: "2024-01-03" }
      ]
      setRepositories(mockRepos)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return "1 day ago"
    if (diffDays < 30) return `${diffDays} days ago`
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
    return `${Math.floor(diffDays / 365)} years ago`
  }

  const stats = {
    totalRepos: repositories.length,
    totalStars: repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    totalForks: repositories.reduce((sum, repo) => sum + repo.forks_count, 0),
    followers: userData?.followers || 0
  }

  const recentRepos = repositories.slice(0, 6)

  // Chart data preparation
  const languageData = repositories.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const chartData = Object.entries(languageData)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 6)
    .map(([language, count]) => ({ language, count }))

  const repoActivityData = repositories
    .sort((a, b) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime())
    .slice(-10)
    .map(repo => ({
      name: repo.name.length > 10 ? repo.name.substring(0, 10) + '...' : repo.name,
      stars: repo.stargazers_count,
      forks: repo.forks_count
    }))

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchData}>
            <Activity className="mr-2 h-4 w-4" />
            Sync Data
          </Button>
        </div>
      </div>

      {/* User Profile Card */}
      {userData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>{userData.name || userData.login}</span>
              <Badge variant="outline">@{userData.login}</Badge>
            </CardTitle>
            <CardDescription>
              {userData.bio || "GitHub Developer"}
              {userData.location && (
                <span className="flex items-center mt-1">
                  <span className="ml-2">{userData.location}</span>
                </span>
              )}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Repositories</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRepos}</div>
            <p className="text-xs text-muted-foreground">Public repositories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stars</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStars}</div>
            <p className="text-xs text-muted-foreground">Across all repositories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forks</CardTitle>
            <GitFork className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalForks}</div>
            <p className="text-xs text-muted-foreground">Community contributions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.followers}</div>
            <p className="text-xs text-muted-foreground">GitHub followers</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Language Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
            <CardDescription>Programming languages used in your repositories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ language, percent }) => `${language} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Repository Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Repository Activity</CardTitle>
            <CardDescription>Stars and forks across your repositories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={repoActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="stars" fill="#8884d8" />
                <Bar dataKey="forks" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Repositories */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Recent Repositories</CardTitle>
            <CardDescription>Your most recently updated repositories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRepos.map((repo) => (
                <div key={repo.id} className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold">{repo.name}</h4>
                      {repo.language && <Badge variant="secondary">{repo.language}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{repo.description || "No description"}</p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Star className="h-3 w-3" />
                        <span>{repo.stargazers_count}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <GitFork className="h-3 w-3" />
                        <span>{repo.forks_count}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>Updated {formatDate(repo.updated_at)}</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
