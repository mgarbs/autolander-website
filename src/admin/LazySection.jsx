import { Component, Suspense } from 'react';
import { Loader2 } from 'lucide-react';

// Each console tool is its own bundle, fetched on first use (and warmed in the background
// once the Overview is up). The site redeploys often; a tab that was opened before a deploy
// can ask for a bundle that no longer exists. This catches that and offers a reload instead
// of blanking the whole console.
class SectionBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="rounded-[20px] bg-(--al-surface) p-[22px] text-sm leading-6 text-(--al-text)">
        <p>This part of the console could not load. It was probably updated while this tab was open.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 h-9 rounded-full bg-(--al-text) px-4 text-sm font-medium text-black transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Reload the console
        </button>
      </div>
    );
  }
}

export default function LazySection({ label = 'Loading', children }) {
  return (
    <SectionBoundary>
      <Suspense
        fallback={(
          <div className="flex items-center justify-center gap-2 rounded-[20px] bg-(--al-surface) px-5 py-12 text-sm text-(--al-muted)">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" /> {label}
          </div>
        )}
      >
        {children}
      </Suspense>
    </SectionBoundary>
  );
}
