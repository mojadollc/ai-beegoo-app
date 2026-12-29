'use client'

import { useState, FormEvent, useRef } from 'react'
import { useRouter } from 'next/navigation'

type ProductFile = { id: string; title: string; filename: string; pages: number; label: string }
type ProductFormData = {
  id: string; name: string; description: string; price: number; compareAtPrice: number
  currency: string; active: boolean; cover: string; files: ProductFile[]
  isBundle: boolean; bundleProductIds: string[]; sortOrder: number
  tag: string; tagline: string; pages: number; prompts: number
  createdAt?: string; updatedAt?: string
}

const EMPTY: ProductFormData = {
  id: '', name: '', description: '', price: 499, compareAtPrice: 899,
  currency: 'PHP', active: true, cover: '', files: [],
  isBundle: false, bundleProductIds: [], sortOrder: 0,
  tag: '', tagline: '', pages: 0, prompts: 0,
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
              rows={10}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y font-mono"
              placeholder={`Short intro paragraph.\n\nWHAT YOU GET\n• 37-page PDF e-book\n• 86 copy-and-paste prompts\n\nWHO IT'S FOR\nBeginners and content creators.\n\nPLEASE NOTE\nDigital download only.`}
            />
            <p className="text-gray-600 text-xs mt-1">Use blank lines to separate sections. Start bullet lines with &bull; Use ALL CAPS for section headings.</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Cover Image</label>
            <CoverUpload value={form.cover} onChange={(url) => set('cover', url)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Tag <span className="text-gray-600">(e.g. Best seller)</span></label>
              <input value={form.tag} onChange={(e) => set('tag', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Best seller" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Tagline <span className="text-gray-600">(e.g. The method.)</span></label>
              <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="The method." />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Pages</label>
              <input type="number" value={form.pages} onChange={(e) => set('pages', Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" min={0} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Prompts</label>
              <input type="number" value={form.prompts} onChange={(e) => set('prompts', Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" min={0} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Sort Order <span className="text-gray-600">(lower = first)</span></label>
              <input type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" min={0} />
            </div>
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

        {/* Bundle */}
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-white font-semibold text-sm">Bundle Settings</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <div onClick={() => set('isBundle', !form.isBundle)}
              className={`relative w-10 h-5 rounded-full transition-colors ${form.isBundle ? 'bg-indigo-600' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isBundle ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-gray-300 text-sm">This is a bundle product</span>
          </label>
          {form.isBundle && (
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Included Product IDs <span className="text-gray-600">(comma-separated slugs)</span>
              </label>
              <input
                value={form.bundleProductIds.join(', ')}
                onChange={(e) => set('bundleProductIds', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="my-ebook-1, my-ebook-2, my-ebook-3"
              />
              <p className="text-gray-600 text-xs mt-1">Leave empty to include all active non-bundle products automatically.</p>
            </div>
          )}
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
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setError('')
    // Show local preview immediately
    const localUrl = URL.createObjectURL(file)
    setPreview(localUrl)
    setUploading(true)
    setProgress(0)

    // Simulate progress with XHR for real upload progress
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'cover')

    try {
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', '/api/admin/upload')
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 90))
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText)
            setProgress(100)
            onChange(data.url)
            resolve()
          } else {
            const data = JSON.parse(xhr.responseText).catch?.(() => ({}))
            reject(new Error(data?.error ?? `Upload failed (${xhr.status})`))
          }
        }
        xhr.onerror = () => reject(new Error('Network error'))
        xhr.send(fd)
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }

  const displaySrc = preview ?? value ?? null

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        {/* Thumbnail */}
        <div className="w-16 h-20 rounded-lg border border-gray-700 bg-gray-800 flex items-center justify-center shrink-0 overflow-hidden">
          {displaySrc
            ? <img src={displaySrc} alt="cover preview" className="w-full h-full object-cover" />
            : <span className="text-gray-600 text-[0.6rem] text-center px-1">No image</span>
          }
        </div>

        <div className="flex-1 space-y-1.5">
          <input
            value={value}
            onChange={(e) => { onChange(e.target.value); setPreview(null) }}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="https://... or upload below"
          />
          <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }} />
          <button type="button" onClick={() => ref.current?.click()}
            disabled={uploading}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 disabled:opacity-50 transition-colors">
            ↑ Upload image
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {uploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>Uploading image…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      {!uploading && progress === 100 && (
        <p className="text-xs text-green-400">✓ Image uploaded successfully</p>
      )}
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}

function PdfUpload({ value, onChange }: { value: string; onChange: (filename: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setError('')
    setFileInfo({ name: file.name, size: (file.size / 1024 / 1024).toFixed(2) + ' MB' })
    setUploading(true)
    setProgress(0)

    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'pdf')

    try {
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', '/api/admin/upload')
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 90))
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText)
            setProgress(100)
            onChange(data.filename)
            resolve()
          } else {
            try {
              const data = JSON.parse(xhr.responseText)
              reject(new Error(data?.error ?? `Upload failed (${xhr.status})`))
            } catch {
              reject(new Error(`Upload failed (${xhr.status})`))
            }
          }
        }
        xhr.onerror = () => reject(new Error('Network error'))
        xhr.send(fd)
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
      setFileInfo(null)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      {/* PDF preview card */}
      {(fileInfo || value) && (
        <div className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2.5">
          <div className="w-8 h-10 rounded bg-red-900/40 border border-red-800/50 flex items-center justify-center shrink-0">
            <span className="text-[0.5rem] font-bold text-red-400 uppercase">PDF</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-xs font-medium truncate">{fileInfo?.name ?? value}</p>
            {fileInfo?.size && <p className="text-gray-500 text-[0.65rem]">{fileInfo.size}</p>}
            {value && !uploading && <p className="text-gray-500 text-[0.65rem] truncate">{value}</p>}
          </div>
          {!uploading && progress === 100 && (
            <span className="text-green-400 text-xs shrink-0">✓</span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => { onChange(e.target.value); setFileInfo(null) }}
          className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder="the-ai-hero-playbook.pdf"
        />
        <input ref={ref} type="file" accept="application/pdf" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }} />
        <button type="button" onClick={() => ref.current?.click()}
          disabled={uploading}
          className="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 disabled:opacity-50 transition-colors whitespace-nowrap">
          ↑ Upload PDF
        </button>
      </div>

      {/* Progress bar */}
      {uploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>Uploading PDF…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      {!uploading && progress === 100 && (
        <p className="text-xs text-green-400">✓ PDF uploaded successfully</p>
      )}
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}
