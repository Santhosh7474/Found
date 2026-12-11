import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { useLocation, useRoutes } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { DemoBar } from './components/DemoBar'
import { Celebration, RequireAuth } from './components/Celebration'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ItemDetail from './pages/ItemDetail'
import Report from './pages/Report'
import HowItWorks from './pages/HowItWorks'
import SignIn from './pages/SignIn'
import Dashboard from './pages/Dashboard'
import MyReports from './pages/MyReports'
import MyClaims from './pages/MyClaims'
import Notifications from './pages/Notifications'
import Admin from './pages/Admin'
import { InfoPage, NotFound } from './pages/Info'

export default function App() {
  const location = useLocation()

  const element = useRoutes(
    [
      { path: '/', element: <Home /> },
      { path: '/explore', element: <Explore /> },
      { path: '/items/:id', element: <ItemDetail /> },
      { path: '/report', element: <Report /> },
      { path: '/how-it-works', element: <HowItWorks /> },
      { path: '/signin', element: <SignIn /> },
      { path: '/dashboard', element: <RequireAuth><Dashboard /></RequireAuth> },
      { path: '/my-reports', element: <RequireAuth><MyReports /></RequireAuth> },
      { path: '/my-claims', element: <RequireAuth><MyClaims /></RequireAuth> },
      { path: '/notifications', element: <RequireAuth><Notifications /></RequireAuth> },
      { path: '/admin', element: <RequireAuth admin><Admin /></RequireAuth> },
      { path: '/about', element: <InfoPage kind="about" /> },
      { path: '/contact', element: <InfoPage kind="contact" /> },
      { path: '/privacy', element: <InfoPage kind="privacy" /> },
      { path: '/terms', element: <InfoPage kind="terms" /> },
      { path: '*', element: <NotFound /> },
    ],
    location,
  )

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Header />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          className="flex-1"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        >
          {element}
        </motion.main>
      </AnimatePresence>
      {location.pathname !== '/admin' && <Footer />}
      <DemoBar />
      <Celebration />
    </div>
  )
}
