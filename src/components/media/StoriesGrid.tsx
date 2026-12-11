"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Helper, HelperRole } from "@/types";
import { FilterTabs, type FilterOption } from "@/components/gallery/FilterTabs";
import { VideoCard } from "./VideoCard";
import { VideoModal } from "./VideoModal";

type RoleFilter = HelperRole | "all";

/** Video grid with a role filter (volunteer, donor, partner, receiver). */
export function StoriesGrid({ items }: { items: Helper[] }) {
  const t = useTranslations("storiesPage");
  const th = useTranslations("helpers");
  const tc = useTranslations("common");
  const [role, setRole] = useState<RoleFilter>("all");
  const [playing, setPlaying] = useState<Helper | null>(null);

  const roles: HelperRole[] = ["volunteer", "donor", "partner", "receiver"];
  const options: FilterOption<RoleFilter>[] = [
    { value: "all", label: tc("all"), count: items.length },
    ...roles
      .map((r) => ({ value: r as RoleFilter, label: th(r), count: items.filter((i) => i.role === r).length }))
      .filter((o) => o.count > 0),
  ];
  const visible = role === "all" ? items : items.filter((item) => item.role === role);

  return (
    <>
      <FilterTabs options={options} value={role} onChange={setRole} label={t("filterLabel")} tone="dark" />
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((helper) => (
          <li key={helper.id}>
            <VideoCard helper={helper} onPlay={setPlaying} />
          </li>
        ))}
      </ul>
      <VideoModal helper={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
