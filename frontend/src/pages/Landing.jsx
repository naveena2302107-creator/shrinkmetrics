import React from 'react';
import { Link } from 'react-router-dom';
import { Link2, BarChart3, QrCode, Shield, Zap, Sparkles } from 'lucide-react';

const Landing = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      padding: '4rem 1.5rem',
      maxWidth: '1000px',
      margin: '0 auto'
    }}>
      {/* Badge promotion */}
      <div className="badge badge-primary slide-in" style={{ 
        marginBottom: '2rem', 
        padding: '0.5rem 1rem', 
        fontSize: '0.85rem',
        animationDelay: '0.1s'
      }}>
        <Sparkles size={14} style={{ color: 'var(--accent)' }} />
        <span>Katomaran Hackathon 2026 Submission</span>
      </div>

      {/* Hero Section */}
      <h1 className="slide-in" style={{
        fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
        fontWeight: 900,
        lineHeight: 1.1,
        marginBottom: '1.5rem',
        animationDelay: '0.2s'
      }}>
        Shorten Links. <br />
        <span className="gradient-text-orange">Track Detailed Analytics.</span>
      </h1>

      <p className="slide-in" style={{
        fontSize: 'clamp(1rem, 2vw, 1.25rem)',
        color: 'var(--text-muted)',
        maxWidth: '650px',
        lineHeight: 1.6,
        marginBottom: '3rem',
        animationDelay: '0.3s'
      }}>
        ShrinkMetrics is a state-of-the-art URL shortener designed for creators, developers, and businesses. Generate custom short links, download QR codes, and monitor performance in real-time.
      </p>

      {/* CTA Buttons */}
      <div className="slide-in" style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '5rem',
        animationDelay: '0.4s'
      }}>
        <Link to="/signup" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
          Get Started For Free
        </Link>
        <Link to="/login" className="btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
          Sign In
        </Link>
      </div>

      {/* Feature Cards Grid */}
      <div className="slide-in" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2.0rem',
        width: '100%',
        animationDelay: '0.5s'
      }}>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            color: 'var(--primary)',
            marginBottom: '1.5rem'
          }}>
            <Link2 size={32} />
          </div>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.3rem' }}>Custom Slugs & Aliases</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Choose a recognizable name instead of a random string to boost trust and improve your click-through rates.
          </p>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            background: 'rgba(249, 115, 22, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            color: 'var(--accent)',
            marginBottom: '1.5rem'
          }}>
            <BarChart3 size={32} />
          </div>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.3rem' }}>Real-time Analytics</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Track browser type, operating systems, click locations, and timeline trends on interactive charts.
          </p>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            color: 'var(--success)',
            marginBottom: '1.5rem'
          }}>
            <QrCode size={32} />
          </div>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.3rem' }}>QR Code Generation</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Instantly download high-quality QR codes for your short links to share on printed materials, posters, or menus.
          </p>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            background: 'rgba(168, 85, 247, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            color: '#a855f7',
            marginBottom: '1.5rem'
          }}>
            <Shield size={32} />
          </div>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.3rem' }}>Link Expiry & Security</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Protect your links with optional expiry dates to automatically disable access when campaigns end.
          </p>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            background: 'rgba(6, 182, 212, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            color: '#06b6d4',
            marginBottom: '1.5rem'
          }}>
            <Zap size={32} />
          </div>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.3rem' }}>CSV Bulk Creation</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Need to shorten hundreds of links at once? Simply drop a CSV list and let our system process it in seconds.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
