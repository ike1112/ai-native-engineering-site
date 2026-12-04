import { useEffect, useRef, useState } from 'react';

type ShareButtonsProps = {
  title: string;
  url: string;
};

const buttonClass =
  'text-[13px] font-medium text-muted border border-line rounded-md px-3 py-1.5 hover:text-ink hover:border-accent transition-colors cursor-pointer';

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export default function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const onCopy = async () => {
    try {
      await copyText(url);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex items-center gap-2 mt-10 pt-5 border-t border-line flex-wrap">
      <span className="text-[10px] font-medium uppercase tracking-widest text-faint mr-1">Share</span>
      <a href={shareUrl} target="_blank" rel="noopener noreferrer" className={buttonClass}>
        Share on X
      </a>
      <button type="button" onClick={onCopy} className={buttonClass} aria-live="polite">
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  );
}
