/* Logo */
import { Link } from "react-router-dom";

import BrandLogo from "@/components/ui/brand/BrandLogo";

export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="relative z-50 flex min-h-11 shrink-0 items-center">
      <BrandLogo intro label="The Artistry360 home" className="h-8 w-auto" />
    </Link>
  );
}
