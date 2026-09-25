/* Icon */
// Renders a Lucide (or brand) icon component passed as data, e.g. from a nav
// or stat list: <Icon icon={item.icon} className="h-5 w-5" />.
export default function Icon({ icon: Glyph, ...rest }) {
  if (!Glyph) return null;
  return <Glyph aria-hidden="true" {...rest} />;
}
