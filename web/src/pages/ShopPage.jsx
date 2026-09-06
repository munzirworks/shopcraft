import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'

function priceRange(variants) {
  if (!variants || variants.length === 0) return '-'
  const prices = variants.map((v) => Number(v.price))
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? `RM ${min.toFixed(2)}` : `RM ${min.toFixed(2)} - RM ${max.toFixed(2)}`
}

function thumbnailFor(product) {
  return product.images?.[0]?.url ?? product.variants?.find((v) => v.image_url)?.image_url ?? null
}

function minPrice(variants) {
  if (!variants || variants.length === 0) return 0
  return Math.min(...variants.map((v) => Number(v.price)))
}

export default function ShopPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryId, setCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    Promise.all([client.get('/products'), client.get('/categories')]).then(
      ([productsRes, categoriesRes]) => {
        setProducts(productsRes.data)
        setCategories(categoriesRes.data)
        setLoading(false)
      },
    )
  }, [])

  const filteredProducts = useMemo(() => {
    let result = products

    if (categoryId) {
      result = result.filter((p) => String(p.category_id) === String(categoryId))
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(term))
    }

    result = [...result]
    if (sortBy === 'price-asc') {
      result.sort((a, b) => minPrice(a.variants) - minPrice(b.variants))
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => minPrice(b.variants) - minPrice(a.variants))
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [products, categoryId, search, sortBy])

  return (
    <div className="shop-page">
      <header className="shop-header">
        <span className="navbar-brand">ShopCraft</span>
        <Link to="/login" className="shop-admin-link">
          Admin Login
        </Link>
      </header>

      <div className="shop-body">
        <h1>Shop</h1>

        <div className="shop-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Sort: Name</option>
            <option value="price-asc">Sort: Price (Low to High)</option>
            <option value="price-desc">Sort: Price (High to Low)</option>
          </select>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const thumb = thumbnailFor(product)
              return (
                <Link key={product.id} to={`/shop/${product.id}`} className="product-card">
                  <div className="product-card-image">
                    {thumb ? <img src={thumb} alt={product.name} /> : <span className="muted">No image</span>}
                  </div>
                  <div className="product-card-body">
                    <p className="product-card-category">{product.category?.name}</p>
                    <h2>{product.name}</h2>
                    <p className="product-card-price">{priceRange(product.variants)}</p>
                  </div>
                </Link>
              )
            })}
            {filteredProducts.length === 0 && <p>No products found.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
