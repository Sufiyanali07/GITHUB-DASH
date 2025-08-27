"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, UserPlus, UserCheck, ExternalLink, MapPin, Calendar } from "lucide-react"

interface User {
  id: number
  login: string
  avatar_url: string
  html_url: string
  type: string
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

export default function UsersPage() {
  const [followers, setFollowers] = useState<User[]>([])
  const [following, setFollowing] = useState<User[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>('followers')

  useEffect(() => {
    fetchUsersData()
  }, [])

  const fetchUsersData = async () => {
    try {
      const [followersResponse, followingResponse, userResponse] = await Promise.all([
        fetch('https://api.github.com/users/Sufiyanali07/followers', {
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'GitHub-Dashboard-App'
          }
        }),
        fetch('https://api.github.com/users/Sufiyanali07/following', {
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'GitHub-Dashboard-App'
          }
        }),
        fetch('/api/user')
      ])

      if (followersResponse.ok) {
        const followersData = await followersResponse.json()
        setFollowers(followersData)
      }

      if (followingResponse.ok) {
        const followingData = await followingResponse.json()
        setFollowing(followingData)
      }

      if (userResponse.ok) {
        const userResult = await userResponse.json()
        if (userResult.success) {
          setUserProfile(userResult.data)
        }
      }
    } catch (error) {
      console.error('Error fetching users data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading users data...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Users</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchUsersData}>
            <Users className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* User Profile Summary */}
      {userProfile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Network Overview</span>
            </CardTitle>
            <CardDescription>Your GitHub social connections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <div className="text-2xl font-bold">{userProfile.followers}</div>
                <p className="text-sm text-muted-foreground">Followers</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{userProfile.following}</div>
                <p className="text-sm text-muted-foreground">Following</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{userProfile.public_repos}</div>
                <p className="text-sm text-muted-foreground">Public Repos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'followers' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('followers')}
        >
          <UserCheck className="mr-2 h-4 w-4" />
          Followers ({followers.length})
        </Button>
        <Button
          variant={activeTab === 'following' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('following')}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Following ({following.length})
        </Button>
      </div>

      {/* Users Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(activeTab === 'followers' ? followers : following).map((user) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={user.avatar_url} alt={user.login} />
                  <AvatarFallback>{user.login.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">{user.login}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-xs">
                      {user.type}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  GitHub Profile
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={user.html_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-3 w-3" />
                    View
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {(activeTab === 'followers' ? followers : following).length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-32">
            <Users className="h-12 w-12 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              {activeTab === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
