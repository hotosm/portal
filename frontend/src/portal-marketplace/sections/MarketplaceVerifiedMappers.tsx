import { Suspense, lazy } from "react";
import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Icon from "../../components/shared/Icon";
import { getMarketplaceMappersStats } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";
import { getLocale } from "../../paraglide/runtime";

// maplibre-gl is heavy: keep it out of the page's initial bundle.
const MarketplaceMappersMap = lazy(
  () => import("../components/MarketplaceMappersMap"),
);

const statCardClassName =
  "shadow-none [--wa-color-surface-border:var(--hot-color-gray-200)] [--wa-color-surface-default:var(--hot-color-neutral-0)] [--wa-panel-border-radius:18px]";
const bigNumberClassName =
  "m-0 text-2xl font-semibold leading-[1.2] md:text-3xl";

function MarketplaceVerifiedMappers() {
  const stats = getMarketplaceMappersStats();
  const locale = getLocale();
  const numberFormat = new Intl.NumberFormat(locale);
  const percentFormat = new Intl.NumberFormat(locale, { style: "percent" });
  const countries = numberFormat.format(stats.countries);
  const regions = numberFormat.format(stats.regions);

  const statItems = [
    {
      id: "mappers",
      value: `${numberFormat.format(stats.mappers)}+`,
      label: m.marketplace_mappers_stat_mappers(),
    },
    {
      id: "countries",
      value: `${countries}+`,
      label: m.marketplace_mappers_stat_countries(),
    },
    {
      id: "regions",
      value: regions,
      label: m.marketplace_mappers_stat_regions(),
    },
    {
      id: "open-data",
      value: percentFormat.format(1),
      label: m.marketplace_mappers_stat_open_data(),
    },
  ];

  return (
    <section
      id="verified-mappers"
      className="marketplace-mappers scroll-mt-[61px] bg-hot-gray-50 py-4xl"
    >
      <div className="container flex flex-col items-center gap-lg">
        <h2
          className={`${bigNumberClassName} text-center text-hot-neutral-950`}
        >
          {m.marketplace_mappers_title({ countries: `${countries}+` })}
        </h2>
        <p className="m-0 max-w-[880px] text-center text-base leading-[1.6] text-hot-gray-600">
          {m.marketplace_mappers_intro()}
        </p>

        <div className="grid w-full grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-4">
          {statItems.map((stat) => (
            <Card key={stat.id} className={statCardClassName}>
              {/* Label first in the DOM so screen readers announce "label, value". */}
              <dl className="m-0 flex flex-col-reverse gap-sm">
                <dt className="m-0 text-sm uppercase leading-[1.6] text-hot-neutral-950">
                  {stat.label}
                </dt>
                <dd className={`${bigNumberClassName} text-hot-red-600`}>
                  {stat.value}
                </dd>
              </dl>
            </Card>
          ))}
        </div>

        <div className="flex w-full flex-col gap-md rounded-[12px] border border-solid border-hot-gray-100 bg-hot-neutral-0 p-lg">
          <div className="flex flex-col gap-2xs">
            <h3 className="m-0 text-xl font-semibold leading-[1.2] text-hot-neutral-950">
              {m.marketplace_mappers_map_title()}
            </h3>
            <p className="m-0 text-sm leading-[1.6] text-hot-gray-600">
              {m.marketplace_mappers_map_subtitle({ countries, regions })}
            </p>
            <p className="m-0 text-sm font-medium uppercase text-hot-red-600">
              {m.marketplace_mappers_map_hint()}
            </p>
          </div>
          <Suspense
            fallback={
              <div
                className="h-[360px] w-full rounded-lg bg-hot-gray-50 lg:h-[560px]"
                aria-hidden="true"
              />
            }
          >
            <MarketplaceMappersMap />
          </Suspense>
        </div>

        {/* TODO: replace href="#" once the join URLs exist. */}
        <div className="flex w-full flex-col justify-center gap-md md:w-auto md:flex-row">
          <Button
            variant="danger"
            size="large"
            href="#"
            className="w-full md:w-auto"
          >
            {m.marketplace_mappers_join_org()}
            <Icon
              slot="end"
              family="classic"
              variant="solid"
              name="arrow-up-right-from-square"
              label=""
            />
          </Button>
          <Button
            variant="neutral"
            appearance="accent"
            size="large"
            href="#"
            className="w-full md:w-auto"
          >
            {m.marketplace_mappers_join_individual()}
            <Icon
              slot="end"
              family="classic"
              variant="solid"
              name="arrow-up-right-from-square"
              label=""
            />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default MarketplaceVerifiedMappers;
