"use client";

import { useState } from "react";
import {
  Globe,
  Plus,
  Search,
  Pencil,
  ExternalLink,
  LayoutGrid,
  FileText,
  Newspaper,
  X,
  Loader2,
} from "lucide-react";

import {
  useGetSitesQuery,
  useCreateSiteMutation,
  useUpdateSiteMutation,
} from "@/redux/api/siteApiSlice";

import AdminLayout from "@/components/layout/AdminLayout";

const emptyForm = {
  name: "",
  slug: "",
  domain: "",
  settings: {
    primaryColor: "#2563eb",
    contactEmail: "",
    contactPhone: "",
  },
};

export default function WebsitesPage() {
  const { data: sites = [], isLoading, isError } = useGetSitesQuery();

  const [createSite, { isLoading: creating }] = useCreateSiteMutation();
  const [updateSite, { isLoading: updating }] = useUpdateSiteMutation();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const filteredSites = sites.filter((site) =>
    `${site.name} ${site.domain} ${site.slug}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingSite(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (site) => {
    setEditingSite(site);

    setForm({
      name: site.name || "",
      slug: site.slug || "",
      domain: site.domain || "",
      settings: {
        primaryColor: site.settings?.primaryColor || "#2563eb",
        contactEmail: site.settings?.contactEmail || "",
        contactPhone: site.settings?.contactPhone || "",
      },
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("settings.")) {
      const key = name.split(".")[1];

      setForm((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          [key]: value,
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingSite) {
        await updateSite({
          id: editingSite._id,
          ...form,
        }).unwrap();
      } else {
        await createSite(form).unwrap();
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingSite(null);
    } catch (err) {
      setError(err?.data?.error || "Unable to save website");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-7">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Websites
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage all your websites from one centralized workspace.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Website
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Websites"
            value={sites.length}
            icon={<Globe size={20} />}
          />
          <StatCard
            title="Total Pages"
            value="—"
            icon={<FileText size={20} />}
          />
          <StatCard
            title="Total Posts"
            value="—"
            icon={<Newspaper size={20} />}
          />
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Search size={19} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search websites by name or domain..."
            className="w-full text-sm outline-none"
          />
        </div>

        {/* Website cards */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-blue-600" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            Unable to load websites. Check your API connection and permissions.
          </div>
        ) : filteredSites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Globe className="mx-auto mb-3 text-slate-400" size={36} />
            <h3 className="font-semibold text-slate-800">
              No websites found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add your first website to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredSites.map((site) => (
              <div
                key={site._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between border-b border-slate-100 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Globe size={24} />
                  </div>

                  <button
                    onClick={() => openEdit(site)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                    title="Edit website"
                  >
                    <Pencil size={17} />
                  </button>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {site.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {site.domain || site.slug}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="rounded-md bg-slate-100 px-2 py-1">
                      {site.slug}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
                      Registered
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Pages</p>
                      <p className="mt-1 font-semibold text-slate-800">—</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Posts</p>
                      <p className="mt-1 font-semibold text-slate-800">—</p>
                    </div>
                  </div>

                  {site.domain && (
                    <a
                      href={
                        site.domain.startsWith("http")
                          ? site.domain
                          : `https://${site.domain}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Visit Website
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingSite ? "Edit Website" : "Add Website"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Configure your website details.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <FormField
                label="Website Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="My Website"
              />

              <FormField
                label="Website Slug"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="my-website"
              />

              <FormField
                label="Domain"
                name="domain"
                value={form.domain}
                onChange={handleChange}
                placeholder="www.example.com"
              />

              <FormField
                label="Contact Email"
                name="settings.contactEmail"
                value={form.settings.contactEmail}
                onChange={handleChange}
                placeholder="info@example.com"
              />

              <FormField
                label="Contact Phone"
                name="settings.contactPhone"
                value={form.settings.contactPhone}
                onChange={handleChange}
                placeholder="+91 9876543210"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Primary Brand Color
                </label>

                <input
                  type="color"
                  name="settings.primaryColor"
                  value={form.settings.primaryColor}
                  onChange={handleChange}
                  className="h-11 w-full cursor-pointer rounded-lg border border-slate-200 p-1"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || updating}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {(creating || updating) && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  {editingSite ? "Save Changes" : "Create Website"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      </div>

      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        {icon}
      </div>
    </div>
  );
}

function FormField({ label, ...props }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        {...props}
        required={props.name === "name" || props.name === "slug"}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}