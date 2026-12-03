
"use client";

import { useEffect, useRef, useState } from "react";

type PDFViewerProps = {
  url: string;
};

export default function PDFViewer({ url }: PDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let documentTask: {
      destroy: () => Promise<void>;
    } | null = null;

    async function loadDocument() {
      setLoading(true);
      setError("");
      setPage(1);
      setTotalPages(0);

      try {
        const pdfjs = await import("pdfjs-dist");

        pdfjs.GlobalWorkerOptions.workerSrc =
          "/pdfjs/pdf.worker.min.mjs";

        const task = pdfjs.getDocument({
          url,
          withCredentials: false,
        });

        documentTask = task;

        const pdf = await task.promise;

        if (!cancelled) {
          setTotalPages(pdf.numPages);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load PDF.");
          setLoading(false);
        }
      }
    }

    void loadDocument();

    return () => {
      cancelled = true;
      if (documentTask) {
        void documentTask.destroy();
      }
    };
  }, [url]);

  useEffect(() => {
    if (!totalPages) return;

    let cancelled = false;
    let renderTask: {
      cancel: () => void;
      promise: Promise<void>;
    } | null = null;

    let loadingTask: {
      destroy: () => Promise<void>;
    } | null = null;

    async function renderPage() {
      try {
        const pdfjs = await import("pdfjs-dist");

        const task = pdfjs.getDocument({ url });
        loadingTask = task;

        const pdf = await task.promise;
        const pdfPage = await pdf.getPage(page);

        if (cancelled || !canvasRef.current) return;

        const viewport = pdfPage.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        if (!context) return;

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const currentRender = pdfPage.render({
          canvas,
          canvasContext: context,
          viewport,
        });

        renderTask = currentRender;

        await currentRender.promise;
      } catch (err) {
        if (!cancelled && !(err instanceof Error && err.name === "RenderingCancelledException")) {
          setError("Unable to render this page.");
        }
      }
    }

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
      if (loadingTask) void loadingTask.destroy();
    };
  }, [url, page, scale, totalPages]);

  return (
    <section style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          ← Previous
        </button>

        <span>
          Page {page} / {totalPages || "—"}
        </span>

        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={!totalPages || page >= totalPages}
        >
          Next →
        </button>

        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
        >
          −
        </button>

        <span>{Math.round(scale * 100)}%</span>

        <button
          onClick={() => setScale((s) => Math.min(3, s + 0.2))}
        >
          +
        </button>
      </div>

      {loading && <p style={{ textAlign: "center" }}>Loading PDF…</p>}

      {error && (
        <p role="alert" style={{ color: "#F2A8A8", textAlign: "center" }}>
          {error}
        </p>
      )}

      <div style={{ overflow: "auto", textAlign: "center" }}>
        <canvas
          ref={canvasRef}
          style={{
            maxWidth: "none",
            background: "#FFFFFF",
            boxShadow: "0 6px 28px rgba(0,0,0,0.2)",
          }}
        />
      </div>
    </section>
  );
}
