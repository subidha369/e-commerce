
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  CreditCard,
  Smartphone,
  Laptop,
  Watch,
  Mouse,
  Keyboard,
  ShoppingBag,
  Heart,
  Target,
  Eye,
  Zap,
  CheckCircle2,
  Mail,
  MessageCircle,
  PackageCheck,
  Sparkles,
} from "lucide-react";

function About() {
  const categories = [
    {
      icon: Smartphone,
      title: "Smartphones",
      description: "Explore smartphones and everyday mobile essentials.",
    },
    {
      icon: Laptop,
      title: "Laptops",
      description: "Discover devices for work, study and entertainment.",
    },
    {
      icon: Watch,
      title: "Smart Accessories",
      description: "Find smartwatches and accessories for your lifestyle.",
    },
    {
      icon: Mouse,
      title: "Tech Accessories",
      description: "Useful accessories to complete your tech setup.",
    },
  ];

  const benefits = [
    {
      icon: ShieldCheck,
      title: "Secure Shopping",
      description:
        "We prioritize a safe shopping experience and secure account access.",
    },
    {
      icon: PackageCheck,
      title: "Convenient Ordering",
      description:
        "Browse products, add your favorites to cart and place orders online.",
    },
    {
      icon: CreditCard,
      title: "Flexible Payments",
      description:
        "Choose from the available payment methods, including supported digital payments and cash on delivery.",
    },
    {
      icon: Headphones,
      title: "Customer Support",
      description:
        "We aim to make your shopping experience clear, convenient and helpful.",
    },
  ];

  return (
    <div className="bg-white text-gray-900">

      {/* Hero section */}
      <section className="relative overflow-hidden bg-gray-950 text-white">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-20 w-96 h-96 bg-blue-600/20 blur-[100px] rounded-full" />
          <div className="absolute -bottom-40 -left-20 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-blue-300 text-xs font-semibold tracking-wider uppercase">
              <Sparkles size={14} />
              Discover GadgetHub
            </div>

            <h1 className="mt-7 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Technology for
              <span className="block text-blue-400">
                everyday life.
              </span>
            </h1>

            <p className="mt-6 text-gray-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              Welcome to GadgetHub, your online destination for exploring
              electronics, gadgets and tech accessories. We bring products
              and convenient online shopping together in one place.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition"
              >
                Explore Products
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-white/20 hover:bg-white/10 text-white rounded-xl text-sm font-semibold transition"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Hero highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 pt-8 border-t border-white/10">
            {[
              "Electronics",
              "Smart Gadgets",
              "Tech Accessories",
              "Online Shopping",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-blue-400 shrink-0" />
                <span className="text-sm text-gray-300">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Who We Are
            </p>

            <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-gray-950 leading-tight">
              Making technology shopping simpler.
            </h2>

            <p className="mt-6 text-gray-600 leading-relaxed">
              GadgetHub is an online electronics and gadgets shopping
              platform designed to make discovering technology products
              easier and more convenient.
            </p>

            <p className="mt-4 text-gray-600 leading-relaxed">
              We believe technology should fit naturally into everyday
              life. Whether you are looking for a smartphone, laptop or
              useful accessories, our goal is to provide a simple place
              where you can explore products and shop with confidence.
            </p>

            <p className="mt-4 text-gray-600 leading-relaxed">
              From browsing products to placing orders and choosing
              payment methods, GadgetHub focuses on providing a smooth
              and straightforward online shopping experience.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 mt-7 text-blue-600 font-semibold text-sm hover:gap-3 transition-all"
            >
              Start Shopping
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-blue-50 rounded-3xl -rotate-3" />

            <div className="relative bg-gray-950 rounded-3xl p-8 sm:p-10 overflow-hidden">
              <div className="absolute top-0 right-0 w-52 h-52 bg-blue-600/20 blur-3xl rounded-full" />

              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center">
                  <Zap size={27} className="text-white" />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-white mt-8">
                  Explore more.
                  <br />
                  Discover better.
                </h3>

                <p className="text-gray-400 text-sm leading-relaxed mt-4">
                  Your next favorite gadget could be just a few clicks away.
                  Discover products that make everyday tasks easier and
                  more enjoyable.
                </p>

                <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
                  <span className="text-white font-bold text-xl tracking-tight">
                    Gadget<span className="text-blue-400">Hub</span>
                  </span>

                  <ShoppingBag size={24} className="text-blue-400" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              What We Offer
            </p>

            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-950">
              Everything tech, in one place.
            </h2>

            <p className="mt-4 text-gray-500 leading-relaxed">
              Discover different kinds of technology products to match
              your everyday needs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <div
                  key={category.title}
                  className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-600/5 transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
                    <Icon size={23} />
                  </div>

                  <h3 className="mt-5 font-bold text-gray-950">
                    {category.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                    {category.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Mission and vision */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="rounded-3xl bg-gray-950 text-white p-8 sm:p-10">
            <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
              <Target size={24} />
            </div>

            <h3 className="text-2xl font-bold mt-7">
              Our Mission
            </h3>

            <p className="text-gray-400 leading-relaxed mt-4">
              Our mission is to make electronics and gadget shopping
              accessible, convenient and straightforward through a
              user-friendly online platform that helps customers discover
              products suited to their needs.
            </p>
          </div>

          <div className="rounded-3xl bg-blue-50 border border-blue-100 p-8 sm:p-10">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Eye size={24} />
            </div>

            <h3 className="text-2xl font-bold text-gray-950 mt-7">
              Our Vision
            </h3>

            <p className="text-gray-600 leading-relaxed mt-4">
              Our vision is to build a trusted and convenient online
              destination for technology shopping, where customers can
              explore useful products and enjoy a better digital shopping
              experience.
            </p>
          </div>

        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-gray-50 py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Why GadgetHub
            </p>

            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-950">
              Shopping designed around convenience.
            </h2>

            <p className="mt-4 text-gray-500 leading-relaxed">
              We focus on making the important parts of online shopping
              simple, clear and accessible.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-200 hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon size={23} />
                  </div>

                  <h3 className="font-bold text-gray-950 mt-5">
                    {benefit.title}
                  </h3>

                  <p className="text-sm text-gray-500 leading-relaxed mt-2">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Shopping experience */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            Simple Shopping Experience
          </p>

          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-950">
            From discovery to delivery.
          </h2>

          <p className="mt-4 text-gray-500 leading-relaxed">
            Shopping through GadgetHub is designed to be straightforward
            at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-14">
          {[
            {
              number: "01",
              icon: ShoppingBag,
              title: "Explore Products",
              description:
                "Browse available products and discover gadgets that interest you.",
            },
            {
              number: "02",
              icon: CreditCard,
              title: "Place Your Order",
              description:
                "Add products to your cart, provide delivery information and select an available payment method.",
            },
            {
              number: "03",
              icon: Truck,
              title: "Receive Your Order",
              description:
                "Follow your order through the available order status updates.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.number} className="relative text-center">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <Icon size={27} />
                </div>

                <p className="mt-5 text-xs font-bold tracking-widest text-blue-600">
                  STEP {item.number}
                </p>

                <h3 className="mt-2 text-lg font-bold text-gray-950">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 sm:px-8 pb-16 sm:pb-20">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gray-950 px-6 sm:px-12 py-14 sm:py-16 text-center relative overflow-hidden">

          <div className="absolute -top-24 -right-16 w-72 h-72 bg-blue-600/20 blur-3xl rounded-full" />
          <div className="absolute -bottom-32 -left-16 w-72 h-72 bg-blue-600/10 blur-3xl rounded-full" />

          <div className="relative">
            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-600 flex items-center justify-center">
              <Heart size={23} className="text-white" />
            </div>

            <h2 className="mt-6 text-3xl sm:text-4xl font-bold text-white">
              Ready to discover something new?
            </h2>

            <p className="mt-4 text-sm sm:text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
              Explore our collection and find technology products that
              fit your everyday needs.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition"
              >
                Shop Now
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-white/20 hover:bg-white/10 text-white rounded-xl text-sm font-semibold transition"
              >
                <MessageCircle size={17} />
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default About;
