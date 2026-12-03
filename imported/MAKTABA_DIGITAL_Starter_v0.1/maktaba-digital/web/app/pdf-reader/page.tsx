
'use client';

import { useState } from 'react';

export default function PDFReader() {
  const [volumeId, setVolumeId] = useState('1');

  const pdfUrl =
  `/api/pdf/${encodeURIComponent(volumeId)}`;
  
  return (
    <main style={{ padding: '24px', maxWidth: '1100px', margin: 'auto' }}>
      <h1>MAKTABA DIGITAL — PDF Reader</h1>
      <p>Admin-only PDF Preview</p>

      <label htmlFor="volumeId">Volume ID</label>
      <input
        id="volumeId"
        value={volumeId}
        onChange={(e) => setVolumeId(e.target.value)}
        style={{ padding: '10px', margin: '12px' }}
      />

      <iframe
        title="Islamic Book PDF Reader"
        src={pdfUrl}
        style={{
          width: '100%',
          height: '80vh',
          border: '1px solid #ddd',
          borderRadius: '12px'
        }}
      />
    </main>
  );
}
  