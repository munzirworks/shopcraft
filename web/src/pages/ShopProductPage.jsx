import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import client from '../api/client'

function variantLabel(variant) {
  if (!variant.attribute_values || variant.attribute_values.length === 0) return 'Standard'
  return variant.attribute_values.map((av) => av.value).join(' / ')
}

export default function ShopProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [selectedVariantId, setSelectedVariantId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    client
      .get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data)
        setSelectedVariantId(data.variants[0]?.id ?? null)
        setLoading(false)
      })
      .catch(() => {
        setNotFound(true)
        setLoading(false)
      })
  }, [id])

  if (loading) return <p className="shop-body">Loading...</p>
  if (notFound || !product) return <p className="shop-body">Product not found.</p>

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]
  const image = selectedVariant?.image_url ?? product.images?.[0]?.url

  return (
    <div className="shop-page">
      <header className="shop-header">
        <span className="navbar-brand">ShopCraft</span>
        <Link to="/login" className="shop-admin-link">
          Admin Login
        </Link>
      </header>

      <div className="shop-body">
        <Link to="/shop" className="muted">
          &larr; Back to Shop
        </Link>

        <div className="product-detail">
          <div className="product-detail-image">
            {image ? <img src={image} alt={product.name} /> : <span className="muted">No image</span>}
          </div>

          <div className="product-detail-info">
            <p className="product-card-category">{product.category?.name}</p>
            <h1>{product.name}</h1>
            {product.description && <p>{product.description}</p>}

            {selectedVariant && (
              <>
                <p className="product-detail-price">RM {Number(selectedVariant.price).toFixed(2)}</p>
                <p className="muted">
                  {selectedVariant.stock > 0 ? `${selectedVariant.stock} in stock` : 'Out of stock'}
                </p>
              </>
            )}

            {product.variants.length > 1 && (
              <label>
                Options
                <select
                  value={selectedVariantId ?? ''}
                  onChange={(e) => setSelectedVariantId(Number(e.target.value))}
                >
                  {product.variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variantLabel(variant)} — RM {Number(variant.price).toFixed(2)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
