import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Country coordinates database
const countryCoordinates = {
  "USA": { lat: 39.8283, lng: -98.5795, name: "United States" },
  "United States": { lat: 39.8283, lng: -98.5795, name: "United States" },
  "UK": { lat: 51.5074, lng: -0.1278, name: "United Kingdom" },
  "United Kingdom": { lat: 51.5074, lng: -0.1278, name: "United Kingdom" },
  "Germany": { lat: 51.1657, lng: 10.4515, name: "Germany" },
  "France": { lat: 46.2276, lng: 2.2137, name: "France" },
  "Spain": { lat: 40.4168, lng: -3.7038, name: "Spain" },
  "Portugal": { lat: 39.3999, lng: -8.2245, name: "Portugal" },
  "Italy": { lat: 41.8719, lng: 12.5674, name: "Italy" },
  "Netherlands": { lat: 52.1326, lng: 5.2913, name: "Netherlands" },
  "Belgium": { lat: 50.5039, lng: 4.4699, name: "Belgium" },
  "Switzerland": { lat: 46.8182, lng: 8.2275, name: "Switzerland" },
  "Austria": { lat: 47.5162, lng: 14.5501, name: "Austria" },
  "Poland": { lat: 51.9194, lng: 19.1451, name: "Poland" },
  "China": { lat: 35.8617, lng: 104.1954, name: "China" },
  "Japan": { lat: 36.2048, lng: 138.2529, name: "Japan" },
  "India": { lat: 20.5937, lng: 78.9629, name: "India" },
  "Australia": { lat: -25.2744, lng: 133.7751, name: "Australia" },
  "Canada": { lat: 56.1304, lng: -106.3468, name: "Canada" },
  "Mexico": { lat: 23.6345, lng: -102.5528, name: "Mexico" },
  "Brazil": { lat: -14.235, lng: -51.9253, name: "Brazil" },
  "Argentina": { lat: -38.4161, lng: -63.6167, name: "Argentina" },
  "South Africa": { lat: -30.5595, lng: 22.9375, name: "South Africa" },
  "Russia": { lat: 61.524, lng: 105.3188, name: "Russia" },
  "UAE": { lat: 23.4241, lng: 53.8478, name: "United Arab Emirates" },
  "Saudi Arabia": { lat: 23.8859, lng: 45.0792, name: "Saudi Arabia" },
  "Singapore": { lat: 1.3521, lng: 103.8198, name: "Singapore" },
  "Hong Kong": { lat: 22.3193, lng: 114.1694, name: "Hong Kong" },
  "South Korea": { lat: 35.9078, lng: 127.7669, name: "South Korea" },
  "Turkey": { lat: 38.9637, lng: 35.2433, name: "Turkey" },
  "Egypt": { lat: 26.8206, lng: 30.8025, name: "Egypt" },
  "Nigeria": { lat: 9.082, lng: 8.6753, name: "Nigeria" },
  "Kenya": { lat: -0.0236, lng: 37.9062, name: "Kenya" },
  "New Zealand": { lat: -40.9006, lng: 174.886, name: "New Zealand" },
  "Ireland": { lat: 53.1424, lng: -7.6921, name: "Ireland" },
  "Sweden": { lat: 60.1282, lng: 18.6435, name: "Sweden" },
  "Norway": { lat: 60.472, lng: 8.4689, name: "Norway" },
  "Denmark": { lat: 56.2639, lng: 9.5018, name: "Denmark" },
  "Finland": { lat: 61.9241, lng: 25.7482, name: "Finland" },
  "Greece": { lat: 39.0742, lng: 21.8243, name: "Greece" },
  // City coordinates
  "London": { lat: 51.5074, lng: -0.1278, name: "London, UK" },
  "London, UK": { lat: 51.5074, lng: -0.1278, name: "London, UK" },
  "New York": { lat: 40.7128, lng: -74.006, name: "New York, USA" },
  "Los Angeles": { lat: 34.0522, lng: -118.2437, name: "Los Angeles, USA" },
  "Paris": { lat: 48.8566, lng: 2.3522, name: "Paris, France" },
  "Berlin": { lat: 52.52, lng: 13.405, name: "Berlin, Germany" },
  "Frankfurt": { lat: 50.1109, lng: 8.6821, name: "Frankfurt, Germany" },
  "Frankfurt Hub": { lat: 50.1109, lng: 8.6821, name: "Frankfurt Hub, Germany" },
  "Madrid": { lat: 40.4168, lng: -3.7038, name: "Madrid, Spain" },
  "Lisbon": { lat: 38.7223, lng: -9.1393, name: "Lisbon, Portugal" },
  "Amsterdam": { lat: 52.3676, lng: 4.9041, name: "Amsterdam, Netherlands" },
  "Tokyo": { lat: 35.6762, lng: 139.6503, name: "Tokyo, Japan" },
  "Sydney": { lat: -33.8688, lng: 151.2093, name: "Sydney, Australia" },
  "Dubai": { lat: 25.2048, lng: 55.2708, name: "Dubai, UAE" },
  "Singapore City": { lat: 1.3521, lng: 103.8198, name: "Singapore" },
  "Toronto": { lat: 43.6532, lng: -79.3832, name: "Toronto, Canada" },
  "Chicago": { lat: 41.8781, lng: -87.6298, name: "Chicago, USA" },
  "Miami": { lat: 25.7617, lng: -80.1918, name: "Miami, USA" },
  "Processing": { lat: 51.5074, lng: -0.1278, name: "Processing Center" },
};

