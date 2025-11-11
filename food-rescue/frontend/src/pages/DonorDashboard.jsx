import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getFoodListings, createFoodListing, getCurrentUser } from "../services/api";
import { toast } from "sonner";
import { Plus, MapPin, Clock, Package, TrendingUp, CheckCircle2, XCircle, Calendar } from "lucide-react";
import { Chatbot } from "../components/components/Chatbot";
import LocationPicker from "../components/components/LocationPicker";
import PremiumCalendar from "../components/components/PremiumCalendar";

export function DonorDashboard() {
  const [listings, setListings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    quantity: { value: "", unit: "pieces" },
    category: "other",
    expiryDate: "",
    storageCondition: "room_temperature",
    urgency: "medium",
    location: null,
    pickupTime: "",
    pickupWindow: { start: "", end: "" }
  });

  const user = getCurrentUser();

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const data = await getFoodListings();
      setListings(data);
    } catch (error) {
      toast.error("Failed to load food listings");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "quantityValue") {
      setFormData({ ...formData, quantity: { ...formData.quantity, value } });
    } else if (name === "quantityUnit") {
      setFormData({ ...formData, quantity: { ...formData.quantity, unit: value } });
    } else if (name === "pickupWindowStart") {
      setFormData({ ...formData, pickupWindow: { ...formData.pickupWindow, start: value } });
    } else if (name === "pickupWindowEnd") {
      setFormData({ ...formData, pickupWindow: { ...formData.pickupWindow, end: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleLocationSelect = (locationData) => {
    setFormData({ ...formData, location: locationData });
  };

  const handleDateTimeSelect = (dateTime) => {
    setFormData({ ...formData, pickupTime: dateTime });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Validate required fields
    if (!formData.title || !formData.description || !formData.quantity.value || 
        !formData.category || !formData.expiryDate || !formData.location || 
        !formData.pickupTime) {
      toast.error("Please fill in all required fields");
      setIsLoading(false);
      return;
    }

    try {
      await createFoodListing(formData);
      toast.success("Food listing created successfully!");
      setFormData({
        title: "",
        description: "",
        quantity: { value: "", unit: "pieces" },
        category: "other",
        expiryDate: "",
        storageCondition: "room_temperature",
        urgency: "medium",
        location: null,
        pickupTime: "",
        pickupWindow: { start: "", end: "" }
      });
      setShowForm(false);
      fetchListings();
    } catch (error) {
      toast.error("Failed to create listing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter listings by current donor
  const myListings = listings.filter(listing => listing.user?._id === user?._id || listing.user?.email === user?.email);
  const myStats = {
    total: myListings.length,
    available: myListings.filter(l => l.status === 'available').length,
    claimed: myListings.filter(l => l.status === 'claimed').length,
    completed: myListings.filter(l => l.status === 'completed').length,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400";
      case "claimed":
        return "text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-400";
      case "completed":
        return "text-gray-600 bg-gray-50 dark:bg-gray-950 dark:text-gray-400";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Donor Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your food donations and make a difference
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          New Listing
        </Button>
      </div>

      {/* Donor Statistics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myStats.total}</div>
            <p className="text-xs text-muted-foreground">All-time listings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{myStats.available}</div>
            <p className="text-xs text-muted-foreground">Ready for pickup</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Claimed</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{myStats.claimed}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{myStats.completed}</div>
            <p className="text-xs text-muted-foreground">Successfully donated</p>
          </CardContent>
        </Card>
      </div>

      {/* Create Listing Form */}
      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Food Listing</CardTitle>
            <CardDescription>Share your surplus food with those who need it</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Food Details */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g., Fresh Vegetable Salad"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md bg-background"
                    required
                  >
                    <option value="cooked">Cooked Food</option>
                    <option value="dairy">Dairy Products</option>
                    <option value="bakery">Bakery Items</option>
                    <option value="raw">Raw Ingredients</option>
                    <option value="packaged">Packaged Food</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Describe the food items"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantityValue">Quantity *</Label>
                  <Input
                    id="quantityValue"
                    name="quantityValue"
                    type="number"
                    placeholder="e.g., 10"
                    value={formData.quantity.value}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantityUnit">Unit *</Label>
                  <select
                    id="quantityUnit"
                    name="quantityUnit"
                    value={formData.quantity.unit}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md bg-background"
                    required
                  >
                    <option value="pieces">Pieces</option>
                    <option value="kg">Kilograms</option>
                    <option value="servings">Servings</option>
                    <option value="liters">Liters</option>
                    <option value="boxes">Boxes</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date *</Label>
                  <Input
                    id="expiryDate"
                    name="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storageCondition">Storage Condition</Label>
                  <select
                    id="storageCondition"
                    name="storageCondition"
                    value={formData.storageCondition}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md bg-background"
                  >
                    <option value="refrigerated">Refrigerated</option>
                    <option value="frozen">Frozen</option>
                    <option value="room_temperature">Room Temperature</option>
                    <option value="hot">Hot</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="urgency">Urgency Level</Label>
                  <select
                    id="urgency"
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md bg-background"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              {/* Location Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Location Information</h3>
                </div>
                
                <LocationPicker 
                  onLocationSelect={handleLocationSelect} 
                  location={formData.location}
                />
              </div>

              {/* Date & Time Selection */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Pickup Date & Time</h3>
                </div>
                
                <PremiumCalendar 
                  onDateTimeSelect={handleDateTimeSelect} 
                  selectedDateTime={formData.pickupTime}
                />
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pickupWindowStart">Pickup Window Start</Label>
                    <Input
                      id="pickupWindowStart"
                      name="pickupWindowStart"
                      type="time"
                      value={formData.pickupWindow.start}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pickupWindowEnd">Pickup Window End</Label>
                    <Input
                      id="pickupWindowEnd"
                      name="pickupWindowEnd"
                      type="time"
                      value={formData.pickupWindow.end}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                
                {/* <div className="p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg border border-emerald-100">
                  <p className="text-emerald-800 font-medium">
                  </p>
                </div> */}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={isLoading || !formData.location}>
                  {isLoading ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                      Creating...
                    </>
                  ) : (
                    "Create Listing"
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* My Listings */}
      <Card>
        <CardHeader>
          <CardTitle>My Donations</CardTitle>
          <CardDescription>Track your food donation listings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myListings.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Donations Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first listing to start sharing surplus food
                </p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Listing
                </Button>
              </div>
            ) : (
              myListings.map((listing) => (
                <Card key={listing._id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{listing.title}</CardTitle>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                          listing.status
                        )}`}
                      >
                        {listing.status}
                      </span>
                    </div>
                    <CardDescription>{listing.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Package className="h-4 w-4 mr-2" />
                      <span>
                        {typeof listing.quantity === 'object' 
                          ? `${listing.quantity.value} ${listing.quantity.unit}`
                          : listing.quantity}
                      </span>
                    </div>
                    {listing.location && listing.location.latitude && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>
                          {listing.location.latitude.toFixed(4)}, {listing.location.longitude.toFixed(4)}
                        </span>
                      </div>
                    )}
                    {listing.pickupTime && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>{new Date(listing.pickupTime).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="pt-2 text-xs text-muted-foreground">
                      Created {new Date(listing.createdAt).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Motivational Banner */}
      <div className="mt-8 p-6 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl text-white text-center">
        <h3 className="text-xl font-bold mb-2">Rescue Food. Feed Hope. Build Tomorrow.</h3>
        <p>Every meal picked up at the right time becomes a story saved.</p>
      </div>

      <Chatbot />
    </div>
  );
}