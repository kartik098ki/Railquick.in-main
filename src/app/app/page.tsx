'use client';

import dynamic from 'next/dynamic';

const RailQuickApp = dynamic(
  () => import('@/components/railquick-app/RailQuickApp'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-dvh w-full bg-white flex flex-col items-center justify-center gap-3">
        <img
          src="/assets/railquick-logo.png"
          alt="RailQuick"
          className="h-10 w-auto object-contain animate-pulse"
        />
        <p className="text-xs font-extrabold text-slate-500 tracking-tight">
          Loading RailQuick App...
        </p>
      </div>
    ),
  }
);

export default function RailQuickAppPage() {
  return <RailQuickApp />;
}
