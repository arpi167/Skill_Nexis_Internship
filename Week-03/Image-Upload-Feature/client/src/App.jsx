import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "./api.js";

const maximumSize = 5 * 1024 * 1024;
const supportedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const apiBaseUrl = import.meta.env.VITE_API_URL || "";

function formatBytes(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ImageCard({ image }) {
  return (
    <article className="image-card">
      <a
        className="image-link"
        href={`${apiBaseUrl}${image.url}`}
        rel="noreferrer"
        target="_blank"
      >
        <img
          alt={`Uploaded ${image.mimeType.replace("image/", "")} image`}
          loading="lazy"
          src={`${apiBaseUrl}${image.url}`}
        />
      </a>
      <div className="image-meta">
        <span>{image.mimeType.replace("image/", "").toUpperCase()}</span>
        <span>{formatBytes(image.size)}</span>
      </div>
    </article>
  );
}

export default function App() {
  const inputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setImages(await apiRequest("/api/images"));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function chooseFile(event) {
    const selectedFile = event.target.files?.[0] || null;
    setError("");
    setMessage("");
    if (!selectedFile) {
      setFile(null);
      return;
    }
    if (!supportedTypes.has(selectedFile.type)) {
      setFile(null);
      setError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (selectedFile.size > maximumSize) {
      setFile(null);
      setError("Choose an image that is 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFile(selectedFile);
  }

  async function uploadImage(event) {
    event.preventDefault();
    if (!file) {
      setError("Choose an image before uploading.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("image", file);
      await apiRequest("/api/images", { method: "POST", body });
      setFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      setMessage("Image uploaded and added to your collection.");
      await loadImages();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="upload-shell">
      <header className="upload-header">
        <a className="upload-brand" href="/">
          <span className="brand-icon" aria-hidden="true">s</span>
          stillroom
        </a>
        <span className="header-note">WEEK 03 · IMAGE UPLOAD</span>
      </header>

      <main>
        <section className="upload-intro">
          <p className="eyebrow">KEEP A LITTLE OF THE MOMENT</p>
          <h1>A place for your <span>pictures.</span></h1>
          <p>Choose an image, see a preview, and add it to your collection.</p>
        </section>

        <section className="upload-panel" aria-labelledby="upload-title">
          <div className="upload-panel-copy">
            <span className="upload-symbol" aria-hidden="true">↥</span>
            <div>
              <h2 id="upload-title">Add a new image</h2>
              <p>JPG, PNG, or WebP · Up to 5 MB</p>
            </div>
          </div>
          <form className="upload-form" onSubmit={uploadImage}>
            <label className="file-picker">
              <input
                accept="image/jpeg,image/png,image/webp"
                onChange={chooseFile}
                ref={inputRef}
                type="file"
              />
              <span>{file ? file.name : "Choose an image"}</span>
              <span className="choose-button">Browse</span>
            </label>
            {file && previewUrl && (
              <div className="preview-card">
                <img alt="Preview of the selected image" src={previewUrl} />
                <div>
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)}</span>
                </div>
                <button
                  aria-label="Remove selected image"
                  className="remove-file"
                  onClick={() => {
                    setFile(null);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                  type="button"
                >
                  ×
                </button>
              </div>
            )}
            {error && <p className="notice error-notice" role="alert">{error}</p>}
            {message && <p className="notice success-notice" role="status">{message}</p>}
            <button className="upload-button" disabled={uploading || !file} type="submit">
              {uploading ? "Uploading…" : "Upload image"}
              <span aria-hidden="true">↗</span>
            </button>
          </form>
        </section>

        <section className="gallery-section" aria-labelledby="gallery-title">
          <div className="gallery-heading">
            <div>
              <p className="eyebrow">YOUR COLLECTION</p>
              <h2 id="gallery-title">Saved moments</h2>
            </div>
            <span>{images.length} {images.length === 1 ? "image" : "images"}</span>
          </div>
          {error && !images.length && (
            <div className="gallery-empty" role="alert">
              <p>{error}</p>
              <button className="link-button" onClick={loadImages} type="button">Try again</button>
            </div>
          )}
          {loading ? (
            <p className="gallery-empty">Loading your collection…</p>
          ) : images.length ? (
            <div className="image-grid">
              {images.map((image) => <ImageCard image={image} key={image._id} />)}
            </div>
          ) : (
            <div className="gallery-empty">
              <span aria-hidden="true">✳</span>
              <h3>No images yet</h3>
              <p>Your uploaded images will appear here.</p>
            </div>
          )}
        </section>
      </main>
      <footer className="upload-footer">A small collection, all your own <span aria-hidden="true">✦</span></footer>
    </div>
  );
}
