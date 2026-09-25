import { Link } from "react-router-dom";

import LogoImage from "@/assets/images/Logo.png";

export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="relative z-50 flex min-h-11 shrink-0 items-center">
      <img src={LogoImage} className="h-8 w-auto" alt="The Artistry360 home" />
    </Link>
  );
}
