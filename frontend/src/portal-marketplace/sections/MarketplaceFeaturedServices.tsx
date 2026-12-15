import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Icon from "../../components/shared/Icon";
import { getMarketplaceFeaturedServices } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

interface MarketplaceFeaturedServicesProps {
  onStartProject: () => void;
}

function MarketplaceFeaturedServices({
  onStartProject,
}: MarketplaceFeaturedServicesProps) {
  const services = getMarketplaceFeaturedServices();

  return (
    <section className="container flex flex-col gap-lg pb-[24px] pt-[80px]">
      <div className="grid grid-cols-1 gap-2xl xl:grid-cols-3 2xl:px-4xl">
        {services.map((service) => (
          <Card
            key={service.id}
            withMedia
            className="h-full shadow-[0_18px_50px_0_#1a292414] [--wa-color-surface-border:var(--hot-color-gray-200)] [--wa-color-surface-default:var(--hot-color-neutral-0)] [--wa-panel-border-radius:18px] [&::part(body)]:flex [&::part(body)]:grow [&::part(body)]:flex-col"
          >
            <img
              slot="media"
              src={service.imageSrc}
              alt=""
              loading="lazy"
              className="h-40 w-full object-cover"
            />
            <div className="flex grow flex-col gap-sm">
              <h3 className="m-0 text-lg font-semibold leading-[1.2] text-hot-neutral-950">
                {service.title}
              </h3>
              <p className="m-0 grow text-sm leading-[1.6] text-hot-neutral-950">
                {service.description}
              </p>
              <Button
                variant="danger"
                appearance="plain"
                size="large"
                className="max-w-full self-end [&::part(button)]:h-auto [&::part(button)]:min-h-[54px] [&::part(label)]:whitespace-normal [&::part(label)]:text-right"
                onClick={onStartProject}
              >
                {service.cta}
                <Icon
                  slot="end"
                  family="classic"
                  variant="solid"
                  name={service.icon}
                  label=""
                  className="text-[20px]"
                />
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {/* Translation strings are trusted i18n resources, never user input. */}
      <p
        className="m-0 w-full text-center text-sm leading-[1.6] text-hot-gray-600 [&_strong]:font-bold [&_strong]:text-hot-gray-950"
        dangerouslySetInnerHTML={{ __html: m.marketplace_featured_note() }}
      />
    </section>
  );
}

export default MarketplaceFeaturedServices;
