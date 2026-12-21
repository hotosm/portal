import { m } from "../../paraglide/messages";
import Icon from "./Icon";

interface VerifiedBadgeProps {
  /** Language of the badge text, when it sits inside content in another language. */
  lang?: string;
}

// Marks a profile verified by HOT.
function VerifiedBadge({ lang }: VerifiedBadgeProps) {
  return (
    <span
      lang={lang}
      className="inline-flex items-center gap-2xs font-sans font-normal text-xs leading-[1.6] whitespace-nowrap text-[var(--hot-color-success-700)]"
    >
      <Icon library="bootstrap" name="patch-check-fill" label="" className="text-base" />
      {m.profile_verified_badge()}
    </span>
  );
}

export default VerifiedBadge;
