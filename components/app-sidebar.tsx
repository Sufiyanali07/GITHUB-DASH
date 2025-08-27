"use client"

import * as React from "react"
import {
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  Users,
  GitBranch,
  Star,
  Eye,
  Activity,
  BarChart3,
  Shield,
  UserCheck,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

import { getCurrentUsername } from "@/lib/github-api"

// This is sample data for the sidebar navigation
const getUserData = () => {
  const currentUser = getCurrentUsername()
  return {
    name: currentUser,
    email: `${currentUser}@github.com`,
    avatar: `https://github.com/${currentUser}.png`,
  }
}

const data = {
  user: getUserData(),
  teams: [
    {
      name: "Personal Dashboard",
      logo: GalleryVerticalEnd,
      plan: "Free",
    },
    {
      name: "Organization",
      logo: Command,
      plan: "Pro",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: BarChart3,
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/dashboard",
        },
        {
          title: "Analytics",
          url: "/dashboard/analytics",
        },
        {
          title: "Reports",
          url: "/dashboard/reports",
        },
      ],
    },
    {
      title: "Repositories",
      url: "/repositories",
      icon: GitBranch,
      items: [
        {
          title: "All Repositories",
          url: "/repositories",
        },
        {
          title: "Starred",
          url: "/repositories/starred",
        },
        {
          title: "Watching",
          url: "/repositories/watching",
        },
      ],
    },
    {
      title: "Activity",
      url: "/activity",
      icon: Activity,
      items: [
        {
          title: "Recent Activity",
          url: "/activity",
        },
        {
          title: "Contributions",
          url: "/activity/contributions",
        },
        {
          title: "Events",
          url: "/activity/events",
        },
      ],
    },
    {
      title: "Users",
      url: "/users",
      icon: Users,
      items: [
        {
          title: "All Users",
          url: "/users",
        },
        {
          title: "Followers",
          url: "/users/followers",
        },
        {
          title: "Following",
          url: "/users/following",
        },
      ],
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "/settings",
        },
        {
          title: "API Keys",
          url: "/settings/api",
        },
        {
          title: "Preferences",
          url: "/settings/preferences",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Top Repositories",
      url: "/projects/top-repositories",
      icon: Frame,
    },
    {
      name: "Recent Projects",
      url: "/projects/recent",
      icon: PieChart,
    },
    {
      name: "Bookmarked",
      url: "/projects/bookmarked",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
