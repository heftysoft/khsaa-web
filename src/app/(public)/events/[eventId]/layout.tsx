/**
 * Layout for event details page
 * Exports generateStaticParams for static export compatibility
 */

// Generate static params for static export
export async function generateStaticParams() {
  try {
    // In a real scenario, fetch from your data source at build time
    // For now, return empty array (pages will be generated on-demand)
    // TODO: Fetch all event IDs at build time
    return [];
  } catch (error) {
    console.error('Error generating static params for events:', error);
    return [];
  }
}

export default function EventDetailsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

