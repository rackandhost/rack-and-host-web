import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import '../styles/mando-showcase.css';

export interface ShowcaseScreenshot {
  id: string;
  label: string;
  dotColor: string;
  dotBorder?: string;
  caption: string;
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
}

export interface ShowcaseHighlight {
  code: string;
  title: string;
  copy: string;
}

export interface MandoShowcaseProps {
  unitId: string;
  name: string;
  version: string;
  license: string;
  releaseIsoDate: string;
  headline: string;
  summary: string;
  accent: string;
  accentInk: string;
  href: string;
  repoHref: string;
  docsHref: string;
  releasesHref: string;
  containerImage: string;
  chromeUrl?: string;
  logoSrc: string;
  logoSrcSet?: string;
  logoWidth?: number;
  logoHeight?: number;
  screenshots: ShowcaseScreenshot[];
  highlights: ShowcaseHighlight[];
}

export default function MandoShowcase({
  unitId,
  name,
  version,
  license,
  releaseIsoDate,
  headline,
  summary,
  accent,
  accentInk,
  href,
  repoHref,
  docsHref,
  releasesHref,
  containerImage,
  chromeUrl = 'mando.home.lan',
  logoSrc,
  logoSrcSet,
  logoWidth = 44,
  logoHeight = 45,
  screenshots,
  highlights,
}: MandoShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | undefined>(undefined);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (screenshots.length === 0) return null;

  const safeIndex = activeIndex < screenshots.length ? activeIndex : 0;
  const activeShot = screenshots[safeIndex];

  async function handleCopy() {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
    }
    try {
      await navigator.clipboard.writeText(containerImage);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2000);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % screenshots.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + screenshots.length) % screenshots.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = screenshots.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  const cardStyle = {
    '--ms-accent': accent,
    '--ms-accent-ink': accentInk,
  } as CSSProperties;

  return (
    <div className="ms-card" style={cardStyle}>
      <div className="ms-top">
        <div className="ms-ident">
          <img
            className="ms-logo"
            src={logoSrc}
            srcSet={logoSrcSet}
            alt={`${name} logo`}
            width={logoWidth}
            height={logoHeight}
            loading="eager"
            decoding="async"
          />
          <p className="ms-name">{name}</p>
          <span className="ms-version">{version}</span>
        </div>

        <div className="ms-meta-pill" role="group" aria-label={`${name} release metadata`}>
          <span className="ms-meta-seg">
            <span className="ms-meta-led" aria-hidden="true" />
            {unitId}
          </span>
          <span className="ms-meta-seg">{license}</span>
          <span className="ms-meta-seg">{releaseIsoDate}</span>
        </div>
      </div>

      <div className="ms-header">
        <div>
          <h2 className="ms-headline">{headline}</h2>
          <p className="ms-summary">{summary}</p>
        </div>

        <div className="ms-cta-col">
          <a
            className="btn ms-cta"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore {name} <span aria-hidden="true">↗</span>
          </a>

          <div className="ms-links">
            <a href={repoHref} target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a href={docsHref} target="_blank" rel="noopener noreferrer">
              Docs <span aria-hidden="true">↗</span>
            </a>
            <a href={releasesHref} target="_blank" rel="noopener noreferrer">
              Release notes <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="ms-image-pill">
            <span className="ms-image-label">image</span>
            <code className="ms-image-code">{containerImage}</code>
            <button
              type="button"
              className="ms-copy-btn"
              data-copied={copyState === 'copied' ? 'true' : undefined}
              data-state={copyState}
              aria-label={`Copy Docker image ${containerImage}`}
              onClick={handleCopy}
            >
              {copyState === 'copied' ? 'Copied' : copyState === 'error' ? 'Failed' : 'Copy'}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {copyState === 'copied'
                ? `${containerImage} copied to clipboard.`
                : copyState === 'error'
                  ? `Could not copy ${containerImage}.`
                  : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="ms-bar">
        <p className="ms-caption">{activeShot.caption}</p>
        <div className="ms-tabs" role="tablist" aria-label={`${name} screenshots`}>
          {screenshots.map((shot, index) => {
            const selected = index === safeIndex;
            const dotStyle: CSSProperties = {
              backgroundColor: shot.dotColor,
              borderColor: shot.dotBorder ?? 'transparent',
            };
            return (
              <button
                key={shot.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`mando-tab-${shot.id}`}
                type="button"
                role="tab"
                className="ms-tab"
                aria-selected={selected}
                aria-controls="mando-showcase-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <span className="ms-tab-dot" style={dotStyle} aria-hidden="true" />
                {shot.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="mando-showcase-panel"
        role="tabpanel"
        aria-labelledby={`mando-tab-${activeShot.id}`}
        className="ms-browser"
      >
        <div className="ms-chrome" aria-hidden="true">
          <span className="ms-chrome-dot" />
          <span className="ms-chrome-dot" />
          <span className="ms-chrome-url">{chromeUrl}</span>
        </div>
        <img
          className="ms-shot-img"
          src={activeShot.src}
          srcSet={activeShot.srcSet}
          alt={activeShot.alt}
          width={activeShot.width}
          height={activeShot.height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      {highlights.length > 0 && (
        <ol className="ms-highlights">
          {highlights.map((item) => (
            <li key={item.code}>
              <p className="ms-hl-num">{item.code}</p>
              <h3 className="ms-hl-title">{item.title}</h3>
              <p className="ms-hl-copy">{item.copy}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
