import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateMe, useLogout } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { User, Package, Heart, LogOut } from "lucide-react";

export default function Account() {
  const { user, isAuthenticated, updateUser, logout: authLogout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    street: user?.addresses?.[0]?.street || "",
    city: user?.addresses?.[0]?.city || "",
    province: user?.addresses?.[0]?.province || "",
    postalCode: user?.addresses?.[0]?.postalCode || "",
  });

  const { mutate: updateProfile, isPending } = useUpdateMe({
    mutation: {
      onSuccess: (data) => {
        updateUser(data);
        toast({ title: "Profile updated successfully" });
      },
      onError: (err) => {
        toast({ title: "Failed to update profile", description: err.message, variant: "destructive" });
      }
    }
  });

  const { mutate: logoutApi } = useLogout({
    mutation: {
      onSuccess: () => {
        authLogout();
        toast({ title: "Logged out successfully" });
        setLocation("/");
      }
    }
  });

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      data: {
        name: formData.name,
        phone: formData.phone,
        addresses: [{
          label: "Home",
          street: formData.street,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode,
          isDefault: true
        }]
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="font-serif text-3xl font-bold mb-8">My Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1 space-y-2">
          <div className="bg-card border rounded-lg p-4 mb-4">
            <p className="font-bold">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          
          <Link href="/account">
            <Button variant="secondary" className="w-full justify-start mb-2">
              <User className="mr-2 h-4 w-4" /> Profile Details
            </Button>
          </Link>
          <Link href="/orders">
            <Button variant="ghost" className="w-full justify-start mb-2">
              <Package className="mr-2 h-4 w-4" /> My Orders
            </Button>
          </Link>
          <Link href="/wishlist">
            <Button variant="ghost" className="w-full justify-start mb-2">
              <Heart className="mr-2 h-4 w-4" /> Wishlist
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => logoutApi()}
          >
            <LogOut className="mr-2 h-4 w-4" /> Log out
          </Button>
        </div>

        {/* Main Content */}
        <div className="md:col-span-3">
          <div className="bg-card border rounded-lg p-6 md:p-8">
            <h2 className="text-xl font-bold mb-6">Profile Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" value={user?.email || ""} disabled />
                  <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
                </div>
              </div>

              <h3 className="text-lg font-bold mt-8 mb-4">Default Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="street">Street Address</Label>
                  <Input id="street" name="street" value={formData.street} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="province">Province / State</Label>
                  <Input id="province" name="province" value={formData.province} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input id="postalCode" name="postalCode" value={formData.postalCode} onChange={handleChange} />
                </div>
              </div>

              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
