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
  ChevronRight,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const STATUSES = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Exception"];

const statusColors = {
  Pending: "bg-amber-100 text-amber-700",
  "In Transit": "bg-blue-100 text-blue-700",
  "Out for Delivery": "bg-indigo-100 text-indigo-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  Exception: "bg-red-100 text-red-700",
};

// Sidebar Component
function AdminSidebar() {
  const location = useLocation();

  const navItems = [
    { name: "All Shipments", href: "/admin", icon: List },
    { name: "Create Shipment", href: "/admin/create", icon: Plus },
  ];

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

      {/* Back to Site */}
      <div className="p-4 border-t border-white/10">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors"
          data-testid="back-to-site"
        >
          <Home className="w-5 h-5" />
          Back to Site
        </Link>
      </div>
    </aside>
  );
}

// Shipments List Component
function ShipmentsList() {
  const navigate = useNavigate();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ open: false, shipment: null });

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/shipments`);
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
      await axios.delete(`${API}/shipments/${deleteDialog.shipment.id}`);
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
      s.recipient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sender_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          placeholder="Search by tracking number, sender or recipient..."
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
                  <TableHead className="font-heading font-bold">Recipient</TableHead>
                  <TableHead className="font-heading font-bold">Status</TableHead>
                  <TableHead className="font-heading font-bold">Location</TableHead>
                  <TableHead className="font-heading font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Loading shipments...
                    </TableCell>
                  </TableRow>
                ) : filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-slate-500">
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
                      <TableCell>{shipment.recipient_name}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-semibold ${
                            statusColors[shipment.status]
                          }`}
                        >
                          {shipment.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-slate-600">{shipment.current_location}</TableCell>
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
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(mode === "edit");
  const [formData, setFormData] = useState({
    sender_name: "",
    sender_address: "",
    sender_city: "",
    sender_country: "",
    recipient_name: "",
    recipient_address: "",
    recipient_city: "",
    recipient_country: "",
    package_weight: "",
    package_description: "",
    status: "Pending",
    current_location: "",
    estimated_delivery: "",
  });

  const shipmentId = window.location.pathname.split("/").pop();

  useEffect(() => {
    if (mode === "edit" && shipmentId) {
      const fetchShipment = async () => {
        try {
          setFetchingData(true);
          const response = await axios.get(`${API}/shipments/${shipmentId}`);
          setFormData({
            sender_name: response.data.sender_name || "",
            sender_address: response.data.sender_address || "",
            sender_city: response.data.sender_city || "",
            sender_country: response.data.sender_country || "",
            recipient_name: response.data.recipient_name || "",
            recipient_address: response.data.recipient_address || "",
            recipient_city: response.data.recipient_city || "",
            recipient_country: response.data.recipient_country || "",
            package_weight: response.data.package_weight?.toString() || "",
            package_description: response.data.package_description || "",
            status: response.data.status || "Pending",
            current_location: response.data.current_location || "",
            estimated_delivery: response.data.estimated_delivery || "",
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
        package_weight: parseFloat(formData.package_weight) || 0,
      };

      if (mode === "create") {
        await axios.post(`${API}/shipments`, payload);
        toast.success("Shipment created successfully");
      } else {
        await axios.put(`${API}/shipments/${shipmentId}`, payload);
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
          {/* Sender Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Sender Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
                <Label htmlFor="sender_address">Address *</Label>
                <Input
                  id="sender_address"
                  name="sender_address"
                  value={formData.sender_address}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="sender-address-input"
                />
              </div>
              <div>
                <Label htmlFor="sender_city">City *</Label>
                <Input
                  id="sender_city"
                  name="sender_city"
                  value={formData.sender_city}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="sender-city-input"
                />
              </div>
              <div>
                <Label htmlFor="sender_country">Country *</Label>
                <Input
                  id="sender_country"
                  name="sender_country"
                  value={formData.sender_country}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="sender-country-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Recipient Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Recipient Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="recipient_name">Recipient Name *</Label>
                <Input
                  id="recipient_name"
                  name="recipient_name"
                  value={formData.recipient_name}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="recipient-name-input"
                />
              </div>
              <div>
                <Label htmlFor="recipient_address">Address *</Label>
                <Input
                  id="recipient_address"
                  name="recipient_address"
                  value={formData.recipient_address}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="recipient-address-input"
                />
              </div>
              <div>
                <Label htmlFor="recipient_city">City *</Label>
                <Input
                  id="recipient_city"
                  name="recipient_city"
                  value={formData.recipient_city}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="recipient-city-input"
                />
              </div>
              <div>
                <Label htmlFor="recipient_country">Country *</Label>
                <Input
                  id="recipient_country"
                  name="recipient_country"
                  value={formData.recipient_country}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="recipient-country-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Package Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Package Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="package_description">Description *</Label>
                <Input
                  id="package_description"
                  name="package_description"
                  value={formData.package_description}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="package-description-input"
                />
              </div>
              <div>
                <Label htmlFor="package_weight">Weight (kg) *</Label>
                <Input
                  id="package_weight"
                  name="package_weight"
                  type="number"
                  step="0.1"
                  value={formData.package_weight}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  data-testid="package-weight-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-lg">Shipment Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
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
                  data-testid="current-location-input"
                />
              </div>
              <div>
                <Label htmlFor="estimated_delivery">Estimated Delivery</Label>
                <Input
                  id="estimated_delivery"
                  name="estimated_delivery"
                  value={formData.estimated_delivery}
                  onChange={handleChange}
                  placeholder="e.g., Dec 25, 2025"
                  className="mt-1"
                  data-testid="estimated-delivery-input"
                />
              </div>
            </CardContent>
          </Card>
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
      const response = await axios.get(`${API}/shipments/${shipmentId}`);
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
      await axios.post(`${API}/shipments/${shipmentId}/history`, historyForm);
      toast.success("History item added");
      setHistoryDialog(false);
      setHistoryForm({ status: "In Transit", location: "", description: "" });
      fetchShipment();
    } catch (error) {
      toast.error("Failed to add history item");
    }
  };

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
            <div>
              <span
                className={`inline-flex items-center px-4 py-2 rounded-sm text-sm font-semibold ${
                  statusColors[shipment.status]
                }`}
                data-testid="admin-shipment-status"
              >
                {shipment.status}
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
            <p className="text-slate-600">{shipment.sender_address}</p>
            <p className="text-slate-600">
              {shipment.sender_city}, {shipment.sender_country}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Recipient</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{shipment.recipient_name}</p>
            <p className="text-slate-600">{shipment.recipient_address}</p>
            <p className="text-slate-600">
              {shipment.recipient_city}, {shipment.recipient_country}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Package</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{shipment.package_description}</p>
            <p className="text-slate-600">{shipment.package_weight} kg</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Location & Delivery</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{shipment.current_location || "N/A"}</p>
            <p className="text-slate-600">
              Est. Delivery: {shipment.estimated_delivery || "Not set"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Tracking History</CardTitle>
        </CardHeader>
        <CardContent>
          {shipment.history && shipment.history.length > 0 ? (
            <div className="space-y-4">
              {[...shipment.history].reverse().map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 bg-slate-50 rounded-sm"
                  data-testid={`admin-history-${index}`}
                >
                  <div
                    className={`px-2 py-1 rounded-sm text-xs font-semibold ${statusColors[item.status]}`}
                  >
                    {item.status}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-primary">{item.description}</p>
                    <p className="text-slate-500 text-sm">{item.location}</p>
                  </div>
                  <p className="text-slate-400 text-sm font-mono">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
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
