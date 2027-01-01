import { ClearDataPanel } from "@/components/settings/clear-data-panel";
import { NotificationSettingsPanel } from "@/components/settings/notification-settings-panel";

export const metadata = { title: "Settings | matrix" };

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="text-pretty text-muted">Manage notifications and the data saved on this device.</p>
      </header>
      <NotificationSettingsPanel />
      <ClearDataPanel />
    </div>
  );
}
