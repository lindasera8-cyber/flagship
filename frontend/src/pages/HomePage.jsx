import { useState, useEffect } from "react";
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
  PackageCheck,
  Building2,
  CircleDot,
  Shield,
  Headphones,
  Zap,
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import ShipmentMap from "@/components/ShipmentMap";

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

// Progress tracker stages
const progressStages = [
  { key: "created", label: "Shipment Created", icon: Package },
  { key: "picked_up", label: "Picked Up", icon: PackageCheck },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "arrived", label: "Arrived at Facility", icon: Building2 },
  { key: "out_for_delivery", label: "Out for Delivery", icon: CircleDot },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

// Map database status to progress stage index
const getProgressIndex = (status) => {
  switch (status) {
    case "Pending":
      return 0;
    case "In Transit":
      return 2;
    case "Out for Delivery":
      return 4;
    case "Delivered":
      return 5;
    case "Exception":
      return -1;
    default:
      return 0;
  }
};

// Progress Tracker Component
function ShipmentProgressTracker({ status }) {
  const currentIndex = getProgressIndex(status);
  const isException = status === "Exception";

  return (
    <div className="w-full py-6" data-testid="progress-tracker">
      {/* Desktop Progress Tracker */}
      <div className="hidden md:block">
        <div className="relative">
          <div className="absolute top-6 left-0 right-0 h-1 bg-slate-200 rounded-full" />
          <div 
            className={`absolute top-6 left-0 h-1 rounded-full transition-all duration-500 ${
              isException ? "bg-red-500" : "bg-emerald-500"
            }`}
            style={{ 
              width: isException 
                ? "0%" 
                : `${Math.min((currentIndex / (progressStages.length - 1)) * 100, 100)}%` 
            }}
          />
          <div className="relative flex justify-between">
            {progressStages.map((stage, index) => {
              const isCompleted = !isException && index < currentIndex;
              const isCurrent = !isException && index === currentIndex;
              const StageIcon = stage.icon;

              return (
                <div 
                  key={stage.key} 
                  className="flex flex-col items-center"
                  data-testid={`progress-stage-${stage.key}`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isCurrent
                        ? "bg-blue-500 border-blue-500 text-white ring-4 ring-blue-100"
                        : isException && index === 0
                        ? "bg-red-500 border-red-500 text-white"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <StageIcon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`mt-3 text-xs font-medium text-center max-w-[80px] ${
                      isCompleted
                        ? "text-emerald-600"
                        : isCurrent
                        ? "text-blue-600"
                        : "text-slate-400"
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Progress Tracker (Vertical) */}
      <div className="md:hidden">
        <div className="relative pl-8">
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-200" />
          <div 
            className={`absolute left-3 top-0 w-0.5 transition-all duration-500 ${
              isException ? "bg-red-500" : "bg-emerald-500"
            }`}
            style={{ 
              height: isException 
                ? "0%" 
                : `${Math.min((currentIndex / (progressStages.length - 1)) * 100, 100)}%` 
            }}
          />
          <div className="space-y-4">
            {progressStages.map((stage, index) => {
              const isCompleted = !isException && index < currentIndex;
              const isCurrent = !isException && index === currentIndex;
              const StageIcon = stage.icon;

              return (
                <div 
                  key={stage.key} 
                  className="flex items-center gap-4 relative"
                >
                  <div
                    className={`absolute -left-5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                      isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isCurrent
                        ? "bg-blue-500 border-blue-500 text-white"
                        : isException && index === 0
                        ? "bg-red-500 border-red-500 text-white"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <StageIcon className="w-3 h-3" />
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      isCompleted
                        ? "text-emerald-600"
                        : isCurrent
                        ? "text-blue-600"
                        : "text-slate-400"
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isException && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-sm flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">
            Exception: There's an issue with this shipment. Please contact support.
          </span>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, setTrackingForLogin, pendingTrackingNumber, consumePendingTracking, getAuthHeaders } = useAuth();

  // Check for pending tracking after authentication
  useEffect(() => {
    const fetchPendingTracking = async () => {
      if (isAuthenticated && pendingTrackingNumber) {
        const tracking = consumePendingTracking();
        if (tracking) {
          setTrackingNumber(tracking);
          await performTracking(tracking);
        }
      }
    };
    fetchPendingTracking();
  }, [isAuthenticated]);

  const performTracking = async (trackingNum) => {
    setIsLoading(true);
    setShipment(null);
    setNotFound(false);

    try {
      const response = await axios.get(`${API}/track/${trackingNum.trim().toUpperCase()}`, {
        headers: getAuthHeaders(),
      });
      setShipment(response.data);
      toast.success("Shipment found!");
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFound(true);
      } else if (error.response?.status === 401) {
        toast.error("Please log in to track shipments");
      } else {
        toast.error("An error occurred while tracking. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    
    if (!trackingNumber.trim()) {
      toast.error("Please enter a tracking number");
      return;
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      setTrackingForLogin(trackingNumber.trim().toUpperCase());
      toast.info("Please log in to track your shipment");
      navigate("/login");
      return;
    }

    // User is authenticated, perform tracking
    await performTracking(trackingNumber);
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

  const parseHistory = (historyString) => {
    if (!historyString) return [];
    return historyString.split('\n').filter(line => line.trim()).reverse();
  };

  const StatusIcon = shipment ? statusIcons[shipment.shipment_status] || Package : Package;
  const ShippingIcon = shipment ? shippingMethodIcons[shipment.shipping_method] || Truck : Truck;

  // Professional features for below tracking section
  const professionalFeatures = [
    {
      icon: Shield,
      title: "Secure Global Delivery",
      description: "End-to-end encryption and secure handling for all shipments worldwide.",
      color: "text-emerald-500",
      bgColor: "bg-emerald-50",
    },
    {
      icon: MapPin,
      title: "Real-Time Tracking",
      description: "Live updates and GPS tracking for complete visibility of your packages.",
      color: "text-blue-500",
      bgColor: "bg-blue-50",
    },
    {
      icon: Headphones,
      title: "24/7 Customer Support",
      description: "Round-the-clock assistance from our dedicated support team.",
      color: "text-emerald-500",
      bgColor: "bg-emerald-50",
    },
    {
      icon: Zap,
      title: "Fast & Reliable Shipping",
      description: "Express delivery options with guaranteed on-time arrival.",
      color: "text-blue-500",
      bgColor: "bg-blue-50",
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
                
                {/* Login hint for unauthenticated users */}
                {!isAuthenticated && (
                  <p className="mt-4 text-slate-400 text-sm flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" />
                    You'll need to log in to view tracking details
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Professional Features Section */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {professionalFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className="text-center p-6 rounded-sm hover:shadow-md transition-shadow duration-300"
                data-testid={`pro-feature-${index}`}
              >
                <div className={`w-14 h-14 ${feature.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <feature.icon className={`w-7 h-7 ${feature.color}`} />
                </div>
                <h3 className="font-heading font-bold text-lg text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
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
                    {/* Progress Tracker */}
                    <div className="mb-6 pb-6 border-b border-slate-100">
                      <h3 className="font-heading font-semibold text-primary mb-2 text-sm uppercase tracking-wide">
                        Shipment Progress
                      </h3>
                      <ShipmentProgressTracker status={shipment.shipment_status} />
                    </div>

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
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
                        <div className="space-y-4">
                          {parseHistory(shipment.shipment_history).map((entry, index) => (
                            <div
                              key={index}
                              className="relative pl-10"
                              data-testid={`history-entry-${index}`}
                            >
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

                {/* Live Shipment Route Map */}
                <Card data-testid="shipment-map-card">
                  <CardHeader>
                    <CardTitle className="font-heading text-xl flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-secondary" />
                      Live Shipment Route
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ShipmentMap shipment={shipment} />
                  </CardContent>
                </Card>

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

      {/* CTA Section */}
      <section className="py-16 md:py-20 bg-slate-50">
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
