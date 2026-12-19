import Link from "next/link";
import { Logo } from "./Logo";
import { NavLinks, ThemeToggle, SoundToggle, DesignerToggle, SettingsMenu, MobileMenu, HeaderScrollWatch } from "./HeaderTools";
import { SITE } from "@/content/site";

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-in">
        <Link href="/" className="brand" data-cursor="Home" aria-label={`${SITE.name}, home`}>
          <Logo />
          <span className="brand-name" aria-hidden="true">{SITE.name}</span>
        </Link>
        <NavLinks />
        <div className="tools">
          <DesignerToggle />
          <ThemeToggle />
          <SettingsMenu />
          <MobileMenu name={SITE.name} />
          <SoundToggle />
        </div>
      </div>
      <HeaderScrollWatch />
    </header>
  );
}
