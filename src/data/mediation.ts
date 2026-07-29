// ---------------------------------------------------------------------------
// SAMPLE mediation data.
//
// This is fake, illustrative data so the dashboard has something to show.
// Later, this whole file can be replaced by a real call to Appodeal's
// analytics API (the same data that powers the live console). Until then,
// nothing here is real.
// ---------------------------------------------------------------------------

export type Kpi = {
  label: string
  value: string
  // change vs. previous period, e.g. +12.4 means "up 12.4%"
  change: number
}

export const kpis: Kpi[] = [
  { label: 'Ad Revenue', value: '$482,910', change: 12.4 },
  { label: 'eCPM', value: '$6.82', change: 3.1 },
  { label: 'Impressions', value: '70.8M', change: 8.9 },
  { label: 'Fill Rate', value: '94.3%', change: -1.2 },
  { label: 'Ad Requests', value: '75.1M', change: 7.5 },
  { label: 'ARPDAU', value: '$0.184', change: 5.6 },
]

// Revenue for each of the last 14 days (used by the line chart).
export const revenueTrend: { date: string; revenue: number }[] = [
  { date: 'Jul 16', revenue: 31200 },
  { date: 'Jul 17', revenue: 30850 },
  { date: 'Jul 18', revenue: 33100 },
  { date: 'Jul 19', revenue: 35400 },
  { date: 'Jul 20', revenue: 34120 },
  { date: 'Jul 21', revenue: 36980 },
  { date: 'Jul 22', revenue: 38240 },
  { date: 'Jul 23', revenue: 37010 },
  { date: 'Jul 24', revenue: 39880 },
  { date: 'Jul 25', revenue: 41230 },
  { date: 'Jul 26', revenue: 40510 },
  { date: 'Jul 27', revenue: 43120 },
  { date: 'Jul 28', revenue: 44890 },
  { date: 'Jul 29', revenue: 46280 },
]

// Revenue split by ad network (used by the bar chart).
export const revenueByNetwork: { network: string; revenue: number }[] = [
  { network: 'AppLovin', revenue: 128400 },
  { network: 'Meta Audience Network', revenue: 96200 },
  { network: 'Google AdMob', revenue: 91800 },
  { network: 'Unity Ads', revenue: 61300 },
  { network: 'ironSource', revenue: 52700 },
  { network: 'Mintegral', revenue: 31900 },
  { network: 'Vungle', revenue: 20610 },
]

// Revenue split by ad format.
export const revenueByFormat: { format: string; revenue: number }[] = [
  { format: 'Rewarded Video', revenue: 212800 },
  { format: 'Interstitial', revenue: 156300 },
  { format: 'Banner', revenue: 71200 },
  { format: 'MREC', revenue: 42610 },
]

// Top-earning apps (used by the table).
export type AppRow = {
  app: string
  platform: 'iOS' | 'Android'
  revenue: number
  ecpm: number
  impressions: number
}

export const topApps: AppRow[] = [
  { app: 'Bubble Blast Saga', platform: 'iOS', revenue: 84200, ecpm: 7.9, impressions: 10650000 },
  { app: 'Merge Kingdoms', platform: 'Android', revenue: 71300, ecpm: 6.4, impressions: 11140000 },
  { app: 'Idle Space Miner', platform: 'iOS', revenue: 58900, ecpm: 8.2, impressions: 7180000 },
  { app: 'Word Crush Deluxe', platform: 'Android', revenue: 46100, ecpm: 5.1, impressions: 9040000 },
  { app: 'Solitaire Royale', platform: 'iOS', revenue: 39800, ecpm: 6.9, impressions: 5770000 },
  { app: 'Tower Defense X', platform: 'Android', revenue: 28400, ecpm: 4.7, impressions: 6040000 },
]
