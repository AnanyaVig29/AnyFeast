import { Instagram, Linkedin, Youtube, Facebook, CreditCard, Lock, Truck, ArrowRight } from "lucide-react";

const socialLinks = [
  { href: "#", label: "Instagram", icon: Instagram },
  { href: "#", label: "LinkedIn", icon: Linkedin },
  { href: "#", label: "YouTube", icon: Youtube },
  { href: "#", label: "Facebook", icon: Facebook },
];

export default function Footer() {
  return (
    <footer className="bg-neutral-900 text-white pt-8 pb-4 px-4 sm:px-8 mt-12">
      <div className="max-w-7xl mx-auto">
        {/* Top Row */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-neutral-700 pb-6">
          <div className="flex flex-col sm:flex-row gap-6 w-full justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-3 text-base font-bold">
                <div className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <CreditCard size={18} className="text-white/80" />
                </div>
                Cash On Delivery
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-3 text-sm font-bold tracking-tight">
                <div className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <Lock size={18} className="text-white/80" />
                </div>
                100% Secure Payments
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-3 text-sm font-bold tracking-tight">
                <div className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <Truck size={18} className="text-white/80" />
                </div>
                Free Delivery on First Order
              </span>
            </div>
          </div>
        </div>
        {/* Middle Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 py-12">
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-500 mb-6">AnyFeast</h3>
            <ul className="space-y-3 text-sm font-bold">
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Shop</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Explore Recipe</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Our Story</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Blog</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-500 mb-6">Support</h3>
            <ul className="space-y-3 text-sm font-bold">
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Our Story</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-500 mb-6">Company</h3>
            <ul className="space-y-3 text-sm font-bold">
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Terms & Conditions</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Cancellation & Refund Policy</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Shipping Policy</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">AI Policy</a></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h3 className="text-sm font-black leading-relaxed">Get personalised meal ideas made just for you🍜</h3>
            <form className="flex group">
              <input
                type="email"
                placeholder="Email Address"
                className="bg-white/5 border border-white/10 rounded-l-xl px-4 py-3 w-full text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-neutral-500 font-bold text-sm"
              />
              <button type="submit" className="bg-white text-neutral-900 px-6 py-3 rounded-r-xl font-black text-xs uppercase tracking-widest hover:bg-neutral-200 transition flex items-center justify-center">
                <ArrowRight size={16} />
              </button>
            </form>
            <div className="pt-2">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-600 block mb-4">Social Connect</span>
              <div className="flex gap-4">
                {socialLinks.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 hover:border-white/40 transition-all duration-500 hover:-translate-y-1"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Bottom Row */}
        <div className="border-t border-neutral-700 pt-6 flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="flex items-center gap-2">
            <img src="https://media.licdn.com/dms/image/v2/D4E0BAQHaJsgmbk3tOQ/company-logo_200_200/B4EZbgJuH5HAAI-/0/1747517370002/anyfeast_logo?e=2147483647&v=beta&t=H49UQf9ZANtQxPpN3gVF18V0FmfdGyqWbuectEGVMug" alt="AnyFeast Logo" className="h-8 w-8 rounded-lg bg-white border border-black/10" />
            <span className="text-lg font-extrabold tracking-tight text-white" style={{ fontFamily: 'Inter, sans-serif' }}>AnyFeast</span>
          </div>
          <div className="text-neutral-400 text-sm flex-1 text-center sm:text-left">
            World flavours delivered, kitchen convenience guaranteed. Team up with our vendors and partners to bring global recipes to life, right at home.<br />
            By continuing past this page, you agree to our Terms of Service, Cookie Policy, Privacy Policy, and Content Policies. All trademarks are properties of their respective owners.<br />
            © 2026 AnyFeast™. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
