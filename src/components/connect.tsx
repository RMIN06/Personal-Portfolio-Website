"use client";
import { useState } from "react";
import { ArrowUpRight, ArrowUp, Check, Copy } from "lucide-react";
import { ColorFlow } from "./color-flow";
const EMAIL = "ibrahimsocial06@gmail.com";

export function Connect() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError(true);
    }
  };
  return (
    <footer id="connect" className="connect-section">
      <ColorFlow from="#171918" to="#d9ff85" />
      <a href={`mailto:${EMAIL}`} className="contact-heading">
        <h2>
          Let&apos;s make
          <br />
          something <em>matter.</em>
        </h2>
        <span className="contact-arrow">
          <ArrowUpRight />
        </span>
      </a>
      <div className="contact-details">
        <div>
          <div className="email-row">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button
              onClick={copy}
              aria-label={copied ? "Email copied" : "Copy email address"}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
          <span className="copy-status" role="status">
            {copied
              ? "Copied to clipboard."
              : copyError
                ? "Select and copy the email above."
                : ""}
          </span>
        </div>
        <div className="contact-socials">
          <a
            href="https://github.com/RMIN06"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <ArrowUpRight size={16} />
          </a>
          <a
            href="https://www.linkedin.com/in/muhammad-ibrahim-7a7301303"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <ArrowUpRight size={16} />
          </a>
          <a
            href="/Muhammad_Ibrahim_resume.pdf"
            download="Muhammad_Ibrahim-resume.pdf"
          >
            Resume <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <div className="footer-wordmark" aria-hidden="true">
        IBRAHIM
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Muhammad Ibrahim</span>
        <a href="#hero" aria-label="Back to top">
          Back to top <ArrowUp size={14} />
        </a>
      </div>
    </footer>
  );
}
