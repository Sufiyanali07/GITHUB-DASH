"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { User, Mail, MapPin, Link, Calendar, Github, GitFork, Users, Save, Edit } from "lucide-react"
import { fetchUserProfile, getCurrentUsername, isUsingCustomConfig } from "@/lib/github-api"

interface UserProfile {
  login: string
  name: string | null
  email: string | null
  bio: string | null
  location: string | null
  blog: string | null
  avatar_url: string
  html_url: string
  followers: number
  following: number
  public_repos: number
  created_at: string
  updated_at: string
  company: string | null
  twitter_username: string | null
}

export default function AccountPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState({
    name: "",
    email: "",
    bio: "",
    location: "",
    blog: "",
    company: "",
  })

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    setLoading(true)
    try {
      const currentUser = getCurrentUsername()
      const profileData = await fetchUserProfile(currentUser)
      setProfile(profileData)
      setEditedProfile({
        name: profileData.name || "",
        email: profileData.email || "",
        bio: profileData.bio || "",
        location: profileData.location || "",
        blog: profileData.blog || "",
        company: profileData.company || "",
      })
    } catch (error) {
      console.error('Error fetching user profile:', error)
      // Fallback to mock data
      const mockProfile = {
        login: getCurrentUsername(),
        name: "GitHub User",
        email: "user@github.com",
        bio: "Software developer passionate about open source",
        location: "San Francisco, CA",
        blog: "https://example.com",
        avatar_url: "https://github.com/shadcn.png",
        html_url: `https://github.com/${getCurrentUsername()}`,
        followers: 150,
        following: 75,
        public_repos: 42,
        created_at: "2020-01-15T10:30:00Z",
        updated_at: "2024-01-15T10:30:00Z",
        company: "Tech Company",
        twitter_username: null,
      }
      setProfile(mockProfile)
      setEditedProfile({
        name: mockProfile.name || "",
        email: mockProfile.email || "",
        bio: mockProfile.bio || "",
        location: mockProfile.location || "",
        blog: mockProfile.blog || "",
        company: mockProfile.company || "",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    // In a real app, this would update the profile via API
    console.log('Saving profile:', editedProfile)
    setIsEditing(false)
    // Update local profile state
    if (profile) {
      setProfile({
        ...profile,
        name: editedProfile.name,
        email: editedProfile.email,
        bio: editedProfile.bio,
        location: editedProfile.location,
        blog: editedProfile.blog,
        company: editedProfile.company,
      })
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
          <div className="text-lg">Loading account information...</div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Failed to load account information</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Account</h2>
        <div className="flex items-center space-x-2">
          {isUsingCustomConfig() && (
            <Badge variant="secondary">
              <Github className="mr-1 h-3 w-3" />
              Custom API
            </Badge>
          )}
          <Button
            onClick={() => setIsEditing(!isEditing)}
            variant={isEditing ? "outline" : "default"}
          >
            <Edit className="mr-2 h-4 w-4" />
            {isEditing ? "Cancel" : "Edit Profile"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Profile Overview */}
        <Card className="md:col-span-1">
          <CardHeader className="text-center">
            <div className="flex justify-center">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile.avatar_url} alt={profile.name || profile.login} />
                <AvatarFallback className="text-lg">
                  {(profile.name || profile.login).split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className="text-xl">{profile.name || profile.login}</CardTitle>
            <CardDescription>@{profile.login}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{profile.public_repos}</div>
                <div className="text-xs text-muted-foreground">Repositories</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{profile.followers}</div>
                <div className="text-xs text-muted-foreground">Followers</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{profile.following}</div>
                <div className="text-xs text-muted-foreground">Following</div>
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Joined {formatDate(profile.created_at)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Github className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={profile.html_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  View on GitHub
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Profile Information</span>
            </CardTitle>
            <CardDescription>
              {isEditing ? "Edit your profile information" : "Your GitHub profile details"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                {isEditing ? (
                  <Input
                    value={editedProfile.name}
                    onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})}
                    placeholder="Enter your full name"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md">{profile.name || "Not specified"}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={editedProfile.email}
                    onChange={(e) => setEditedProfile({...editedProfile, email: e.target.value})}
                    placeholder="Enter your email"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.email || "Not specified"}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                {isEditing ? (
                  <Input
                    value={editedProfile.location}
                    onChange={(e) => setEditedProfile({...editedProfile, location: e.target.value})}
                    placeholder="Enter your location"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.location || "Not specified"}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Company</label>
                {isEditing ? (
                  <Input
                    value={editedProfile.company}
                    onChange={(e) => setEditedProfile({...editedProfile, company: e.target.value})}
                    placeholder="Enter your company"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md">{profile.company || "Not specified"}</div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Website</label>
                {isEditing ? (
                  <Input
                    value={editedProfile.blog}
                    onChange={(e) => setEditedProfile({...editedProfile, blog: e.target.value})}
                    placeholder="Enter your website URL"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md flex items-center space-x-2">
                    <Link className="h-4 w-4 text-muted-foreground" />
                    {profile.blog ? (
                      <a 
                        href={profile.blog} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {profile.blog}
                      </a>
                    ) : (
                      <span>Not specified</span>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Bio</label>
                {isEditing ? (
                  <textarea
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={editedProfile.bio}
                    onChange={(e) => setEditedProfile({...editedProfile, bio: e.target.value})}
                    placeholder="Tell us about yourself"
                  />
                ) : (
                  <div className="p-2 bg-muted rounded-md min-h-[80px]">
                    {profile.bio || "No bio available"}
                  </div>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Account Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Account Statistics</CardTitle>
          <CardDescription>Overview of your GitHub activity and engagement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <GitFork className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{profile.public_repos}</div>
                <div className="text-sm text-muted-foreground">Public Repositories</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{profile.followers}</div>
                <div className="text-sm text-muted-foreground">Followers</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{profile.following}</div>
                <div className="text-sm text-muted-foreground">Following</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {Math.floor((new Date().getTime() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365))}
                </div>
                <div className="text-sm text-muted-foreground">Years on GitHub</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
