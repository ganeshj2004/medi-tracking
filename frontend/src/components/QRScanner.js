import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const QRScanner = ({ onScanSuccess, onClose }) => {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [fileScanning, setFileScanning] = useState(false);
  const html5QrCodeRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setError('');
    setFileScanning(true);
    try {
      const html5QrCode = new Html5Qrcode('qr-file-reader');
      const decodedText = await html5QrCode.scanFile(file, false);
      onScanSuccess(decodedText);
    } catch (err) {
      setError('Could not read QR code from image. Use a clear image of the QR code.');
    } finally {
      setFileScanning(false);
      e.target.value = '';
    }
  };

  const startScan = async () => {
    try {
      setError('');
      setScanning(true);
      
      const html5QrCode = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          html5QrCode.stop();
          setScanning(false);
          onScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Ignore scan errors
        }
      );
    } catch (err) {
      setError('Failed to start camera. Please ensure camera permissions are granted.');
      setScanning(false);
    }
  };

  const stopScan = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        // Ignore stop errors
      }
      html5QrCodeRef.current = null;
    }
    setScanning(false);
  };

  return (
    <div className="qr-scanner">
      <div id="qr-file-reader" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} aria-hidden="true" />
      {!scanning ? (
        <div className="text-center mb-3">
          <button className="btn btn-primary" onClick={startScan}>
            Start Camera Scanner
          </button>
        </div>
      ) : (
        <div className="text-center mb-3">
          <button className="btn btn-danger" onClick={stopScan}>
            Stop Scanner
          </button>
        </div>
      )}
      
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}
      
      <div id="qr-reader" style={{ width: '100%', minHeight: scanning ? '250px' : '0' }}></div>

      <div className="qr-scanner-options mt-3">
        <p className="text-muted small mb-2">Or choose another option:</p>
        <div className="d-flex flex-wrap gap-2 justify-content-center align-items-center">
          <label className="btn btn-outline-primary btn-sm mb-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="d-none"
              onChange={handleFileSelect}
              disabled={fileScanning}
            />
            {fileScanning ? 'Reading…' : 'Upload QR image'}
          </label>
          <span className="text-muted">|</span>
          <span className="small">Paste data:</span>
          <input
            type="text"
            className="form-control form-control-sm d-inline-block"
            style={{ maxWidth: '220px' }}
            placeholder="Paste QR code data"
            onChange={(e) => {
              if (e.target.value.trim()) onScanSuccess(e.target.value.trim());
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
