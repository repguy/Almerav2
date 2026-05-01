import { useState } from "react";
import { useGetCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon, Coupon } from "@workspace/api-client-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const couponSchema = z.object({
  code: z.string().min(1, "Code is required"),
  type: z.string().min(1, "Type is required"),
  value: z.coerce.number().min(0, "Value must be positive"),
  minOrderAmount: z.coerce.number().optional(),
  maxUses: z.coerce.number().optional(),
  isActive: z.boolean(),
});

export default function Coupons() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  
  const { data: coupons, isLoading, refetch } = useGetCoupons();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof couponSchema>>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: "",
      type: "percent_off",
      value: 0,
      minOrderAmount: 0,
      maxUses: 0,
      isActive: true,
    },
  });

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    form.reset({
      code: coupon.code || "",
      type: coupon.type || "percent_off",
      value: coupon.value || 0,
      minOrderAmount: coupon.minOrderAmount || 0,
      maxUses: coupon.maxUses || 0,
      isActive: coupon.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingCoupon(null);
    form.reset({
      code: "",
      type: "percent_off",
      value: 0,
      minOrderAmount: 0,
      maxUses: 0,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof couponSchema>) => {
    try {
      if (editingCoupon?.id) {
        await updateCoupon.mutateAsync({ id: editingCoupon.id, data: values });
        toast({ title: "Coupon updated successfully" });
      } else {
        await createCoupon.mutateAsync({ data: values });
        toast({ title: "Coupon created successfully" });
      }
      setIsDialogOpen(false);
      refetch();
    } catch (error) {
      toast({ title: "Error saving coupon", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this coupon?")) {
      try {
        await deleteCoupon.mutateAsync({ id });
        toast({ title: "Coupon deleted successfully" });
        refetch();
      } catch (error) {
        toast({ title: "Error deleting coupon", variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Coupons</h1>
        <Button onClick={handleCreate}>Add Coupon</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Min Order</TableHead>
                  <TableHead>Uses</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons?.map((coupon) => (
                  <TableRow key={coupon.id}>
                    <TableCell className="font-bold">{coupon.code}</TableCell>
                    <TableCell className="capitalize">{coupon.type?.replace("_", " ")}</TableCell>
                    <TableCell>
                      {coupon.type === "percent_off" ? `${coupon.value}%` : `Rs. ${coupon.value}`}
                    </TableCell>
                    <TableCell>Rs. {coupon.minOrderAmount || 0}</TableCell>
                    <TableCell>{coupon.usedCount || 0} / {coupon.maxUses || "∞"}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${coupon.isActive ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"}`}>
                        {coupon.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(coupon)}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => coupon.id && handleDelete(coupon.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!coupons?.length && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">No coupons found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCoupon ? "Edit Coupon" : "Add Coupon"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input {...field} className="uppercase" onChange={e => field.onChange(e.target.value.toUpperCase())} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percent_off">Percent Off (%)</SelectItem>
                          <SelectItem value="flat_off">Flat Off (Rs.)</SelectItem>
                          <SelectItem value="free_shipping">Free Shipping</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Value</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="minOrderAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Order (Rs.)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} value={field.value || 0} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="maxUses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Uses (0 = unlimited)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} value={field.value || 0} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit">{editingCoupon ? "Save Changes" : "Create Coupon"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}