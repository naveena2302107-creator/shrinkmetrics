import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChartComponent from '../components/ChartComponent';
import { 
  ArrowLeft, Calendar, ExternalLink, Globe, Copy, Check, 
  Clock, ShieldAlert, AlertCircle, Eye, EyeOff
} from 'lucide-react';

const UrlAnalytics = () => {
  const { shortCode } = useParams();
  const { token, API_URL } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const fetchStats = async () => {
    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_URL}/urls/stats/${shortCode}`, { headers });
      const resData = await res.json();

      if (res.ok) {
        setData(resData);
      } else {
        if (res.status === 403) {
          setError('FORBIDDEN_STATS');
        } else {
          setError(resData.message || 'Failed to fetch analytics data');
        }
      }
    } catch (err) {
      setError('Connection error fetching analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [shortCode, token]);

  const handleCopy = async () => {
    const fullShortUrl = `http://localhost:5000/r/${shortCode}`;
    try {
      await navigator.clipboard.writeText(fullShortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '50px', height: '50px' }}></div>
      </div>
    );
  }

  if (error === 'FORBIDDEN_STATS') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 1.5rem', minHeight: '70vh' }}>
        <div className="glass-panel slide-in" style={{ maxWidth: '500px', width: '100%', textAlign: 'center', padding: '3rem' }}>
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--danger)',
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto'
          }}>
            <ShieldAlert size={32} />
          </div>
          <h3 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>Private Analytics</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            The statistics for this link have been marked as private by the owner. You must log in as the owner of this link to view its dashboard.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn-primary" style={{ padding: '0.65rem 1.5rem' }}>Sign In</Link>
            <Link to="/" className="btn-secondary" style={{ padding: '0.65rem 1.5rem' }}>Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 1.5rem' }}>
        <div className="glass-panel" style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}>
          <AlertCircle size={48} style={{ color: 'var(--danger)', marginBottom: '1rem' }} />
          <h3>Error Fetching Analytics</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>{error}</p>
          <Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const { urlInfo, analytics } = data;
  const fullShortUrl = `http://localhost:5000/r/${urlInfo.shortCode}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Back button & Title bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <button 
          onClick={() => navigate(urlInfo.isOwner ? '/dashboard' : '/')} 
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
        >
          <ArrowLeft size={16} />
          Back to {urlInfo.isOwner ? 'Dashboard' : 'Home'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {urlInfo.isPublicStats ? (
            <span className="badge badge-success">
              <Eye size={14} /> Public Stats
            </span>
          ) : (
            <span className="badge badge-danger">
              <EyeOff size={14} /> Private Stats
            </span>
          )}
          {urlInfo.isOwner && (
            <span className="badge badge-primary">Owner View</span>
          )}
        </div>
      </div>

      {/* URL Meta details block */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, wordBreak: 'break-all' }}>
            Link Insights: <span style={{ color: 'var(--primary)' }}>/{urlInfo.shortCode}</span>
          </h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Redirects to:</span>
            <a 
              href={urlInfo.longUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="url-link"
              style={{ fontSize: '0.9rem', wordBreak: 'break-all', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              {urlInfo.longUrl}
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1.25rem'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Short URL</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              <a href={fullShortUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.95rem' }}>
                {fullShortUrl}
              </a>
              <button 
                onClick={handleCopy} 
                style={{ background: 'none', border: 'none', color: copied ? 'var(--success)' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Created On</span>
            <p style={{ fontWeight: 500, fontSize: '0.95rem', marginTop: '0.25rem' }}>
              {new Date(urlInfo.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Link Expiry</span>
            <p style={{ fontWeight: 500, fontSize: '0.95rem', marginTop: '0.25rem' }}>
              {urlInfo.expiryDate ? new Date(urlInfo.expiryDate).toLocaleString() : 'Never'}
            </p>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Clicks</span>
            <p style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)', marginTop: '0.1rem' }}>
              {analytics.summary.totalClicks}
            </p>
          </div>
        </div>
      </div>

      {/* Main Charts Component */}
      <ChartComponent analytics={analytics} />

      {/* Recent Visits Log Table */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} style={{ color: 'var(--accent)' }} />
          Recent Visitors Log
        </h3>
        
        {analytics.recentVisits.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
            No visit log entries yet. Link visits will record IPs and browser agents.
          </p>
        ) : (
          <div className="table-container" style={{ marginTop: 0 }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>IP Address</th>
                  <th>Country</th>
                  <th>Device</th>
                  <th>Browser</th>
                  <th>OS</th>
                </tr>
              </thead>
              <tbody>
                {analytics.recentVisits.map((visit, index) => (
                  <tr key={index}>
                    <td style={{ fontSize: '0.85rem' }}>
                      {new Date(visit.timestamp).toLocaleString()}
                    </td>
                    <td>
                      <code style={{ background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                        {visit.ip}
                      </code>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Globe size={14} style={{ color: 'var(--primary)' }} />
                        {visit.country || 'Unknown'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{visit.device}</td>
                    <td style={{ fontSize: '0.85rem' }}>{visit.browser}</td>
                    <td style={{ fontSize: '0.85rem' }}>{visit.os}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default UrlAnalytics;
