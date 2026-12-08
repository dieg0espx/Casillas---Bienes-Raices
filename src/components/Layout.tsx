import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Footer } from './Footer'
import { HeroChat } from './HeroChat'
import { Navbar } from './Navbar'

export function Layout() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <HeroChat
        hideOnMobile={
          location.pathname === '/montes-de-ame' || location.pathname === '/temozon-norte'
        }
      />
    </>
  )
}
