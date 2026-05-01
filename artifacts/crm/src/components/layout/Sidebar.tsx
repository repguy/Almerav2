import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Tags,
  Layers,
  ShoppingCart,
  Users,
  Star,
  Ticket,
  Megaphone,
  BellRing,
  CreditCard,
  BarChart,
  Megaphone as AdsIcon,
  Send,
  Settings,
  LogOut
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package },
  { name: "Categories", href: "/products/categories", icon: Tags },
  { name: "Bundles", href: "/bundles", icon: Layers },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Reviews", href: "/reviews", icon: Star },
  { name: "Coupons", href: "/coupons", icon: Ticket },
  { name: "Campaigns", href: "/campaigns", icon: Megaphone },
  { name: "Announcements", href: "/announcements", icon: BellRing },
  { name: "Payment Settings", href: "/payment", icon: CreditCard },
  { name: "Analytics", href: "/analytics", icon: BarChart },
  { name: "Ad Platforms", href: "/ads", icon: AdsIcon },
  { name: "Blasts", href: "/blasts", icon: Send },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();
  const { logout } = useAuth();

  return (
    <div className="flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="flex h-14 items-center px-6 border-b border-sidebar-border bg-sidebar-accent/30">
        <span className="font-serif text-lg font-bold text-primary tracking-tight">KHAADI CRM</span>
      </div>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link key={item.name} href={item.href} className={cn(
                "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}>
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
      <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/30">
        <button
          onClick={logout}
          className="group flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5 text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );
}