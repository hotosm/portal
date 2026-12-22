import { m } from "../../paraglide/messages";
import whatIsImage from "../assets/what-is-marketplace.jpg";

function MarketplaceWhatIs() {
  return (
    <section
      id="about"
      className="container grid scroll-mt-[61px] items-center gap-lg pb-[24px] pt-[80px] lg:grid-cols-[6fr_7fr] lg:gap-3xl"
    >
      <div className="flex flex-col gap-lg">
        <h2 className="m-0 text-xl font-semibold leading-[1.2] text-hot-neutral-950 md:text-2xl">
          {m.marketplace_whatitis_title()}
        </h2>
        <div className="flex flex-col gap-md text-base leading-[1.6] text-hot-gray-800">
          {/* Translation strings are trusted i18n resources, never user input. */}
          <p
            className="m-0 [&_strong]:font-semibold"
            dangerouslySetInnerHTML={{ __html: m.marketplace_whatitis_intro() }}
          />
          <p className="m-0">{m.marketplace_whatitis_body()}</p>
        </div>
      </div>
      <img
        src={whatIsImage}
        alt=""
        loading="lazy"
        className="aspect-[700/382] w-full rounded-xl object-cover"
      />
    </section>
  );
}

export default MarketplaceWhatIs;
