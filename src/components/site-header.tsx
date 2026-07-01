import Link from "next/link";

import { NavLinks } from "@/components/nav-links";
import { SpoilerToggle } from "@/components/spoiler-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Worth 90 首页">
        <span className="brand-mark">90′</span>
        <span className="brand-copy">
          <strong>值得90′</strong>
          <small>WORLD CUP RADAR</small>
        </span>
      </Link>

      <NavLinks />

      <SpoilerToggle />
    </header>
  );
}
