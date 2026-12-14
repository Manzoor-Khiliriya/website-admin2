
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AdminLayout from "@/components/layout/AdminLayout";

import {
  useGetSitesQuery,
} from "@/redux/api/siteApiSlice";

import {
  useLazyGetPagesQuery,
} from "@/redux/api/pageApiSlice";

import {
  useLazyGetPostsQuery,
} from "@/redux/api/postApiSlice";

import {
  useLazyGetMediaQuery,
} from "@/redux/api/mediaApiSlice";

import {
  Globe,
  FileText,
  Newspaper,
  Images,
  ArrowUpRight,
  Plus,
  ExternalLink,
  Loader2,
  Settings,
  AlertCircle,
} from "lucide-react";

const normalizeList = (response, key) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.[key])) {
    return response[key];
  }

  if (Array.isArray(response?.data?.[key])) {
    return response.data[key];
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getDomainUrl = (domain) => {
  if (!domain) return null;

  return /^https?:\/\//i.test(domain)
    ? domain
    : `https://${domain}`;
};

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50">
        <Icon size={21} className={item.iconColor} />
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {item.title}
        </p>

        <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          {item.value}
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          {item.description}
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();

  const {
    data: sitesResponse,
    isLoading: sitesLoading,
    error: sitesError,
  } = useGetSitesQuery();

  const [getPages] = useLazyGetPagesQuery();
  const [getPosts] = useLazyGetPostsQuery();
  const [getMedia] = useLazyGetMediaQuery();

  const sites = useMemo(
    () => normalizeList(sitesResponse, "sites"),
    [sitesResponse]
  );

  const [siteStats, setSiteStats] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState(false);

  useEffect(() => {
    if (!sites.length) {
      setSiteStats([]);
      return;
    }

    let active = true;

    const loadDashboardData = async () => {
      setContentLoading(true);
      setContentError(false);

      const results = await Promise.all(
        sites.map(async (site) => {
          let hasError = false;

          const fetchData = async (trigger, key) => {
            try {
              const response = await trigger(site._id, true).unwrap();
              return normalizeList(response, key);
            } catch {
              hasError = true;
              return null;
            }
          };

          const [pages, posts, media] = await Promise.all([
            fetchData(getPages, "pages"),
            fetchData(getPosts, "posts"),
            fetchData(getMedia, "media"),
          ]);

          return {
            siteId: site._id,
            pages: pages?.length ?? null,
            posts: posts?.length ?? null,
            publishedPosts: posts
              ? posts.filter((post) => post.published === true).length
              : null,
            media: media?.length ?? null,
            hasError,
          };
        })
      );

      if (!active) return;

      setSiteStats(results);
      setContentError(results.some((item) => item.hasError));
      setContentLoading(false);
    };

    loadDashboardData();

    return () => {
      active = false;
    };
  }, [sites, getPages, getPosts, getMedia]);

  const totalPages = siteStats.reduce(
    (total, item) => total + (item.pages ?? 0),
    0
  );

  const totalPublishedPosts = siteStats.reduce(
    (total, item) => total + (item.publishedPosts ?? 0),
    0
  );

  const totalMedia = siteStats.reduce(
    (total, item) => total + (item.media ?? 0),
    0
  );

  const stats = [
    {
      title: "Total Websites",
      value: sitesLoading ? "—" : sites.length,
      description: "Connected websites",
      icon: Globe,
      iconColor: "text-blue-600",
    },
    {
      title: "Total Pages",
      value: contentLoading ? "—" : totalPages,
      description: "Across all websites",
      icon: FileText,
      iconColor: "text-violet-600",
    },
    {
      title: "Published Posts",
      value: contentLoading ? "—" : totalPublishedPosts,
      description: "Available to visitors",
      icon: Newspaper,
      iconColor: "text-emerald-600",
    },
    {
      title: "Media Files",
      value: contentLoading ? "—" : totalMedia,
      description: "Images and videos",
      icon: Images,
      iconColor: "text-orange-600",
    },
  ];

  const getSiteStats = (siteId) => {
    return siteStats.find((item) => item.siteId === siteId);
  };

  const manageWebsite = (siteId) => {
    localStorage.setItem("cms_site", siteId);
    router.push("/settings");
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening across your websites.
            </p>
          </div>

          <button
            onClick={() => router.push("/settings")}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Settings size={17} />
            Website Settings
          </button>
        </div>

        {/* Overview */}
        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Your CMS performance at a glance
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>
        </section>

        {contentError && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle size={17} />
            Some website content could not be loaded. Check your API permissions and try again.
          </div>
        )}

        {/* Websites */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Your Websites
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Manage your connected websites
              </p>
            </div>

            <button
              onClick={() => router.push("/settings")}
              className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Website Settings
              <ArrowUpRight size={16} />
            </button>
          </div>

          {sitesLoading ? (
            <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16">
              <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
          ) : sitesError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
              Unable to load websites. Please check your API.
            </div>
          ) : sites.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Globe className="mx-auto mb-3 text-slate-400" size={36} />
              <h3 className="font-semibold text-slate-800">
                No websites found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Create your first website to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {sites.map((site, index) => {
                const data = getSiteStats(site._id);
                const domainUrl = getDomainUrl(site.domain);

                const initials = (site.name || "Website")
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((word) => word[0])
                  .join("")
                  .toUpperCase();

                const colors = [
                  "bg-blue-100 text-blue-700",
                  "bg-violet-100 text-violet-700",
                  "bg-emerald-100 text-emerald-700",
                ];

                return (
                  <div
                    key={site._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold ${
                          colors[index % colors.length]
                        }`}
                      >
                        {initials}
                      </div>

                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Connected
                      </span>
                    </div>

                    <h3 className="mt-4 font-semibold text-slate-900">
                      {site.name}
                    </h3>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {site.domain || site.slug}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">
                      <div>
                        <p className="text-xs text-slate-400">Pages</p>
                        <p className="mt-1 text-lg font-semibold text-slate-800">
                          {contentLoading ? "—" : data?.pages ?? "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Posts</p>
                        <p className="mt-1 text-lg font-semibold text-slate-800">
                          {contentLoading ? "—" : data?.posts ?? "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => manageWebsite(site._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        Manage Website
                        <ArrowUpRight size={16} />
                      </button>

                      {domainUrl && (
                        <a
                          href={domainUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Visit website"
                          className="flex items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Content summary */}
        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Content Summary
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Content distribution across your websites
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Website</th>
                    <th className="px-5 py-4 font-semibold">Pages</th>
                    <th className="px-5 py-4 font-semibold">Total Posts</th>
                    <th className="px-5 py-4 font-semibold">Published</th>
                    <th className="px-5 py-4 font-semibold">Media</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sites.map((site) => {
                    const data = getSiteStats(site._id);

                    return (
                      <tr key={site._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-800">
                            {site.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {site.domain || site.slug}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {contentLoading ? "—" : data?.pages ?? "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {contentLoading ? "—" : data?.posts ?? "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-emerald-600">
                          {contentLoading ? "—" : data?.publishedPosts ?? "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {contentLoading ? "—" : data?.media ?? "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </div>
    </AdminLayout>
  );
}
