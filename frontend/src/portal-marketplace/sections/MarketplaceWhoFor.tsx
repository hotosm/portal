import Card from "../../components/shared/Card";
import { getWhoItsFor } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

function MarketplaceWhoFor() {
  const audiences = getWhoItsFor();

  return (
    <section className="container grid items-center gap-lg pb-4xl pt-0 lg:grid-cols-[6fr_7fr] lg:gap-3xl">
      <h2 className="m-0 text-xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-2xl">
        {m.marketplace_whofor_title()}
      </h2>
      <div className="flex flex-col gap-lg">
        {audiences.map((audience) => (
          <Card
            key={audience.id}
            appearance="filled"
            className="[--wa-panel-border-radius:var(--hot-border-radius-x-large)]"
          >
            <div className="flex flex-col gap-sm">
              <h3 className="m-0 text-base font-semibold leading-[1.2] text-hot-neutral-900">
                {audience.title}
              </h3>
              <p className="m-0 text-sm leading-[1.6] text-hot-neutral-600">
                {audience.description}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default MarketplaceWhoFor;
