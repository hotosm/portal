import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Icon from "../../components/shared/Icon";
import { m } from "../../paraglide/messages";
import { brandGradient } from "../sectionStyles";

interface MarketplaceReadyToStartProps {
  onStartProject: () => void;
}

function MarketplaceReadyToStart({
  onStartProject,
}: MarketplaceReadyToStartProps) {
  return (
    <section className="container py-4xl">
      <Card
        className="w-full border-transparent [--wa-panel-border-radius:var(--hot-border-radius-x-large)] [&::part(body)]:px-[24px] [&::part(body)]:py-3xl"
        style={{ background: brandGradient }}
      >
        <div className="flex flex-col items-center gap-sm text-center">
          <h2 className="m-0 text-xl font-semibold leading-[1.2] text-hot-neutral-900 md:text-2xl">
            {m.marketplace_ready_title()}
          </h2>
          <p className="m-0 max-w-[700px] text-base leading-[1.6] text-hot-neutral-600">
            {m.marketplace_ready_body()}
          </p>
          <Button
            variant="danger"
            size="large"
            className="w-full md:w-auto"
            onClick={onStartProject}
          >
            <Icon
              slot="start"
              family="classic"
              variant="solid"
              name="rocket"
              label=""
            />
            {m.marketplace_ready_cta()}
          </Button>
        </div>
      </Card>
    </section>
  );
}

export default MarketplaceReadyToStart;
