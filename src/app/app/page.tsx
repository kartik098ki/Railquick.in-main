'use client';

import dynamic from 'next/dynamic';

const RailQuickApp = dynamic(
  () => import('@/components/railquick-app/RailQuickApp'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-dvh w-full bg-[#080A0E] flex items-center justify-center">
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 animate-pulse" />
      </div>
    ),
  }
);

export default function RailQuickAppPage() {
  return <RailQuickApp />;
}
