'use client';

import { useEffect } from 'react';

// Sections that moved from the homepage to /projects in Phase 2. Old links such
// as /#experience still land on their content.
export const MOVED = ['industries', 'capabilities', 'experience', 'showcase', 'selected-work'];

export default function LegacyAnchors() {
  useEffect(() => {
    const id = location.hash.slice(1);
    if (MOVED.includes(id)) location.replace(`/projects#${id}`);
  }, []);
  return null;
}
