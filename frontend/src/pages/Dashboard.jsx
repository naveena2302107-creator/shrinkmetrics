import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import QrCodeModal from '../components/QrCodeModal';
import { 
  Link2, Copy, Trash2, Edit2, Check, ExternalLink, Calendar, 
  Eye, EyeOff, AlertCircle, Plus, Upload, BarChart2, QrCode, Sparkles
} from 'lucide-react';

const Dashboard = () => {
  const { token, API_URL } = useAuth();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Shortening form state
  const [longUrl, setLongUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isPublicStats, setIsPublicStats] = useState(false);
  const [creating, setCreating] = useState(false);

  // Bulk CSV state
  const [csvText, setCsvText] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [bulkResults, setBulkResults] = useState(null);
  const [bulkErrors, setBulkErrors] = useState(null);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editLongUrl, setEditLongUrl] = useState('');
  const [updating, setUpdating] = useState(false);

  // QR Modal state
  const [qrOpen, setQrOpen] = useState(false);
  const [qrTargetUrl, setQrTargetUrl] = useState('');

  // Clipboard copy tracker
  const [copiedId, setCopiedId] = useState(null);

  const fetchUrls = async () => {
    try {
      const res = await fetch(`${API_URL}/urls`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUrls(data);
      } else {
        setError('Failed to fetch shortened links');
      }
    } catch (err) {
      setError('Connection error fetching URLs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleCopy = async (id, shortCode) => {
    const fullShortUrl = `http://localhost:5000/r/${shortCode}`;
    try {
      await navigator.clipboard.writeText(fullShortUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);

    try {
      const res = await fetch(`${API_URL}/urls`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          longUrl,
          customAlias: customAlias || undefined,
          expiryDate: expiryDate || undefined,
          isPublicStats
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to shorten URL');
      }

      setUrls([data, ...urls]);
      setSuccess(`URL shortened successfully to: http://localhost:5000/r/${data.short_code}`);
      setLongUrl('');
      setCustomAlias('');
      setExpiryDate('');
      setIsPublicStats(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this link and all its analytics?')) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_URL}/urls/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setUrls(urls.filter(url => url.id !== id));
        setSuccess('Shortened URL deleted successfully.');
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to delete URL');
      }
    } catch (err) {
      setError('Connection error deleting URL');
    }
  };

  const startEditing = (url) => {
    setEditingId(url.id);
    setEditLongUrl(url.long_url);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditLongUrl('');
  };

  const handleUpdate = async (id) => {
    if (!editLongUrl) return;
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_URL}/urls/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ longUrl: editLongUrl })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update URL');
      }

      setUrls(urls.map(url => url.id === id ? { ...url, long_url: data.long_url } : url));
      setSuccess('Destination URL updated successfully.');
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const togglePublicStats = async (id, currentVal) => {
    try {
      const res = await fetch(`${API_URL}/urls/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isPublicStats: !currentVal })
      });
      if (res.ok) {
        setUrls(urls.map(url => url.id === id ? { ...url, is_public_stats: !currentVal } : url));
      }
    } catch (e) {
      console.error('Error toggling stats visibility', e);
    }
  };

  const handleBulkShorten = async (e) => {
    e.preventDefault();
    setBulkResults(null);
    setBulkErrors(null);
    setError('');
    if (!csvText.trim()) {
      setError('Please paste some CSV text first.');
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(`${API_URL}/urls/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ csvText })
      });

      const data = await res.json();

      if (res.ok) {
        if (data.results && data.results.length > 0) {
          setUrls([...data.results, ...urls]);
        }
        setBulkResults(data.successCount);
        setBulkErrors(data.errors);
        setCsvText('');
      } else {
        setError(data.message || 'CSV processing failed');
      }
    } catch (err) {
      setError('Connection error processing CSV');
    } finally {
      setCreating(false);
    }
  };

  // Stats cards computations
  const totalClicks = urls.reduce((sum, item) => sum + (item.clicks || 0), 0);
  const activeUrls = urls.filter(item => !item.expiry_date || new Date(item.expiry_date) > new Date()).length;
  const avgClicks = urls.length > 0 ? (totalClicks / urls.length).toFixed(1) : 0;

  const openQr = (shortCode) => {
    setQrTargetUrl(`http://localhost:5000/r/${shortCode}`);
    setQrOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      {/* Top dashboard header info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>User Dashboard</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Manage your links, shorten new URLs, and monitor click analytics</p>
        </div>
        <button 
          onClick={() => setShowBulk(!showBulk)}
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          {showBulk ? <Plus size={18} /> : <Upload size={18} />}
          {showBulk ? 'Shorten Single URL' : 'Bulk CSV Upload'}
        </button>
      </div>

      {/* Stats Cards Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem'
      }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '1rem', borderRadius: '12px' }}>
            <Link2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Total Links Created</span>
            <h4 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>{urls.length}</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(249, 115, 22, 0.1)', color: 'var(--accent)', padding: '1rem', borderRadius: '12px' }}>
            <BarChart2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Total Link Clicks</span>
            <h4 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>{totalClicks}</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '1rem', borderRadius: '12px' }}>
            <Sparkles size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Active Links</span>
            <h4 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>{activeUrls}</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', padding: '1rem', borderRadius: '12px' }}>
            <BarChart2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Avg Clicks/Link</span>
            <h4 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>{avgClicks}</h4>
          </div>
        </div>
      </div>

      {/* Global Alerts */}
      {error && (
        <div className="alert alert-danger slide-in">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="alert alert-success slide-in">
          <Check size={18} />
          <span>{success}</span>
        </div>
      )}

      {/* Shorten Form OR CSV Form */}
      <div className="glass-panel">
        {!showBulk ? (
          <form onSubmit={handleCreate}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={20} style={{ color: 'var(--primary)' }} />
              Shorten a New URL
            </h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              alignItems: 'end'
            }}>
              <div className="form-group" style={{ margin: 0, gridColumn: 'span 2' }}>
                <label className="form-label">Destination URL (Long URL)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/very-long-landing-page-url-to-shorten"
                  value={longUrl}
                  onChange={(e) => setLongUrl(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Custom Slug (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="promo-2026"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Expiry Date (Optional)</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-color)',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={isPublicStats}
                  onChange={(e) => setIsPublicStats(e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: 'var(--primary)',
                    cursor: 'pointer'
                  }}
                />
                <span>Make Link Statistics Public (anyone can view charts)</span>
              </label>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ padding: '0.65rem 2rem' }}
                disabled={creating}
              >
                {creating ? <span className="spinner" style={{ width: '18px', height: '18px' }}></span> : 'Shorten Link'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleBulkShorten}>
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Upload size={20} style={{ color: 'var(--accent)' }} />
              Bulk URL Shortener (CSV)
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Paste comma-separated rows. Format: <code>longUrl, customAlias, expiryDate</code>. Example: <br />
              <code>https://google.com, gg-link, 2026-12-31</code><br />
              <code>https://github.com, git-link, </code> (expiry is optional)
            </p>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <textarea
                className="form-input"
                style={{ height: '120px', fontFamily: 'monospace', fontSize: '0.9rem', resize: 'vertical' }}
                placeholder="https://example.com/page1, alias1, 2026-06-30&#10;https://example.com/page2, alias2, &#10;https://example.com/page3, , "
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                required
              ></textarea>
            </div>

            {bulkResults !== null && (
              <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                <Check size={18} />
                <span>Successfully generated <strong>{bulkResults}</strong> short links!</span>
              </div>
            )}

            {bulkErrors && bulkErrors.length > 0 && (
              <div className="alert alert-danger" style={{ flexDirection: 'column', alignItems: 'flex-start', maxHeight: '180px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                  <AlertCircle size={18} />
                  <span>Some rows failed ({bulkErrors.length}):</span>
                </div>
                <ul style={{ paddingLeft: '1.5rem', fontSize: '0.85rem', width: '100%' }}>
                  {bulkErrors.map((err, index) => (
                    <li key={index} style={{ marginBottom: '0.25rem' }}>
                      Row {err.row}: {err.message} {err.url ? `(${err.url})` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                onClick={() => { setCsvText(''); setBulkResults(null); setBulkErrors(null); }} 
                className="btn-secondary" 
                style={{ padding: '0.65rem 1.5rem' }}
              >
                Clear
              </button>
              <button 
                type="submit" 
                className="btn-primary" 
                style={{ padding: '0.65rem 2rem', background: 'var(--accent-gradient)' }}
                disabled={creating}
              >
                {creating ? <span className="spinner" style={{ width: '18px', height: '18px' }}></span> : 'Process CSV'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* URL List Section */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Your Shortened Links</h3>
        
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <span className="spinner" style={{ width: '40px', height: '40px' }}></span>
          </div>
        ) : urls.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <Link2 size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p style={{ fontWeight: 500 }}>No links shortened yet.</p>
            <p style={{ fontSize: '0.85rem' }}>Enter a URL above to create your first short link!</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Original Link</th>
                  <th>Shortened Code / Link</th>
                  <th>Stats Access</th>
                  <th>Expiry Date</th>
                  <th>Created</th>
                  <th>Clicks</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {urls.map((url) => {
                  const hasExpired = url.expiry_date && new Date(url.expiry_date) <= new Date();
                  const fullShortUrl = `http://localhost:5000/r/${url.short_code}`;

                  return (
                    <tr key={url.id}>
                      {/* Original URL Cell */}
                      <td>
                        {editingId === url.id ? (
                          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <input
                              type="url"
                              className="form-input"
                              style={{ padding: '0.4rem', fontSize: '0.85rem' }}
                              value={editLongUrl}
                              onChange={(e) => setEditLongUrl(e.target.value)}
                              required
                            />
                            <button 
                              onClick={() => handleUpdate(url.id)} 
                              className="btn-primary" 
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                              disabled={updating}
                            >
                              {updating ? '...' : 'Save'}
                            </button>
                            <button 
                              onClick={cancelEditing} 
                              className="btn-secondary" 
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span 
                              style={{ 
                                display: 'block', 
                                maxWidth: '240px', 
                                textOverflow: 'ellipsis', 
                                overflow: 'hidden', 
                                whiteSpace: 'nowrap' 
                              }}
                              title={url.long_url}
                            >
                              {url.long_url}
                            </span>
                            <button 
                              onClick={() => startEditing(url)}
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                              title="Edit destination link"
                            >
                              <Edit2 size={14} />
                            </button>
                            <a href={url.long_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        )}
                      </td>

                      {/* Short Link Copy & Visit Cell */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <a href={fullShortUrl} target="_blank" rel="noopener noreferrer" className="url-link">
                            {url.short_code}
                          </a>
                          <button
                            onClick={() => handleCopy(url.id, url.short_code)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: copiedId === url.id ? 'var(--success)' : 'var(--text-muted)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center'
                            }}
                            title="Copy short link"
                          >
                            {copiedId === url.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>

                      {/* Public/Private Stats Toggle */}
                      <td>
                        <button
                          onClick={() => togglePublicStats(url.id, url.is_public_stats)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            color: url.is_public_stats ? 'var(--success)' : 'var(--text-muted)'
                          }}
                          title={url.is_public_stats ? 'Anyone can view stats' : 'Only you can view stats'}
                        >
                          {url.is_public_stats ? (
                            <>
                              <Eye size={16} />
                              <span style={{ fontSize: '0.8rem' }}>Public</span>
                            </>
                          ) : (
                            <>
                              <EyeOff size={16} />
                              <span style={{ fontSize: '0.8rem' }}>Private</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Expiry cell */}
                      <td>
                        {url.expiry_date ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                            <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                            <span style={{ color: hasExpired ? 'var(--danger)' : 'var(--text-main)' }}>
                              {new Date(url.expiry_date).toLocaleDateString()}
                              {hasExpired && <span style={{ marginLeft: '0.25rem', fontWeight: 600 }}>(Expired)</span>}
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Never</span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {new Date(url.created_at).toLocaleDateString()}
                      </td>

                      {/* Clicks */}
                      <td>
                        <span className="badge badge-primary" style={{ fontSize: '0.85rem', padding: '0.2rem 0.6rem' }}>
                          {url.clicks || 0}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => openQr(url.short_code)}
                            className="btn-secondary"
                            style={{ padding: '0.4rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                            title="Get QR Code"
                          >
                            <QrCode size={14} />
                            QR
                          </button>
                          
                          <Link 
                            to={`/analytics/${url.short_code}`}
                            className="btn-primary"
                            style={{ 
                              padding: '0.4rem 0.75rem', 
                              fontSize: '0.85rem',
                              boxShadow: 'none'
                            }}
                          >
                            <BarChart2 size={14} />
                            Stats
                          </Link>

                          <button 
                            onClick={() => handleDelete(url.id)}
                            className="btn-danger"
                            style={{ padding: '0.4rem 0.5rem', boxShadow: 'none' }}
                            title="Delete Shortened URL"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Code Rendering Modal */}
      <QrCodeModal 
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        shortUrl={qrTargetUrl}
      />
    </div>
  );
};

export default Dashboard;
