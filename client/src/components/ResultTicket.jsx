import { useState } from "react";

function ResultTicket({ data }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard API unavailable — fail silently, link is still selectable
    }
  };

  return (
    <div className="ticket">
      <div className="ticket-perforation" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>

      <div className="ticket-body">
        <span className="ticket-label">Your short link</span>
        <a
          className="ticket-code"
          href={data.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {data.shortUrl.replace(/^https?:\/\//, "")}
        </a>

        <span className="ticket-original" title={data.originalUrl}>
          {data.originalUrl}
        </span>

        <button className="copy-btn" onClick={handleCopy}>
          {copied ? "Copied ✓" : "Copy link"}
        </button>
      </div>
    </div>
  );
}

export default ResultTicket;
