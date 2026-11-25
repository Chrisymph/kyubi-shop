'use client';
import { useEffect } from 'react';

export function VisitTracker() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem('kyubi-visit')) return;
      sessionStorage.setItem('kyubi-visit', '1');
      fetch('/api/visit', { method: 'POST', keepalive: true }).catch(() => {});
    } catch {}
  }, []);
  return null;
}
