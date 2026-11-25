import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Studio',
  robots: { index: false, follow: false, nocache: true },
};

export default function StudioRoot({ children }: { children: React.ReactNode }) {
  return <div className="studio">{children}</div>;
}
