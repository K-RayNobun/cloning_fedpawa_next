import TemoignagesView from "@/components/pages/TemoignagesView";
import Newsletter from "@/components/Newsletter";
import { getTemoignages } from "@/content/testimonials";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/temoignages", "fr", getTemoignages("fr").seo);

export default function Page() {
  return (
    <div>
      <TemoignagesView locale="fr" />
      <Newsletter
        title="Recevez nos prochaines études de cas"
        text="Un email par mois maximum : un cas réel, un chiffre clé, un conseil pratique. Pas de spam, désabonnement instantané."
        buttonText="S'inscrire"
        placeholder="Votre email professionnel"
        successText="Merci ! Vous recevrez nos prochaines études de cas."
        errorText="Erreur, veuillez réessayer."
      />
    </div>
  );
}