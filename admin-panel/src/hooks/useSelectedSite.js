"use client";

import { useEffect, useState } from "react";
import { useGetSitesQuery } from "@/redux/api/siteApiSlice";

// Tracks which website the admin is currently working on (remembered across pages)
export default function useSelectedSite() {
  const { data: sites = [], isLoading } = useGetSitesQuery();
  const [siteId, setSiteId] = useState("");

  useEffect(() => {
    if (!sites.length) return;
    setSiteId((current) => {
      if (current && sites.some((s) => s._id === current)) return current;
      const saved = localStorage.getItem("cms_site");
      return sites.some((s) => s._id === saved) ? saved : sites[0]._id;
    });
  }, [sites]);

  const select = (id) => {
    setSiteId(id);
    localStorage.setItem("cms_site", id);
  };

  const site = sites.find((s) => s._id === siteId) || null;

  return { sites, site, siteId, select, isLoading };
}