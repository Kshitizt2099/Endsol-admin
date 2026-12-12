import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  List,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const INITIAL_FORM = {
  title: 'Maid / Housemaid',
  description:
    'Daily sweeping, mopping, dusting, utensil cleaning and kitchen hygiene.',
  image_url: '',
  features: [
    'Daily Floor Mopping',
    'Utensil Washing',
    'Dusting & Organizing',
    'Police Verified',
  ],
  starting_price: 4000,
  currency_symbol: '₹',
  billing_period: 'mo',
  is_active: true,
};

export function ServicesPage() {
  const [activeTab, setActiveTab] = useState('list');
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [services, setServices] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setServices(data);
        }
      });
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateFeature = (index, value) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeature = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const startEdit = (svc) => {
    setEditingId(svc.id);
    setForm({
      title: svc.title || '',
      description: svc.description || '',
      image_url: svc.image_url || '',
      features: svc.features?.length ? svc.features : [''],
      starting_price: svc.starting_price ?? 0,
      currency_symbol: svc.currency_symbol || '₹',
      billing_period: svc.billing_period || 'mo',
      is_active: svc.is_active ?? true,
    });
    setStatusMsg('');
    setActiveTab('create');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setStatusMsg('');
    setActiveTab('list');
  };

  const handleDelete = async (id) => {
    setStatusMsg('');
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) {
        setStatusMsg(`Delete error: ${error.message}`);
        return;
      }
    }
    setServices((prev) => prev.filter((svc) => svc.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(INITIAL_FORM);
    }
    setStatusMsg('Service deleted.');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isSupabaseConfigured) {
      updateField('image_url', URL.createObjectURL(file));
      return;
    }

    setUploadingImage(true);
    setStatusMsg('');
    const safeName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const { error: uploadError } = await supabase.storage
      .from('service-images')
      .upload(safeName, file, { upsert: true });

    if (uploadError) {
      setUploadingImage(false);
      setStatusMsg(`Image upload error: ${uploadError.message}`);
      return;
    }

    const { data } = supabase.storage
      .from('service-images')
      .getPublicUrl(safeName);

    updateField('image_url', data.publicUrl);
    setUploadingImage(false);
    setStatusMsg('Image uploaded.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const cleanedFeatures = form.features.map((f) => f.trim()).filter(Boolean);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      features: cleanedFeatures,
      starting_price: Number(form.starting_price) || 0,
      currency_symbol: form.currency_symbol.trim() || '₹',
      billing_period: form.billing_period,
      is_active: form.is_active,
    };

    if (editingId !== null) {
      if (isSupabaseConfigured) {
        setSaving(true);
        const { data, error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();
        setSaving(false);

        if (error) {
          setStatusMsg(`Update error: ${error.message}`);
          return;
        }
        setServices((prev) =>
          prev.map((svc) => (svc.id === editingId ? data : svc))
        );
      } else {
        setServices((prev) =>
          prev.map((svc) =>
            svc.id === editingId ? { ...svc, ...payload } : svc
          )
        );
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      setStatusMsg('Service updated.');
      setActiveTab('list');
      return;
    }

    if (isSupabaseConfigured) {
      setSaving(true);
      const { data, error } = await supabase
        .from('services')
        .insert([payload])
        .select()
        .single();
      setSaving(false);

      if (error) {
        setStatusMsg(`Supabase error: ${error.message}`);
        return;
      }
      setServices((prev) => [data, ...prev]);
      setStatusMsg('Saved to Supabase.');
    } else {
      setServices((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      setStatusMsg('Saved locally.');
    }
    setForm(INITIAL_FORM);
    setActiveTab('list');
  };

  const formattedPrice = Number(form.starting_price || 0).toLocaleString('en-IN');

  return (
    <div>
      <header className="admin-header">
        <div>
          <h1>Services Master</h1>
          <p>
            {isSupabaseConfigured
              ? 'Connected to Supabase (EneedSolControlPanel)'
              : 'Local preview mode'}
          </p>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            <List size={16} /> Services List ({services.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => {
              setEditingId(null);
              setForm(INITIAL_FORM);
              setActiveTab('create');
            }}
          >
            <Plus size={16} /> {editingId !== null ? 'Edit Service' : 'Create Service'}
          </button>
        </div>
      </header>

      {statusMsg && <p className="status-banner">{statusMsg}</p>}

      {activeTab === 'list' ? (
        <div className="panel-card">
          <h2>All Services ({services.length})</h2>
          {services.length === 0 ? (
            <p className="empty-text">
              No services created yet. Click <strong>Create Service</strong> to
              add one.
            </p>
          ) : (
            <div className="services-table-wrap">
              <table className="services-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Features</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((svc) => (
                    <tr key={svc.id}>
                      <td>
                        <strong>{svc.title}</strong>
                      </td>
                      <td>
                        Starts {svc.currency_symbol}
                        {Number(svc.starting_price).toLocaleString('en-IN')}/
                        {svc.billing_period}
                      </td>
                      <td>{(svc.features || []).length} features</td>
                      <td>
                        <span
                          className={`status-pill ${
                            svc.is_active ? 'active' : 'draft'
                          }`}
                        >
                          {svc.is_active ? 'Active' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div className="saved-actions">
                          <button
                            type="button"
                            className="btn-action"
                            onClick={() => startEdit(svc)}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn-action delete"
                            onClick={() => handleDelete(svc.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="layout-grid">
          <form className="panel-card" onSubmit={handleSubmit}>
            <h2>{editingId !== null ? 'Edit Service' : 'Create Service'}</h2>

            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="title">Service Title</label>
                <input
                  id="title"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Maid / Housemaid"
                />
              </div>

              <div className="form-group full">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Short summary of what this service includes"
                />
              </div>

              <div className="form-group full">
                <label htmlFor="image_upload">Service Image</label>
                <input
                  id="image_upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && (
                  <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                    Uploading image...
                  </span>
                )}
                <input
                  id="image_url"
                  type="url"
                  value={form.image_url}
                  onChange={(e) => updateField('image_url', e.target.value)}
                  placeholder="Uploaded image URL will appear here (or paste a URL)"
                />
              </div>

              <div className="form-group">
                <label htmlFor="starting_price">Starting Price</label>
                <input
                  id="starting_price"
                  type="number"
                  min="0"
                  required
                  value={form.starting_price}
                  onChange={(e) => updateField('starting_price', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="billing_period">Billing Period</label>
                <select
                  id="billing_period"
                  value={form.billing_period}
                  onChange={(e) => updateField('billing_period', e.target.value)}
                >
                  <option value="mo">/mo</option>
                  <option value="hr">/hr</option>
                  <option value="visit">/visit</option>
                  <option value="day">/day</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="currency_symbol">Currency</label>
                <input
                  id="currency_symbol"
                  value={form.currency_symbol}
                  onChange={(e) =>
                    updateField('currency_symbol', e.target.value)
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label>Included Features</label>
              {form.features.map((feat, idx) => (
                <div className="feature-row" key={idx}>
                  <input
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                    placeholder={`Feature ${idx + 1}`}
                  />
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeFeature(idx)}
                    aria-label="Remove feature"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={addFeature}
                >
                  <Plus size={15} /> Add Feature
                </button>
              </div>
            </div>

            <div className="toggle-row">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => updateField('is_active', e.target.checked)}
                />
                Active
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={saving}>
              {editingId !== null ? <Save size={18} /> : <Plus size={18} />}
              {saving
                ? 'Saving...'
                : editingId !== null
                  ? 'Update Service'
                  : 'Create Service'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="btn-cancel"
                onClick={cancelEdit}
              >
                Cancel Edit
              </button>
            )}
          </form>

          <div className="preview-wrap">
            <div className="panel-card">
              <h2>Live Card Preview</h2>
              <div className="service-card">
                {form.image_url && (
                  <div className="service-card-top">
                    <div className="service-icon-box" style={{ overflow: 'hidden', background: '#fff3eb' }}>
                      <img
                        src={form.image_url}
                        alt={form.title || 'Service icon'}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </div>
                  </div>
                )}
                <h3 className="service-title">
                  {form.title || 'Service Title'}
                </h3>
                <p className="service-desc">
                  {form.description || 'Service description goes here.'}
                </p>

                <hr className="service-divider" />

                <ul className="service-features">
                  {form.features.filter(Boolean).map((feat, idx) => (
                    <li key={idx}>
                      <Check size={16} color="#16a34a" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="service-footer">
                  <span className="service-price">
                    Starts {form.currency_symbol}
                    {formattedPrice}/{form.billing_period}
                  </span>
                  <button type="button" className="service-cta">
                    Book Now <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
