import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getAdminStats, getAIInsights, getAllUsers, getFoodListings } from "../services/api";
import { toast } from "sonner";
import { 
  Users, Package, TrendingUp, Download, FileText, 
  UserCheck, Building2, Heart, Loader2, Sparkles,
  BarChart3, PieChart, Truck
} from "lucide-react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [insights, setInsights] = useState("");
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      const [statsData, usersData, listingsData] = await Promise.all([
        getAdminStats(),
        getAllUsers(),
        getFoodListings(),
      ]);
      
      setStats(statsData);
      setUsers(usersData);
      setListings(listingsData);
    } catch (error) {
      toast.error("Failed to load dashboard data");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInsights = async () => {
    try {
      setIsLoadingInsights(true);
      const data = await getAIInsights();
      setInsights(data.insights);
      if (data.message) {
        toast.info(data.message);
      } else {
        toast.success("AI insights generated!");
      }
    } catch (error) {
      toast.error("Failed to generate insights");
      console.error(error);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text("Food Rescue Admin Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);

    // Statistics
    doc.setFontSize(14);
    doc.text("Platform Statistics", 14, 40);
    
    const statsData = [
      ['Metric', 'Value'],
      ['Total Users', stats?.users.total || 0],
      ['Donors', stats?.users.donors || 0],
      ['NGOs', stats?.users.ngos || 0],
      ['Volunteers', stats?.users.volunteers || 0],
      ['Total Listings', stats?.listings.total || 0],
      ['Available', stats?.listings.available || 0],
      ['Claimed', stats?.listings.claimed || 0],
      ['Completed', stats?.listings.completed || 0],
      ['Meals Saved', stats?.impact.mealsSaved || 0],
      ['Waste Prevented (kg)', stats?.impact.wastePrevented || 0],
    ];

    autoTable(doc, {
      startY: 45,
      head: [statsData[0]],
      body: statsData.slice(1),
    });

    // Save
    doc.save('food-rescue-report.pdf');
    toast.success("PDF report downloaded!");
  };

  const exportToCSV = () => {
    const csvData = [
      ['User Name', 'Email', 'Role', 'Joined Date'],
      ...users.map(u => [u.name, u.email, u.role, new Date(u.createdAt).toLocaleDateString()])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'food-rescue-users.csv';
    a.click();
    toast.success("CSV file downloaded!");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage the Food Rescue platform
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/admin/priority')}>
            <Truck className="h-4 w-4 mr-2" />
            Priority Dashboard
          </Button>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={exportToPDF}>
            <FileText className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* User Statistics Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.users.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.users.recentSignups || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Donors</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats?.users.donors || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Active food providers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">NGOs</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.users.ngos || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Registered organizations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Volunteers</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {stats?.users.volunteers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Individual helpers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Listings and Impact Statistics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.listings.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.listings.recent || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats?.listings.available || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready for claiming
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Meals Saved</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {stats?.impact.mealsSaved || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Estimated meals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Waste Prevented</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-600">
              {stats?.impact.wastePrevented || 0} kg
            </div>
            <p className="text-xs text-muted-foreground">
              Food waste saved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights Section */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI-Powered Insights
              </CardTitle>
              <CardDescription>
                Get intelligent analysis of platform performance
              </CardDescription>
            </div>
            <Button onClick={fetchInsights} disabled={isLoadingInsights}>
              {isLoadingInsights ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Insights
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {insights ? (
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm text-foreground bg-muted/50 p-4 rounded-lg">
                {insights}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Click "Generate Insights" to get AI-powered analytics
            </p>
          )}
        </CardContent>
      </Card>

      {/* User Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Breakdown by Role</CardTitle>
          <CardDescription>
            Overview of all registered users on the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Role</th>
                  <th className="text-left py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4">{user.name}</td>
                    <td className="py-3 px-4">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${user.role === 'donor' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : ''}
                        ${user.role === 'ngo' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : ''}
                        ${user.role === 'volunteer' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : ''}
                        ${user.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : ''}
                      `}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
