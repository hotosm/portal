import Button from "../../components/shared/Button";
import Card from "../../components/shared/Card";
import Icon from "../../components/shared/Icon";
import Tag from "../../components/shared/Tag";
import {
  type MarketplaceCase,
  getMarketplaceCases,
} from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

interface MarketplaceInPracticeProps {
  onStartProject: () => void;
}

const tagToneClassName: Record<MarketplaceCase["tagTone"], string> = {
  placeholder: "bg-hot-gray-200 text-hot-gray-600",
  highlight: "bg-hot-red-600 text-hot-neutral-0",
};

const compareLabelClassName =
  "m-0 text-[10px] font-bold uppercase tracking-[0.1em] text-hot-gray-600";
const compareDetailClassName = "m-0 text-xs text-hot-gray-600";

function MarketplaceInPractice({ onStartProject }: MarketplaceInPracticeProps) {
  const cases = getMarketplaceCases();

  return (
    <section className="container flex flex-col gap-lg py-3xl">
      <h2 className="m-0 text-2xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-3xl">
        {m.marketplace_practice_title()}
      </h2>
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
        {cases.map((item) => (
          <Card
            key={item.id}
            withMedia
            className="h-full shadow-[0_18px_50px_0_#1a292414] [--wa-color-surface-border:var(--hot-color-gray-200)] [--wa-color-surface-default:var(--hot-color-neutral-0)] [--wa-panel-border-radius:18px] [&::part(body)]:flex [&::part(body)]:grow [&::part(body)]:flex-col [&::part(body)]:px-[22px] [&::part(body)]:pb-[22px] [&::part(body)]:pt-[20px]"
          >
            <img
              slot="media"
              src={item.imageSrc}
              alt=""
              loading="lazy"
              className="h-[230px] w-full object-cover"
            />
            <div className="flex grow flex-col gap-[10px]">
              <Tag
                pill
                className={`h-auto self-start border-transparent px-[10px] py-[5px] text-[10px] font-bold uppercase leading-none tracking-[0.08em] ${tagToneClassName[item.tagTone]}`}
              >
                {item.tag}
              </Tag>
              {item.place && (
                <p className="m-0 text-[11px] font-bold uppercase tracking-[0.1em] text-hot-gray-600">
                  {item.place}
                </p>
              )}
              <h3 className="m-0 text-[17px] font-bold tracking-[-0.01em] text-hot-gray-950">
                {item.title}
              </h3>
              {item.compare && (
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-sm pb-[10px] pt-[6px]">
                  <div className="flex flex-col">
                    <p className={compareLabelClassName}>
                      {item.compare.before.label}
                    </p>
                    <p className="m-0 text-[20px] font-bold text-hot-gray-400 line-through">
                      {item.compare.before.value}
                    </p>
                    <p className={compareDetailClassName}>
                      {item.compare.before.detail}
                    </p>
                  </div>
                  <span
                    className="text-base text-hot-gray-400"
                    aria-hidden="true"
                  >
                    →
                  </span>
                  <div className="flex flex-col">
                    <p className={compareLabelClassName}>
                      {item.compare.after.label}
                    </p>
                    <p className="m-0 text-[20px] font-bold text-hot-red-600">
                      {item.compare.after.value}
                    </p>
                    <p className={compareDetailClassName}>
                      {item.compare.after.detail}
                    </p>
                  </div>
                </div>
              )}
              {item.stats.length > 0 && (
                <ul className="m-0 flex list-none flex-col p-0">
                  {item.stats.map((stat) => (
                    <li
                      key={stat.icon}
                      className="m-0 flex items-center gap-[10px] border-0 border-b border-solid border-hot-gray-100 py-xs"
                    >
                      <Icon
                        family="classic"
                        variant="solid"
                        name={stat.icon}
                        label=""
                        className="text-[20px] text-hot-gray-600"
                      />
                      <span className="text-[22px] font-bold tracking-[-0.02em] text-hot-red-600">
                        {stat.value}
                      </span>
                      <span className="text-[13px] text-hot-gray-600">
                        {stat.label}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="m-0 text-sm leading-[1.6] text-hot-gray-600">
                {item.note}
              </p>
              <div className="mt-auto border-0 border-t border-solid border-hot-gray-100 pt-md">
                <Button
                  variant="danger"
                  appearance="plain"
                  className="-mx-[10px] w-[calc(100%+20px)] [&::part(button)]:px-[10px] [&::part(button)]:text-hot-red-600 [&::part(label)]:flex-1 [&::part(label)]:text-left [&::part(label)]:text-sm [&::part(label)]:font-bold"
                  onClick={onStartProject}
                >
                  {m.marketplace_practice_cta()}
                  <Icon
                    slot="end"
                    family="classic"
                    variant="solid"
                    name="arrow-up-right-from-square"
                    label=""
                    className="text-[12px]"
                  />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default MarketplaceInPractice;
