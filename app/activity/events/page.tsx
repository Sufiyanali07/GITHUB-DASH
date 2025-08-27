"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { GitCommit, GitBranch, Star, GitFork, Calendar, Activity, Search, RefreshCw, Filter } from "lucide-react"

interface Event {
  id: string
  type: string
  actor: {
    login: string
    avatar_url: string
  }
  repo: {
    name: string
    url: string
  }
  payload: Record<string, unknown>
  public: boolean
  created_at: string
}

export default function Events() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState<string | null>(null)

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await fetch('https://api.github.com/users/Sufiyanali07/events/public', {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'GitHub-Dashboard-App'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setEvents(data.slice(0, 50)) // Show last 50 events
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.type.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = !selectedType || event.type === selectedType
    return matchesSearch && matchesType
  })

  const eventTypes = Array.from(new Set(events.map(event => event.type)))

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60))
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffHours < 24) return `${diffHours} hours ago`
    if (diffDays === 1) return "1 day ago"
    if (diffDays < 30) return `${diffDays} days ago`
    return date.toLocaleDateString()
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'PushEvent':
        return <GitCommit className="h-4 w-4" />
      case 'CreateEvent':
        return <GitBranch className="h-4 w-4" />
      case 'WatchEvent':
        return <Star className="h-4 w-4" />
      case 'ForkEvent':
        return <GitFork className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getEventDescription = (event: Event) => {
    switch (event.type) {
      case 'PushEvent':
        const commits = Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0
        return `Pushed ${commits} commit${commits !== 1 ? 's' : ''} to ${event.repo.name}`
      case 'CreateEvent':
        const refType = (event.payload?.ref_type as string) || 'repository'
        return `Created ${refType} ${(event.payload?.ref as string) || ''} in ${event.repo.name}`.trim()
      case 'WatchEvent':
        return `Starred ${event.repo.name}`
      case 'ForkEvent':
        return `Forked ${event.repo.name}`
      case 'IssuesEvent':
        return `${(event.payload?.action as string) || 'updated'} issue in ${event.repo.name}`
      case 'PullRequestEvent':
        return `${(event.payload?.action as string) || 'updated'} pull request in ${event.repo.name}`
      case 'ReleaseEvent':
        return `${(event.payload?.action as string) || 'published'} release in ${event.repo.name}`
      case 'DeleteEvent':
        return `Deleted ${(event.payload?.ref_type as string) || 'branch'} in ${event.repo.name}`
      default:
        return `${event.type.replace('Event', '')} in ${event.repo.name}`
    }
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case 'PushEvent':
        return 'bg-blue-500'
      case 'CreateEvent':
        return 'bg-green-500'
      case 'WatchEvent':
        return 'bg-yellow-500'
      case 'ForkEvent':
        return 'bg-purple-500'
      case 'IssuesEvent':
        return 'bg-red-500'
      case 'PullRequestEvent':
        return 'bg-indigo-500'
      case 'ReleaseEvent':
        return 'bg-pink-500'
      case 'DeleteEvent':
        return 'bg-gray-500'
      default:
        return 'bg-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading events...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Events</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchEvents}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedType || ""}
            onChange={(e) => setSelectedType(e.target.value || null)}
            className="px-3 py-2 border rounded-md bg-background"
          >
            <option value="">All Events</option>
            {eventTypes.map(type => (
              <option key={type} value={type}>{type.replace('Event', '')}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Event Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Push Events</CardTitle>
            <GitCommit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {events.filter(e => e.type === 'PushEvent').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stars Given</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {events.filter(e => e.type === 'WatchEvent').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Event Types</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{eventTypes.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Events Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
          <CardDescription>Your latest GitHub activity and events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <div key={event.id} className="flex items-start space-x-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                <div className={`p-2 rounded-full ${getEventColor(event.type)}`}>
                  <div className="text-white">
                    {getEventIcon(event.type)}
                  </div>
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">{getEventDescription(event)}</p>
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(event.created_at)}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {event.type.replace('Event', '')}
                    </Badge>
                    {event.public && (
                      <Badge variant="secondary" className="text-xs">
                        Public
                      </Badge>
                    )}
                  </div>
                  {event.payload?.commits && Array.isArray(event.payload.commits) && event.payload.commits.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {(event.payload.commits as Array<{message: string}>).slice(0, 3).map((commit, index: number) => (
                        <div key={index} className="text-xs text-muted-foreground pl-4 border-l-2 border-muted">
                          {commit.message}
                        </div>
                      ))}
                      {event.payload.commits.length > 3 && (
                        <div className="text-xs text-muted-foreground pl-4">
                          +{event.payload.commits.length - 3} more commits
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          
          {filteredEvents.length === 0 && (
            <div className="text-center py-8">
              <Activity className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold">No events found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchTerm || selectedType ? "Try adjusting your filters." : "Your recent GitHub events will appear here."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
