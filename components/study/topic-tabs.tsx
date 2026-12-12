"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

type TopicTab = { id: string; label: string; content: React.ReactNode };

type TopicTabsProps = {
  tabs: TopicTab[];
};

export function TopicTabs({ tabs }: TopicTabsProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const baseId = useId();

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Topic sections" className="flex gap-2 border-b border-border">
        {tabs.map((tab) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-${tab.id}-tab`}
              aria-selected={selected}
              aria-controls={`${baseId}-${tab.id}-panel`}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                selected ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-${tab.id}-panel`}
          aria-labelledby={`${baseId}-${tab.id}-tab`}
          hidden={tab.id !== activeId}
        >
          {tab.id === activeId ? tab.content : null}
        </div>
      ))}
    </div>
  );
}
