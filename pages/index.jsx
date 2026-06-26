import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import TrendingTicker from '../components/TrendingTicker'
import DashboardPreview from '../components/DashboardPreview'
import FeaturesAndLaunchpad from '../components/FeaturesAndLaunchpad'
import CommunityAndFooter from '../components/CommunityAndFooter'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#08080C] text-white">
      <Navbar />
      <main className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,_rgba(0,229,255,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(157,78,221,0.12),_transparent_40%)]" />
        <Hero />
        <TrendingTicker />
        <DashboardPreview />
        <FeaturesAndLaunchpad />
        <CommunityAndFooter />
      </main>
    </div>
  )
}
