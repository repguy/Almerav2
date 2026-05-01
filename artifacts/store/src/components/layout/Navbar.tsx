import { Link } from "wouter";
import { ShoppingCart, Heart, User, Search, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGetCart } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const { data: cart } = useGetCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartItemCount = cart?.items?.reduce((total, item) => total + (item.quantity || 0), 0) || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Link href="/" className="text-xl font-serif font-bold text-primary tracking-tight">
            Terracotta.
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/shop" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Shop</Link>
          <Link href="/sale" className="text-sm font-medium text-destructive hover:text-destructive/80 transition-colors">Sale</Link>
          <Link href="/bundles" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Bundles</Link>
          <Link href="/about" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">About</Link>
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="ghost" size="icon" className="text-foreground/80 hover:text-primary">
            <Search className="h-5 w-5" />
          </Button>
          
          <Link href="/wishlist" className="hidden sm:inline-flex">
            <Button variant="ghost" size="icon" className="text-foreground/80 hover:text-primary">
              <Heart className="h-5 w-5" />
            </Button>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/account">
                <Button variant="ghost" size="icon" className="text-foreground/80 hover:text-primary">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          ) : (
            <Link href="/login" className="hidden sm:inline-flex text-sm font-medium hover:text-primary">
              Log in
            </Link>
          )}

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative text-foreground/80 hover:text-primary">
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartItemCount}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background py-4 px-4 flex flex-col gap-4">
          <Link href="/shop" className="text-sm font-medium" onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>
          <Link href="/sale" className="text-sm font-medium text-destructive" onClick={() => setIsMobileMenuOpen(false)}>Sale</Link>
          <Link href="/bundles" className="text-sm font-medium" onClick={() => setIsMobileMenuOpen(false)}>Bundles</Link>
          <Link href="/about" className="text-sm font-medium" onClick={() => setIsMobileMenuOpen(false)}>About</Link>
          {!isAuthenticated && (
            <Link href="/login" className="text-sm font-medium" onClick={() => setIsMobileMenuOpen(false)}>Log in</Link>
          )}
          <Link href="/wishlist" className="text-sm font-medium flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
        </div>
      )}
    </header>
  );
}
