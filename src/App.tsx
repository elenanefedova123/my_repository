import { useState } from 'react'
import Sidebar, { type TabId } from './components/Sidebar'
import MediationOverview from './components/MediationOverview'
import Clients from './components/Clients'

// The top-level app. It remembers which tab is selected and shows that page.
export default function App() {
  const [tab, setTab] = useState<TabId>('overview')

  return (
    <div className="layout">
      <Sidebar active={tab} onChange={setTab} />
      <main className="content">
        {tab === 'overview' ? <MediationOverview /> : <Clients />}
      </main>
    </div>
  )
}
