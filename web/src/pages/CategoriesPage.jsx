import { useEffect, useState } from 'react'
import client from '../api/client'
import { formatApiError } from '../utils/errors'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function loadCategories() {
    setLoading(true)
    const { data } = await client.get('/categories')
    setCategories(data)
    setLoading(false)
  }

  useEffect(() => {
    loadCategories()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError(null)
    try {
      await client.post('/categories', { name })
      setName('')
      await loadCategories()
    } catch (err) {
      setError(formatApiError(err, 'Failed to add category.'))
    }
  }

  async function handleDelete(category) {
    if (!confirm(`Delete category "${category.name}"?`)) return
    try {
      await client.delete(`/categories/${category.id}`)
      await loadCategories()
    } catch (err) {
      setError(formatApiError(err, 'Failed to delete category.'))
    }
  }

  return (
    <div>
      <h1>Categories</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>{category.slug}</td>
                <td>
                  <button type="button" className="danger" onClick={() => handleDelete(category)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3}>No categories yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
