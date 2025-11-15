/**
 * Layout for admin event payments page
 * Exports generateStaticParams for static export compatibility
 * 
 * Note: This is a nested dynamic route [id]/payments
 * The generateStaticParams here handles the [id] segment
 */

// For static export, generate empty params for the [id] segment
export async function generateStaticParams() {
  // Return empty array - pages will be generated on-demand
  // In production, you would fetch all event IDs here
  return [];
}

export default function EventPaymentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

