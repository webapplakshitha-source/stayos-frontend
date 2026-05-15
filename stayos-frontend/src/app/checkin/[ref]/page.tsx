import { Suspense } from "react";
import GuestCheckinClient from "./GuestCheckinClient";

interface Props {
  params: { ref: string };
}

export default function CheckinPage({ params }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Loading…</div>}>
        <GuestCheckinClient bookingRef={params.ref} />
      </Suspense>
    </div>
  );
}

export function generateMetadata({ params }: Props) {
  return {
    title:       `Check-in — ${params.ref}`,
    description: "Complete your contactless check-in",
  };
}
