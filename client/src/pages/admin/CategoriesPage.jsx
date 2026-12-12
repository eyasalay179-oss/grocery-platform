import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../services/api'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Toast from '../../components/ui/Toast'
import useToast from '../../hooks/useToast'

// the server puts name problems in errors.name; otherwise use the main message
function nameError(err) {
  return err.response?.data?.errors?.name || getErrorMessage(err)
}

function productCount(count) {
  return count === 1 ? '1 product' : `${count} products`
}

// Admin: categories (PDF page 21)
function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [newName, setNewName] = useState('')
  const [addError, setAddError] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null) // the row that shows the rename box
  const [listError, setListError] = useState('')
  const [toast, showToast] = useToast()

  useEffect(() => {
    document.title = 'Categories · Komşu'
  }, [])

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [reloadKey])

  function retry() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  async function handleAdd(e) {
    e.preventDefault()
    setAdding(true)
    setAddError('')
    try {
      const res = await api.post('/admin/categories', { name: newName })
      setCategories((list) => [...list, res.data.category])
      setNewName('')
      showToast(`"${res.data.category.name}" added`)
    } catch (err) {
      setAddError(nameError(err))
    } finally {
      setAdding(false)
    }
  }

  function handleRenamed(updated) {
    setCategories((list) => list.map((c) => (c.id === updated.id ? { ...c, name: updated.name } : c)))
    setEditingId(null)
    showToast(`Renamed to "${updated.name}"`)
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete "${category.name}"? This can't be undone.`)) return
    setListError('')
    try {
      await api.delete(`/admin/categories/${category.id}`)
      setCategories((list) => list.filter((c) => c.id !== category.id))
      showToast(`"${category.name}" deleted`)
    } catch (err) {
      setListError(getErrorMessage(err))
    }
  }

  let content
  if (loading) {
    content = <Spinner label="Loading categories…" />
  } else if (error) {
    content = <ErrorState message={error} onRetry={retry} />
  } else if (categories.length === 0) {
    content = <EmptyState title="No categories yet" text="Add the first one above." />
  } else {
    content = (
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {categories.map((category) => (
          <li key={category.id} className="flex items-center gap-3 px-5 py-3">
            {editingId === category.id ? (
              <RenameForm category={category} onSaved={handleRenamed} onCancel={() => setEditingId(null)} />
            ) : (
              <>
                <p className="min-w-0 flex-1">
                  <span className="font-medium">{category.name}</span>
                  <span className="text-muted"> · {productCount(category.product_count)}</span>
                </p>
                <Button variant="outline" onClick={() => setEditingId(category.id)}>
                  Rename
                </Button>
                {/* only an empty category can be deleted (the server checks this too) */}
                <Button
                  variant="danger"
                  disabled={category.product_count > 0}
                  onClick={() => handleDelete(category)}
                >
                  Delete
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-[28px] font-semibold tracking-tight">Categories</h1>
      <p className="mt-1 text-muted">Shared by all shops, so customers can filter the same way everywhere.</p>

      <form onSubmit={handleAdd} noValidate className="mt-6 rounded-xl border border-line bg-white p-5">
        <label htmlFor="new-category" className="mb-1 block text-sm font-medium text-gray-700">
          New category
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Input
            id="new-category"
            className="flex-1"
            placeholder="e.g. Frozen food"
            maxLength={60}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            error={addError}
          />
          <Button type="submit" className="shrink-0" disabled={adding || !newName.trim()}>
            Add category
          </Button>
        </div>
      </form>

      <div className="mt-6">
        {listError && (
          <p role="alert" className="mb-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
            {listError}
          </p>
        )}
        {content}
      </div>

      <p className="mt-3 text-sm text-muted">
        A category that still has products can't be deleted. Move its products first.
      </p>

      <Toast message={toast} />
    </div>
  )
}

// the inline box that replaces a row while it is being renamed
function RenameForm({ category, onSaved, onCancel }) {
  const [name, setName] = useState(category.name)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (name.trim() === category.name) {
      onCancel() // nothing changed
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await api.put(`/admin/categories/${category.id}`, { name })
      onSaved(res.data.category)
    } catch (err) {
      setError(nameError(err))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-start">
      <Input
        aria-label={`New name for ${category.name}`}
        className="flex-1"
        autoFocus
        maxLength={60}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onCancel()}
        error={error}
      />
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" disabled={saving}>
          Save
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default CategoriesPage
