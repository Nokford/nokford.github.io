import { pages } from "@/lib/pages";
import { notFound } from "next/navigation";
import Manual from "@/components/Manual";
export function generateStaticParams() {
  return pages.map(([slug]) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: pages.find((p) => p[0] === slug)?.[1] };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!pages.some((p) => p[0] === slug)) notFound();
  return <Manual slug={slug} />;
}
