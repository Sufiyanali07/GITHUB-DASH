import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const response = await fetch('https://api.github.com/users/Sufiyanali07/repos', {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'GitHub-Dashboard-App'
      },
      next: { revalidate: 300 } // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error(`GitHub API responded with status: ${response.status}`)
    }

    const repositories = await response.json()

    // Sort repositories by updated_at (most recent first)
    const sortedRepos = repositories.sort((a: {updated_at: string}, b: {updated_at: string}) => 
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )

    return NextResponse.json({
      success: true,
      data: sortedRepos,
      total: sortedRepos.length
    })
  } catch (error) {
    console.error('Error fetching repositories:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch repositories from GitHub API' },
      { status: 500 }
    )
  }
}
