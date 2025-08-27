// GitHub API utility functions with support for custom tokens

interface GitHubConfig {
  token?: string;
  username?: string;
}

// Get GitHub configuration from localStorage
export function getGitHubConfig(): GitHubConfig {
  if (typeof window === 'undefined') return {};
  
  const useCustomToken = localStorage.getItem('use_custom_token') === 'true';
  
  if (useCustomToken) {
    return {
      token: localStorage.getItem('github_token') || undefined,
      username: localStorage.getItem('github_username') || undefined,
    };
  }
  
  // Default configuration
  return {
    username: 'Sufiyanali07', // Default demo user
  };
}

// Create headers for GitHub API requests
export function createGitHubHeaders(config?: GitHubConfig): HeadersInit {
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  };
  
  if (config?.token) {
    headers['Authorization'] = `token ${config.token}`;
  }
  
  return headers;
}

// Generic GitHub API fetch function
export async function fetchGitHubAPI(endpoint: string, config?: GitHubConfig) {
  const gitHubConfig = config || getGitHubConfig();
  const headers = createGitHubHeaders(gitHubConfig);
  
  const response = await fetch(`https://api.github.com${endpoint}`, {
    headers,
  });
  
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

// Fetch user repositories
export async function fetchUserRepositories(username?: string) {
  const config = getGitHubConfig();
  const targetUsername = username || config.username || 'Sufiyanali07';
  
  return fetchGitHubAPI(`/users/${targetUsername}/repos?sort=updated&per_page=100`, config);
}

// Fetch user profile
export async function fetchUserProfile(username?: string) {
  const config = getGitHubConfig();
  const targetUsername = username || config.username || 'Sufiyanali07';
  
  return fetchGitHubAPI(`/users/${targetUsername}`, config);
}

// Fetch repository languages
export async function fetchRepositoryLanguages(owner: string, repo: string) {
  const config = getGitHubConfig();
  return fetchGitHubAPI(`/repos/${owner}/${repo}/languages`, config);
}

// Fetch repository commits
export async function fetchRepositoryCommits(owner: string, repo: string, since?: string) {
  const config = getGitHubConfig();
  const sinceParam = since ? `?since=${since}` : '';
  return fetchGitHubAPI(`/repos/${owner}/${repo}/commits${sinceParam}`, config);
}

// Fetch user events (activity)
export async function fetchUserEvents(username?: string) {
  const config = getGitHubConfig();
  const targetUsername = username || config.username || 'Sufiyanali07';
  
  return fetchGitHubAPI(`/users/${targetUsername}/events/public?per_page=100`, config);
}

// Check if using custom configuration
export function isUsingCustomConfig(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('use_custom_token') === 'true';
}

// Get current username
export function getCurrentUsername(): string {
  const config = getGitHubConfig();
  return config.username || 'Sufiyanali07';
}
