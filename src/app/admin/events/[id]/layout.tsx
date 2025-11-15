/**
 * Layout for admin event edit page
 * Exports generateStaticParams for static export compatibility
 */

// For static export, generate empty params
// Pages will be generated on-demand or use fallback
export async function generateStaticParams() {
  return [];
}

export default function EventEditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

