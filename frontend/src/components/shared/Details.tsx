import WaDetails from "@awesome.me/webawesome/dist/react/details/index.js";

// A disclosure that shows a summary and expands to reveal its content. Use the
// `summary` attribute for plain text, or a child with `slot="summary"` for markup.
// `open` is a valid Lit property on WaDetails but is not surfaced in the
// @lit/react wrapper types, so we add it explicitly here (same as Dialog).
export interface DetailsProps extends React.ComponentProps<typeof WaDetails> {
  children?: React.ReactNode;
  open?: boolean;
}

function Details({ children, ...props }: DetailsProps) {
  // biome-ignore lint/suspicious/noExplicitAny: open is a valid Lit property at runtime
  return <WaDetails {...(props as any)}>{children}</WaDetails>;
}

export default Details;
