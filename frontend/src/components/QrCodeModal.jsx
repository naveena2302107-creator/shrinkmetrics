import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Download, Check } from 'lucide-react';
import { useState } from 'react';

const QrCodeModal = ({ isOpen, onClose, shortUrl }) => {
  const [copied, setCopied] = useState(false);
  const qrRef = useRef();

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link', err);
    }
  };

  const handleDownload = () => {
    // To download SVG as PNG, we can draw it on a canvas
    const svgElement = document.getElementById('qr-code-svg');
    if (!svgElement) return;

    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);
    
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      const context = canvas.getContext('2d');
      
      // Draw white background
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, 300, 300);
      
      // Draw QR Code image
      context.drawImage(image, 25, 25, 250, 250);
      
      const pngURL = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngURL;
      downloadLink.download = `qr_code_short_link.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    image.src = blobURL;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        style={{ maxWidth: '400px', textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        <h3 style={{ marginBottom: '0.5rem', fontSize: '1.4rem' }}>QR Code</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Scan to visit link
        </p>

        {/* QR Code Container (white background for scan reliability) */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '16px',
          display: 'inline-block',
          marginBottom: '1.5rem',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)'
        }}>
          <QRCodeSVG 
            id="qr-code-svg"
            value={shortUrl} 
            size={200}
            level={"H"}
            includeMargin={false}
          />
        </div>

        <div style={{
          background: 'rgba(0,0,0,0.2)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          padding: '0.6rem 0.8rem',
          fontSize: '0.85rem',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          wordBreak: 'break-all'
        }}>
          <span style={{ marginRight: '0.5rem' }}>{shortUrl}</span>
          <button 
            onClick={handleCopy}
            style={{
              background: 'none',
              border: 'none',
              color: copied ? 'var(--success)' : 'var(--primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button onClick={handleDownload} className="btn-primary" style={{ flex: 1, padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
            <Download size={16} />
            Download PNG
          </button>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;
