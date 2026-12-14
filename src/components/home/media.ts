import hero_equipe from "@/assets/home-v2/hero-equipe.webp";
import hero_equipe_2560 from "@/assets/home-v2/hero-equipe-2560.webp";
import service_securite from "@/assets/home-v2/service-securite.webp";
import service_nettoyage from "@/assets/home-v2/service-nettoyage.webp";
import service_jardinage from "@/assets/home-v2/service-jardinage.webp";
import service_piscine from "@/assets/home-v2/service-piscine.webp";
import service_interim from "@/assets/home-v2/service-interim.webp";
import service_assurance from "@/assets/home-v2/service-assurance.webp";
import ville_casablanca from "@/assets/home-v2/ville-casablanca.webp";
import ville_marrakech from "@/assets/home-v2/ville-marrakech.webp";
import agence_asomovit_nettoyage from "@/assets/home-v2/agence-asomovit-nettoyage.webp";
import agence_azur_protection from "@/assets/home-v2/agence-azur-protection.webp";
import agence_s4u_safety_for_you from "@/assets/home-v2/agence-s4u-safety-for-you.webp";
import agence_azur_facilities from "@/assets/home-v2/agence-azur-facilities.webp";
import agence_asomovit_securite_privee from "@/assets/home-v2/agence-asomovit-securite-privee.webp";
import client_besoin from "@/assets/home-v2/client-besoin.webp";
import pro_equipe from "@/assets/home-v2/pro-equipe.webp";
import pro_equipe_2560 from "@/assets/home-v2/pro-equipe-2560.webp";
import type { Lang } from "@/lib/i18n";

type Text = Record<Lang, string>;

export const HOME_MEDIA = { hero: hero_equipe, client: client_besoin, pro: pro_equipe };

/** The hero fills the screen: large and high-density screens take the 2560px version. */
export const HERO_SRCSET = `${hero_equipe} 1280w, ${hero_equipe_2560} 2560w`;

/** Wide team photo, always cropped: `sizes` at the call site gives its full, uncropped width. */
export const PRO_SRCSET = `${pro_equipe} 1000w, ${pro_equipe_2560} 2560w`;

/** Trades shown as photo cards; the others are listed under the cards. */
export const SERVICE_CARDS: Record<string, { photo: string; text: Text; alt: Text }> = {
  Sécurité: {
    photo: service_securite,
    text: {
      fr: "Gardiennage, rondes, vidéosurveillance et sécurité événementielle.",
      ar: "الحراسة، الدوريات، المراقبة بالكاميرات وتأمين التظاهرات.",
    },
    alt: {
      fr: "Agent de sécurité devant l'entrée d'un immeuble de bureaux",
      ar: "عون أمن أمام مدخل عمارة مكاتب",
    },
  },
  Nettoyage: {
    photo: service_nettoyage,
    text: {
      fr: "Bureaux, commerces, résidences, fins de chantier et vitres.",
      ar: "المكاتب، المحلات، الإقامات، ما بعد الأشغال والزجاج.",
    },
    alt: { fr: "Agente d'entretien nettoyant un bureau", ar: "عاملة نظافة تنظّف مكتباً" },
  },
  Jardinage: {
    photo: service_jardinage,
    text: {
      fr: "Entretien d'espaces verts pour hôtels, riads et résidences.",
      ar: "صيانة المساحات الخضراء للفنادق والرياضات والإقامات.",
    },
    alt: {
      fr: "Jardinier taillant une haie dans un jardin de riad",
      ar: "بستاني يقلّم سياجاً نباتياً في حديقة رياض",
    },
  },
  Piscine: {
    photo: service_piscine,
    text: {
      fr: "Entretien, traitement de l'eau et remise en service.",
      ar: "الصيانة ومعالجة المياه وإعادة التشغيل.",
    },
    alt: {
      fr: "Technicien contrôlant l'eau d'une piscine de villa",
      ar: "تقني يفحص مياه مسبح فيلا",
    },
  },
  Intérim: {
    photo: service_interim,
    text: {
      fr: "Du personnel qualifié, pour un renfort ponctuel ou durable.",
      ar: "يد عاملة مؤهلة لدعم مؤقت أو دائم.",
    },
    alt: {
      fr: "Superviseur briefant une équipe d'intérimaires dans un entrepôt",
      ar: "مشرف يوجّه فريقاً من العمال المؤقتين في مستودع",
    },
  },
  Assurance: {
    photo: service_assurance,
    text: {
      fr: "Des courtiers et agences pour protéger votre activité.",
      ar: "وسطاء ووكالات لحماية نشاطكم.",
    },
    alt: {
      fr: "Courtière en assurance expliquant un contrat à un chef d'entreprise",
      ar: "وسيطة تأمين تشرح عقداً لصاحب مقاولة",
    },
  },
};

