import Details from "../../components/shared/Details";
import { getMarketplaceFaqGroups } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

function MarketplaceFaq() {
  const groups = getMarketplaceFaqGroups();

  return (
    <section
      id="faq"
      className="container flex scroll-mt-[61px] flex-col gap-md py-[56px]"
    >
      <span className="text-sm font-medium uppercase leading-[1.2] tracking-[0.12em] text-hot-red-600">
        {m.marketplace_faq_eyebrow()}
      </span>
      <h2 className="m-0 text-2xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-3xl">
        {m.marketplace_faq_title()}
      </h2>
      <p className="m-0 max-w-[880px] text-base leading-[1.6] text-hot-gray-600">
        {m.marketplace_faq_intro()}
      </p>
      <div className="grid grid-cols-1 items-start gap-[32px] lg:grid-cols-2">
        {groups.map((group, groupIndex) => (
          <div key={group.id} className="flex flex-col gap-xs">
            <h3 className="m-0 text-sm font-medium leading-[1.2] text-hot-red-600">
              {group.heading}
            </h3>
            {group.items.map((item, itemIndex) => (
              <Details
                key={item.id}
                summary={item.question}
                name={`marketplace-faq-${group.id}`}
                open={groupIndex === 0 && itemIndex === 0}
                className="text-base leading-[1.6] text-hot-neutral-900 [--spacing:var(--hot-spacing-medium)] [--wa-color-surface-border:var(--hot-color-neutral-100)] [--wa-color-surface-default:var(--hot-color-neutral-0)] [--wa-panel-border-radius:12px] [&::part(summary)]:font-medium"
              >
                {item.answer}
              </Details>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export default MarketplaceFaq;
