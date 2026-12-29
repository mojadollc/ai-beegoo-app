'use client'

import { useState, FormEvent, useRef } from 'react'
import { useRouter } from 'next/navigation'

type ProductFile = { id: string; title: string; filename: string; pages: number; label: string }
type ProductFormData = {
  id: string; name: string; description: string; price: number; compareAtPrice: number
  currency: string; active: boolean; cover: string; files: ProductFile[]
  createdAt?: string; updatedAt?: string
}

const EMPTY: ProductFormData = {
  id: '', name: '', description: '', price: 499, compareAtPrice: 899,
  currency: 'PHP', active: true, cover: '', files: [],
}

const EMPTY_FILE: ProductFile = { id: '', title: '', filename: '', pages: 0, label: '' }

export default function ProductForm({ initial }: { initial?: ProductFormData }) {
  const router = useRouter()
  const [form, setForm] = useState<ProductFormData>(initial ?? EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field: keyof ProductFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function setFile(idx: number, field: keyof ProductFile, value: string | number) {
    setForm((prev) => {
      const files = [...prev.files]
      files[idx] = { ...files[idx], [field]: value }
      return { ...prev, files }
    })
  }

  function addFile() {
    setForm((prev) => ({ ...prev, files: [...prev.files, { ...EMPTY_FILE }] }))
  }

  function removeFile(idx: number) {
    setForm((prev) => ({ ...prev, files: prev.files.filter((_, i) => i !== idx) }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      router.push('/admin/products')
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Failed to save')
      setSaving(false)
    }
  }

  const isEdit = !!initial

  return (
    <>

    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">{isEdit ? 'Edit Product' : 'New Product'}</h1>
        <p className="text-gray-400 text-sm mt-0.5">{isEdit ? `Editing: ${initial?.name}` : 'Add a new product to your store'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-white font-semibold text-sm">Basic Info</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Product ID <span className="text-gray-600">(slug, no spaces)</span></label>
              <input
                value={form.id}
                onChange={(e) => set('id', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                disabled={isEdit}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="ai-hero-kit"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => set('currency', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="PHP">PHP</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Product Name</label>
            <input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="The AI Hero Kit"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={2}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="Short description shown at checkout"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Cover Image</label>
            <CoverUpload value={form.cover} onChange={(url) => set('cover', url)} />
          </div>
        </section>

        {/* Pricing */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-white font-semibold text-sm">Pricing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Price</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => set('price', Number(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  min={0}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Compare-at Price <span className="text-gray-600">(strikethrough)</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                <input
                  type="number"
                  value={form.compareAtPrice}
                  onChange={(e) => set('compareAtPrice', Number(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  min={0}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Files */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold text-sm">Downloadable Files</h2>
            <button type="button" onClick={addFile} className="text-xs text-indigo-400 hover:text-indigo-300">
              + Add file
            </button>
          </div>

          {form.files.length === 0 && (
            <p className="text-gray-600 text-sm">No files added yet. Click "+ Add file" to add a downloadable PDF.</p>
          )}

          {form.files.map((file, idx) => (
            <div key={idx} className="border border-gray-700 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-xs font-medium">File {idx + 1}</span>
                <button type="button" onClick={() => removeFile(idx)} className="text-red-400 text-xs hover:text-red-300">Remove</button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">File ID</label>
                  <input value={file.id} onChange={(e) => setFile(idx, 'id', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="playbook" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Pages</label>
                  <input type="number" value={file.pages} onChange={(e) => setFile(idx, 'pages', Number(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500" min={0} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Title</label>
                  <input value={file.title} onChange={(e) => setFile(idx, 'title', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="The AI Hero Playbook" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Label</label>
                  <input value={file.label} onChange={(e) => setFile(idx, 'label', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="The core playbook" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">PDF File</label>
                  <PdfUpload value={file.filename} onChange={(filename) => setFile(idx, 'filename', filename)} />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Status */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold text-sm mb-3">Status</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => set('active', !form.active)}
              className={`relative w-10 h-5 rounded-full transition-colors ${form.active ? 'bg-indigo-600' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.active ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-gray-300 text-sm">{form.active ? 'Active — visible and purchasable' : 'Inactive — hidden from store'}</span>
          </label>
        </section>

        {error && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm">{error}</div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition-colors text-sm"
          >
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="border border-gray-700 text-gray-400 hover:text-white px-6 py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
    </>
  )
}

function CoverUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setUploading(true)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'cover')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (res.ok) onChange(data.url)
    else setError(data.error ?? 'Upload failed')
    setUploading(false)
  }

  return (
    <div className="flex items-start gap-3">
      {value && (
        // eslint-disable-next-line @next/next-eslint/no-img-element
        <img src={value} alt="cover" className="w-16 h-20 object-cover rounded border border-gray-700 flex-shrink-0" />
      )}
      <div className="flex-1 space-y-1.5">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="https://... or upload below"
        />
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        <button type="button" onClick={() => ref.current?.click()}
          disabled={uploading}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 disabled:opacity-50 transition-colors">
          {uploading ? 'Uploading…' : '↑ Upload image'}
        </button>
        {error && <p className="text-red-400 text-xs">{error}</p>}
      </div>
    </div>
  )
}

function PdfUpload({ value, onChange }: { value: string; onChange: (filename: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setUploading(true)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'pdf')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (res.ok) onChange(data.filename)
    else setError(data.error ?? 'Upload failed')
    setUploading(false)
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder="the-ai-hero-playbook.pdf"
        />
        <input ref={ref} type="file" accept="application/pdf" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        <button type="button" onClick={() => ref.current?.click()}
          disabled={uploading}
          className="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 disabled:opacity-50 transition-colors whitespace-nowrap">
          {uploading ? 'Uploading…' : '↑ Upload PDF'}
        </button>
      </div>
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}
