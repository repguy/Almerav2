import { useState } from "react";
import { useGetBundles, useCreateBundle, useUpdateBundle, useDeleteBundle, useGetProducts, Bundle, BundleInput } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";

const bundleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  bundlePrice: z.coerce.number().min(0, "Price must be positive"),
  image: z.string().optional(),
  productIds: z.array(z.string()).min(1, "At least one product is required"),
});

export default function Bundles() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);
  
  const { data: bundles, isLoading, refetch } = useGetBundles();
  const { data: productsData } = useGetProducts({ limit: 100 }); // fetch a bunch for selection
  
  const createBundle = useCreateBundle();
  const updateBundle = useUpdateBundle();
  const deleteBundle = useDeleteBundle();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof bundleSchema>>({
    resolver: zodResolver(bundleSchema),
    defaultValues: {
      name: "",
      description: "",
      bundlePrice: 0,
      image: "",
      productIds: [],
    },
  });

  const handleEdit = (bundle: Bundle) => {
    setEditingBundle(bundle);
    form.reset({
      name: bundle.name || "",
      description: bundle.description || "",
      bundlePrice: bundle.bundlePrice || 0,
      image: bundle.image || "",
      productIds: bundle.products?.map(p => p.id as string) || [],
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingBundle(null);
    form.reset({
      name: "",
      description: "",
      bundlePrice: 0,
      image: "",
      productIds: [],
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof bundleSchema>) => {
    try {
      if (editingBundle?.id) {
        await updateBundle.mutateAsync({ id: editingBundle.id, data: values });
        toast({ title: "Bundle updated successfully" });
      } else {
        await createBundle.mutateAsync({ data: values });
        toast({ title: "Bundle created successfully" });
      }
      setIsDialogOpen(false);
      refetch();
    } catch (error) {
      toast({ title: "Error saving bundle", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this bundle?")) {
      try {
        await deleteBundle.mutateAsync({ id });
        toast({ title: "Bundle deleted successfully" });
        refetch();
      } catch (error) {
        toast({ title: "Error deleting bundle", variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Bundles</h1>
        <Button onClick={handleCreate}>Create Bundle</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bundles?.map((bundle) => (
                  <TableRow key={bundle.id}>
                    <TableCell>
                      {bundle.image ? (
                        <img src={bundle.image} alt={bundle.name} className="w-12 h-12 object-cover rounded-md" />
                      ) : (
                        <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center text-xs">No img</div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{bundle.name}</TableCell>
                    <TableCell>{bundle.products?.length || 0} items</TableCell>
                    <TableCell>Rs. {bundle.bundlePrice}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(bundle)}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => bundle.id && handleDelete(bundle.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!bundles?.length && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">No bundles found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingBundle ? "Edit Bundle" : "Add Bundle"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bundlePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bundle Price (Rs.)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="productIds"
                render={() => (
                  <FormItem>
                    <FormLabel>Products</FormLabel>
                    <div className="grid grid-cols-2 gap-2 border p-4 rounded-md max-h-48 overflow-y-auto">
                      {productsData?.products?.map((product) => (
                        <FormField
                          key={product.id}
                          control={form.control}
                          name="productIds"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={product.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(product.id as string)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, product.id])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== product.id
                                            )
                                          )
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal truncate">
                                  {product.name} (Rs. {product.price})
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit">{editingBundle ? "Save Changes" : "Create Bundle"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}