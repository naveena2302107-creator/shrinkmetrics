import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Link2, LogOut, LayoutDashboard, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-navbar" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(10, 8, 19, 0.7)',
      borderBottom: '1px solid var(--border-color)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      padding: '1rem 2rem'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '1.5rem',
          fontWeight: 800,
          color: 'white',
          textDecoration: 'none'
        }}>
          <Link2 size={28} className="float-animation" style={{ color: 'var(--primary)' }} />
          <span>ShrinkMetrics<span style={{ color: 'var(--accent)' }}>.lnk</span></span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {user ? (
            <>
              <Link to="/dashboard" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--text-main)',
                fontWeight: 500,
                fontSize: '0.95rem'
              }}>
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.9rem',
                color: 'var(--text-muted)',
                background: 'rgba(255,255,255,0.03)',
                padding: '0.4rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}>
                <User size={14} />
                <span>{user.username}</span>
              </div>

              <button 
                onClick={handleLogout}
                className="btn-secondary"
                style={{
                  padding: '0.4rem 0.8rem',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                color: 'var(--text-main)',
                fontWeight: 500,
                fontSize: '0.95rem'
              }}>
                Login
              </Link>
              <Link to="/signup" className="btn-primary" style={{
                padding: '0.5rem 1.2rem',
                fontSize: '0.9rem'
              }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
