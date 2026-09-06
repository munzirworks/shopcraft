import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import client from '../api/client'
import { formatApiError } from '../utils/errors'

export default function ProductFormPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [attributes, setAttributes] = useState([])
  const [product, setProduct] = useState(null)

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('active')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState(0)

  const [selectedValueIds, setSelectedValueIds] = useState({})
  const [generatePrice, setGeneratePrice] = useState('')
  const [generateStock, setGenerateStock] = useState(0)
  const [generateSkuPrefix, setGenerateSkuPrefix] = useState('')

  const [variantEdits, setVariantEdits] = useState({})

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    client.get('/categories').then(({ data }) => setCategories(data))
    client.get('/attributes').then(({ data }) => setAttributes(data))
  }, [])

  async function loadProduct() {
    setLoading(true)
    const { data } = await client.get(`/products/${id}`)
    setProduct(data)
    setName(data.name)
    setCategoryId(data.category_id)
    setDescription(data.description ?? '')
    setStatus(data.status)
    const edits = {}
    data.variants.forEach((v) => {
      edits[v.id] = { price: v.price, stock: v.stock }
    })
    setVariantEdits(edits)
    setLoading(false)
  }

  useEffect(() => {
    if (isEditing) loadProduct()
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (isEditing) {
        await client.put(`/products/${id}`, {
          name,
          category_id: categoryId,
          description,
          status,
        })
        await loadProduct()
      } else {
        const { data } = await client.post('/products', {
          name,
          category_id: categoryId,
          description,
          status,
          price,
          stock,
        })
        navigate(`/products/${data.id}`)
      }
    } catch (err) {
      setError(formatApiError(err, 'Failed to save product.'))
    } finally {
      setSaving(false)
    }
  }

  function toggleValue(attributeId, valueId) {
    setSelectedValueIds((prev) => {
      const current = new Set(prev[attributeId] ?? [])
      if (current.has(valueId)) {
        current.delete(valueId)
      } else {
        current.add(valueId)
      }
      return { ...prev, [attributeId]: current }
    })
  }

  async function handleGenerateVariants(e) {
    e.preventDefault()
    setError(null)

    const groups = Object.values(selectedValueIds)
      .map((set) => Array.from(set))
      .filter((group) => group.length > 0)

    if (groups.length === 0) {
      setError('Select at least one attribute value to generate variants.')
      return
    }

    try {
      await client.post(`/products/${id}/variants/generate`, {
        attribute_value_ids: groups,
        price: generatePrice,
        stock: generateStock,
        sku_prefix: generateSkuPrefix || undefined,
      })
      setSelectedValueIds({})
      setGeneratePrice('')
      setGenerateStock(0)
      setGenerateSkuPrefix('')
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to generate variants.'))
    }
  }

  async function handleSaveVariant(variantId) {
    setError(null)
    try {
      const edit = variantEdits[variantId]
      await client.put(`/variants/${variantId}`, {
        price: edit.price,
        stock: edit.stock,
      })
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to update variant.'))
    }
  }

  async function handleDeleteVariant(variantId) {
    if (!confirm('Delete this variant?')) return
    setError(null)
    try {
      await client.delete(`/variants/${variantId}`)
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to delete variant.'))
    }
  }

  async function handleUploadProductImage(e) {
    const file = e.target.files[0]
    if (!file) return
    setError(null)
    const formData = new FormData()
    formData.append('image', file)
    try {
      await client.post(`/products/${id}/image`, formData)
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to upload image.'))
    } finally {
      e.target.value = ''
    }
  }

  async function handleDeleteProductImage() {
    setError(null)
    try {
      await client.delete(`/products/${id}/image`)
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to remove image.'))
    }
  }

  async function handleUploadVariantImage(e, variantId) {
    const file = e.target.files[0]
    if (!file) return
    setError(null)
    const formData = new FormData()
    formData.append('image', file)
    try {
      await client.post(`/variants/${variantId}/image`, formData)
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to upload image.'))
    } finally {
      e.target.value = ''
    }
  }

  async function handleDeleteVariantImage(variantId) {
    setError(null)
    try {
      await client.delete(`/variants/${variantId}/image`)
      await loadProduct()
    } catch (err) {
      setError(formatApiError(err, 'Failed to remove image.'))
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <h1>{isEditing ? `Edit Product: ${product?.name ?? ''}` : 'New Product'}</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {isEditing && (
        <div className="product-image-section">
          <label className="value-thumb product-thumb">
            {product.images?.[0] ? (
              <img src={product.images[0].url} alt={product.name} />
            ) : (
              <span className="value-thumb-placeholder">+</span>
            )}
            <input type="file" accept="image/*" hidden onChange={handleUploadProductImage} />
          </label>
          <div>
            <p className="muted">
              Default product image. Used as a fallback for any variant without its own image.
            </p>
            {product.images?.[0] && (
              <button type="button" className="danger" onClick={handleDeleteProductImage}>
                Remove Image
              </button>
            )}
          </div>
        </div>
      )}

      <form className="card-form" onSubmit={handleSubmit}>
        <label>
          Product Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label>
          Category
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">-- Select Category --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </label>

        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        {!isEditing && (
          <>
            <label>
              Price (default variant)
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </label>

            <label>
              Stock
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </label>
          </>
        )}

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : isEditing ? 'Save Product' : 'Create Product'}
        </button>
      </form>

      {isEditing && (
        <>
          <h2>Variants</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>SKU</th>
                <th>Attributes</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {product.variants.map((variant) => (
                <tr key={variant.id}>
                  <td>
                    <label className="value-thumb variant-thumb">
                      {variant.image_url ? (
                        <img src={variant.image_url} alt={variant.sku ?? variant.id} />
                      ) : (
                        <span className="value-thumb-placeholder">+</span>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => handleUploadVariantImage(e, variant.id)}
                      />
                    </label>
                    {variant.images?.length > 0 && (
                      <button
                        type="button"
                        className="remove-thumb-link"
                        onClick={() => handleDeleteVariantImage(variant.id)}
                      >
                        Remove
                      </button>
                    )}
                  </td>
                  <td>{variant.sku ?? '-'}</td>
                  <td>
                    {variant.attribute_values.length > 0
                      ? variant.attribute_values
                          .map((av) => `${av.attribute.name}: ${av.value}`)
                          .join(', ')
                      : 'Default (no attributes)'}
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variantEdits[variant.id]?.price ?? ''}
                      onChange={(e) =>
                        setVariantEdits((prev) => ({
                          ...prev,
                          [variant.id]: { ...prev[variant.id], price: e.target.value },
                        }))
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      value={variantEdits[variant.id]?.stock ?? ''}
                      onChange={(e) =>
                        setVariantEdits((prev) => ({
                          ...prev,
                          [variant.id]: { ...prev[variant.id], stock: e.target.value },
                        }))
                      }
                    />
                  </td>
                  <td className="actions">
                    <button type="button" onClick={() => handleSaveVariant(variant.id)}>
                      Save
                    </button>
                    <button type="button" className="danger" onClick={() => handleDeleteVariant(variant.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {product.variants.length === 0 && (
                <tr>
                  <td colSpan={6}>No variants yet.</td>
                </tr>
              )}
            </tbody>
          </table>

          <h2>Generate New Variants</h2>
          <p className="muted">
            Select attribute values (e.g. Red, Blue for Color) to generate new variant combinations.
          </p>
          <form className="card-form" onSubmit={handleGenerateVariants}>
            {attributes.map((attribute) => (
              <div key={attribute.id} className="attribute-picker">
                <strong>{attribute.name}</strong>
                <div className="value-chips">
                  {attribute.values.map((value) => (
                    <label key={value.id} className="checkbox-chip">
                      <input
                        type="checkbox"
                        checked={selectedValueIds[attribute.id]?.has(value.id) ?? false}
                        onChange={() => toggleValue(attribute.id, value.id)}
                      />
                      {value.value}
                    </label>
                  ))}
                  {attribute.values.length === 0 && <span className="muted">No values.</span>}
                </div>
              </div>
            ))}
            {attributes.length === 0 && (
              <p className="muted">
                No attributes yet. Go to the Attributes page to add some first.
              </p>
            )}

            <label>
              Price
              <input
                type="number"
                step="0.01"
                min="0"
                value={generatePrice}
                onChange={(e) => setGeneratePrice(e.target.value)}
                required
              />
            </label>

            <label>
              Stock
              <input
                type="number"
                min="0"
                value={generateStock}
                onChange={(e) => setGenerateStock(e.target.value)}
              />
            </label>

            <label>
              SKU Prefix (optional)
              <input
                type="text"
                value={generateSkuPrefix}
                onChange={(e) => setGenerateSkuPrefix(e.target.value)}
              />
            </label>

            <button type="submit">Generate Variants</button>
          </form>
        </>
      )}
    </div>
  )
}