export const CITY_TILES: { city: string; photo: string; href: Text; caption: Text; alt: Text }[] = [
  {
    city: "Casablanca",
    photo: ville_casablanca,
    href: { fr: "/nettoyage-casablanca", ar: "/ar/nettoyage-casablanca" },
    caption: { fr: "Nettoyage à Casablanca", ar: "التنظيف في الدار البيضاء" },
    alt: {
      fr: "Mosquée Hassan II et la corniche de Casablanca",
      ar: "مسجد الحسن الثاني وكورنيش الدار البيضاء",
    },
  },
  {
    city: "Marrakech",
    photo: ville_marrakech,
    href: { fr: "/annuaire", ar: "/ar/annuaire" },
    caption: { fr: "Prestataires à Marrakech", ar: "مقدّمو الخدمات في مراكش" },
    alt: {
      fr: "Minaret de la Koutoubia et remparts de Marrakech",
      ar: "صومعة الكتبية وأسوار مراكش",
    },
  },
];

export const AGENCY_PHOTOS: Record<string, string> = {
  "asomovit-nettoyage": agence_asomovit_nettoyage,
  "azur-protection": agence_azur_protection,
  "s4u-safety-for-you": agence_s4u_safety_for_you,
  "azur-facilities": agence_azur_facilities,
  "asomovit-securite-privee": agence_asomovit_securite_privee,
};

/**
 * Part of each wide agency photo kept in view when a card crops it to a portrait, so the
 * people at work stay in the frame. Photos without an entry are centred.
 */
export const AGENCY_PHOTO_FOCUS: Record<string, string> = {
  "asomovit-nettoyage": "43% 50%",
  "s4u-safety-for-you": "86% 50%",
  "azur-facilities": "84% 50%",
  "asomovit-securite-privee": "29% 50%",
};

/** Image descriptions (the pictures are illustrative scenes, not a named agency's staff). */
export const MEDIA_ALTS: Record<"client" | "pro", Text> = {
  client: {
    fr: "Femme décrivant son besoin de service sur son téléphone",
    ar: "امرأة تصف الخدمة التي تحتاجها على هاتفها",
  },
  pro: {
    fr: "Professionnels de la sécurité, du nettoyage et des services aux entreprises",
    ar: "مهنيون في الأمن والنظافة وخدمات المقاولات",
  },
};

export const AGENCY_PHOTO_ALTS: Record<string, Text> = {
  "asomovit-nettoyage": {
    fr: "Équipe de nettoyage entretenant le sol et les vitres d'un hall",
    ar: "فريق نظافة ينظّف أرضية وزجاج بهو",
  },
  "azur-protection": {
    fr: "Agents de sécurité accueillant les invités à l'entrée d'un événement",
    ar: "أعوان أمن يستقبلون الضيوف عند مدخل تظاهرة",
  },
  "s4u-safety-for-you": {
    fr: "Agent de sécurité effectuant une ronde à l'entrée d'une résidence",
    ar: "عون أمن يقوم بدورية عند مدخل إقامة",
  },
  "azur-facilities": {
    fr: "Agent d'entretien lustrant un sol en marbre avec une machine",
    ar: "عامل نظافة يلمّع أرضية رخامية بآلة",
  },
  "asomovit-securite-privee": {
    fr: "Agent de sécurité surveillant des écrans de vidéosurveillance à un accueil",
    ar: "عون أمن يراقب شاشات كاميرات المراقبة في مكتب استقبال",
  },
};
