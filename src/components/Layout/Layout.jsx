import { Analytics } from '@vercel/analytics/react'
import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'

import CartDrawer from '@/components/CartDrawer/CartDrawer'
import DiscountPopup from '@/components/DiscountPopup/DiscountPopup'
import Footer from '@/components/Footer/Footer'
import Header from '@/components/Header/Header'
import SizeGuideModal from '@/components/product/SizeGuideModal'
import SalesNotificationToast from '@/components/SalesNotificationToast/SalesNotificationToast'
import WhatsAppButton from '@/components/WhatsAppButton/WhatsAppButton'
import { initClarity, trackClarityPage } from '@/lib/clarity'

import styles from './Layout.module.css'

export default function Layout () {
  const location = useLocation()

  useEffect(() => {
    initClarity()
  }, [])

  useEffect(() => {
    trackClarityPage(location.pathname, location.search)
  }, [location.pathname, location.search])

  return (
    <>
      <div className={styles.ecommerceWrapper}>
        <Header />
        <main>
          <Outlet />
        </main>
        <Footer />
        <CartDrawer />
        <SalesNotificationToast />
      </div>
      <WhatsAppButton />
      <DiscountPopup />
      <SizeGuideModal />
      <Analytics />
      <ScrollRestoration />
    </>
  )
}
