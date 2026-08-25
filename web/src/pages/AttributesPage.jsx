import { useEffect, useState } from 'react'
import client from '../api/client'
import { formatApiError } from '../utils/errors'

export default function AttributesPage() {
  const [attributes, setAttributes] = useState([])
  const [name, setName] = useState('')
  const [valueInputs, setValueInputs] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function loadAttributes() {
    setLoading(true)
    const { data } = await client.get('/attributes')
    setAttributes(data)
    setLoading(false)
  }

  useEffect(() => {
    loadAttributes()
  }, [])

  async function handleCreateAttribute(e) {
    e.preventDefault()
    setError(null)
    try {
      await client.post('/attributes', { name })
      setName('')
      await loadAttributes()
    } catch (err) {
      setError(formatApiError(err, 'Failed to add attribute.'))
    }
  }

  async function handleDeleteAttribute(attribute) {
    if (!confirm(`Delete attribute "${attribute.name}" (and all its values)?`)) return
    try {
      await client.delete(`/attributes/${attribute.id}`)
      await loadAttributes()
    } catch (err) {
      setError(formatApiError(err, 'Failed to delete attribute.'))
    }
  }

  async function handleAddValue(e, attribute) {
    e.preventDefault()
    setError(null)
    const value = valueInputs[attribute.id]?.trim()
    if (!value) return
    try {
      await client.post(`/attributes/${attribute.id}/values`, { value })
      setValueInputs((prev) => ({ ...prev, [attribute.id]: '' }))
      await loadAttributes()
    } catch (err) {
      setError(formatApiError(err, 'Failed to add value.'))
    }
  }

  async function handleDeleteValue(value) {
    if (!confirm(`Delete value "${value.value}"?`)) return
    try {
      await client.delete(`/attribute-values/${value.id}`)
      await loadAttributes()
    } catch (err) {
      setError(formatApiError(err, 'Failed to delete value.'))
    }
  }

  return (
    <div>
      <h1>Attributes</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="inline-form" onSubmit={handleCreateAttribute}>
        <input
          type="text"
          placeholder="New attribute name (e.g. Color)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit">Add Attribute</button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="attribute-list">
          {attributes.map((attribute) => (
            <div key={attribute.id} className="attribute-card">
              <div className="attribute-card-header">
                <h2>{attribute.name}</h2>
                <button type="button" className="danger" onClick={() => handleDeleteAttribute(attribute)}>
                  Delete Attribute
                </button>
              </div>

              <div className="value-chips">
                {attribute.values.map((value) => (
                  <span key={value.id} className="value-chip">
                    {value.value}
                    <button type="button" onClick={() => handleDeleteValue(value)}>
                      &times;
                    </button>
                  </span>
                ))}
                {attribute.values.length === 0 && <span className="muted">No values yet.</span>}
              </div>

              <form className="inline-form" onSubmit={(e) => handleAddValue(e, attribute)}>
                <input
                  type="text"
                  placeholder="New value (e.g. Red)"
                  value={valueInputs[attribute.id] ?? ''}
                  onChange={(e) =>
                    setValueInputs((prev) => ({ ...prev, [attribute.id]: e.target.value }))
                  }
                />
                <button type="submit">Add Value</button>
              </form>
            </div>
          ))}
          {attributes.length === 0 && <p>No attributes yet.</p>}
        </div>
      )}
    </div>
  )
}
