import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Search, 
  Package, 
  Truck, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Globe, 
  Scale, 
  Plane, 
  Ship, 
  Calendar,
  AlertCircle,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const statusColors = {
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
  "In Transit": "bg-blue-100 text-blue-700 border-blue-200",
  "Out for Delivery": "bg-indigo-100 text-indigo-700 border-indigo-200",
  Delivered: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Exception: "bg-red-100 text-red-700 border-red-200",
};

const statusIcons = {
  Pending: Clock,
  "In Transit": Truck,
  "Out for Delivery": Package,
  Delivered: CheckCircle2,
  Exception: AlertCircle,
};

const shippingMethodIcons = {
  Air: Plane,
  Sea: Ship,
  Road: Truck,
};

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();

  const handleTrack = async (e) => {
    e.preventDefault();
    
    if (!trackingNumber.trim()) {
      toast.error("Please enter a tracking number");
      return;
    }

    setIsLoading(true);
    setShipment(null);
    setNotFound(false);

    try {
      const response = await axios.get(`${API}/track/${trackingNumber.trim().toUpperCase()}`);
      setShipment(response.data);
      toast.success("Shipment found!");
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFound(true);
      } else {
        toast.error("An error occurred while tracking. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setShipment(null);
    setNotFound(false);
    setTrackingNumber("");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Parse history string into array
  const parseHistory = (historyString) => {
    if (!historyString) return [];
    return historyString.split('\n').filter(line => line.trim()).reverse();
  };

  const StatusIcon = shipment ? statusIcons[shipment.shipment_status] || Package : Package;
  const ShippingIcon = shipment ? shippingMethodIcons[shipment.shipping_method] || Truck : Truck;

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
      {/* Hero/Tracking Section */}
      <section className="hero-pattern py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight animate-fadeInUp">
              Track Your <span className="text-secondary">Shipment</span>
            </h1>
            <p className="text-lg text-slate-300 mb-10 max-w-2xl mx-auto animate-fadeInUp animation-delay-100">
              Enter your tracking number to see real-time updates.
            </p>

            {/* Large Centered Tracking Form */}
            <form
              onSubmit={handleTrack}
              className="max-w-2xl mx-auto animate-fadeInUp animation-delay-200"
              data-testid="tracking-form"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-sm p-6 md:p-8 border border-white/20">
                <label className="block text-left text-white font-medium mb-3 text-sm uppercase tracking-wide">
                  Enter Tracking Number
                </label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      type="text"
                      placeholder="e.g., FCX-XXXX-XXXX-XXXX"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="h-14 pl-12 pr-4 text-lg bg-white border-0 rounded-sm placeholder:text-slate-400 font-mono"
                      data-testid="tracking-input"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-14 px-10 bg-secondary hover:bg-secondary/90 text-white font-semibold uppercase tracking-wide rounded-sm text-base"
                    data-testid="track-button"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Tracking...
                      </span>
                    ) : (
                      "Track Shipment"
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Shipment Results Section */}
      {(shipment || notFound) && (
        <section className="py-12 md:py-16 bg-slate-50" data-testid="tracking-results">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Not Found Message */}
            {notFound && (
              <Card className="border-red-200 bg-red-50" data-testid="not-found-message">
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                  <h3 className="font-heading text-xl font-bold text-red-700 mb-2">
                    Tracking Number Not Found
                  </h3>
                  <p className="text-red-600 mb-6">
                    Please check your tracking number and try again.
                  </p>
                  <Button
                    onClick={clearResults}
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-100"
                    data-testid="try-again-btn"
                  >
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Shipment Details Card */}
            {shipment && (
              <div className="space-y-6">
                {/* Header with Tracking Number and Status */}
                <Card className="border-l-4 border-l-secondary overflow-hidden" data-testid="shipment-card">
                  <CardHeader className="bg-white border-b border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <p className="text-slate-500 text-sm mb-1">Tracking Number</p>
                        <p className="font-mono text-2xl md:text-3xl font-bold text-primary" data-testid="result-tracking-number">
                          {shipment.tracking_number}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="flex items-center gap-2 px-3 py-2 text-sm">
                          <ShippingIcon className="w-4 h-4" />
                          {shipment.shipping_method}
                        </Badge>
                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm text-sm font-semibold border ${
                            statusColors[shipment.shipment_status]
                          }`}
                          data-testid="result-status"
                        >
                          <StatusIcon className="w-4 h-4" />
                          {shipment.shipment_status}
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    {/* Current Location Highlight */}
                    <div className="bg-secondary/5 border border-secondary/20 rounded-sm p-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-secondary/20 rounded-full flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-secondary" />
                        </div>
                        <div>
                          <p className="text-slate-500 text-sm">Current Location</p>
                          <p className="font-semibold text-lg text-primary" data-testid="result-location">
                            {shipment.current_location || "Processing"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                      <div className="bg-slate-50 rounded-sm p-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                          <Globe className="w-4 h-4" />
                          Origin
                        </div>
                        <p className="font-semibold text-primary" data-testid="result-origin">
                          {shipment.origin_country}
                        </p>
                      </div>

                      <div className="bg-slate-50 rounded-sm p-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                          <MapPin className="w-4 h-4" />
                          Destination
                        </div>
                        <p className="font-semibold text-primary" data-testid="result-destination">
                          {shipment.destination_country}
                        </p>
                      </div>

                      <div className="bg-slate-50 rounded-sm p-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                          <Scale className="w-4 h-4" />
                          Weight
                        </div>
                        <p className="font-semibold text-primary" data-testid="result-weight">
                          {shipment.shipment_weight} kg
                        </p>
                      </div>

                      <div className="bg-slate-50 rounded-sm p-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                          <Calendar className="w-4 h-4" />
                          Est. Delivery
                        </div>
                        <p className="font-semibold text-primary" data-testid="result-delivery-date">
                          {formatDate(shipment.estimated_delivery_date)}
                        </p>
                      </div>
                    </div>

                    {/* Sender & Receiver */}
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div className="border border-slate-200 rounded-sm p-4">
                        <p className="text-slate-500 text-sm mb-2 font-medium">Sender</p>
                        <p className="font-semibold text-primary">{shipment.sender_name}</p>
                        <p className="text-slate-600 text-sm">{shipment.origin_country}</p>
                      </div>
                      <div className="border border-slate-200 rounded-sm p-4">
                        <p className="text-slate-500 text-sm mb-2 font-medium">Receiver</p>
                        <p className="font-semibold text-primary">{shipment.receiver_name}</p>
                        <p className="text-slate-600 text-sm">{shipment.receiver_address}</p>
                      </div>
                    </div>

                    {/* Last Updated */}
                    <div className="text-center text-slate-500 text-sm border-t border-slate-100 pt-4">
                      <Clock className="w-4 h-4 inline-block mr-1" />
                      Last Updated: {formatDateTime(shipment.last_updated)}
                    </div>
                  </CardContent>
                </Card>

                {/* Shipment History Timeline */}
                <Card data-testid="shipment-history">
                  <CardHeader>
                    <CardTitle className="font-heading text-xl flex items-center gap-2">
                      <Clock className="w-5 h-5 text-secondary" />
                      Shipment History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {parseHistory(shipment.shipment_history).length > 0 ? (
                      <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
                        
                        <div className="space-y-4">
                          {parseHistory(shipment.shipment_history).map((entry, index) => (
                            <div
                              key={index}
                              className="relative pl-10"
                              data-testid={`history-entry-${index}`}
                            >
                              {/* Timeline dot */}
                              <div className={`absolute left-2 top-2 w-4 h-4 rounded-full border-2 ${
                                index === 0 
                                  ? "bg-secondary border-secondary" 
                                  : "bg-white border-slate-300"
                              }`} />
                              
                              <div className={`p-4 rounded-sm ${
                                index === 0 
                                  ? "bg-secondary/5 border border-secondary/20" 
                                  : "bg-slate-50 border border-slate-100"
                              }`}>
                                <p className={`font-mono text-sm ${
                                  index === 0 ? "text-primary font-medium" : "text-slate-600"
                                }`}>
                                  {entry}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500 text-center py-6">No history available</p>
                    )}
                  </CardContent>
                </Card>

                {/* Clear/Track Another Button */}
                <div className="text-center">
                  <Button
                    onClick={clearResults}
                    variant="outline"
                    className="border-slate-300"
                    data-testid="track-another-btn"
                  >
                    Track Another Shipment
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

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
