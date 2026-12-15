import { notFound } from "next/navigation";
import ProfilView from "@/components/pages/ProfilView";
import { profileSlugs, getProfile } from "@/content/profiles";
import { buildMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return profileSlugs.map((profil) => ({ profil }));
}

export async function generateMetadata({ params }: any) {
  const { profil } = await params;
  const profile = getProfile(profil, "en");
  if (!profile) return {};
  return buildMetadata(`/profils/${profil}`, "en", profile.content.seo);
}

export default async function Page({ params }: any) {
  const { profil } = await params;
  if (!profileSlugs.includes(profil)) notFound();
  return <ProfilView slug={profil} locale="en" />;
}
