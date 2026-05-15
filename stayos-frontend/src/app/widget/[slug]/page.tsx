import { BookingWidget } from "@/components/booking/BookingWidget";

interface Props {
  params: { slug: string };
}

export default function WidgetPage({ params }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <BookingWidget propertySlug={params.slug} />
    </div>
  );
}

export function generateMetadata({ params }: Props) {
  return {
    title: "Book Now",
    description: "Check availability and book your stay",
  };
}
