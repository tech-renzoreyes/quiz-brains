import React, { useState } from "react";

export default function QRDisplay({ url, size = 200 }) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div className="bg-white p-4 rounded-2xl shadow-2xl inline-block">
        <a href={url} className="block text-center text-blue-600 underline text-sm break-all px-4 py-8" style={{ width: size }}>
          {url}
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-2xl shadow-2xl inline-block">
      <img
        src={`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`}
        alt="QR para unirse"
        width={size}
        height={size}
        onError={() => setErrored(true)}
      />
    </div>
  );
}