// Get coordinates for a location
const getCoordinates = (location) => {
  if (!location) return null;
  
  // Try exact match first
  if (countryCoordinates[location]) {
    return countryCoordinates[location];
  }
  
  // Try case-insensitive match
  const lowerLocation = location.toLowerCase();
  for (const [key, value] of Object.entries(countryCoordinates)) {
    if (key.toLowerCase() === lowerLocation) {
      return value;
    }
  }
  
  // Try partial match
  for (const [key, value] of Object.entries(countryCoordinates)) {
    if (lowerLocation.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerLocation)) {
      return value;
    }
  }
  
  return null;
};

// Custom marker icons
const createIcon = (color) => {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width: 32px;
      height: 32px;
      background: ${color};
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        transform: rotate(45deg);
        color: white;
        font-weight: bold;
        font-size: 12px;
      "></div>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const originIcon = createIcon("#10b981"); // Green
const destinationIcon = createIcon("#3b82f6"); // Blue
const currentIcon = createIcon("#ef4444"); // Red for current location

// Component to fit bounds
function FitBounds({ positions }) {
  const map = useMap();
  
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [positions, map]);
  
  return null;
}

export default function ShipmentMap({ shipment }) {
  const { origin, destination, current, positions, routeCompleted, routeRemaining } = useMemo(() => {
    const originCoords = getCoordinates(shipment.origin_country);
    const destCoords = getCoordinates(shipment.destination_country);
    const currentCoords = getCoordinates(shipment.current_location);
    
    const positions = [];
    if (originCoords) positions.push([originCoords.lat, originCoords.lng]);
    if (currentCoords && (currentCoords.lat !== originCoords?.lat || currentCoords.lng !== originCoords?.lng)) {
      positions.push([currentCoords.lat, currentCoords.lng]);
    }
    if (destCoords) positions.push([destCoords.lat, destCoords.lng]);
    
    // Calculate route segments
    let routeCompleted = [];
    let routeRemaining = [];
    
    if (originCoords && destCoords) {
      if (currentCoords) {
        // Completed route: origin to current
        routeCompleted = [[originCoords.lat, originCoords.lng], [currentCoords.lat, currentCoords.lng]];
        // Remaining route: current to destination
        if (shipment.shipment_status !== "Delivered") {
          routeRemaining = [[currentCoords.lat, currentCoords.lng], [destCoords.lat, destCoords.lng]];
        } else {
          // If delivered, entire route is complete
          routeCompleted = [[originCoords.lat, originCoords.lng], [destCoords.lat, destCoords.lng]];
        }
      } else {
        // No current location, show entire route as remaining
        routeRemaining = [[originCoords.lat, originCoords.lng], [destCoords.lat, destCoords.lng]];
      }
    }
    
    return {
      origin: originCoords,
      destination: destCoords,
      current: currentCoords,
      positions,
      routeCompleted,
      routeRemaining,
    };
  }, [shipment]);

  if (!origin && !destination) {
    return (
      <div className="bg-slate-100 rounded-sm p-8 text-center">
        <MapPin className="w-12 h-12 text-slate-400 mx-auto mb-2" />
        <p className="text-slate-500">Map location data unavailable</p>
      </div>
    );
  }

  const center = current || origin || destination;

  return (
    <div className="space-y-4" data-testid="shipment-map">
      {/* Current Location Display */}
      <div className="flex items-center gap-2 text-primary">
        <MapPin className="w-5 h-5 text-secondary" />
        <span className="font-medium">
          Current Location: <span className="text-secondary">{shipment.current_location || "Processing"}</span>
        </span>
      </div>
      
      {/* Map Container */}
      <div className="rounded-sm overflow-hidden border border-slate-200 shadow-sm">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={4}
          style={{ height: "400px", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Fit bounds to show all markers */}
          {positions.length > 1 && <FitBounds positions={positions} />}
          
          {/* Completed route (green) */}
          {routeCompleted.length > 1 && (
            <Polyline
              positions={routeCompleted}
              pathOptions={{ 
                color: "#10b981", 
                weight: 4,
                opacity: 0.8,
                dashArray: null
              }}
            />
          )}
          
          {/* Remaining route (blue dashed) */}
          {routeRemaining.length > 1 && (
            <Polyline
              positions={routeRemaining}
              pathOptions={{ 
                color: "#3b82f6", 
                weight: 4,
                opacity: 0.6,
                dashArray: "10, 10"
              }}
            />
          )}
          
          {/* Origin Marker */}
          {origin && (
            <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
              <Popup>
                <div className="text-center">
                  <strong className="text-emerald-600">Origin</strong>
                  <br />
                  {origin.name || shipment.origin_country}
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Current Location Marker */}
          {current && shipment.shipment_status !== "Delivered" && (
            <Marker position={[current.lat, current.lng]} icon={currentIcon}>
              <Popup>
                <div className="text-center">
                  <strong className="text-red-600">Current Location</strong>
                  <br />
                  {current.name || shipment.current_location}
                  <br />
                  <span className="text-xs text-slate-500">Status: {shipment.shipment_status}</span>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Destination Marker */}
          {destination && (
            <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
              <Popup>
                <div className="text-center">
                  <strong className="text-blue-600">Destination</strong>
                  <br />
                  {destination.name || shipment.destination_country}
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
      
      {/* Live Shipment Route Label */}
      <div className="flex items-center justify-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-emerald-500 rounded"></div>
          <span className="text-slate-600">Completed Route</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-blue-500 rounded" style={{ backgroundImage: "repeating-linear-gradient(90deg, #3b82f6, #3b82f6 4px, transparent 4px, transparent 8px)" }}></div>
          <span className="text-slate-600">Remaining Route</span>
        </div>
      </div>
      
      <p className="text-center text-primary font-heading font-semibold text-lg">
        Live Shipment Route
      </p>
    </div>
  );
}
