import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  Package,
  MapPin,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowLeft,
  User,
  Calendar,
  Scale,
  Plane,
  Ship,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const statusConfig = {
  Pending: {
    icon: Clock,
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    borderColor: "border-amber-500",
  },
  "In Transit": {
    icon: Truck,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-500",
  },
  "Out for Delivery": {
    icon: Package,
    color: "text-indigo-600",
    bgColor: "bg-indigo-100",
    borderColor: "border-indigo-500",
  },
  Delivered: {
    icon: CheckCircle2,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    borderColor: "border-emerald-500",
  },
  Exception: {
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-100",
    borderColor: "border-red-500",
  },
};

const shippingMethodIcons = {
  Air: Plane,
  Sea: Ship,
  Road: Truck,
};

// Simple map component using OpenStreetMap embed
function LocationMap({ location, originCountry, destinationCountry }) {
  const mapQuery = encodeURIComponent(location || destinationCountry || "London");
  
  return (
    <div className="w-full h-64 rounded-sm overflow-hidden border border-slate-200">
      <iframe
        title="Shipment Location Map"
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=-180,-90,180,90&layer=mapnik&marker=51.5,-0.1`}
        style={{ border: 0 }}
      />
      <div className="bg-slate-50 p-3 border-t border-slate-200">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-secondary" />
            <span className="font-medium">From:</span>
            <span className="text-slate-600">{originCountry}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-500" />
            <span className="font-medium">To:</span>
            <span className="text-slate-600">{destinationCountry}</span>
          </div>
        </div>
        {location && (
          <div className="flex items-center gap-2 mt-2 text-sm">
            <Truck className="w-4 h-4 text-blue-500" />
            <span className="font-medium">Current:</span>
            <span className="text-slate-600">{location}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Parse history string into array
function parseHistory(historyString) {
  if (!historyString) return [];
  
  const entries = historyString.split('\n').filter(line => line.trim());
  return entries.map(entry => {
    const match = entry.match(/\[([^\]]+)\]\s*([^-]+)\s*-\s*([^:]+):\s*(.*)/);
    if (match) {
      return {
        timestamp: match[1],
        status: match[2].trim(),
        location: match[3].trim(),
        description: match[4].trim(),
      };
    }
    return { timestamp: '', status: '', location: '', description: entry };
  });
}

export default function TrackingResultPage() {
  const { trackingNumber } = useParams();
  const navigate = useNavigate();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchShipment = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`${API}/track/${trackingNumber}`);
        setShipment(response.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError("Shipment not found. Please check your tracking number and try again.");
        } else {
          setError("An error occurred while fetching shipment data. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (trackingNumber) {
      fetchShipment();
    }
  }, [trackingNumber]);

  const getStatusConfig = (status) => {
    return statusConfig[status] || statusConfig.Pending;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-40 w-full mb-6" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-8 text-slate-600 hover:text-primary"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Track
          </Button>

          <Card className="border-red-200 bg-red-50">
            <CardContent className="py-12 text-center">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="font-heading text-2xl font-bold text-red-700 mb-2">
                Tracking Not Found
              </h2>
              <p className="text-red-600 mb-6" data-testid="error-message">{error}</p>
              <p className="text-slate-600 mb-4">
                Tracking Number: <span className="font-mono font-bold">{trackingNumber}</span>
              </p>
              <Button
                onClick={() => navigate("/")}
                className="bg-primary hover:bg-primary/90"
                data-testid="try-again-button"
              >
                Try Another Number
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const config = getStatusConfig(shipment.shipment_status);
  const StatusIcon = config.icon;
  const ShippingIcon = shippingMethodIcons[shipment.shipping_method] || Truck;
  const historyEntries = parseHistory(shipment.shipment_history);

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="tracking-result-page">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6 text-slate-600 hover:text-primary"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Track
        </Button>

        {/* Status Header Card */}
        <Card className={`mb-6 border-l-4 ${config.borderColor}`} data-testid="status-card">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-slate-500 text-sm mb-1">Tracking Number</p>
                <p className="font-mono text-2xl font-bold text-primary" data-testid="tracking-number-display">
                  {shipment.tracking_number}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                  <ShippingIcon className="w-4 h-4" />
                  {shipment.shipping_method}
                </Badge>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 ${config.bgColor} rounded-sm flex items-center justify-center`}>
                    <StatusIcon className={`w-6 h-6 ${config.color}`} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs uppercase tracking-wider">Status</p>
                    <p className={`font-heading font-bold text-lg ${config.color}`} data-testid="shipment-status">
                      {shipment.shipment_status}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Location & Delivery */}
            <div className="mt-6 pt-6 border-t border-slate-200 grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-5 h-5 text-secondary" />
                <span className="font-medium">Current Location:</span>
                <span data-testid="current-location">{shipment.current_location || "N/A"}</span>
              </div>
              {shipment.estimated_delivery_date && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="w-5 h-5 text-secondary" />
                  <span className="font-medium">Est. Delivery:</span>
                  <span data-testid="estimated-delivery">{shipment.estimated_delivery_date}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Map Visualization */}
        <Card className="mb-6" data-testid="map-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Shipment Route
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LocationMap 
              location={shipment.current_location}
              originCountry={shipment.origin_country}
              destinationCountry={shipment.destination_country}
            />
          </CardContent>
        </Card>

        {/* Details Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Sender Info */}
          <Card data-testid="sender-card">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Sender
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-semibold text-primary" data-testid="sender-name">{shipment.sender_name}</p>
                <p className="text-slate-600 text-sm flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  {shipment.origin_country}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Receiver Info */}
          <Card data-testid="receiver-card">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-secondary" />
                Receiver
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-semibold text-primary" data-testid="receiver-name">{shipment.receiver_name}</p>
                <p className="text-slate-600 text-sm">{shipment.receiver_address}</p>
                <p className="text-slate-600 text-sm flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  {shipment.destination_country}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Package Info */}
        <Card className="mb-6" data-testid="package-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Shipment Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <p className="text-slate-500 text-sm">Weight</p>
                <p className="font-medium text-primary flex items-center gap-1" data-testid="shipment-weight">
                  <Scale className="w-4 h-4" />
                  {shipment.shipment_weight} kg
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-sm">Shipping Method</p>
                <p className="font-medium text-primary flex items-center gap-1" data-testid="shipping-method">
                  <ShippingIcon className="w-4 h-4" />
                  {shipment.shipping_method}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-sm">Last Updated</p>
                <p className="font-medium text-primary" data-testid="last-updated">
                  {new Date(shipment.last_updated).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tracking History */}
        <Card data-testid="history-card">
          <CardHeader>
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Tracking History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyEntries.length > 0 ? (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[11px] top-6 bottom-6 w-0.5 bg-slate-200" />

                <div className="space-y-6">
                  {[...historyEntries].reverse().map((item, index) => {
                    const itemConfig = getStatusConfig(item.status);
                    const ItemIcon = itemConfig.icon;
                    return (
                      <div
                        key={index}
                        className="relative flex gap-4 animate-fadeInUp"
                        style={{ animationDelay: `${index * 100}ms` }}
                        data-testid={`history-item-${index}`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full ${itemConfig.bgColor} flex items-center justify-center z-10`}
                        >
                          <ItemIcon className={`w-3 h-3 ${itemConfig.color}`} />
                        </div>
                        <div className="flex-1 pb-2">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <p className={`font-semibold ${itemConfig.color}`}>{item.status}</p>
                            <p className="text-slate-400 text-sm font-mono">
                              {item.timestamp}
                            </p>
                          </div>
                          <p className="text-slate-600 text-sm mt-1">{item.description}</p>
                          <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {item.location}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-slate-500 text-center py-8">No tracking history available</p>
            )}
          </CardContent>
        </Card>

        {/* Help Section */}
        <div className="mt-8 text-center">
          <p className="text-slate-600 mb-3">Having issues with your shipment?</p>
          <Link to="/contact">
            <Button
              variant="outline"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-white"
              data-testid="contact-support-button"
            >
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
