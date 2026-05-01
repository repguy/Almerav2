import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-12 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4">Terracotta.</h3>
            <p className="text-sm text-background/80 mb-4">
              Stylish, affordable fashion delivered with a personal touch. Your online boutique for earthy, warm aesthetics.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-background/80">
              <li><Link href="/shop" className="hover:text-background transition-colors">All Products</Link></li>
              <li><Link href="/sale" className="hover:text-background transition-colors">Sale</Link></li>
              <li><Link href="/bundles" className="hover:text-background transition-colors">Bundles</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-background/80">
              <li><Link href="/contact" className="hover:text-background transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-background transition-colors">FAQ</Link></li>
              <li><Link href="/returns" className="hover:text-background transition-colors">Returns & Exchanges</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-background/80">
              <li><Link href="/privacy" className="hover:text-background transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-background transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/20 mt-12 pt-8 text-center text-sm text-background/60">
          <p>&copy; {new Date().getFullYear()} Terracotta. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
