'use client';

import { useState } from 'react';
import Icon from './Icon';

type Video = { src: string; poster: string; caption: string; note: string };

/**
 * Click-to-play walkthrough. Only the poster loads until the visitor presses
 * play, so the page stays light on a phone connection.
 */
export default function ProjectVideo({ video, label }: { video: Video; label: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure style={{ margin: 0 }}>
      <div className="video-frame">
        {playing ? (
          <video src={video.src} poster={video.poster} controls autoPlay playsInline preload="metadata">
            <a href={video.src}>Download the walkthrough instead.</a>
          </video>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play the walkthrough: ${label}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={video.poster} alt="" loading="lazy" decoding="async" width={1280} height={720} />
            <span className="play" aria-hidden="true">
              <Icon name="play" />
              Play
            </span>
          </button>
        )}
      </div>
      <figcaption className="video-cap">
        {video.caption} {video.note}
      </figcaption>
    </figure>
  );
}
