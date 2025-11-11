import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getFoodListings, updateFoodStatus, getCurrentUser } from "../services/api";
import { toast } from "sonner";
import { MapPin, Clock, Package, User, Building2, CheckCircle2, TrendingUp, ListChecks } from "lucide-react";
import { Chatbot } from "../components/components/Chatbot";

export function NGODashboard() {
  const [listings, setListings] = useState([]);
  const [filter, setFilter] = useState('all'); // all, available, claimed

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

  const handleClaim = async (id) => {
    try {
      await updateFoodStatus(id, "claimed");
      toast.success("Food claimed successfully! Coordinate with the donor for pickup.");
      fetchListings();
    } catch (error) {
      toast.error("Failed to claim food. Please try again.");
    }
  };

  const handleComplete = async (id) => {
    try {
      await updateFoodStatus(id, "completed");
      toast.success("Donation marked as completed!");
      fetchListings();
    } catch (error) {
      toast.error("Failed to update status.");
    }
  };

  // Calculate NGO-specific stats
  const stats = {
    available: listings.filter(l => l.status === 'available').length,
    claimed: listings.filter(l => l.status === 'claimed').length,
    completed: listings.filter(l => l.status === 'completed').length,
    total: listings.length,
  };

  // Filter listings based on selected filter
  const filteredListings = listings.filter(listing => {
    if (filter === 'available') return listing.status === 'available';
    if (filter === 'claimed') return listing.status === 'claimed';
    return true;
  });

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
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">NGO Dashboard</h1>
        </div>
        <p className="text-muted-foreground">
          Claim and distribute food donations to communities in need
        </p>
      </div>

      {/* NGO Statistics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.available}</div>
            <p className="text-xs text-muted-foreground">Ready to claim</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Your Claims</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.claimed}</div>
            <p className="text-xs text-muted-foreground">Pending pickup</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">Successfully distributed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Platform-wide</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          All Listings
        </Button>
        <Button
          variant={filter === 'available' ? 'default' : 'outline'}
          onClick={() => setFilter('available')}
        >
          Available ({stats.available})
        </Button>
        <Button
          variant={filter === 'claimed' ? 'default' : 'outline'}
          onClick={() => setFilter('claimed')}
        >
          Claimed ({stats.claimed})
        </Button>
      </div>

      {/* Food Listings */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredListings.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Listings Found</h3>
            <p className="text-muted-foreground">
              {filter === 'available' 
                ? "No food donations available at the moment. Check back soon!" 
                : filter === 'claimed'
                ? "You haven't claimed any donations yet."
                : "No food listings on the platform yet."}
            </p>
          </div>
        ) : (
          filteredListings.map((listing) => (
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
                  <User className="h-4 w-4 mr-2" />
                  <span>By {listing.user?.name || "Anonymous"}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Package className="h-4 w-4 mr-2" />
                  <span>
                    {typeof listing.quantity === 'object' 
                      ? `${listing.quantity.value} ${listing.quantity.unit}`
                      : listing.quantity}
                  </span>
                </div>
                {listing.location && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span 
                      className="cursor-pointer text-blue-600 hover:underline"
                      onClick={() => {
                        if (typeof listing.location === 'object') {
                          window.open(`https://www.google.com/maps/search/?api=1&query=${listing.location.latitude},${listing.location.longitude}`, '_blank');
                        }
                      }}
                    >
                      {typeof listing.location === 'object' 
                        ? `${listing.location.latitude.toFixed(4)}, ${listing.location.longitude.toFixed(4)}`
                        : listing.location}
                    </span>
                  </div>
                )}
                {listing.pickupTime && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{listing.pickupTime}</span>
                  </div>
                )}
                {listing.status === "available" && (
                  <Button
                    className="w-full mt-4"
                    onClick={() => handleClaim(listing._id)}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Claim This Donation
                  </Button>
                )}
                {listing.status === "claimed" && (
                  <Button
                    className="w-full mt-4"
                    variant="outline"
                    onClick={() => handleComplete(listing._id)}
                  >
                    Mark as Completed
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Chatbot />
    </div>
  );
}
