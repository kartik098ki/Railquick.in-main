import type { Metadata } from 'next';
import './app.css';

export const metadata: Metadata = {
  title: 'RailQuick App — Order Essentials & Cafe to Your Train Seat',
  description:
    'Enter your 10-digit PNR or train number to order travel essentials, medicines, snacks, and hot cafe items directly to your train seat.',
};

export default function RailQuickAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh w-full bg-[#080A0E] text-white antialiased">
      {children}
    </div>
  );
}
