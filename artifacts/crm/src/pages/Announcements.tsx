import { useState } from "react";
import { useGetAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement, Announcement } from "@workspace/api-client-react";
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
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";

const announcementSchema = z.object({
  text: z.string().min(1, "Text is required"),
  isActive: z.boolean(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  bgColor: z.string().optional(),
  textColor: z.string().optional(),
});

export default function Announcements() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  
  const { data: announcements, isLoading, refetch } = useGetAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof announcementSchema>>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      text: "",
      isActive: true,
      startDate: "",
      endDate: "",
      bgColor: "#000000",
      textColor: "#ffffff",
    },
  });

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    form.reset({
      text: announcement.text || "",
      isActive: announcement.isActive ?? true,
      startDate: announcement.startDate ? new Date(announcement.startDate).toISOString().split("T")[0] : "",
      endDate: announcement.endDate ? new Date(announcement.endDate).toISOString().split("T")[0] : "",
      bgColor: announcement.bgColor || "#000000",
      textColor: announcement.textColor || "#ffffff",
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingAnnouncement(null);
    form.reset({
      text: "",
      isActive: true,
      startDate: "",
      endDate: "",
      bgColor: "#000000",
      textColor: "#ffffff",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof announcementSchema>) => {
    try {
      if (editingAnnouncement?.id) {
        await updateAnnouncement.mutateAsync({ id: editingAnnouncement.id, data: values });
        toast({ title: "Announcement updated successfully" });
      } else {
        await createAnnouncement.mutateAsync({ data: values });
        toast({ title: "Announcement created successfully" });
      }
      setIsDialogOpen(false);
      refetch();
    } catch (error) {
      toast({ title: "Error saving announcement", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      try {
        await deleteAnnouncement.mutateAsync({ id });
        toast({ title: "Announcement deleted successfully" });
        refetch();
      } catch (error) {
        toast({ title: "Error deleting announcement", variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Announcements</h1>
        <Button onClick={handleCreate}>Add Announcement</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Preview</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {announcements?.map((announcement) => (
                  <TableRow key={announcement.id}>
                    <TableCell className="w-1/2">
                      <div 
                        className="p-2 rounded text-center text-sm"
                        style={{ backgroundColor: announcement.bgColor, color: announcement.textColor }}
                      >
                        {announcement.text}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {announcement.startDate ? format(new Date(announcement.startDate), "MMM d, yyyy") : "Always"} 
                      {announcement.endDate ? ` - ${format(new Date(announcement.endDate), "MMM d, yyyy")}` : ""}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${announcement.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {announcement.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(announcement)}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => announcement.id && handleDelete(announcement.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!announcements?.length && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4">No announcements found</TableCell>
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
            <DialogTitle>{editingAnnouncement ? "Edit Announcement" : "Add Announcement"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Text Content</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="bgColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Background Color</FormLabel>
                      <FormControl>
                        <div className="flex items-center space-x-2">
                          <Input type="color" {...field} className="w-12 h-10 p-1" />
                          <Input {...field} className="flex-1" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="textColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Text Color</FormLabel>
                      <FormControl>
                        <div className="flex items-center space-x-2">
                          <Input type="color" {...field} className="w-12 h-10 p-1" />
                          <Input {...field} className="flex-1" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ''} />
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
                <Button type="submit">{editingAnnouncement ? "Save Changes" : "Create Announcement"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}