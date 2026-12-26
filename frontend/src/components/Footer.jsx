
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#080808] px-5 pb-8 pt-14 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-white/15 pb-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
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

          {/* Explore */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
              Explore
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>

              <Link
                to="/products"
                className="transition-colors hover:text-white"
              >
                All Products
              </Link>

              <Link
                to="/new-arrivals"
                className="transition-colors hover:text-white"
              >
                New Arrivals
              </Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
              Your Account
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
              <Link
                to="/login"
                className="transition-colors hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="transition-colors hover:text-white"
              >
                Create Account
              </Link>
            </div>
          </div>

          {/* GadgetHub */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
              GadgetHub
            </h3>

            <p className="mt-6 text-sm leading-7 text-white/45">
              Discover. Explore. Upgrade.
            </p>
          </div>

        </div>

        {/* Copyright */}
        <div className="flex flex-col justify-between gap-4 pt-7 text-xs text-white/35 sm:flex-row">
          <p>© 2026 GadgetHub. All rights reserved.</p>
          <p>Made for the modern tech enthusiast.</p>
        </div>
      </div>
    </footer>
  );
}
