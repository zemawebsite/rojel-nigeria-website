import React, { useState } from 'react';
import { ImagePlus, Pencil, Plus, Save, Search, Trash2, Upload, X } from 'lucide-react';
import { GALLERY_CATEGORIES } from '../data/galleryData';
import { uploadProjectImage } from '../lib/dataService';

const EDITABLE_CATS = GALLERY_CATEGORIES.filter((c) => c.id !== 'all');

export default function AdminGalleryTab({ gallery = [], onPersistContent }) {
  const [search, setSearch] = useState('');
  const [uploadingTarget, setUploadingTarget] = useState('');
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'Roads & Civil',
    location: 'Enugu State',
    imageUrl: '',
    description: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const handleUpload = async (file, target) => {
    if (!file) return;
    setUploadingTarget(target);
    try {
      const url = await uploadProjectImage(file);
      if (target === 'new') {
        setNewItem((prev) => ({ ...prev, imageUrl: url }));
      } else if (target === 'edit') {
        setEditDraft((prev) => (prev ? { ...prev, imageUrl: url } : prev));
      }
    } finally {
      setUploadingTarget('');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newItem.title.trim() || !newItem.imageUrl.trim()) return;
    await onPersistContent((prev) => ({
      ...prev,
      gallery: [
        {
          id: `gal-${Date.now()}`,
          title: newItem.title.trim(),
          category: newItem.category,
          location: newItem.location.trim() || 'Nigeria',
          imageUrl: newItem.imageUrl.trim(),
          description:
            newItem.description.trim() ||
            'Completed engineering and construction project by Rojel Nigeria Limited.',
        },
        ...(prev.gallery || []),
      ],
    }));
    setNewItem({
      title: '',
      category: 'Roads & Civil',
      location: 'Enugu State',
      imageUrl: '',
      description: '',
    });
  };

  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({ ...item });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editDraft || !editDraft.title.trim()) return;
    await onPersistContent((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).map((g) =>
        g.id === editDraft.id
          ? {
              ...g,
              title: editDraft.title.trim(),
              category: editDraft.category,
              location: editDraft.location.trim(),
              imageUrl: editDraft.imageUrl.trim(),
              description: editDraft.description.trim(),
            }
          : g
      ),
    }));
    setEditingId(null);
    setEditDraft(null);
  };

  const handleDelete = async (id) => {
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(null);
    }
    await onPersistContent((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((g) => g.id !== id),
    }));
  };

  const q = search.trim().toLowerCase();
  const filtered = gallery.filter(
    (g) =>
      !q ||
      g.title?.toLowerCase().includes(q) ||
      g.description?.toLowerCase().includes(q) ||
      g.category?.toLowerCase().includes(q) ||
      g.location?.toLowerCase().includes(q)
  );

  return (
    <>
      <form className="admin-card is-butter" onSubmit={handleAdd}>
        <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
          <ImagePlus size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Add New Photo to Past Projects Gallery
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
          Photos added here appear immediately on the public <strong>Past Projects Gallery</strong>{' '}
          page (<code>/projects</code>).
        </p>

        <div className="admin-form-grid">
          <div className="neo-field">
            <label htmlFor="ng-title">Project Photo Title</label>
            <input
              id="ng-title"
              className="neo-input"
              placeholder="e.g., Enugu Flyover Deck Completion"
              value={newItem.title}
              onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
              required
            />
          </div>
          <div className="neo-field">
            <label htmlFor="ng-cat">Category</label>
            <select
              id="ng-cat"
              className="neo-select"
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            >
              {EDITABLE_CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="neo-field">
            <label htmlFor="ng-loc">Location</label>
            <input
              id="ng-loc"
              className="neo-input"
              placeholder="e.g., Awka, Anambra State"
              value={newItem.location}
              onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
            />
          </div>
        </div>

        <div className="neo-field">
          <label htmlFor="ng-img">Upload Photo or Paste Image URL</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} />{' '}
              {uploadingTarget === 'new' ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleUpload(e.target.files?.[0], 'new')}
              />
            </label>
            <input
              id="ng-img"
              className="neo-input"
              style={{ flex: '1 1 240px' }}
              placeholder="https://... or upload a photo"
              value={newItem.imageUrl}
              onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
              required
            />
          </div>
          {newItem.imageUrl && (
            <img
              src={newItem.imageUrl}
              alt="New gallery preview"
              style={{
                marginTop: 8,
                maxHeight: 140,
                borderRadius: 10,
                border: '2px solid #1E1E1E',
                objectFit: 'cover',
              }}
            />
          )}
        </div>

        <div className="neo-field">
          <label htmlFor="ng-desc">Short Description / Write-Up</label>
          <textarea
            id="ng-desc"
            rows={2}
            className="neo-textarea"
            placeholder="Brief description of the work completed in this photo..."
            value={newItem.description}
            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
          />
        </div>

        <div>
          <button type="submit" className="btn btn-dark btn-sm" disabled={uploadingTarget === 'new'}>
            <Plus size={14} /> Add Photo to Gallery
          </button>
        </div>
      </form>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
            All Past Projects Gallery Photos ({gallery.length})
          </h3>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '2px solid #1E1E1E', borderRadius: 999, padding: '6px 12px', background: '#FFFBEF' }}>
            <Search size={14} />
            <input
              type="search"
              placeholder="Filter gallery..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 13 }}
            />
          </div>
        </div>

        {filtered.map((item) => {
          const isEditing = editingId === item.id && editDraft;
          if (isEditing) {
            return (
              <form
                key={item.id}
                onSubmit={handleSaveEdit}
                className="admin-row-item"
                style={{
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  gap: 12,
                  background: '#FFF8DF',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                    EDITING GALLERY ITEM
                  </strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setEditingId(null);
                      setEditDraft(null);
                    }}
                  >
                    <X size={14} /> Cancel
                  </button>
                </div>

                <div className="admin-form-grid">
                  <div className="neo-field">
                    <label htmlFor={`eg-title-${item.id}`}>Title</label>
                    <input
                      id={`eg-title-${item.id}`}
                      className="neo-input"
                      value={editDraft.title}
                      onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="neo-field">
                    <label htmlFor={`eg-cat-${item.id}`}>Category</label>
                    <select
                      id={`eg-cat-${item.id}`}
                      className="neo-select"
                      value={editDraft.category}
                      onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                    >
                      {EDITABLE_CATS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="neo-field">
                    <label htmlFor={`eg-loc-${item.id}`}>Location</label>
                    <input
                      id={`eg-loc-${item.id}`}
                      className="neo-input"
                      value={editDraft.location}
                      onChange={(e) => setEditDraft({ ...editDraft, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="neo-field">
                  <label htmlFor={`eg-img-${item.id}`}>Change Image</label>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />{' '}
                      {uploadingTarget === 'edit' ? 'Uploading...' : 'Upload New Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleUpload(e.target.files?.[0], 'edit')}
                      />
                    </label>
                    <input
                      id={`eg-img-${item.id}`}
                      className="neo-input"
                      style={{ flex: '1 1 240px' }}
                      value={editDraft.imageUrl}
                      onChange={(e) => setEditDraft({ ...editDraft, imageUrl: e.target.value })}
                    />
                  </div>
                  {editDraft.imageUrl && (
                    <img
                      src={editDraft.imageUrl}
                      alt={editDraft.title}
                      style={{
                        marginTop: 8,
                        maxHeight: 140,
                        borderRadius: 10,
                        border: '2px solid #1E1E1E',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                </div>

                <div className="neo-field">
                  <label htmlFor={`eg-desc-${item.id}`}>Write-Up / Description</label>
                  <textarea
                    id={`eg-desc-${item.id}`}
                    rows={3}
                    className="neo-textarea"
                    value={editDraft.description}
                    onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                  />
                </div>

                <div>
                  <button type="submit" className="btn btn-gold btn-sm" disabled={uploadingTarget === 'edit'}>
                    <Save size={14} /> Save Gallery Changes
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div key={item.id} className="admin-row-item" style={{ gap: 12, flexWrap: 'wrap' }}>
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                style={{
                  width: 84,
                  height: 64,
                  borderRadius: 10,
                  border: '2px solid #1E1E1E',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: '1 1 220px' }}>
                <span className="mono-tag is-paper" style={{ padding: '2px 8px', fontSize: 10 }}>
                  {item.category} • {item.location}
                </span>
                <div style={{ fontWeight: 800, fontSize: 15.5, marginTop: 5 }}>{item.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>{item.description}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => handleStartEdit(item)}>
                  <Pencil size={13} /> Edit
                </button>
                <button type="button" className="btn btn-sm" onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.title}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
