import featuredImageryImage from "../portal-marketplace/assets/featured-imagery.jpg";
import featuredDigitisationImage from "../portal-marketplace/assets/featured-digitisation.jpg";
import featuredFieldImage from "../portal-marketplace/assets/featured-field-mapping.jpg";
import practiceDigitisationImage from "../portal-marketplace/assets/practice-digitisation.jpg";
import practiceFieldImage from "../portal-marketplace/assets/practice-field-mapping.jpg";
import practiceImageryImage from "../portal-marketplace/assets/practice-imagery.jpg";
// Sample data until the real verified-mappers source exists.
import marketplaceMappers from "./marketplaceMappers.json";
import { m } from "../paraglide/messages";
import { getLocale } from "../paraglide/runtime";

// "Tech request" Airtable form embedded by every marketplace CTA.
export const MARKETPLACE_FORM_URL =
  "https://airtable.com/embed/app1n0WWdVdkFz3cR/pagMhDf2az2UUiynH/form";

// "Talk to someone" Airtable form, embedded by the more-info and contact buttons.
export const MARKETPLACE_CONTACT_URL =
  "https://airtable.com/embed/app1n0WWdVdkFz3cR/paghAAbHRUCnIzk6B/form";

// "Join the team as an organization" Airtable form, embedded by the verified-mappers section.
export const MARKETPLACE_JOIN_ORG_URL =
  "https://airtable.com/embed/appuIbm1e66xCKB9J/pagtoVOst78DQdh2Q/form";

// "Join the team as an individual" Airtable form, embedded by the verified-mappers section.
export const MARKETPLACE_JOIN_INDIVIDUAL_URL =
  "https://airtable.com/embed/appuIbm1e66xCKB9J/pagOtOkX8EndoibSl/form";

export interface MarketplaceFeaturedService {
  id: string;
  title: string;
  description: string;
  cta: string;
  /** Web Awesome icon name (classic solid), shown at the end of the CTA. */
  icon: string;
  imageSrc: string;
}

export interface MarketplaceMapperLocation {
  country: string;
  region: string;
  location: { lat: number; lon: number };
  vendors_count: number;
}

export interface MarketplaceCaseStat {
  /** Web Awesome icon name (classic solid). */
  icon: string;
  value: string;
  label: string;
}

export interface MarketplaceCaseCompare {
  before: { label: string; value: string; detail: string };
  after: { label: string; value: string; detail: string };
}

export interface MarketplaceCase {
  id: "imagery" | "digitisation" | "field";
  tag: string;
  /** "placeholder" = gray tag, for cases without a published study yet. */
  tagTone: "placeholder" | "highlight";
  place?: string;
  title: string;
  note: string;
  stats: MarketplaceCaseStat[];
  compare?: MarketplaceCaseCompare;
  imageSrc: string;
}

export interface MarketplaceFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface MarketplaceFaqGroup {
  id: "organisations" | "mappers";
  heading: string;
  items: MarketplaceFaqItem[];
}

export interface MarketplaceStep {
  id: string;
  title: string;
  description: string;
}

export interface MarketplaceAudience {
  id: string;
  title: string;
  description: string;
}

export function getMarketplaceFeaturedServices(): MarketplaceFeaturedService[] {
  const locale = getLocale();
  return [
    {
      id: "imagery",
      title: m.marketplace_featured_imagery_title({}, { locale }),
      description: m.marketplace_featured_imagery_desc({}, { locale }),
      cta: m.marketplace_featured_imagery_cta({}, { locale }),
      icon: "image",
      imageSrc: featuredImageryImage,
    },
    {
      id: "digitisation",
      title: m.marketplace_featured_digitisation_title({}, { locale }),
      description: m.marketplace_featured_digitisation_desc({}, { locale }),
      cta: m.marketplace_featured_digitisation_cta({}, { locale }),
      icon: "square-binary",
      imageSrc: featuredDigitisationImage,
    },
    {
      id: "field",
      title: m.marketplace_featured_field_title({}, { locale }),
      description: m.marketplace_featured_field_desc({}, { locale }),
      cta: m.marketplace_featured_field_cta({}, { locale }),
      icon: "database",
      imageSrc: featuredFieldImage,
    },
  ];
}

export function getHowItWorksSteps(): MarketplaceStep[] {
  const locale = getLocale();
  return [
    {
      id: "scope",
      title: m.marketplace_how_s1_title({}, { locale }),
      description: m.marketplace_how_s1_body({}, { locale }),
    },
    {
      id: "recommend",
      title: m.marketplace_how_s2_title({}, { locale }),
      description: m.marketplace_how_s2_body({}, { locale }),
    },
    {
      id: "delivery",
      title: m.marketplace_how_s3_title({}, { locale }),
      description: m.marketplace_how_s3_body({}, { locale }),
    },
    {
      id: "handoff",
      title: m.marketplace_how_s4_title({}, { locale }),
      description: m.marketplace_how_s4_body({}, { locale }),
    },
  ];
}

export function getWhoItsFor(): MarketplaceAudience[] {
  const locale = getLocale();
  return [
    {
      id: "organisations",
      title: m.marketplace_whofor_orgs_title({}, { locale }),
      description: m.marketplace_whofor_orgs_body({}, { locale }),
    },
    {
      id: "teams",
      title: m.marketplace_whofor_teams_title({}, { locale }),
      description: m.marketplace_whofor_teams_body({}, { locale }),
    },
  ];
}

export function getMarketplaceMappers(): MarketplaceMapperLocation[] {
  return marketplaceMappers;
}

