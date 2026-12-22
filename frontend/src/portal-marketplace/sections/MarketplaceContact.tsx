import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Icon from "../../components/shared/Icon";
import { m } from "../../paraglide/messages";

interface MarketplaceContactProps {
  onTalkToSomeone: () => void;
}

function MarketplaceContact({ onTalkToSomeone }: MarketplaceContactProps) {
  return (
    <section id="contact" className="scroll-mt-[61px] bg-hot-gray-50">
      <div className="container py-lg">
        <Card
          appearance="plain"
          className="[--wa-panel-border-radius:12px] [&::part(body)]:px-[24px] [&::part(body)]:py-md"
        >
          <div className="flex flex-col gap-sm">
            <h2 className="m-0 text-lg font-medium leading-[1.6] text-hot-neutral-950">
              {m.marketplace_contact_title()}
            </h2>
            <p className="m-0 text-sm leading-[1.6] text-hot-neutral-950">
              {m.marketplace_contact_body()}
            </p>
            <Button
              variant="neutral"
              appearance="accent"
              className="w-full md:w-auto md:self-end"
              onClick={onTalkToSomeone}
            >
              {m.marketplace_contact_cta()}
              <Icon
                slot="end"
                family="classic"
                variant="solid"
                name="arrow-up-right-from-square"
                label=""
              />
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}

export default MarketplaceContact;
