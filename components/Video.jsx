'use client';
// Video explainers, hosted as unlisted videos on YouTube and embedded here.
// Only a thumbnail loads until you press play, so module pages stay fast and YouTube sets no cookies before then.
import { useState } from 'react';
import Link from 'next/link';
import { useSync } from '@/lib/progress';
import { logActivity } from '@/lib/activity';

const dur = s => !s ? '' : s < 60 ? `${s} s` : `${Math.round(s / 60)} min`;

export function YouTube({ v, autoFocus }) {
  const [on, setOn] = useState(false);
  if (on) return (
    <div className="yt on"><iframe src={`https://www.youtube-nocookie.com/embed/${v.youtube_id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`} title={v.title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
  );
  return (
    <button type="button" className="yt" autoFocus={autoFocus} onClick={() => { setOn(true); logActivity('open'); }} aria-label={`Play video: ${v.title}${v.seconds ? `, ${dur(v.seconds)}` : ''}`}>
      <img src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`} alt="" loading="lazy" onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
      <span className="yt-play" aria-hidden="true"><svg><use href="#i-play" /></svg></span>
      {v.seconds > 0 && <span className="yt-dur">{dur(v.seconds)}</span>}
    </button>
  );
}

// the Watch section on a module page, plus the owner's "Ask for a video" link
export function ModuleVideos({ videos, moduleId }) {
  const S = useSync(), owner = !!S.user?.admin;
  if (!videos.length && !owner) return null;
  return (
    <section className={'mv' + (videos.length ? '' : ' mv-empty')} aria-label="Video explainers">
      {videos.length > 0 && <>
        <div className="mv-hd"><span className="lbl">Watch{videos.length > 1 ? ` · ${videos.length} videos` : ''}</span></div>
        <div className="mv-grid">{videos.map(v => (
          <figure key={v.id} className="mv-card">
            <YouTube v={v} />
            <figcaption><b>{v.title}</b><small>{[v.chapter || 'Overview', dur(v.seconds), v.status === 'draft' ? 'Draft, only you can see it' : ''].filter(Boolean).join(' · ')}</small></figcaption>
          </figure>))}
        </div>
      </>}
      {owner && <Link className="mv-ask" href={`/library/requests?new=video&m=${moduleId}`}><svg aria-hidden="true"><use href="#i-play" /></svg>{videos.length ? 'Ask for another video' : 'Ask for a video explainer of this module'}</Link>}
    </section>
  );
}
