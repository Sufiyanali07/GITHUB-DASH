"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GitCommit, GitBranch, Star, GitFork, Calendar, Activity as ActivityIcon, RefreshCw } from "lucide-react"

interface ActivityEvent {
  id: string
  type: string
  repo: {
    name: string
    url: string
  }
  created_at: string
  payload?: Record<string, unknown>
}

export default function Activity() {
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    try {
      const response = await fetch('https://api.github.com/users/Sufiyanali07/events/public', {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'GitHub-Dashboard-App'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setActivities(data.slice(0, 20)) // Show last 20 activities
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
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

  const getActivityIcon = (type: string) => {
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
        return <ActivityIcon className="h-4 w-4" />
    }
  }

  const getActivityDescription = (event: ActivityEvent) => {
    switch (event.type) {
      case 'PushEvent':
        const commits = Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0
        return `Pushed ${commits} commit${commits !== 1 ? 's' : ''} to ${event.repo.name}`
      case 'CreateEvent':
        return `Created ${(event.payload?.ref_type as string) || 'repository'} in ${event.repo.name}`
      case 'WatchEvent':
        return `Starred ${event.repo.name}`
      case 'ForkEvent':
        return `Forked ${event.repo.name}`
      case 'IssuesEvent':
        return `${(event.payload?.action as string) || 'updated'} issue in ${event.repo.name}`
      case 'PullRequestEvent':
        return `${(event.payload?.action as string) || 'updated'} pull request in ${event.repo.name}`
      default:
        return `${event.type.replace('Event', '')} in ${event.repo.name}`
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'PushEvent':
        return 'bg-blue-500'
      case 'CreateEvent':
        return 'bg-green-500'
      case 'WatchEvent':
        return 'bg-yellow-500'
      case 'ForkEvent':
        return 'bg-purple-500'
      default:
        return 'bg-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading activities...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Activity</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchActivities}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest GitHub activities and contributions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-4 p-4 rounded-lg border">
                <div className={`p-2 rounded-full ${getActivityColor(activity.type)}`}>
                  <div className="text-white">
                    {getActivityIcon(activity.type)}
                  </div>
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">{getActivityDescription(activity)}</p>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(activity.created_at)}</span>
                    <Badge variant="outline" className="text-xs">
                      {activity.type.replace('Event', '')}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {activities.length === 0 && (
            <div className="text-center py-8">
              <ActivityIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold">No recent activity</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your recent GitHub activities will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
