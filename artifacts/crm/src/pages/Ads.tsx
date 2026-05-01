import { useState } from "react";
import { useGetAdOverview, useConnectAdPlatform, useGetAdCampaigns, useCreateAdCampaign, useUpdateAdCampaignStatus } from "@workspace/api-client-react";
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
import { Badge } from "@/components/ui/badge";

const connectSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  apiKey: z.string().min(1, "API Key is required"),
  accountId: z.string().optional(),
});

const campaignSchema = z.object({
  name: z.string().min(1, "Name is required"),
  platform: z.string().min(1, "Platform is required"),
  budget: z.coerce.number().min(0, "Budget must be positive"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  creativeUrl: z.string().optional(),
});

export default function Ads() {
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  const [platformToConnect, setPlatformToConnect] = useState("");
  
  const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useGetAdOverview();
  const { data: campaigns, isLoading: campaignsLoading, refetch: refetchCampaigns } = useGetAdCampaigns();
  
  const connectPlatform = useConnectAdPlatform();
  const createCampaign = useCreateAdCampaign();
  const updateStatus = useUpdateAdCampaignStatus();
  const { toast } = useToast();

  const connectForm = useForm<z.infer<typeof connectSchema>>({
    resolver: zodResolver(connectSchema),
    defaultValues: {
      platform: "",
      apiKey: "",
      accountId: "",
    },
  });

  const campaignForm = useForm<z.infer<typeof campaignSchema>>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      platform: "",
      budget: 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      creativeUrl: "",
    },
  });

  const handleConnectClick = (platform: string) => {
    setPlatformToConnect(platform);
    connectForm.reset({ platform, apiKey: "", accountId: "" });
    setConnectDialogOpen(true);
  };

  const onConnectSubmit = async (values: z.infer<typeof connectSchema>) => {
    try {
      await connectPlatform.mutateAsync({ 
        platform: values.platform, 
        data: { apiKey: values.apiKey, accountId: values.accountId } 
      });
      toast({ title: `${values.platform} connected successfully` });
      setConnectDialogOpen(false);
      refetchOverview();
    } catch (error) {
      toast({ title: `Error connecting ${values.platform}`, variant: "destructive" });
    }
  };

  const onCampaignSubmit = async (values: z.infer<typeof campaignSchema>) => {
    try {
      const payload = {
        name: values.name,
        budget: values.budget,
        startDate: values.startDate,
        endDate: values.endDate,
        creativeUrl: values.creativeUrl,
      };
      await createCampaign.mutateAsync({ platform: values.platform, data: payload });
      toast({ title: "Campaign created successfully" });
      setCampaignDialogOpen(false);
      refetchCampaigns();
    } catch (error) {
      toast({ title: "Error creating campaign", variant: "destructive" });
    }
  };

  const handleToggleStatus = async (id: string, platform: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "paused" : "active";
    try {
      await updateStatus.mutateAsync({ id, data: { status: newStatus } });
      toast({ title: `Campaign ${newStatus}` });
      refetchCampaigns();
    } catch (error) {
      toast({ title: "Error updating status", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Ad Platforms</h1>
        <Button onClick={() => { campaignForm.reset(); setCampaignDialogOpen(true); }}>Create Campaign</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overviewLoading ? "..." : `Rs. ${overview?.totalSpend?.toLocaleString() || 0}`}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impressions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overviewLoading ? "..." : overview?.totalImpressions?.toLocaleString() || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overviewLoading ? "..." : overview?.totalConversions?.toLocaleString() || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall ROAS</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overviewLoading ? "..." : `${overview?.overallRoas?.toFixed(2) || 0}x`}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {["facebook", "google", "tiktok"].map((platform) => {
          const platData = overview?.platforms?.find(p => p.platform === platform);
          const isConnected = platData?.isConnected;
          return (
            <Card key={platform}>
              <CardHeader>
                <CardTitle className="capitalize">{platform}</CardTitle>
                <CardDescription>{isConnected ? "Connected" : "Not connected"}</CardDescription>
              </CardHeader>
              <CardContent>
                {isConnected ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Spend</span> <span>Rs. {platData.totalSpend?.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>Clicks</span> <span>{platData.totalClicks?.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span>ROAS</span> <span>{platData.roas?.toFixed(2)}x</span></div>
                  </div>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => handleConnectClick(platform)}>Connect {platform}</Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          {campaignsLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Spend / Budget</TableHead>
                  <TableHead>ROAS</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns?.map((camp) => (
                  <TableRow key={camp.id}>
                    <TableCell className="font-medium">{camp.name}</TableCell>
                    <TableCell className="capitalize">{camp.platform}</TableCell>
                    <TableCell>Rs. {camp.spend?.toLocaleString()} / Rs. {camp.budget?.toLocaleString()}</TableCell>
                    <TableCell>{camp.roas?.toFixed(2)}x</TableCell>
                    <TableCell>
                      <Badge variant={camp.status === "active" ? "default" : "secondary"}>{camp.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => camp.id && camp.platform && handleToggleStatus(camp.id, camp.platform, camp.status || "paused")}
                      >
                        {camp.status === "active" ? "Pause" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!campaigns?.length && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">No campaigns found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={connectDialogOpen} onOpenChange={setConnectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">Connect {platformToConnect}</DialogTitle>
          </DialogHeader>
          <Form {...connectForm}>
            <form onSubmit={connectForm.handleSubmit(onConnectSubmit)} className="space-y-4">
              <FormField
                control={connectForm.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key / Access Token</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={connectForm.control}
                name="accountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account ID (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setConnectDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Connect</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={campaignDialogOpen} onOpenChange={setCampaignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Ad Campaign</DialogTitle>
          </DialogHeader>
          <Form {...campaignForm}>
            <form onSubmit={campaignForm.handleSubmit(onCampaignSubmit)} className="space-y-4">
              <FormField
                control={campaignForm.control}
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
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={campaignForm.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="facebook">Facebook</SelectItem>
                          <SelectItem value="google">Google</SelectItem>
                          <SelectItem value="tiktok">TikTok</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={campaignForm.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget (Rs.)</FormLabel>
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
                  control={campaignForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={campaignForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={campaignForm.control}
                name="creativeUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Creative Image URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setCampaignDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Create Campaign</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

    </div>
  );
}