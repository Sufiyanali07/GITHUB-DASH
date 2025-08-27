"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Bookmark, Star, GitFork, ExternalLink, Search, Plus, Trash2, Calendar } from "lucide-react"

interface BookmarkedRepo {
  id: number
  name: string
  full_name: string
  description: string
  html_url: string
  stargazers_count: number
  forks_count: number
  language: string
  updated_at: string
  topics: string[]
  private: boolean
  bookmarked_at: string
  notes?: string
}

export default function BookmarkedProjects() {
  const [bookmarkedRepos, setBookmarkedRepos] = useState<BookmarkedRepo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'stars'>('recent')

  useEffect(() => {
    loadBookmarkedRepos()
  }, [])

  const loadBookmarkedRepos = () => {
    // In a real app, this would come from a backend or local storage
    // For demo purposes, we'll simulate some bookmarked repositories
    const mockBookmarked: BookmarkedRepo[] = [
      {
        id: 1,
        name: "awesome-project",
        full_name: "user/awesome-project",
        description: "An awesome project that I want to reference later",
        html_url: "https://github.com/user/awesome-project",
        stargazers_count: 1250,
        forks_count: 89,
        language: "TypeScript",
        updated_at: "2024-01-15T10:30:00Z",
        topics: ["react", "typescript", "ui"],
        private: false,
        bookmarked_at: "2024-01-10T14:20:00Z",
        notes: "Great UI components library"
      },
      {
        id: 2,
        name: "ml-toolkit",
        full_name: "researcher/ml-toolkit",
        description: "Machine learning toolkit with useful utilities",
        html_url: "https://github.com/researcher/ml-toolkit",
        stargazers_count: 3400,
        forks_count: 567,
        language: "Python",
        updated_at: "2024-01-12T08:15:00Z",
        topics: ["machine-learning", "python", "data-science"],
        private: false,
        bookmarked_at: "2024-01-08T16:45:00Z",
        notes: "Useful for data preprocessing"
      },
      {
        id: 3,
        name: "design-system",
        full_name: "company/design-system",
        description: "Comprehensive design system for modern web apps",
        html_url: "https://github.com/company/design-system",
        stargazers_count: 890,
        forks_count: 123,
        language: "CSS",
        updated_at: "2024-01-14T12:00:00Z",
        topics: ["design", "css", "components"],
        private: false,
        bookmarked_at: "2024-01-05T09:30:00Z"
      }
    ]

    // Load from localStorage if available
    const saved = localStorage.getItem('bookmarked_repos')
    if (saved) {
      setBookmarkedRepos(JSON.parse(saved))
    } else {
      setBookmarkedRepos(mockBookmarked)
      localStorage.setItem('bookmarked_repos', JSON.stringify(mockBookmarked))
    }
    setLoading(false)
  }

  const removeBookmark = (repoId: number) => {
    const updated = bookmarkedRepos.filter(repo => repo.id !== repoId)
    setBookmarkedRepos(updated)
    localStorage.setItem('bookmarked_repos', JSON.stringify(updated))
  }

  const addNote = (repoId: number, note: string) => {
    const updated = bookmarkedRepos.map(repo => 
      repo.id === repoId ? { ...repo, notes: note } : repo
    )
    setBookmarkedRepos(updated)
    localStorage.setItem('bookmarked_repos', JSON.stringify(updated))
  }

  const filteredAndSortedRepos = bookmarkedRepos
    .filter(repo => 
      repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repo.notes?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'stars':
          return b.stargazers_count - a.stargazers_count
        case 'recent':
        default:
          return new Date(b.bookmarked_at).getTime() - new Date(a.bookmarked_at).getTime()
      }
    })

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading bookmarked projects...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Bookmarked Projects</h2>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
          <Button
            variant={sortBy === 'recent' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSortBy('recent')}
            className="w-full sm:w-auto"
          >
            <Calendar className="mr-2 h-4 w-4" />
            Recent
          </Button>
          <Button
            variant={sortBy === 'name' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSortBy('name')}
            className="w-full sm:w-auto"
          >
            Name
          </Button>
          <Button
            variant={sortBy === 'stars' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSortBy('stars')}
            className="w-full sm:w-auto"
          >
            <Star className="mr-2 h-4 w-4" />
            Stars
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search bookmarked projects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookmarks</CardTitle>
            <Bookmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookmarkedRepos.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Notes</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bookmarkedRepos.filter(repo => repo.notes).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Languages</CardTitle>
            <Badge className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(bookmarkedRepos.filter(r => r.language).map(r => r.language)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bookmarked Projects */}
      <div className="space-y-4">
        {filteredAndSortedRepos.map((repo) => (
          <Card key={repo.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex flex-col space-y-4 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      <Bookmark className="mr-1 h-3 w-3" />
                      Bookmarked {new Date(repo.bookmarked_at).toLocaleDateString()}
                    </Badge>
                    {repo.private && (
                      <Badge variant="secondary" className="text-xs">
                        Private
                      </Badge>
                    )}
                    {repo.language && (
                      <Badge variant="secondary" className="text-xs">
                        {repo.language}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl">{repo.name}</CardTitle>
                  <CardDescription className="mt-1">
                    {repo.description || "No description available"}
                  </CardDescription>
                  {repo.notes && (
                    <div className="mt-2 p-2 bg-muted rounded-md">
                      <p className="text-sm text-muted-foreground">
                        <strong>Notes:</strong> {repo.notes}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
                  <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                    <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-3 w-3" />
                      View
                    </a>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => removeBookmark(repo.id)}
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Star className="h-3 w-3" />
                    <span>{repo.stargazers_count}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <GitFork className="h-3 w-3" />
                    <span>{repo.forks_count}</span>
                  </div>
                  <span>{repo.full_name}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Updated {new Date(repo.updated_at).toLocaleDateString()}
                </div>
              </div>

              {/* Topics */}
              {repo.topics && repo.topics.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {repo.topics.map(topic => (
                    <Badge key={topic} variant="outline" className="text-xs">
                      {topic}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Add/Edit Notes */}
              <div className="mt-3">
                <Input
                  placeholder={repo.notes ? "Edit notes..." : "Add notes..."}
                  defaultValue={repo.notes || ""}
                  onBlur={(e) => {
                    if (e.target.value !== repo.notes) {
                      addNote(repo.id, e.target.value)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addNote(repo.id, e.currentTarget.value)
                      e.currentTarget.blur()
                    }
                  }}
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredAndSortedRepos.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-32">
            <Bookmark className="h-12 w-12 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              {searchTerm ? "No bookmarked projects found matching your search." : "No bookmarked projects yet."}
            </p>
            {!searchTerm && (
              <p className="text-sm text-muted-foreground mt-1">
                Bookmark repositories from the repositories page to see them here.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {bookmarkedRepos.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="text-sm text-blue-800">
              <strong>Tips:</strong>
              <ul className="mt-1 space-y-1">
                <li>• Click on repository names to add or edit notes</li>
                <li>• Use the trash icon to remove bookmarks</li>
                <li>• Search through names, descriptions, and notes</li>
                <li>• Sort by recent bookmarks, name, or star count</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
