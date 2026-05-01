import { useState } from "react";
import { useGetPaymentSettings, useCreatePaymentSetting, useUpdatePaymentSetting, useDeletePaymentSetting, PaymentSetting } from "@workspace/api-client-react";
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

const paymentSettingSchema = z.object({
  type: z.string().min(1, "Type is required"),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
  bankName: z.string().optional(),
  iban: z.string().optional(),
  qrImage: z.string().optional(),
  codFee: z.coerce.number().optional(),
  codEnabled: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export default function PaymentSettings() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<PaymentSetting | null>(null);
  
  const { data: settings, isLoading, refetch } = useGetPaymentSettings();
  const createSetting = useCreatePaymentSetting();
  const updateSetting = useUpdatePaymentSetting();
  const deleteSetting = useDeletePaymentSetting();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof paymentSettingSchema>>({
    resolver: zodResolver(paymentSettingSchema),
    defaultValues: {
      type: "bank",
      accountName: "",
      accountNumber: "",
      bankName: "",
      iban: "",
      qrImage: "",
      codFee: 0,
      codEnabled: false,
      isActive: true,
    },
  });

  const type = form.watch("type");

  const handleEdit = (setting: PaymentSetting) => {
    setEditingSetting(setting);
    form.reset({
      type: setting.type || "bank",
      accountName: setting.accountName || "",
      accountNumber: setting.accountNumber || "",
      bankName: setting.bankName || "",
      iban: setting.iban || "",
      qrImage: setting.qrImage || "",
      codFee: setting.codFee || 0,
      codEnabled: setting.codEnabled ?? false,
      isActive: setting.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingSetting(null);
    form.reset({
      type: "bank",
      accountName: "",
      accountNumber: "",
      bankName: "",
      iban: "",
      qrImage: "",
      codFee: 0,
      codEnabled: false,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof paymentSettingSchema>) => {
    try {
      if (editingSetting?.id) {
        await updateSetting.mutateAsync({ id: editingSetting.id, data: values });
        toast({ title: "Payment setting updated successfully" });
      } else {
        await createSetting.mutateAsync({ data: values });
        toast({ title: "Payment setting created successfully" });
      }
      setIsDialogOpen(false);
      refetch();
    } catch (error) {
      toast({ title: "Error saving payment setting", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this payment setting?")) {
      try {
        await deleteSetting.mutateAsync({ id });
        toast({ title: "Payment setting deleted successfully" });
        refetch();
      } catch (error) {
        toast({ title: "Error deleting payment setting", variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Payment Settings</h1>
        <Button onClick={handleCreate}>Add Payment Method</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings?.map((setting) => (
                  <TableRow key={setting.id}>
                    <TableCell className="font-medium capitalize">{setting.type?.replace("_", " ")}</TableCell>
                    <TableCell>
                      {setting.type === "cod" ? (
                        <span>COD Fee: Rs. {setting.codFee}</span>
                      ) : (
                        <div className="text-sm">
                          {setting.bankName && <div>Bank: {setting.bankName}</div>}
                          <div>Name: {setting.accountName}</div>
                          <div>Acc/Phone: {setting.accountNumber}</div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${setting.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {setting.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(setting)}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setting.id && handleDelete(setting.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!settings?.length && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4">No payment settings found</TableCell>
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
            <DialogTitle>{editingSetting ? "Edit Payment Method" : "Add Payment Method"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Method Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bank">Bank Transfer</SelectItem>
                        <SelectItem value="easypaisa">EasyPaisa</SelectItem>
                        <SelectItem value="jazzcash">JazzCash</SelectItem>
                        <SelectItem value="cod">Cash on Delivery</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {type === "cod" ? (
                <FormField
                  control={form.control}
                  name="codFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>COD Fee (Rs.)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <>
                  <FormField
                    control={form.control}
                    name="accountName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="accountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account / Phone Number</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {type === "bank" && (
                    <>
                      <FormField
                        control={form.control}
                        name="bankName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bank Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="iban"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>IBAN (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                  <FormField
                    control={form.control}
                    name="qrImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>QR Code Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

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
                <Button type="submit">{editingSetting ? "Save Changes" : "Save Method"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}