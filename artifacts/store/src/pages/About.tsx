import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-6">Our Story</h1>
        <p className="text-xl text-muted-foreground font-serif italic">
          Rooted in tradition, designed for today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
        <div className="aspect-[4/5] bg-muted rounded-lg overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1550614000-4b95d466f288?auto=format&fit=crop&w=800&q=80" 
            alt="Handcrafted clothing" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-6">
          <h2 className="font-serif text-3xl font-bold text-primary">The Terracotta Journey</h2>
          <p className="text-lg leading-relaxed text-foreground/90">
            Founded in the heart of Lahore, Terracotta began with a simple vision: to create clothing that feels like home. We noticed a gap between high-end boutique fashion and affordable everyday wear.
          </p>
          <p className="text-lg leading-relaxed text-foreground/90">
            We wanted to bridge that gap. Our name, Terracotta, represents the warm, earthy tones of our soil and the handcrafted nature of our heritage. It speaks to a grounded aesthetic that doesn't scream for attention, but rather, draws you in with its quiet confidence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16 md:flex-row-reverse">
        <div className="space-y-6 order-2 md:order-1">
          <h2 className="font-serif text-3xl font-bold text-primary">Our Craft</h2>
          <p className="text-lg leading-relaxed text-foreground/90">
            Every piece in our collection is thoughtfully designed and ethically produced. We work closely with local artisans and manufacturers to ensure that every stitch, every seam, and every dye meets our exacting standards.
          </p>
          <p className="text-lg leading-relaxed text-foreground/90">
            We believe that fashion should be a conscious choice. By focusing on timeless designs and durable fabrics, we create pieces that you'll reach for season after season.
          </p>
        </div>
        <div className="aspect-[4/5] bg-muted rounded-lg overflow-hidden order-1 md:order-2">
          <img 
            src="https://images.unsplash.com/photo-1605289982774-9a6fef564df8?auto=format&fit=crop&w=800&q=80" 
            alt="Artisan crafting fabric" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="bg-primary/5 rounded-2xl p-8 md:p-12 text-center">
        <h2 className="font-serif text-3xl font-bold mb-6">Join the Family</h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Experience the warmth and quality of Terracotta for yourself. Browse our latest collections and find your new favorite pieces.
        </p>
        <Link href="/shop">
          <Button size="lg" className="h-12 px-8 text-lg">Shop Now</Button>
        </Link>
      </div>
    </div>
  );
}
