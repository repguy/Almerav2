import { Link } from "wouter";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  useGetFeaturedProducts, 
  useGetCategories, 
  useGetSaleProducts,
  useGetBundles
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";

export default function Home() {
  const { data: featuredProducts } = useGetFeaturedProducts();
  const { data: categories } = useGetCategories();
  const { data: saleProducts } = useGetSaleProducts();
  const { data: bundles } = useGetBundles();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] w-full flex items-center justify-center overflow-hidden bg-muted">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2000&q=80" 
            alt="Warm terracotta fashion" 
            className="w-full h-full object-cover object-top opacity-90"
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 flex flex-col items-center text-center text-white">
          <span className="mb-4 text-sm md:text-base font-medium tracking-wider uppercase drop-shadow-md">
            New Arrival
          </span>
          <h1 className="mb-6 max-w-3xl font-serif text-5xl font-bold leading-tight md:text-7xl drop-shadow-lg">
            Earth Tones & Effortless Style
          </h1>
          <p className="mb-8 max-w-xl text-lg md:text-xl drop-shadow-md text-white/90">
            Handcrafted pieces designed for the modern Pakistani wardrobe. 
            Warm, breathable fabrics that flow with you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/shop">
              <Button size="lg" className="bg-white text-black hover:bg-white/90 w-full sm:w-auto h-12 px-8">
                Shop Collection
              </Button>
            </Link>
            <Link href="/sale">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/20 w-full sm:w-auto h-12 px-8">
                View Sale
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="font-serif text-3xl font-bold">Shop by Category</h2>
            <Link href="/shop" className="hidden md:flex items-center text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories?.slice(0, 4).map((category) => (
              <Link 
                key={category.id} 
                href={`/shop?category=${category.slug}`}
                className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
              >
                <img 
                  src={category.image || "https://images.unsplash.com/photo-1434389673869-e362fa74d47d?auto=format&fit=crop&w=800&q=80"} 
                  alt={category.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 w-full text-white">
                  <h3 className="font-serif text-xl font-bold">{category.name}</h3>
                  <p className="text-sm opacity-90">{category.productCount || 0} items</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex justify-center md:hidden">
            <Link href="/shop">
              <Button variant="outline" className="w-full">View all categories</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-serif text-3xl font-bold mb-2">Featured Pieces</h2>
                <p className="text-muted-foreground">Handpicked selections for the season</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sale Highlight */}
      {saleProducts && saleProducts.length > 0 && (
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-10">
              <h2 className="font-serif text-3xl font-bold text-destructive">Current Offers</h2>
              <Link href="/sale" className="flex items-center text-sm font-medium text-destructive hover:underline">
                View all sale <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {saleProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Story */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="font-serif text-4xl font-bold mb-6">Designed in Lahore. Worn Everywhere.</h2>
          <p className="text-lg mb-8 text-primary-foreground/90 leading-relaxed">
            We believe fashion should be accessible without compromising on quality or aesthetic. 
            Our pieces are inspired by the warm, earthy tones of our heritage, crafted to bring 
            comfort and confidence to your everyday life.
          </p>
          <Link href="/about">
            <Button variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
              Our Story
            </Button>
          </Link>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4 text-center max-w-xl">
          <h2 className="font-serif text-3xl font-bold mb-4">Join the Family</h2>
          <p className="text-muted-foreground mb-8">
            Subscribe to receive updates, access to exclusive deals, and more.
          </p>
          <form className="flex flex-col sm:flex-row gap-2" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="flex-1 h-12 px-4 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            />
            <Button type="submit" className="h-12 px-8">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
