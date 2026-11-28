import { Link } from "react-router";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="border-b border-zinc-200">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4"
      >
        {links.map(({ href, label }) => (
          <Link className="text-sm font-medium hover:text-blue-700" key={href} to={href}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
