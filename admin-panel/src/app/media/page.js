"use client";

import { useMemo, useRef, useState } from "react";
import {
  Search,
  Upload,
  Image as ImageIcon,
  Video,
  Copy,
  Trash2,
  X,
  Loader2,
  FileImage,
  Film,
  ExternalLink,
} from "lucide-react";

import AdminLayout from "@/components/layout/AdminLayout";
import SiteSelect from "@/components/common/SiteSelect";
import EmptyState from "@/components/common/EmptyState";

import useSelectedSite from "@/hooks/useSelectedSite";

import {
  useGetMediaQuery,
  useUploadMediaMutation,
  useDeleteMediaMutation,
} from "@/redux/api/mediaApiSlice";

export default function MediaPage() {
  const {
    sites,
    site,
    siteId,
    select,
    isLoading: sitesLoading,
  } = useSelectedSite();

  const fileInputRef = useRef(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [uploadError, setUploadError] = useState("");

  const {
    data: mediaResponse,
    isLoading,
    isFetching,
    error,
  } = useGetMediaQuery(siteId, {
    skip: !siteId,
  });

  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation();

  const [deleteMedia, { isLoading: isDeleting }] = useDeleteMediaMutation();

  // Supports either an array response or { media: [...] }.
  const media = Array.isArray(mediaResponse)
    ? mediaResponse
    : mediaResponse?.media || [];

  const filteredMedia = useMemo(() => {
    return media.filter((item) => {
      const matchesSearch = (item.name || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter = filter === "all" || item.resourceType === filter;

      return matchesSearch && matchesFilter;
    });
  }, [media, search, filter]);

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length || !site) return;

    setUploadError("");

    try {
      for (const file of files) {
        const formData = new FormData();

        formData.append("file", file);

        // Backend expects the site slug, not the site ID.
        formData.append("site", site.slug);

        await uploadMedia(formData).unwrap();
      }
    } catch (err) {
      setUploadError(err?.data?.message || "Unable to upload media.");
    } finally {
      event.target.value = "";
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`,
    );

    if (!confirmed) return;

    try {
      await deleteMedia(item._id).unwrap();

      if (selectedMedia?._id === item._id) {
        setSelectedMedia(null);
      }
    } catch (err) {
      alert(err?.data?.message || "Unable to delete media.");
    }
  };

  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      alert("Media URL copied!");
    } catch {
      alert("Unable to copy URL.");
    }
  };

  const formatSize = (bytes = 0) => {
    if (!bytes) return "—";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage images and videos for your websites.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!siteId || isUploading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Upload size={18} />
            )}
            {isUploading ? "Uploading..." : "Upload Media"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
        </div>

        {/* Website selector */}
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Select Website
          </label>

          <div className="max-w-sm">
            <SiteSelect sites={sites} value={siteId} onChange={select} />
          </div>
        </div>

        {/* Upload error */}
        {uploadError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {uploadError}
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <ImageIcon size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Media</p>
                <p className="text-2xl font-bold text-gray-900">
                  {media.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
                <FileImage size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Images</p>
                <p className="text-2xl font-bold text-gray-900">
                  {media.filter((item) => item.resourceType === "image").length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
                <Film size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Videos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {media.filter((item) => item.resourceType === "video").length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex gap-2">
            {["all", "image", "video"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                  filter === type
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {type === "all" ? "All Media" : `${type}s`}
              </button>
            ))}
          </div>
        </div>

        {/* Media grid */}
        {sitesLoading || isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-blue-600" size={30} />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            Failed to load media. Please check your API response.
          </div>
        ) : !siteId ? (
          <EmptyState
            icon={ImageIcon}
            title="No website selected"
            text="Select a website to manage its media."
          />
        ) : filteredMedia.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="No media found"
            text="Upload images or videos to get started."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredMedia.map((item) => (
              <div
                key={item._id}
                className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedMedia(item)}
                  className="relative block aspect-square w-full overflow-hidden bg-gray-100"
                >
                  {item.resourceType === "video" ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-900 text-white">
                      <Video size={42} />
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.name || "Uploaded media"}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}

                  {item.resourceType === "video" && (
                    <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                      VIDEO
                    </span>
                  )}
                </button>

                <div className="p-3">
                  <p
                    className="truncate text-sm font-medium text-gray-800"
                    title={item.name}
                  >
                    {item.name || "Untitled"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatSize(item.size)}
                    {item.format ? ` · ${item.format}` : ""}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.url)}
                      className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                      <Copy size={14} />
                      Copy URL
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={isDeleting}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete media"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {isFetching && !isLoading && (
          <p className="text-center text-xs text-gray-400">
            Refreshing media...
          </p>
        )}
      </div>

      {/* Preview modal */}
      {selectedMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 p-4">
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-gray-900">
                  {selectedMedia.name}
                </h2>
                <p className="text-xs text-gray-500">
                  {selectedMedia.resourceType} ·{" "}
                  {formatSize(selectedMedia.size)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMedia(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex max-h-[65vh] items-center justify-center bg-gray-100 p-4">
              {selectedMedia.resourceType === "video" ? (
                <video
                  src={selectedMedia.url}
                  controls
                  className="max-h-[60vh] max-w-full"
                />
              ) : (
                <img
                  src={selectedMedia.url}
                  alt={selectedMedia.name}
                  className="max-h-[60vh] max-w-full object-contain"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <button
                type="button"
                onClick={() => handleCopy(selectedMedia.url)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <Copy size={16} />
                Copy URL
              </button>

              <a
                href={selectedMedia.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <ExternalLink size={16} />
                Open Original
              </a>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
