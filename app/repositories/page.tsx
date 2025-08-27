"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { GitBranch, Star, GitFork, Eye, ExternalLink, Search, Filter, Calendar } from "lucide-react"
import { fetchUserRepositories, getCurrentUsername, isUsingCustomConfig } from "@/lib/github-api"

interface Repository {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  watchers_count: number
  updated_at: string
  created_at: string
  private: boolean
  topics: string[]
}

export default function Repositories() {
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [filteredRepositories, setFilteredRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)

  useEffect(() => {
    fetchRepositories()
  }, [])

  const fetchRepositories = async () => {
    setLoading(true)
    try {
      const currentUser = getCurrentUsername()
      const reposData = await fetchUserRepositories(currentUser)
      
      setRepositories(reposData || [])
      setFilteredRepositories(reposData || [])
    } catch (error) {
      console.error('Error fetching repositories:', error)
      // Fallback to mock data on error
      const mockRepos: Repository[] = [
        { id: 1, name: "react-dashboard", full_name: "user/react-dashboard", description: "Modern dashboard built with React", html_url: "https://github.com/user/react-dashboard", language: "TypeScript", stargazers_count: 245, forks_count: 32, watchers_count: 89, updated_at: "2024-01-15T10:30:00Z", created_at: "2023-06-15T10:30:00Z", private: false, topics: ["react", "dashboard", "typescript"] },
        { id: 2, name: "node-api", full_name: "user/node-api", description: "RESTful API with Node.js", html_url: "https://github.com/user/node-api", language: "JavaScript", stargazers_count: 89, forks_count: 12, watchers_count: 45, updated_at: "2024-01-10T14:20:00Z", created_at: "2023-05-10T14:20:00Z", private: false, topics: ["nodejs", "api", "rest"] },
        { id: 3, name: "python-ml", full_name: "user/python-ml", description: "Machine learning toolkit", html_url: "https://github.com/user/python-ml", language: "Python", stargazers_count: 156, forks_count: 28, watchers_count: 67, updated_at: "2024-01-08T09:15:00Z", created_at: "2023-04-08T09:15:00Z", private: false, topics: ["python", "machine-learning", "ai"] },
        { id: 4, name: "go-microservice", full_name: "user/go-microservice", description: "Microservice architecture", html_url: "https://github.com/user/go-microservice", language: "Go", stargazers_count: 78, forks_count: 15, watchers_count: 34, updated_at: "2024-01-05T16:45:00Z", created_at: "2023-03-05T16:45:00Z", private: false, topics: ["go", "microservice", "architecture"] },
        { id: 5, name: "rust-cli", full_name: "user/rust-cli", description: "Command line tool in Rust", html_url: "https://github.com/user/rust-cli", language: "Rust", stargazers_count: 134, forks_count: 19, watchers_count: 56, updated_at: "2024-01-03T11:30:00Z", created_at: "2023-02-03T11:30:00Z", private: false, topics: ["rust", "cli", "tool"] }
      ]
      
      setRepositories(mockRepos)
      setFilteredRepositories(mockRepos)
    } finally {
      setLoading(false)
    }
  }

  const filteredRepositoriesList = filteredRepositories.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         repo.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLanguage = !selectedLanguage || repo.language === selectedLanguage
    return matchesSearch && matchesLanguage
  })

  const languages = Array.from(new Set(repositories.map(repo => repo.language).filter(Boolean))) as string[]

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

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading repositories...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Repositories</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchRepositories} className="w-full sm:w-auto">
            <GitBranch className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search repositories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedLanguage || ""}
            onChange={(e) => setSelectedLanguage(e.target.value || null)}
            className="px-3 py-2 border rounded-md bg-background"
          >
            <option value="">All Languages</option>
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Repository Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Repositories</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{repositories.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stars</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forks</CardTitle>
            <GitFork className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {repositories.reduce((sum, repo) => sum + repo.forks_count, 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Languages</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{languages.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Repository List */}
      <div className="grid gap-4">
        {filteredRepositories.map((repo) => (
          <Card key={repo.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <CardTitle className="text-xl">{repo.name}</CardTitle>
                    {repo.private && <Badge variant="secondary">Private</Badge>}
                    {repo.language && <Badge variant="outline">{repo.language}</Badge>}
                  </div>
                  <CardDescription>
                    {repo.description || "No description available"}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View
                  </a>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4" />
                    <span>{repo.stargazers_count}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <GitFork className="h-4 w-4" />
                    <span>{repo.forks_count}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{repo.watchers_count}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                </div>
                {repo.topics && repo.topics.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {repo.topics.slice(0, 3).map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {repo.topics.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{repo.topics.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredRepositories.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">No repositories found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
