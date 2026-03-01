import { Mail, Phone, MapPin, Globe, Clock, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage() {
  const countries = [
    { name: "United Kingdom", flag: "🇬🇧" },
    { name: "United States", flag: "🇺🇸" },
    { name: "Canada", flag: "🇨🇦" },
  ];

  return (
    <div className="min-h-screen bg-slate-50" data-testid="contact-page">
      {/* Hero Section */}
      <section className="bg-primary py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Contact <span className="text-secondary">Support</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Our dedicated support team is here to help you with any questions about your shipments.
          </p>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Contact Card */}
          <Card className="border-l-4 border-l-secondary shadow-lg mb-12" data-testid="contact-info-card">
            <CardContent className="p-8 md:p-12">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-secondary/10 rounded-sm flex items-center justify-center">
                  <Package className="w-8 h-8 text-secondary" />
                </div>
                <div>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary">
                    Flagship Couriers
                  </h2>
                  <p className="text-slate-500 uppercase tracking-wider text-sm">FCX Logistics</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/5 rounded-sm flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-primary mb-1">Email</h3>
                    <a
                      href="mailto:flagshipcouriers401@gmail.com"
                      className="text-secondary hover:underline font-medium"
                      data-testid="contact-email"
                    >
                      flagshipcouriers401@gmail.com
                    </a>
                    <p className="text-slate-500 text-sm mt-1">We respond within 24 hours</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/5 rounded-sm flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-primary mb-1">Phone</h3>
                    <a
                      href="tel:+19042998148"
                      className="text-secondary hover:underline font-medium"
                      data-testid="contact-phone"
                    >
                      +1 904 299 8148
                    </a>
                    <p className="text-slate-500 text-sm mt-1">Available Mon-Fri, 9am-6pm</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/5 rounded-sm flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-primary mb-1">Office Address</h3>
                    <p className="text-slate-700" data-testid="contact-address">
                      71–75 Shelton Street<br />
                      London, WC2H 9JQ
                    </p>
                    <p className="text-slate-500 text-sm mt-1">United Kingdom</p>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/5 rounded-sm flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-primary mb-1">Business Hours</h3>
                    <p className="text-slate-700">Monday - Friday: 9:00 AM - 6:00 PM</p>
                    <p className="text-slate-500 text-sm mt-1">GMT / EST / PST</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Countries Section */}
          <div className="text-center">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-8">
              Countries of Operation
            </h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {countries.map((country) => (
                <Card
                  key={country.name}
                  className="hover:shadow-md transition-shadow"
                  data-testid={`country-${country.name.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <CardContent className="py-8 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Globe className="w-8 h-8 text-secondary" />
                    </div>
                    <h3 className="font-heading font-bold text-lg text-primary">{country.name}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-16 bg-primary rounded-sm p-8 md:p-12 text-center">
            <h3 className="font-heading text-2xl font-bold text-white mb-4">
              Need to Track a Shipment?
            </h3>
            <p className="text-slate-300 mb-6 max-w-xl mx-auto">
              Use our easy tracking system to get real-time updates on your package location and estimated delivery time.
            </p>
            <a
              href="/"
              className="inline-flex items-center justify-center h-12 px-8 bg-secondary hover:bg-secondary/90 text-white font-semibold uppercase tracking-wide rounded-sm transition-colors"
              data-testid="track-shipment-cta"
            >
              Track Your Shipment
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
