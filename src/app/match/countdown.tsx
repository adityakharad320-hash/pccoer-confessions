"use client";

import { useSyncExternalStore } from "react";

const WEEK = 7 * 24 * 60 * 60;
// Friday 2 January 1970, 8pm India time (14:30 UTC). India has no clock changes.
const FIRST_MATCH_NIGHT = 24 * 60 * 60 + 14.5 * 60 * 60;

function everySecond(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

const now = () => Math.floor(Date.now() / 1000);

export function Countdown() {
  // The server does not know the visitor's clock, so it sends 0.
  const time = useSyncExternalStore(everySecond, now, () => 0);
  const left = WEEK - ((((time - FIRST_MATCH_NIGHT) % WEEK) + WEEK) % WEEK);
  const days = Math.floor(left / 86400);
  const hours = Math.floor(left / 3600) % 24;
  const minutes = Math.floor(left / 60) % 60;

  return (
    <p className="font-mono text-sm">
      Next Match Night in{" "}
      {time ? `${days}d ${hours}h ${minutes}m ${left % 60}s` : "…"}
    </p>
  );
}
