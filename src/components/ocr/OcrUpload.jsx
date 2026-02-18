import React from "react";

export default function OcrUpload({ onFile }) {
  return (
    <div className="k-grid" style={{ padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>1) Subir imagen</h3>
      <p style={{ color: "var(--muted)", marginTop: 6 }}>
        Tip: mejor resultados con foto derecha, buena luz, sin blur.
      </p>

      <input
        className="k-input"
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
    </div>
  );
}