export function getMarketplaceMappersStats(): {
  mappers: number;
  countries: number;
  regions: number;
} {
  const mappers = getMarketplaceMappers();
  return {
    mappers: mappers.reduce((total, item) => total + item.vendors_count, 0),
    countries: new Set(mappers.map((item) => item.country)).size,
    regions: new Set(mappers.map((item) => item.region)).size,
  };
}

export function getMarketplaceCases(): MarketplaceCase[] {
  const locale = getLocale();
  return [
    {
      id: "imagery",
      tag: m.marketplace_practice_imagery_tag({}, { locale }),
      tagTone: "placeholder",
      title: m.marketplace_practice_imagery_title({}, { locale }),
      note: m.marketplace_practice_imagery_note({}, { locale }),
      stats: [],
      imageSrc: practiceImageryImage,
    },
    {
      id: "digitisation",
      tag: m.marketplace_practice_digitisation_tag({}, { locale }),
      tagTone: "highlight",
      place: m.marketplace_practice_digitisation_place({}, { locale }),
      title: m.marketplace_practice_digitisation_title({}, { locale }),
      note: m.marketplace_practice_digitisation_note({}, { locale }),
      stats: [
        {
          icon: "building",
          value: m.marketplace_practice_digitisation_stat1_value({}, { locale }),
          label: m.marketplace_practice_digitisation_stat1_label({}, { locale }),
        },
        {
          icon: "road",
          value: m.marketplace_practice_digitisation_stat2_value({}, { locale }),
          label: m.marketplace_practice_digitisation_stat2_label({}, { locale }),
        },
        {
          icon: "users",
          value: m.marketplace_practice_digitisation_stat3_value({}, { locale }),
          label: m.marketplace_practice_digitisation_stat3_label({}, { locale }),
        },
      ],
      imageSrc: practiceDigitisationImage,
    },
    {
      id: "field",
      tag: m.marketplace_practice_field_tag({}, { locale }),
      tagTone: "highlight",
      place: m.marketplace_practice_field_place({}, { locale }),
      title: m.marketplace_practice_field_title({}, { locale }),
      note: m.marketplace_practice_field_note({}, { locale }),
      compare: {
        before: {
          label: m.marketplace_practice_field_compare_before_label({}, { locale }),
          value: m.marketplace_practice_field_compare_before_value({}, { locale }),
          detail: m.marketplace_practice_field_compare_before_detail({}, { locale }),
        },
        after: {
          label: m.marketplace_practice_field_compare_after_label({}, { locale }),
          value: m.marketplace_practice_field_compare_after_value({}, { locale }),
          detail: m.marketplace_practice_field_compare_after_detail({}, { locale }),
        },
      },
      stats: [
        {
          icon: "sun",
          value: m.marketplace_practice_field_stat1_value({}, { locale }),
          label: m.marketplace_practice_field_stat1_label({}, { locale }),
        },
      ],
      imageSrc: practiceFieldImage,
    },
  ];
}

export function getMarketplaceFaqGroups(): MarketplaceFaqGroup[] {
  const locale = getLocale();
  const stats = getMarketplaceMappersStats();
  return [
    {
      id: "organisations",
      heading: m.marketplace_faq_orgs_heading({}, { locale }),
      items: [
        {
          id: "what",
          question: m.marketplace_faq_what_q({}, { locale }),
          answer: m.marketplace_faq_what_a({}, { locale }),
        },
        {
          id: "services",
          question: m.marketplace_faq_services_q({}, { locale }),
          answer: m.marketplace_faq_services_a({}, { locale }),
        },
        {
          id: "who",
          question: m.marketplace_faq_who_q({}, { locale }),
          answer: m.marketplace_faq_who_a({}, { locale }),
        },
        {
          id: "countries",
          question: m.marketplace_faq_countries_q({}, { locale }),
          answer: m.marketplace_faq_countries_a(
            {
              countries: new Intl.NumberFormat(locale).format(stats.countries),
              regions: new Intl.NumberFormat(locale).format(stats.regions),
            },
            { locale },
          ),
        },
        {
          id: "process",
          question: m.marketplace_faq_process_q({}, { locale }),
          answer: m.marketplace_faq_process_a({}, { locale }),
        },
        {
          id: "data",
          question: m.marketplace_faq_data_q({}, { locale }),
          answer: m.marketplace_faq_data_a({}, { locale }),
        },
        {
          id: "training",
          question: m.marketplace_faq_training_q({}, { locale }),
          answer: m.marketplace_faq_training_a({}, { locale }),
        },
        {
          id: "start",
          question: m.marketplace_faq_start_q({}, { locale }),
          answer: m.marketplace_faq_start_a({}, { locale }),
        },
      ],
    },
    {
      id: "mappers",
      heading: m.marketplace_faq_mappers_heading({}, { locale }),
      items: [
        {
          id: "verified",
          question: m.marketplace_faq_verified_q({}, { locale }),
          answer: m.marketplace_faq_verified_a({}, { locale }),
        },
        {
          id: "individual",
          question: m.marketplace_faq_individual_q({}, { locale }),
          answer: m.marketplace_faq_individual_a({}, { locale }),
        },
        {
          id: "benefits",
          question: m.marketplace_faq_benefits_q({}, { locale }),
          answer: m.marketplace_faq_benefits_a({}, { locale }),
        },
        {
          id: "apply",
          question: m.marketplace_faq_apply_q({}, { locale }),
          answer: m.marketplace_faq_apply_a({}, { locale }),
        },
      ],
    },
  ];
}
