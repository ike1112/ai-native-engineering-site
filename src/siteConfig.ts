export const SITE_CONFIG = {
  siteName: 'Isabel Ke',
  siteTitle: 'Isabel Ke | Public Engineering Notebook',
  shortLabel: 'Public Engineering Notebook',
  packageName: 'engineering-notebook-site',
  description:
    'A public engineering notebook about building with AI in practice, drawn from real projects, verification work, reliability lessons, and system understanding.',
  githubRepoUrl: 'https://github.com/ike1112/ai-native-engineering-site',
  githubDiscussionsUrl:
    'https://github.com/ike1112/ai-native-engineering-site/discussions',
};

export const COMMUNITY_CONFIG = {
  walineServerUrl: import.meta.env.VITE_WALINE_SERVER_URL ?? '',
};

export function hasWalineConfig() {
  return Boolean(COMMUNITY_CONFIG.walineServerUrl);
}
