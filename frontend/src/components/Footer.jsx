import { Package, Mail, Phone, MapPin, Globe } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  const countries = ["United Kingdom", "United States", "Canada"];

  return (
    <footer className="bg-primary text-primary-foreground" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="font-heading font-bold text-xl">flagship couriers</span>
            </Link>
            <p className="text-slate-400 max-w-md mb-6">
              Your trusted partner for reliable and efficient shipment tracking across the globe. 
              We deliver excellence with every package.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:flagshipcouriers401@gmail.com"
                  className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
                  data-testid="footer-email"
                >
                  <Mail className="w-4 h-4 text-secondary" />
                  <span className="text-sm">flagshipcouriers401@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+19042998148"
                  className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
                  data-testid="footer-phone"
                >
                  <Phone className="w-4 h-4 text-secondary" />
                  <span className="text-sm">+1 904 299 8148</span>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-slate-400" data-testid="footer-address">
                  <MapPin className="w-4 h-4 text-secondary mt-1 shrink-0" />
                  <span className="text-sm">
                    71–75 Shelton Street,<br />
                    London, WC2H 9JQ
                  </span>
                </div>
              </li>
            </ul>
          </div>

          {/* Countries */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4">Countries of Operation</h3>
            <ul className="space-y-2">
              {countries.map((country) => (
                <li key={country} className="flex items-center gap-2 text-slate-400">
                  <Globe className="w-4 h-4 text-secondary" />
                  <span className="text-sm">{country}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-sm" data-testid="footer-copyright">
              Copyright © 2025 flagship couriers. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                to="/"
                className="text-slate-400 hover:text-white text-sm transition-colors"
              >
                Track Shipment
              </Link>
              <Link
                to="/contact"
                className="text-slate-400 hover:text-white text-sm transition-colors"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
