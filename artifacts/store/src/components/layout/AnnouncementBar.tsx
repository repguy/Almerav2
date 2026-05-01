import { useGetActiveAnnouncements } from "@workspace/api-client-react";

export function AnnouncementBar() {
  const { data: announcements } = useGetActiveAnnouncements();

  if (!announcements || announcements.length === 0) return null;

  const activeAnnouncement = announcements[0]; // Show the first active one

  if (!activeAnnouncement.isActive) return null;

  return (
    <div 
      className="py-2 px-4 text-center text-sm font-medium"
      style={{ 
        backgroundColor: activeAnnouncement.bgColor || "hsl(var(--primary))",
        color: activeAnnouncement.textColor || "hsl(var(--primary-foreground))"
      }}
    >
      {activeAnnouncement.text}
    </div>
  );
}
