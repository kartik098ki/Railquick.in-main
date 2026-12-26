import type { Metadata } from 'next';
import './app.css';

export const metadata: Metadata = {
  title: 'RailQuick App — Order Essentials & Meds to Your Train Seat',
  description:
    'Check live train running status, verify your PNR, and order travel essentials, OTC medicines, snacks, and hydration directly to your train seat.',
};

export default function RailQuickAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="rq-app-root min-h-dvh w-full bg-white text-slate-900 antialiased">
      {children}
    </div>
  );
}
