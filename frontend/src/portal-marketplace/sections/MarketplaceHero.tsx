import orgPlaceholder from "../../assets/images/org-placeholder.svg";
import Button from "../../components/shared/Button";
import Icon from "../../components/shared/Icon";
import { m } from "../../paraglide/messages";
import { brandGradient } from "../sectionStyles";

interface MarketplaceHeroProps {
  onStartProject: () => void;
  onTalkToSomeone: () => void;
}

function MarketplaceHero({
  onStartProject,
  onTalkToSomeone,
}: MarketplaceHeroProps) {
  return (
    <section
      className="relative mb-3xl overflow-hidden"
      style={{ background: brandGradient }}
    >
      <img
        src={orgPlaceholder}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-auto max-w-none select-none lg:block"
      />
      <div className="container relative z-[1] flex flex-col gap-lg py-4xl">
        <span className="text-sm font-medium uppercase leading-[1.2] tracking-[0.12em] text-hot-red-600">
          {m.marketplace_hero_eyebrow()}
        </span>
        <h1 className="text-3xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-4xl">
          {m.marketplace_hero_title()}
          <span className="block text-hot-red-600">
            {m.marketplace_hero_title_highlight()}
          </span>
        </h1>
        <div className="flex max-w-[620px] flex-col leading-[1.6] text-hot-gray-800">
          <p className="text-xl font-bold">{m.marketplace_hero_lead()}</p>
          <p className="text-lg">{m.marketplace_hero_subtitle()}</p>
        </div>
        <div className="flex flex-col gap-md md:flex-row md:flex-wrap">
          <Button
            variant="danger"
            size="xl"
            className="w-full text-xl md:w-auto [&::part(button)]:h-[68px] [&::part(button)]:rounded-md [&::part(button)]:px-[25px] [&::part(label)]:font-medium [&_strong]:font-semibold"
            onClick={onStartProject}
          >
            <Icon
              slot="start"
              family="classic"
              variant="solid"
              name="rocket"
              label=""
              className="text-[25px]"
            />
            <span className="md:hidden">{m.marketplace_hero_cta_short()}</span>
            {/* Translation strings are trusted i18n resources, never user input. */}
            <span
              className="hidden md:inline"
              dangerouslySetInnerHTML={{ __html: m.marketplace_hero_cta() }}
            />
          </Button>
          <Button
            variant="neutral"
            appearance="accent"
            size="xl"
            className="w-full text-xl md:w-auto [&::part(button)]:h-[68px] [&::part(button)]:rounded-md [&::part(button)]:px-[25px] [&::part(label)]:font-medium [&_strong]:font-semibold"
            onClick={onTalkToSomeone}
          >
            <span className="md:hidden">{m.marketplace_hero_cta_more_info_short()}</span>
            {/* Translation strings are trusted i18n resources, never user input. */}
            <span
              className="hidden md:inline"
              dangerouslySetInnerHTML={{ __html: m.marketplace_hero_cta_more_info() }}
            />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default MarketplaceHero;
