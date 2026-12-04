"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PositionSettings from "../../../../components/advertising/PositionSettings";
import BannerForm from "../../../../components/advertising/BannerForm";
import BannerList from "../../../../components/advertising/BannerList";
import type { Banner } from "../../../../components/advertising/BannerCard";

export default function AdvertisingPositionPage() {
  const params = useParams<{ position: string }>();
  const position = decodeURIComponent(String(params?.position || ""));

  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function refresh() {
    setRefreshKey((key) => key + 1);
  }

  return (
    <div className="space-y-8">
      <Link
        href="/admin/advertising"
        className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#d41c3d]"
      >
        ← Të gjitha pozicionet
      </Link>

      {/* Info + ON/OFF i gjithe pozicionit */}
      <PositionSettings position={position} />

      {/* Shto / ndrysho baner */}
      <div id="forma">
        <BannerForm
          position={position}
          editingBanner={editingBanner}
          onSaved={() => {
            setEditingBanner(null);
            refresh();
          }}
          onCancelEdit={() => setEditingBanner(null)}
        />
      </div>

      {/* Lista e banerave me statuse dhe statistika */}
      <BannerList
        position={position}
        refreshKey={refreshKey}
        onEdit={(banner) => {
          setEditingBanner(banner);
          document.getElementById("forma")?.scrollIntoView({ behavior: "smooth" });
        }}
        onBannersChanged={refresh}
      />
    </div>
  );
}
