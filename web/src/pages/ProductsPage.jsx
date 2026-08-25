import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { formatApiError } from '../utils/errors'

function priceRange(variants) {
  if (!variants || variants.length === 0) return '-'
  const prices = variants.map((v) => Number(v.price))
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? `RM ${min.toFixed(2)}` : `RM ${min.toFixed(2)} - RM ${max.toFixed(2)}`
}

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function loadProducts() {
    setLoading(true)
    const { data } = await client.get('/products')
    setProducts(data)
    setLoading(false)
  }

  useEffect(() => {
    loadProducts()
  }, [])

  async function handleDelete(product) {
    if (!confirm(`Delete product "${product.name}"?`)) return
    try {
      await client.delete(`/products/${product.id}`)
      await loadProducts()
    } catch (err) {
      setError(formatApiError(err, 'Failed to delete product.'))
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        <Link to="/products/new" className="button-link">
          + New Product
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Variants</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.category?.name ?? '-'}</td>
                <td>{priceRange(product.variants)}</td>
                <td>{product.variants?.length ?? 0}</td>
                <td>
                  <span className={`badge badge-${product.status}`}>{product.status}</span>
                </td>
                <td className="actions">
                  <Link to={`/products/${product.id}`} className="btn-edit">
                    Edit
                  </Link>
                  <button type="button" className="danger" onClick={() => handleDelete(product)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6}>No products yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
