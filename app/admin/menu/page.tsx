'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import {
  Plus, Pencil, Trash2, Star, X, Loader2, Upload, ToggleLeft, ToggleRight,
} from 'lucide-react';
import { MenuItem } from '@/lib/types';

const EMPTY: Partial<MenuItem> = {
  name: '', name_fa: '', description: '', description_fa: '', price: 0, image_url: '', category: 'Kebab',
  stock: 10, featured: false, active: true,
};

const CATEGORIES = ['Kebab', 'Khoresh', 'Rice Dish', 'Appetizer', 'Salad', 'Dessert', 'Drink'];

export default function AdminMenuPage() {
  const [items, setItems]     = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState<Partial<MenuItem> | null>(null);
  const [saving, setSaving]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError]     = useState('');
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/menu?all=1');
    setItems(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setModal({ ...EMPTY }); setError(''); };
  const openEdit = (item: MenuItem) => { setModal({ ...item }); setError(''); };
  const closeModal = () => setModal(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setModal(m => ({
      ...m,
      [name]: type === 'number' ? parseFloat(value) : value,
    }));
  };

  const handleToggle = (key: 'featured' | 'active') => {
    setModal(m => ({ ...m, [key]: !m?.[key] }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/admin/upload-image', { method: 'POST', body: form });
    const d   = await res.json();
    if (d.url) setModal(m => ({ ...m, image_url: d.url }));
    setUploading(false);
  };

  const handleSave = async () => {
    if (!modal?.name || !modal?.price) { setError('Name and price are required'); return; }
    setSaving(true);
    setError('');
    const isEdit = !!modal.id;
    const res = await fetch(isEdit ? `/api/menu/${modal.id}` : '/api/menu', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(modal),
    });
    const d = await res.json();
    if (!res.ok) { setError(d.error ?? 'Failed to save'); setSaving(false); return; }
    await load();
    closeModal();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this item?')) return;
    await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    await load();
  };

  const toggleFeatured = async (item: MenuItem) => {
    await fetch(`/api/menu/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featured: !item.featured }),
    });
    await load();
  };

  const handleSeedPersianMenu = async () => {
    if (!confirm('Replace the current menu with Persian sample dishes?')) return;
    setSeeding(true);
    const res = await fetch('/api/admin/seed-persian-menu', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) setError(data.error ?? 'Failed to load Persian menu');
    await load();
    setSeeding(false);
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Menu</h1>
          <p className="text-white/40 text-sm mt-1">{items.filter(i => i.active).length} active items</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber hover:bg-amber-dark text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus size={16} /> Add item
          </button>
          <button
            onClick={handleSeedPersianMenu}
            disabled={seeding}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {seeding ? <Loader2 size={16} className="animate-spin" /> : null}
            Load Persian menu
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-amber" /></div>
      ) : (
        <div className="bg-[#1A1A1A] rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/30 text-xs uppercase tracking-widest">
                <th className="px-4 py-3 text-left">Item</th>
                <th className="px-4 py-3 text-left hidden md:table-cell">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-center hidden sm:table-cell">Status</th>
                <th className="px-4 py-3 text-center hidden sm:table-cell">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white/5 shrink-0">
                        {item.image_url
                          ? <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-lg">🍽️</div>
                        }
                      </div>
                      <div>
                        <p className="font-medium text-white leading-tight">{item.name}</p>
                        <p className="text-white/30 text-xs truncate max-w-[160px]">{item.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/50 hidden md:table-cell">{item.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-amber">${Number(item.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-medium ${item.stock === 0 ? 'text-red-400' : item.stock <= 5 ? 'text-orange-400' : 'text-white/70'}`}>
                      {item.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${item.active ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'}`}>
                      {item.active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <button
                      onClick={() => toggleFeatured(item)}
                      className={`transition-colors ${item.featured ? 'text-yellow-400' : 'text-white/20 hover:text-white/50'}`}
                    >
                      <Star size={16} fill={item.featured ? 'currentColor' : 'none'} />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modal ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <h2 className="font-display text-xl font-bold text-white">
                {modal.id ? 'Edit item' : 'New item'}
              </h2>
              <button onClick={closeModal} className="text-white/40 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {/* Image */}
              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Image</label>
                <div className="flex gap-3 items-start">
                  {modal.image_url && (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white/5 shrink-0">
                      <Image src={modal.image_url} alt="Preview" fill className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <input
                      name="image_url"
                      value={modal.image_url ?? ''}
                      onChange={handleChange}
                      placeholder="Image URL (https://…)"
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber"
                    />
                    <label className={`flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white/60 cursor-pointer hover:bg-white/10 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      {uploading ? 'Uploading…' : 'Upload image'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Name *</label>
                <input name="name" value={modal.name ?? ''} onChange={handleChange} required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber" />
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Name (Farsi)</label>
                <input name="name_fa" value={modal.name_fa ?? ''} onChange={handleChange}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber" />
              </div>

              {/* Description */}
              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Description</label>
                <textarea name="description" value={modal.description ?? ''} onChange={handleChange} rows={2}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber resize-none" />
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Description (Farsi)</label>
                <textarea name="description_fa" value={modal.description_fa ?? ''} onChange={handleChange} rows={2}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber resize-none" />
              </div>

              {/* Price + Stock */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Price *</label>
                  <input name="price" type="number" step="0.01" min="0" value={modal.price ?? 0} onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-amber" />
                </div>
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Stock</label>
                  <input name="stock" type="number" min="0" value={modal.stock ?? 0} onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-amber" />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider block mb-2">Category</label>
                <select name="category" value={modal.category ?? 'Main'} onChange={handleChange}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-amber">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Toggles */}
              <div className="flex gap-4">
                {(['active', 'featured'] as const).map(key => (
                  <button key={key} onClick={() => handleToggle(key)}
                    className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                    {modal[key]
                      ? <ToggleRight size={22} className="text-amber" />
                      : <ToggleLeft size={22} className="text-white/20" />
                    }
                    <span className="capitalize">{key}</span>
                  </button>
                ))}
              </div>

              {error && <p className="text-red-400 text-sm bg-red-900/20 px-3 py-2 rounded-xl">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 text-sm transition-colors">
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-amber hover:bg-amber-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
                  {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : 'Save item'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
