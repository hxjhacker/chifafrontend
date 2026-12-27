"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play } from "lucide-react";

export type VoiceReview = {
  id: string;
  name: string;
  city: string;
  sources: string[];
};

const bars = [6, 10, 18, 12, 22, 26, 16, 8, 13, 21, 12, 8, 5, 10, 16, 25, 19, 12, 8, 14, 22, 13, 6, 10, 17, 23, 16, 9, 14, 8, 5];

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function VoiceNote({ review, onStart }: { review: VoiceReview; onStart: (audio: HTMLAudioElement) => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const missing = !review.sources.length;
  const unavailable = missing || failed;

  useEffect(() => {
    // A cached recording may have finished loading before hydration.
    const player = audio.current;
    if (!player) return;
    if (Number.isFinite(player.duration)) setDuration(player.duration);
    if (player.error || player.networkState === player.NETWORK_NO_SOURCE) setFailed(true);
  }, []);

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    onStart(player);
    void player.play().catch((error) => {
      // Switching notes while a file is buffering cancels the pending play.
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <article className="min-w-0 rounded-2xl rounded-tr-sm border border-[#263740] bg-[#111B21] p-4">
      <div className="flex items-center gap-3">
        <span aria-hidden className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#155248] font-bold text-emerald-100">
          {review.name[0]}
          <Mic className="absolute -bottom-1 -left-1 h-5 w-5 rounded-full bg-[#111B21] p-0.5 text-[#38d6b3]" />
        </span>
        <h3 className="font-bold text-white">
          {review.name}
          <span className="block text-sm font-normal text-[#afc1ca]">{review.city}</span>
        </h3>
        {unavailable && (
          <span className="ms-auto text-xs text-[#afc1ca]" role="status">{missing ? "قريباً" : "غير متاح"}</span>
        )}
      </div>
      {!missing && (
        <audio
          ref={audio}
          preload="metadata"
          onDurationChange={({ currentTarget }) => setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0)}
          onTimeUpdate={({ currentTarget }) => setElapsed(currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setElapsed(0); }}
          onError={(event) => { if (event.target === event.currentTarget) setFailed(true); }}
        >
          {review.sources.map((src, index) => (
            <source
              key={src}
              src={src}
              type={src.endsWith(".ogg") ? "audio/ogg" : "audio/mpeg"}
              onError={() => { if (index === review.sources.length - 1) setFailed(true); }}
            />
          ))}
        </audio>
      )}
      <div className="mt-4 flex items-center gap-3 rounded-full bg-[#202C33] p-2 pe-4">
        <button
          type="button"
          disabled={unavailable}
          aria-label={`${playing ? "إيقاف" : "تشغيل"} تسجيل ${review.name}`}
          onClick={toggle}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#00a884] text-white transition enabled:hover:bg-[#00866a] focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-[#43575f]"
        >
          {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
        </button>
        <div className="relative flex h-10 min-w-0 flex-1 items-center justify-between rounded-md focus-within:ring-2 focus-within:ring-emerald-300">
          {bars.map((height, i) => (
            <span
              key={i}
              aria-hidden
              style={{ height }}
              className={`w-[2%] rounded-full ${duration && i / bars.length < elapsed / duration ? "bg-[#38d6b3]" : "bg-[#8298a3]"}`}
            />
          ))}
          <input
            type="range"
            dir="rtl"
            aria-label={`موضع تسجيل ${review.name}`}
            aria-valuetext={`${clock(elapsed)} من ${clock(duration)}`}
            disabled={unavailable || !duration}
            min={0}
            max={duration || 1}
            step={0.1}
            value={elapsed}
            onChange={(event) => {
              if (audio.current) audio.current.currentTime = event.target.valueAsNumber;
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
          />
        </div>
        <span dir="ltr" className="text-xs tabular-nums text-[#d0dce2]">
          {unavailable || !duration ? "–:––" : clock(elapsed > 0 ? duration - elapsed : duration)}
        </span>
      </div>
    </article>
  );
}

export function VoiceReviews({ reviews }: { reviews: VoiceReview[] }) {
  const active = useRef<HTMLAudioElement | null>(null);
  function start(player: HTMLAudioElement) {
    if (active.current !== player) active.current?.pause();
    active.current = player;
  }

  return (
    <section id="reviews" className="scroll-mt-24">
      <h2 className="mb-6 text-2xl font-black text-white sm:text-3xl">آراء الزبناء</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        {reviews.map((review) => <VoiceNote key={`${review.id}:${review.sources.join(",")}`} review={review} onStart={start} />)}
      </div>
    </section>
  );
}
