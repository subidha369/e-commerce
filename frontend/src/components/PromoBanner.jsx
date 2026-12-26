
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const banners = [
  {
    label: "LIMITED TIME OFFER",
    title: "Upgrade your technology.",
    desc: "Save up to 50% on selected gadgets.",
    link: "SHOP THE SALE",
    href: "/products",
  },
  {
    label: "JUST ARRIVED",
    title: "The latest starts here.",
    desc: "Explore our newest collection of gadgets.",
    link: "EXPLORE NEW ARRIVALS",
    href: "/new-arrivals",
  },
  {
    label: "GADGETHUB EXCLUSIVE",
    title: "Technology worth owning.",
    desc: "Discover our premium gadget collection.",
    link: "DISCOVER MORE",
    href: "/products",
  },
];

export default function PromoBanner() {
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const banner = banners[currentBanner];

  return (
    <div className="bg-white text-[#080808] border-b border-[#E8E8E8]">
      <div className="max-w-7xl mx-auto px-5 py-3 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-center">
        <span className="text-[10px] font-bold tracking-[0.2em] text-[#555555] uppercase">
          {banner.label}
        </span>

        <span className="hidden sm:block w-px h-4 bg-[#BDBDBD]" />

        <span className="text-sm font-semibold tracking-wide">
          {banner.title}
        </span>

        <span className="hidden lg:inline text-xs text-[#666666]">
          {banner.desc}
        </span>

        <Link
          to={banner.href}
          className="text-[10px] font-bold tracking-widest border-b border-[#080808]/50 pb-0.5 hover:text-[#666666] hover:border-[#666666] transition-colors"
        >
          {banner.link}
        </Link>
      </div>
    </div>
  );
}
