import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

function UrlForm({ onSuccess }) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!originalUrl.trim()) {
      setError("Enter a URL to shorten.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/shorten`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: originalUrl.trim(),
          ...(customCode.trim() && { customCode: customCode.trim() }),
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Something went wrong");
      }

      onSuccess(json.data);
      setOriginalUrl("");
      setCustomCode("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="url-form" onSubmit={handleSubmit}>
      <div className="input-row">
        <input
          type="text"
          placeholder="https://your-very-long-url.example.com/goes/here"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          aria-label="Long URL"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Snipping…" : "Snip it"}
        </button>
      </div>

      <button
        type="button"
        className="advanced-toggle"
        onClick={() => setShowAdvanced((s) => !s)}
      >
        {showAdvanced ? "Hide options" : "Custom code?"}
      </button>

      {showAdvanced && (
        <div className="advanced-row">
          <label htmlFor="customCode">Custom short code (optional)</label>
          <input
            id="customCode"
            type="text"
            placeholder="e.g. my-launch"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
          />
        </div>
      )}

      {error && <p className="error-text" role="alert">{error}</p>}
    </form>
  );
}

export default UrlForm;
