import { useState } from "react";
import { useGetBlasts, useCreateBlast, useSendBlast, useGetBlastStats, Blast } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const blastSchema = z.object({
  name: z.string().min(1, "Name is required"),
  channel: z.string().min(1, "Channel is required"),
  subject: z.string().optional(),
  message: z.string().min(1, "Message is required"),
  segment: z.string().min(1, "Segment is required"),
  segmentFilter: z.string().optional(),
  couponCode: z.string().optional(),
  scheduledAt: z.string().optional(),
});

export default function Blasts() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [statsDialogOpen, setStatsDialogOpen] = useState(false);
  const [selectedBlastId, setSelectedBlastId] = useState<string | null>(null);
  
  const { data: blasts, isLoading, refetch } = useGetBlasts();
  const createBlast = useCreateBlast();
  const sendBlast = useSendBlast();
  
  const { data: blastStats, isLoading: statsLoading } = useGetBlastStats(selectedBlastId || "", {
    query: { enabled: !!selectedBlastId }
  });

  const { toast } = useToast();

  const form = useForm<z.infer<typeof blastSchema>>({
    resolver: zodResolver(blastSchema),
    defaultValues: {
      name: "",
      channel: "email",
      subject: "",
      message: "",
      segment: "all",
      segmentFilter: "",
      couponCode: "",
      scheduledAt: "",
    },
  });

  const channel = form.watch("channel");

  const handleCreate = () => {
    form.reset({
      name: "",
      channel: "email",
      subject: "",
      message: "",
      segment: "all",
      segmentFilter: "",
      couponCode: "",
      scheduledAt: "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof blastSchema>) => {
    try {
      await createBlast.mutateAsync({ data: values });
      toast({ title: "Marketing blast created" });
      setIsDialogOpen(false);
      refetch();
    } catch (error) {
      toast({ title: "Error creating blast", variant: "destructive" });
    }
  };

  const handleSend = async (id: string) => {
    if (confirm("Are you sure you want to send this blast now?")) {
      try {
        await sendBlast.mutateAsync({ id });
        toast({ title: "Blast sent successfully" });
        refetch();
      } catch (error) {
        toast({ title: "Error sending blast", variant: "destructive" });
      }
    }
  };

  const viewStats = (id: string) => {
    setSelectedBlastId(id);
    setStatsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Marketing Blasts</h1>
        <Button onClick={handleCreate}>Create Blast</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign Name</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Recipients</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {blasts?.map((blast) => (
                  <TableRow key={blast.id}>
                    <TableCell className="font-medium">
                      {blast.name}
                      {blast.subject && <div className="text-xs text-muted-foreground">{blast.subject}</div>}
                    </TableCell>
                    <TableCell className="capitalize">{blast.channel}</TableCell>
                    <TableCell className="capitalize">{blast.segment?.replace("_", " ")}</TableCell>
                    <TableCell>
                      <Badge variant={
                        blast.status === "sent" ? "default" :
                        blast.status === "scheduled" ? "secondary" :
                        blast.status === "draft" ? "outline" : "destructive"
                      }>
                        {blast.status}
                      </Badge>
                      {blast.sentAt && <div className="text-xs text-muted-foreground mt-1">{format(new Date(blast.sentAt), "MMM d, HH:mm")}</div>}
                    </TableCell>
                    <TableCell>{blast.recipientCount || 0}</TableCell>
                    <TableCell className="text-right space-x-2">
                      {blast.status === "draft" || blast.status === "scheduled" ? (
                        <Button size="sm" onClick={() => blast.id && handleSend(blast.id)}>Send Now</Button>
                      ) : null}
                      {(blast.status === "sent" || blast.status === "failed") && (
                        <Button size="sm" variant="outline" onClick={() => blast.id && viewStats(blast.id)}>Stats</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {!blasts?.length && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">No marketing blasts found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create Marketing Blast</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="channel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Channel</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {channel === "email" && (
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Subject</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Body</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="h-32" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="segment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Audience Segment</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select segment" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="all">All Customers</SelectItem>
                          <SelectItem value="active">Active Customers</SelectItem>
                          <SelectItem value="inactive">Inactive (30d+)</SelectItem>
                          <SelectItem value="vip">VIP (High Spenders)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="couponCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Attach Coupon (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. SUMMER25" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Create Draft</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={statsDialogOpen} onOpenChange={setStatsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Campaign Statistics</DialogTitle>
          </DialogHeader>
          {statsLoading ? (
            <div className="py-8 text-center">Loading stats...</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg text-center">
                  <div className="text-sm text-muted-foreground mb-1">Recipients</div>
                  <div className="text-3xl font-bold">{blastStats?.recipientCount || 0}</div>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <div className="text-sm text-muted-foreground mb-1">Delivered</div>
                  <div className="text-3xl font-bold">{blastStats?.delivered || 0}</div>
                  <div className="text-xs text-muted-foreground">{(blastStats?.deliveryRate || 0).toFixed(1)}%</div>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <div className="text-sm text-muted-foreground mb-1">Opened</div>
                  <div className="text-3xl font-bold">{blastStats?.opened || 0}</div>
                  <div className="text-xs text-muted-foreground">{(blastStats?.openRate || 0).toFixed(1)}%</div>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <div className="text-sm text-muted-foreground mb-1">Clicked</div>
                  <div className="text-3xl font-bold">{blastStats?.clicked || 0}</div>
                  <div className="text-xs text-muted-foreground">{(blastStats?.clickRate || 0).toFixed(1)}%</div>
                </div>
              </div>
              <Button className="w-full" onClick={() => setStatsDialogOpen(false)}>Close</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}