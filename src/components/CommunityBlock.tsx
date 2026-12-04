import { useEffect, useRef } from 'react';
import { init } from '@waline/client';
import { COMMUNITY_CONFIG, hasWalineConfig } from '../siteConfig';
import '@waline/client/style';

type CommunityBlockProps = {
  term: string;
};

export default function CommunityBlock({
  term,
}: CommunityBlockProps) {
  const configured = hasWalineConfig();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!configured || !containerRef.current) return;

    init({
      el: containerRef.current,
      serverURL: COMMUNITY_CONFIG.walineServerUrl,
      path: term || window.location.pathname,
      lang: 'en',
      imageUpload: false,
      highlighter: false,
      previewMarked: false,
      toolBars: [
        'bold',
        'italic',
        'strikethrough',
        'link',
        'quote',
        'code',
      ],
    });
  }, [configured, term]);

  return (
    <section className="pt-8 border-t border-zinc-200 space-y-4">
      <h4 className="font-serif text-lg font-bold text-zinc-950">
        React and comment
      </h4>

      {configured ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-3 sm:p-5">
          <div ref={containerRef} />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-4 sm:p-5 space-y-2">
          <p className="font-serif text-sm font-semibold text-zinc-950">
            Comments are almost ready, but Waline is not configured yet.
          </p>
          <p className="text-sm text-zinc-600">
            Set the <code className="font-mono bg-zinc-100 px-2 py-1 rounded">VITE_WALINE_SERVER_URL</code> environment variable to get started.
          </p>
        </div>
      )}
    </section>
  );
}
