"use client";

import { useState } from "react";

// The shared address is always the plain /match page: no query, no account
// details, nothing about picks. It is the same link for every student.
export function InviteLink() {
  const [copied, setCopied] = useState(false);

  async function invite(event: React.MouseEvent) {
    event.preventDefault();
    const url = `${window.location.origin}/match`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "PCCOE&R Secret Match", url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // Sharing was cancelled or blocked. Nothing to do.
    }
  }

  return (
    <p>
      <a href="/match" onClick={invite} className="underline underline-offset-4">
        Invite a friend
      </a>
      {copied && <span role="status"> Link copied.</span>}
    </p>
  );
}
