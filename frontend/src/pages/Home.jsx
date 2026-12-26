
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";
import Footer from "../components/Footer.jsx";

const categories = [
  { name: "Smartphones", subtitle: "Mobile essentials", number: "01" },
  { name: "Laptops", subtitle: "Power and productivity", number: "02" },
  { name: "Audio", subtitle: "Sound without limits", number: "03" },
  { name: "Wearables", subtitle: "Technology on the go", number: "04" },
  { name: "Smart Home", subtitle: "A smarter lifestyle", number: "05" },
  { name: "Gaming", subtitle: "Play without limits", number: "06" },
  { name: "Cameras", subtitle: "Capture every detail", number: "07" },
  { name: "Accessories", subtitle: "Complete your setup", number: "08" },
];

const categoryImages = {
  Smartphones:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&q=85",
  Laptops:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&q=85",
  Audio:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85",
  Wearables:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=85",
  "Smart Home":
    "https://images.unsplash.com/photo-1558002038-1055907df827?w=700&q=85",
  Gaming:
    "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=700&q=85",
  Cameras:
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700&q=85",
  Accessories:
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&q=85",
};

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("/products");

        if (res.data.success) {
          setProducts(res.data.products);
        } else if (Array.isArray(res.data)) {
          setProducts(res.data);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filtered = Array.isArray(products)
    ? products.filter((p) =>
        p.name?.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const featuredProducts = filtered.slice(0, 8);

  const newArrivals = Array.isArray(products)
    ? [...products].slice(-4).reverse()
    : [];

  return (
    <main className="overflow-hidden bg-white text-[#080808]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#080808] text-white">
        <div className="absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full border border-white/[0.07]" />
        <div className="absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full border border-white/[0.07]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.1fr] lg:px-10 lg:py-32">
          <div className="relative z-10">
            <p className="mb-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/50">
              <span className="h-px w-9 bg-white" />
              Technology for everyone.
            </p>

            <h1 className="max-w-2xl text-6xl font-semibold leading-[0.95] tracking-[-0.065em] sm:text-7xl lg:text-[88px]">
              Own your
              <br />
              <span className="text-white/45">next</span> upgrade.
            </h1>

            <p className="mt-8 max-w-md text-sm leading-8 text-white/55 sm:text-base">
              Discover technology that does more than keep up. Explore
              thoughtfully selected gadgets for the way you work, create
              and live.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="group flex items-center gap-5 rounded-lg bg-white px-7 py-4 text-sm font-semibold text-black transition-colors duration-300 hover:bg-gray-200"
              >
                Explore collection
                <span className="transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </Link>

              <Link
                to="/new-arrivals"
                className="rounded-lg border border-white/30 px-7 py-4 text-sm font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                New arrivals
              </Link>
            </div>

            <div className="mt-16 flex items-center gap-8 border-t border-white/15 pt-7">
              <div>
                <p className="text-2xl font-semibold">08</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
                  Categories
                </p>
              </div>

              <div className="h-10 w-px bg-white/20" />

              <div>
                <p className="text-2xl font-semibold">∞</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
                  Possibilities
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative min-h-[400px] overflow-hidden rounded-[28px] bg-[#1A1A1A] sm:min-h-[530px]">
              <img
                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400&q=90"
                alt="Modern technology and electronic devices"
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/10" />

              <div className="absolute left-7 top-7">
                <span className="rounded-full border border-white/30 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
                  GADGETHUB / 2026
                </span>
              </div>

              <div className="absolute bottom-8 left-7 right-7 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                    Technology, reimagined.
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                    Make it yours.
                  </h2>
                </div>
                <span className="text-sm text-white/60">01 — 08</span>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-4 hidden rounded-2xl bg-white p-5 text-black shadow-2xl sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/45">
                Curated for you
              </p>
              <p className="mt-2 text-sm font-semibold">
                Find your next favourite.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white px-5 py-12 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 border-b border-black/10 pb-10 sm:flex-row sm:items-center">
          <h2 className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Good technology should feel like an upgrade to everyday life.
          </h2>

          <p className="max-w-sm text-sm leading-7 text-black/50">
            From everyday essentials to your next big upgrade, explore
            technology made for modern living.
          </p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-black/45">
                01 / Explore
              </p>

              <h2 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Find your category.
              </h2>
            </div>

            <Link
              to="/products"
              className="group flex w-fit items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors hover:bg-gray-100"
            >
              All products <span>↗</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-[20px] bg-[#E8E8E8] transition-colors duration-300 hover:bg-black hover:text-white"
              >
                <div className="relative h-40 overflow-hidden bg-[#E8E8E8] sm:h-52">
                  <img
                    src={categoryImages[category.name]}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-black transition-colors group-hover:bg-black group-hover:text-white">
                    {category.number}
                  </span>

                  <span className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors group-hover:bg-black group-hover:text-white">
                    ↗
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="text-base font-semibold sm:text-lg">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-black/50 transition-colors group-hover:text-white/60">
                    {category.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* COLLECTION BANNER */}
      <section className="bg-[#080808] px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-white/45">
              02 / The collection
            </p>

            <h2 className="max-w-xl text-5xl font-semibold leading-[1.05] tracking-[-0.06em] sm:text-6xl">
              Not just gadgets.
              <br />
              <span className="text-white/40">Your next obsession.</span>
            </h2>

            <p className="mt-7 max-w-md text-sm leading-8 text-white/50">
              Explore a collection of electronics and accessories designed
              to make your everyday experience better.
            </p>

            <Link
              to="/products"
              className="group mt-9 inline-flex items-center gap-5 rounded-lg bg-white px-7 py-4 text-sm font-semibold text-black transition-colors duration-300 hover:bg-gray-200"
            >
              Discover the collection
              <span className="transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </Link>
          </div>

          <div className="relative min-h-[320px] overflow-hidden rounded-[24px] bg-[#222] sm:min-h-[430px]">
            <img
              src="https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1200&q=85"
              alt="Modern electronics collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

            <div className="absolute bottom-7 left-7">
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                GadgetHub
              </p>
              <p className="mt-2 text-2xl font-semibold">
                Upgrade your everyday.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-[#E8E8E8] px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-black/45">
                03 / The edit
              </p>

              <h2 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Featured finds.
              </h2>

              <p className="mt-4 text-sm text-black/50">
                A closer look at some of our products.
              </p>
            </div>

            <div className="w-full sm:max-w-xs">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-black/10 bg-white px-5 py-4 text-sm text-black outline-none transition-colors placeholder:text-black/40 focus:border-black"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black" />
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="mt-12 rounded-2xl bg-white px-6 py-20 text-center">
              <h3 className="text-xl font-semibold">
                No products found.
              </h3>

              <p className="mt-3 text-sm text-black/50">
                Try another search term.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-4 rounded-lg bg-black px-8 py-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-gray-700"
            >
              View all products <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-black/45">
                04 / Just landed
              </p>

              <h2 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Fresh arrivals.
              </h2>

              <p className="mt-4 text-sm text-black/50">
                Take a look at the latest additions.
              </p>
            </div>

            <Link
              to="/new-arrivals"
              className="group flex w-fit items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors hover:bg-gray-100"
            >
              See what's new <span>↗</span>
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black" />
            </div>
          ) : newArrivals.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] bg-[#E8E8E8] px-6 py-20 text-center">
              <h3 className="text-xl font-semibold">
                Something new is coming.
              </h3>

              <p className="mt-3 text-sm text-black/50">
                Check back later for new products.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#080808] px-5 py-20 text-white sm:px-8 sm:py-24 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 sm:flex-row sm:items-center">
          <div>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
              Your next upgrade starts here
            </p>

            <h2 className="max-w-2xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
              Ready to find your next favourite?
            </h2>

            <p className="mt-5 text-sm text-white/50">
              Explore the GadgetHub collection.
            </p>
          </div>

          <Link
            to="/products"
            className="group flex w-fit items-center gap-5 rounded-lg bg-white px-8 py-4 text-sm font-semibold text-black transition-colors duration-300 hover:bg-gray-200"
          >
            Start exploring
            <span className="transition-transform group-hover:translate-x-1">
              ↗
            </span>
          </Link>
        </div>
      </section>

      {/* FOOTER
      <footer className="bg-[#080808] px-5 pb-8 pt-14 text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 border-b border-white/15 pb-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link
                to="/"
                className="text-2xl font-bold tracking-[-0.06em]"
              >
                GadgetHub.
              </Link>

              <p className="mt-5 max-w-xs text-sm leading-7 text-white/45">
                A destination for modern gadgets, everyday essentials and
                technology worth discovering.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                Explore
              </h3>

              <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
                <Link to="/products" className="transition-colors hover:text-white">
                  All Products
                </Link>
                <Link to="/new-arrivals" className="transition-colors hover:text-white">
                  New Arrivals
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                Your Account
              </h3>

              <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
                <Link to="/login" className="transition-colors hover:text-white">
                  Login
                </Link>
                <Link to="/register" className="transition-colors hover:text-white">
                  Create Account
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                GadgetHub
              </h3>

              <p className="mt-6 text-sm leading-7 text-white/45">
                Discover. Explore. Upgrade.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 pt-7 text-xs text-white/35 sm:flex-row">
            <p>© 2026 GadgetHub. All rights reserved.</p>
            <p>Made for the modern tech enthusiast.</p>
          </div>
        </div>
      </footer> */}
    
    </main>
    
  );
}
