import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

export default function Blog() {
  const posts = [
    {
      id: 1,
      title: "The Art of Handwoven Fabrics",
      excerpt: "Discover the journey of our signature fabrics, from local artisans to your wardrobe.",
      image: "https://images.unsplash.com/photo-1605289982774-9a6fef564df8?auto=format&fit=crop&w=800&q=80",
      date: "October 12, 2023",
      category: "Craftsmanship"
    },
    {
      id: 2,
      title: "Styling Earth Tones for Autumn",
      excerpt: "Our top tips for layering warm, terracotta, and beige tones this fall season.",
      image: "https://images.unsplash.com/photo-1434389673869-e362fa74d47d?auto=format&fit=crop&w=800&q=80",
      date: "September 28, 2023",
      category: "Style Guide"
    },
    {
      id: 3,
      title: "Sustainable Fashion in Pakistan",
      excerpt: "How we're working towards a more sustainable future in the local fashion industry.",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
      date: "September 15, 2023",
      category: "Sustainability"
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="font-serif text-4xl font-bold mb-4">The Journal</h1>
        <p className="text-muted-foreground">
          Stories about style, craftsmanship, and the people behind the clothes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post) => (
          <article key={post.id} className="group cursor-pointer">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4 bg-muted">
              <img 
                src={post.image} 
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
              <span className="font-medium text-primary uppercase tracking-wider">{post.category}</span>
              <span>•</span>
              <span>{post.date}</span>
            </div>
            <h2 className="font-serif text-xl font-bold mb-2 group-hover:text-primary transition-colors">
              {post.title}
            </h2>
            <p className="text-muted-foreground mb-4 line-clamp-2">
              {post.excerpt}
            </p>
            <span className="inline-flex items-center text-sm font-medium text-primary group-hover:underline">
              Read more <ArrowRight className="ml-1 w-4 h-4" />
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
