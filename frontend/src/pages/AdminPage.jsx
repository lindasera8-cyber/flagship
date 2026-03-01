import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Package,
  Plus,
  List,
  Home,
  Truck,
  Edit,
  Trash2,
  Eye,
  Search,
  X,
  Plane,
  Ship,
  Globe,
  MapPin,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const STATUSES = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Exception"];
const SHIPPING_METHODS = ["Air", "Sea", "Road"];

const statusColors = {
  Pending: "bg-amber-100 text-amber-700",
  "In Transit": "bg-blue-100 text-blue-700",
  "Out for Delivery": "bg-indigo-100 text-indigo-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  Exception: "bg-red-100 text-red-700",
};

const shippingMethodIcons = {
  Air: Plane,
  Sea: Ship,
  Road: Truck,
};

// Sidebar Component
function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "All Shipments", href: "/admin", icon: List },
    { name: "Create Shipment", href: "/admin/create", icon: Plus },
  ];

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <aside className="admin-sidebar w-64 fixed left-0 top-0 h-full flex flex-col" data-testid="admin-sidebar">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-heading font-bold text-white text-lg block">FCX Admin</span>
            <span className="text-slate-400 text-xs">Shipment Manager</span>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-secondary/30 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate" data-testid="user-name">{user?.name}</p>
            <p className="text-slate-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            data-testid={`admin-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
            className={`flex items-center gap-3 px-4 py-3 rounded-sm font-medium transition-colors ${
              location.pathname === item.href
                ? "bg-secondary text-white"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors"
          data-testid="back-to-site"
        >
          <Home className="w-5 h-5" />
          Back to Site
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 transition-colors"
          data-testid="logout-btn"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

// Shipments List Component
function ShipmentsList() {
  const navigate = useNavigate();
  const { getAuthHeaders } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ open: false, shipment: null });

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/shipments`, {
        headers: getAuthHeaders(),
      });
      setShipments(response.data);
    } catch (error) {
      toast.error("Failed to fetch shipments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const handleDelete = async () => {
    if (!deleteDialog.shipment) return;
    try {
      await axios.delete(`${API}/shipments/${deleteDialog.shipment.id}`, {
        headers: getAuthHeaders(),
      });
      toast.success("Shipment deleted successfully");
      setDeleteDialog({ open: false, shipment: null });
      fetchShipments();
    } catch (error) {
      toast.error("Failed to delete shipment");
    }
  };

  const filteredShipments = shipments.filter(
    (s) =>
      s.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.receiver_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sender_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const ShippingIcon = ({ method }) => {
    const Icon = shippingMethodIcons[method] || Truck;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary">
          All Shipments
        </h1>
        <Button
          onClick={() => navigate("/admin/create")}
          className="bg-secondary hover:bg-secondary/90 text-white"
          data-testid="create-shipment-btn"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Shipment
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          type="text"
          placeholder="Search by tracking number, sender or receiver..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-12 pl-12 bg-white border-slate-200"
          data-testid="search-shipments"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="table-zebra">
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-heading font-bold">Tracking #</TableHead>
                  <TableHead className="font-heading font-bold">Sender</TableHead>
                  <TableHead className="font-heading font-bold">Receiver</TableHead>
                  <TableHead className="font-heading font-bold">Route</TableHead>
                  <TableHead className="font-heading font-bold">Method</TableHead>
                  <TableHead className="font-heading font-bold">Status</TableHead>
                  <TableHead className="font-heading font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading shipments...
                    </TableCell>
                  </TableRow>
                ) : filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                      No shipments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id} data-testid={`shipment-row-${shipment.id}`}>
                      <TableCell className="font-mono font-medium text-primary">
                        {shipment.tracking_number}
                      </TableCell>
                      <TableCell>{shipment.sender_name}</TableCell>
                      <TableCell>{shipment.receiver_name}</TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {shipment.origin_country} → {shipment.destination_country}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="flex items-center gap-1 w-fit">
                          <ShippingIcon method={shipment.shipping_method} />
                          {shipment.shipping_method}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-semibold ${
                            statusColors[shipment.shipment_status]
                          }`}
                        >
                          {shipment.shipment_status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/admin/view/${shipment.id}`)}
                            className="h-8 w-8 text-slate-600 hover:text-primary"
                            data-testid={`view-${shipment.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/admin/edit/${shipment.id}`)}
                            className="h-8 w-8 text-slate-600 hover:text-secondary"
                            data-testid={`edit-${shipment.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteDialog({ open: true, shipment })}
                            className="h-8 w-8 text-slate-600 hover:text-red-600"
                            data-testid={`delete-${shipment.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, shipment: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading">Delete Shipment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete shipment{" "}
              <span className="font-mono font-bold">{deleteDialog.shipment?.tracking_number}</span>? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, shipment: null })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} data-testid="confirm-delete">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Create/Edit Shipment Form Component
