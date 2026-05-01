import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, Filter, SlidersHorizontal, X } from "lucide-react";
import { 
  useGetProducts, 
  useGetCategories 
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function Shop() {
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  
  const [category, setCategory] = useState<string>(searchParams.get("category") || "");
  const [search, setSearch] = useState<string>(searchParams.get("search") || "");
  const [sort, setSort] = useState<string>(searchParams.get("sort") || "newest");
  const [onSale, setOnSale] = useState<boolean>(searchParams.get("sale") === "true");
  
  const { data: categories } = useGetCategories();
  const { data: productData, isLoading } = useGetProducts({
    category: category || undefined,
    search: search || undefined,
    sort,
    onSale: onSale || undefined,
    limit: 24
  });

  const products = productData?.products || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-bold mb-4">Shop</h1>
        <p className="text-muted-foreground max-w-2xl">
          Discover our full collection of ethically crafted, beautifully designed pieces.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 flex-shrink-0 space-y-8">
          <div>
            <h3 className="font-bold mb-4 flex items-center"><Filter className="w-4 h-4 mr-2" /> Filters</h3>
            <div className="space-y-6">
              <div>
                <Label className="mb-3 block text-sm font-medium">Search</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search products..." 
                    className="pl-8" 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label className="mb-3 block text-sm font-medium">Categories</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="cat-all" 
                      checked={category === ""} 
                      onCheckedChange={() => setCategory("")} 
                    />
                    <label htmlFor="cat-all" className="text-sm cursor-pointer">All Categories</label>
                  </div>
                  {categories?.map((cat) => (
                    <div key={cat.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`cat-${cat.id}`} 
                        checked={category === cat.slug}
                        onCheckedChange={(checked) => setCategory(checked ? cat.slug! : "")} 
                      />
                      <label htmlFor={`cat-${cat.id}`} className="text-sm cursor-pointer">{cat.name}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block text-sm font-medium">Special</Label>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="special-sale" 
                    checked={onSale} 
                    onCheckedChange={(checked) => setOnSale(!!checked)} 
                  />
                  <label htmlFor="special-sale" className="text-sm cursor-pointer">On Sale</label>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="text-sm text-muted-foreground">
              Showing {products.length} {products.length === 1 ? 'product' : 'products'}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Mobile Filters */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden flex-1">
                    <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    <div>
                      <Label className="mb-3 block text-sm font-medium">Search</Label>
                      <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="Search..." 
                          className="pl-8" 
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="mb-3 block text-sm font-medium">Categories</Label>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="mob-cat-all" 
                            checked={category === ""} 
                            onCheckedChange={() => setCategory("")} 
                          />
                          <label htmlFor="mob-cat-all" className="text-sm cursor-pointer">All Categories</label>
                        </div>
                        {categories?.map((cat) => (
                          <div key={cat.id} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`mob-cat-${cat.id}`} 
                              checked={category === cat.slug}
                              onCheckedChange={(checked) => setCategory(checked ? cat.slug! : "")} 
                            />
                            <label htmlFor={`mob-cat-${cat.id}`} className="text-sm cursor-pointer">{cat.name}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="mb-3 block text-sm font-medium">Special</Label>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="mob-special-sale" 
                          checked={onSale} 
                          onCheckedChange={(checked) => setOnSale(!!checked)} 
                        />
                        <label htmlFor="mob-special-sale" className="text-sm cursor-pointer">On Sale</label>
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest Arrivals</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-3">
                  <div className="bg-muted aspect-[3/4] rounded-lg w-full"></div>
                  <div className="bg-muted h-4 w-2/3 rounded"></div>
                  <div className="bg-muted h-4 w-1/3 rounded"></div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your filters or search term to find what you're looking for.
              </p>
              <Button onClick={() => {
                setCategory("");
                setSearch("");
                setOnSale(false);
              }} variant="outline">
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
