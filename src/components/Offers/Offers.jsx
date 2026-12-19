import { useProducts } from '@/hooks/useCatalog'
import { trackClarityEvent } from '@/lib/clarity'
import { pickDefaultSelection } from '@/services/productService'
import { useCartStore } from '@/stores/cartStore'
import { formatPrice } from '@/utils/formatPrice'
import { Link } from 'react-router-dom'
import styles from './Offers.module.css'

export default function Offers () {
  const { addItem, toggleCart } = useCartStore()

  // Ofertas reales: productos con sale_price definido en la BD
  const { products } = useProducts()
  const offerProducts = products.filter((p) => p.originalPrice !== null).slice(0, 4)

  const handleQuickAdd = (product, e) => {
    e.preventDefault()
    e.stopPropagation()
    const selection = pickDefaultSelection(product)
    if (!selection) return // agotado
    addItem(product, selection.size, selection.color, 1)
    trackClarityEvent('home_offer_quick_add')
    toggleCart(true)
  }

  return (
    <section className={styles.offersSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.titleGroup}>
          <h2 className={styles.sectionTitle}>OFERTAS LIMITADAS</h2>
          <span className={styles.titleArrow}>→</span>
        </div>
        <Link
          to='/categorias?tag=sale'
          className={styles.viewAllLink}
          onClick={() => trackClarityEvent('home_offers_view_all')}
        >
          VER TODAS <span>→</span>
        </Link>
      </div>

      <div className={styles.productsGrid}>
        {offerProducts.map((product) => {
          const firstImage = product.images?.[0] || product.image
          const secondImage = product.images?.[1]

          return (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className={styles.card}
              onClick={() => trackClarityEvent('home_offer_product_click')}
            >
              <div className={styles.imageWrapper}>
                <img
                  src={firstImage}
                  alt={product.name}
                  className={`${styles.productImg} ${secondImage ? styles.productImgPrimary : ''}`}
                  loading='lazy'
                />
                {secondImage && (
                  <img
                    src={secondImage}
                    alt={`${product.name} alternate view`}
                    className={styles.productImgHover}
                    loading='lazy'
                  />
                )}
                <span className={styles.discountBadge}>
                  -{product.discountPercent}% DTO
                </span>
                <button
                  type='button'
                  className={styles.quickAddBtn}
                  onClick={(e) => handleQuickAdd(product, e)}
                  title='Añadir rápido'
                  aria-label={`Añadir ${product.name} al carrito`}
                >
                  +
                </button>
              </div>

              <div className={styles.cardFooter}>
                <h3 className={styles.productTitle}>{product.name}</h3>
                <div className={styles.priceRow}>
                  <span className={styles.priceCurrent}>{formatPrice(product.price)}</span>
                  <span className={styles.priceOriginal}>{formatPrice(product.originalPrice)}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
