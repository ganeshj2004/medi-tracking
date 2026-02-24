import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

/**
 * Renders a QR code image from a payload string (e.g. JSON string from transfer_qr_payload).
 */
const QRCodeDisplay = ({ payload, size = 200, title }) => {
  if (!payload) return null;
  const str = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return (
    <div className="text-center">
      {title && <p className="mb-2 fw-bold">{title}</p>}
      <QRCodeSVG value={str} size={size} level="M" />
    </div>
  );
};

export default QRCodeDisplay;
