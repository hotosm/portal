import Badge from "../../components/shared/Badge";
import Card from "../../components/shared/Card";
import { getHowItWorksSteps } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

function MarketplaceHowItWorks() {
  const steps = getHowItWorksSteps();

  return (
    <section
      id="how-it-works"
      className="container flex scroll-mt-[61px] flex-col gap-lg pb-[64px] pt-[56px]"
    >
      <h2 className="m-0 text-xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-2xl">
        {m.marketplace_how_title()}
      </h2>
      <ol className="m-0 grid list-none grid-cols-1 gap-lg p-0 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.id} className="m-0 flex flex-col gap-sm">
            <Badge
              variant="neutral"
              pill
              aria-hidden="true"
              className="h-16 w-16 self-start p-0 text-2xl font-semibold leading-[1.2] text-hot-neutral-0"
              style={
                {
                  "--wa-color-fill-loud": "var(--hot-color-red-600)",
                } as React.CSSProperties
              }
            >
              {index + 1}
            </Badge>
            <Card className="grow [--wa-color-surface-border:var(--hot-color-neutral-100)] [--wa-color-surface-default:var(--hot-color-neutral-0)] [--wa-panel-border-radius:var(--hot-border-radius-x-large)]">
              <div className="flex flex-col gap-sm">
                <h3 className="m-0 text-base font-semibold leading-[1.2] text-hot-neutral-900">
                  {step.title}
                </h3>
                <p className="m-0 text-sm leading-[1.6] text-hot-neutral-600">
                  {step.description}
                </p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default MarketplaceHowItWorks;