function ShipmentForm({ mode = "create" }) {
  const navigate = useNavigate();
  const { getAuthHeaders } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(mode === "edit");
  const [formData, setFormData] = useState({
    tracking_number: "",
    sender_name: "",
    receiver_name: "",
    receiver_address: "",
    origin_country: "",
    destination_country: "",
    current_location: "",
    shipment_status: "Pending",
    shipment_weight: "",
    shipping_method: "Air",
    estimated_delivery_date: "",
    shipment_history: "",
  });

  const shipmentId = window.location.pathname.split("/").pop();

  useEffect(() => {
    if (mode === "edit" && shipmentId) {
      const fetchShipment = async () => {
        try {
          setFetchingData(true);
          const response = await axios.get(`${API}/shipments/${shipmentId}`, {
            headers: getAuthHeaders(),
          });
          setFormData({
            tracking_number: response.data.tracking_number || "",
            sender_name: response.data.sender_name || "",
            receiver_name: response.data.receiver_name || "",
            receiver_address: response.data.receiver_address || "",
            origin_country: response.data.origin_country || "",
            destination_country: response.data.destination_country || "",
            current_location: response.data.current_location || "",
            shipment_status: response.data.shipment_status || "Pending",
            shipment_weight: response.data.shipment_weight?.toString() || "",
            shipping_method: response.data.shipping_method || "Air",
            estimated_delivery_date: response.data.estimated_delivery_date || "",
            shipment_history: response.data.shipment_history || "",
          });
        } catch (error) {
          toast.error("Failed to fetch shipment");
          navigate("/admin");
        } finally {
          setFetchingData(false);
        }
      };
      fetchShipment();
    }
  }, [mode, shipmentId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        shipment_weight: parseFloat(formData.shipment_weight) || 0,
      };

      // Remove tracking_number for create if empty (auto-generate)
      if (mode === "create" && !payload.tracking_number) {
        delete payload.tracking_number;
      }

      if (mode === "create") {
        await axios.post(`${API}/shipments`, payload, {
          headers: getAuthHeaders(),
        });
        toast.success("Shipment created successfully");
      } else {
        // Remove tracking_number from update (can't change)
        delete payload.tracking_number;
        await axios.put(`${API}/shipments/${shipmentId}`, payload, {
          headers: getAuthHeaders(),
        });
        toast.success("Shipment updated successfully");
      }
      navigate("/admin");
    } catch (error) {
      toast.error(error.response?.data?.detail || `Failed to ${mode} shipment`);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-500">Loading shipment data...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-6">
        {mode === "create" ? "Create New Shipment" : "Edit Shipment"}
      </h1>

      <form onSubmit={handleSubmit} data-testid="shipment-form">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Tracking & Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Tracking Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mode === "create" && (
                <div>
                  <Label htmlFor="tracking_number">Tracking Number (auto-generated if empty)</Label>
                  <Input
                    id="tracking_number"
                    name="tracking_number"
                    value={formData.tracking_number}
                    onChange={handleChange}
                    placeholder="Leave empty for auto-generation"
                    className="mt-1 font-mono"
                    data-testid="tracking-number-input"
                  />
                </div>
              )}
              {mode === "edit" && (
                <div>
                  <Label>Tracking Number</Label>
                  <p className="font-mono text-lg font-bold text-primary mt-1">{formData.tracking_number}</p>
                </div>
              )}
              <div>
                <Label htmlFor="sender_name">Sender Name *</Label>
                <Input
                  id="sender_name"
                  name="sender_name"
                  value={formData.sender_name}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="sender-name-input"
                />
              </div>
              <div>
                <Label htmlFor="origin_country">Origin Country *</Label>
                <Input
                  id="origin_country"
                  name="origin_country"
                  value={formData.origin_country}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="origin-country-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Receiver Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Receiver Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="receiver_name">Receiver Name *</Label>
                <Input
                  id="receiver_name"
                  name="receiver_name"
                  value={formData.receiver_name}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="receiver-name-input"
                />
              </div>
              <div>
                <Label htmlFor="receiver_address">Receiver Address *</Label>
                <Input
                  id="receiver_address"
                  name="receiver_address"
                  value={formData.receiver_address}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="receiver-address-input"
                />
              </div>
              <div>
                <Label htmlFor="destination_country">Destination Country *</Label>
                <Input
                  id="destination_country"
                  name="destination_country"
                  value={formData.destination_country}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="destination-country-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Shipment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="shipment_weight">Weight (kg) *</Label>
                <Input
                  id="shipment_weight"
                  name="shipment_weight"
                  type="number"
                  step="0.1"
                  value={formData.shipment_weight}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="shipment-weight-input"
                />
              </div>
              <div>
                <Label htmlFor="shipping_method">Shipping Method *</Label>
                <Select
                  value={formData.shipping_method}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, shipping_method: value }))}
                >
                  <SelectTrigger className="mt-1" data-testid="shipping-method-select">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIPPING_METHODS.map((method) => (
                      <SelectItem key={method} value={method}>
                        <span className="flex items-center gap-2">
                          {method === "Air" && <Plane className="w-4 h-4" />}
                          {method === "Sea" && <Ship className="w-4 h-4" />}
                          {method === "Road" && <Truck className="w-4 h-4" />}
                          {method}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="estimated_delivery_date">Estimated Delivery Date</Label>
                <Input
                  id="estimated_delivery_date"
                  name="estimated_delivery_date"
                  type="date"
                  value={formData.estimated_delivery_date}
                  onChange={handleChange}
                  className="mt-1"
                  data-testid="estimated-delivery-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Status & Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="shipment_status">Status *</Label>
                <Select
                  value={formData.shipment_status}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, shipment_status: value }))}
                >
                  <SelectTrigger className="mt-1" data-testid="status-select">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="current_location">Current Location</Label>
                <Input
                  id="current_location"
                  name="current_location"
                  value={formData.current_location}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder="e.g., London Distribution Center"
                  data-testid="current-location-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* History (Edit mode only) */}
          {mode === "edit" && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="font-heading text-lg">Shipment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="shipment_history">History Log</Label>
                  <Textarea
                    id="shipment_history"
                    name="shipment_history"
                    value={formData.shipment_history}
                    onChange={handleChange}
                    className="mt-1 font-mono text-sm h-40"
                    placeholder="History entries will appear here..."
                    data-testid="shipment-history-textarea"
                  />
                  <p className="text-slate-500 text-xs mt-2">
                    Format: [timestamp] Status - Location: Description
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin")}
            className="border-slate-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-secondary hover:bg-secondary/90 text-white"
            data-testid="submit-shipment"
          >
            {loading ? "Saving..." : mode === "create" ? "Create Shipment" : "Update Shipment"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// View Shipment Component
function ViewShipment() {
  const navigate = useNavigate();
  const { getAuthHeaders } = useAuth();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyDialog, setHistoryDialog] = useState(false);
  const [historyForm, setHistoryForm] = useState({
    status: "In Transit",
    location: "",
    description: "",
  });

  const shipmentId = window.location.pathname.split("/").pop();

  const fetchShipment = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/shipments/${shipmentId}`, {
        headers: getAuthHeaders(),
      });
      setShipment(response.data);
    } catch (error) {
      toast.error("Failed to fetch shipment");
      navigate("/admin");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipment();
  }, [shipmentId]);

  const handleAddHistory = async () => {
    try {
      await axios.post(
        `${API}/shipments/${shipmentId}/history?status=${encodeURIComponent(historyForm.status)}&location=${encodeURIComponent(historyForm.location)}&description=${encodeURIComponent(historyForm.description)}`,
        null,
        { headers: getAuthHeaders() }
      );
      toast.success("History entry added");
      setHistoryDialog(false);
      setHistoryForm({ status: "In Transit", location: "", description: "" });
      fetchShipment();
    } catch (error) {
      toast.error("Failed to add history entry");
    }
  };

  const ShippingIcon = shippingMethodIcons[shipment?.shipping_method] || Truck;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-500">Loading shipment...</p>
      </div>
    );
  }

  if (!shipment) {
    return null;
  }

  // Parse history string
  const historyEntries = shipment.shipment_history
    ? shipment.shipment_history.split('\n').filter(line => line.trim())
    : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary">
          Shipment Details
        </h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/admin/edit/${shipmentId}`)}
            className="border-slate-300"
            data-testid="edit-shipment-btn"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button
            onClick={() => setHistoryDialog(true)}
            className="bg-secondary hover:bg-secondary/90 text-white"
            data-testid="add-history-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Update
          </Button>
        </div>
      </div>

      {/* Tracking Number & Status */}
      <Card className="mb-6 border-l-4 border-l-secondary">
        <CardContent className="py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-slate-500 text-sm mb-1">Tracking Number</p>
              <p className="font-mono text-2xl font-bold text-primary" data-testid="admin-tracking-number">
                {shipment.tracking_number}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                <ShippingIcon className="w-4 h-4" />
                {shipment.shipping_method}
              </Badge>
              <span
                className={`inline-flex items-center px-4 py-2 rounded-sm text-sm font-semibold ${
                  statusColors[shipment.shipment_status]
                }`}
                data-testid="admin-shipment-status"
              >
                {shipment.shipment_status}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Sender</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{shipment.sender_name}</p>
            <p className="text-slate-600 flex items-center gap-2 mt-2">
              <Globe className="w-4 h-4" />
              {shipment.origin_country}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Receiver</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{shipment.receiver_name}</p>
            <p className="text-slate-600">{shipment.receiver_address}</p>
            <p className="text-slate-600 flex items-center gap-2 mt-2">
              <MapPin className="w-4 h-4" />
              {shipment.destination_country}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Shipment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="text-slate-500">Weight:</span> <span className="font-semibold">{shipment.shipment_weight} kg</span></p>
            <p><span className="text-slate-500">Method:</span> <span className="font-semibold">{shipment.shipping_method}</span></p>
            <p><span className="text-slate-500">Est. Delivery:</span> <span className="font-semibold">{shipment.estimated_delivery_date || "Not set"}</span></p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Current Location</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold text-lg">{shipment.current_location || "N/A"}</p>
            <p className="text-slate-500 text-sm mt-2">
              Last Updated: {new Date(shipment.last_updated).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Shipment History</CardTitle>
        </CardHeader>
        <CardContent>
          {historyEntries.length > 0 ? (
            <div className="space-y-3 font-mono text-sm">
              {[...historyEntries].reverse().map((entry, index) => (
                <div
                  key={index}
                  className="p-3 bg-slate-50 rounded-sm border-l-2 border-secondary"
                  data-testid={`admin-history-${index}`}
                >
                  {entry}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-4">No history available</p>
          )}
        </CardContent>
      </Card>

      {/* Add History Dialog */}
      <Dialog open={historyDialog} onOpenChange={setHistoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading">Add Tracking Update</DialogTitle>
            <DialogDescription>Add a new status update to this shipment's history.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Status</Label>
              <Select
                value={historyForm.status}
                onValueChange={(value) => setHistoryForm((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger className="mt-1" data-testid="history-status-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={historyForm.location}
                onChange={(e) => setHistoryForm((prev) => ({ ...prev, location: e.target.value }))}
                className="mt-1"
                placeholder="e.g., London Distribution Center"
                data-testid="history-location-input"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={historyForm.description}
                onChange={(e) => setHistoryForm((prev) => ({ ...prev, description: e.target.value }))}
                className="mt-1"
                placeholder="e.g., Package arrived at facility"
                data-testid="history-description-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddHistory}
              className="bg-secondary hover:bg-secondary/90 text-white"
              data-testid="submit-history"
            >
              Add Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main Admin Page Component
export default function AdminPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="ml-64 p-6 md:p-8" data-testid="admin-content">
        <Routes>
          <Route index element={<ShipmentsList />} />
          <Route path="create" element={<ShipmentForm mode="create" />} />
          <Route path="edit/:id" element={<ShipmentForm mode="edit" />} />
          <Route path="view/:id" element={<ViewShipment />} />
        </Routes>
      </main>
    </div>
  );
}
