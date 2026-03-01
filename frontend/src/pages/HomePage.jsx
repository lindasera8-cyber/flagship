import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Package, Truck, MapPin, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleTrack = async (e) => {
    e.preventDefault();
    
    if (!trackingNumber.trim()) {
      toast.error("Please enter a tracking number");
      return;
    }

    setIsLoading(true);
    
    // Navigate to tracking result page
    navigate(`/track/${trackingNumber.trim().toUpperCase()}`);
    setIsLoading(false);
  };

  const features = [
    {
      icon: Package,
      title: "Easy Tracking",
      description: "Enter your tracking number to get instant updates on your shipment status.",
    },
    {
      icon: Truck,
      title: "Real-time Updates",
      description: "Get live updates as your package moves through our global network.",
    },
    {
      icon: MapPin,
      title: "Location History",
      description: "View the complete journey of your shipment from origin to destination.",
    },
    {
      icon: CheckCircle2,
      title: "Delivery Confirmation",
      description: "Receive confirmation when your package has been successfully delivered.",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="hero-pattern py-16 md:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight animate-fadeInUp">
                Track Your <span className="text-secondary">Shipment</span>
              </h1>
              <p className="text-lg text-slate-300 mb-8 max-w-lg mx-auto lg:mx-0 animate-fadeInUp animation-delay-100">
                Enter your tracking number below to get real-time updates on your package location and delivery status.
              </p>

              {/* Tracking Form */}
              <form
                onSubmit={handleTrack}
                className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto lg:mx-0 animate-fadeInUp animation-delay-200"
                data-testid="tracking-form"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Enter tracking number (e.g., FCX-XXXX-XXXX-XXXX)"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="h-14 pl-12 pr-4 text-base bg-white border-0 rounded-sm placeholder:text-slate-400"
                    data-testid="tracking-input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-14 px-8 bg-secondary hover:bg-secondary/90 text-white font-semibold uppercase tracking-wide rounded-sm"
                  data-testid="track-button"
                >
                  {isLoading ? "Tracking..." : "Track"}
                </Button>
              </form>

              <p className="text-slate-400 text-sm mt-4 animate-fadeInUp animation-delay-300">
                Your tracking number can be found in your shipping confirmation email
              </p>
            </div>

            {/* Right Content - Image */}
            <div className="hidden lg:block animate-fadeInUp animation-delay-200">
              <div className="relative">
                <div className="absolute inset-0 bg-secondary/20 rounded-sm -rotate-3 scale-105" />
                <img
                  src="https://images.pexels.com/photos/28520996/pexels-photo-28520996.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                  alt="Logistics truck on highway"
                  className="relative rounded-sm shadow-2xl w-full h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-slate-50 grid-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary mb-4">
              Why Choose Flagship Couriers?
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              We provide comprehensive shipment tracking services to keep you informed every step of the way.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-white p-6 rounded-sm shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
                data-testid={`feature-${index}`}
              >
                <div className="w-12 h-12 bg-secondary/10 rounded-sm flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-heading font-bold text-lg text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary rounded-sm p-8 md:p-12 text-center">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-white mb-4">
              Need Help With Your Shipment?
            </h2>
            <p className="text-slate-300 mb-6 max-w-xl mx-auto">
              Our customer support team is available to assist you with any questions or concerns about your delivery.
            </p>
            <Button
              onClick={() => navigate("/contact")}
              className="h-12 px-8 bg-secondary hover:bg-secondary/90 text-white font-semibold uppercase tracking-wide rounded-sm"
              data-testid="contact-cta-button"
            >
              Contact Support
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
