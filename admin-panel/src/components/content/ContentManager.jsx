"use client";

import { useState } from "react";
import { Plus, Search, Pencil, Trash2, Loader2 } from "lucide-react";

import AdminLayout from "@/components/layout/AdminLayout";
import Modal from "@/components/common/Modal";
import SiteSelect from "@/components/common/SiteSelect";
import EmptyState from "@/components/common/EmptyState";
import { Field, Toggle, FormError, ModalActions } from "@/components/common/Field";
import useSelectedSite from "@/hooks/useSelectedSite";

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Maps API documents <-> form state for each content type
const KINDS = {
  page: {
    toForm: (i = {}) => ({
      title: i.title || "",
      slug: i.slug || "",
      published: !!i.published,
      content: typeof i.content?.body === "string" ? i.content.body : "",
      seoTitle: i.seo?.title || "",
      seoDescription: i.seo?.description || "",
    }),
    toPayload: (f) => ({
      title: f.title.trim(),
      slug: f.slug.trim(),
      published: f.published,
      content: { body: f.content },
      seo: { title: f.seoTitle, description: f.seoDescription },
    }),
  },
  post: {
    toForm: (i = {}) => ({
      title: i.title || "",
      slug: i.slug || "",
      published: !!i.published,
      excerpt: i.excerpt || "",
      image: i.image || "",
      content: i.content || "",
    }),
    toPayload: (f) => ({
      title: f.title.trim(),
      slug: f.slug.trim(),
      published: f.published,
      excerpt: f.excerpt,
      image: f.image,
      content: f.content,
    }),
  },
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function ContentManager({ kind, singular, plural, description, Icon, api }) {
  const config = KINDS[kind];
  const { sites, site, siteId, select, isLoading: sitesLoading } = useSelectedSite();

  const { data: items = [], isLoading, isError } = api.useList(siteId, { skip: !siteId });
  const [create, { isLoading: creating }] = api.useCreate();
  const [update, { isLoading: updating }] = api.useUpdate();
  const [remove] = api.useRemove();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(config.toForm());
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState("");

  const filtered = items.filter((i) => {
    const matches = `${i.title} ${i.slug}`.toLowerCase().includes(search.toLowerCase());
    const state = status === "all" || (status === "published") === !!i.published;
    return matches && state;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(config.toForm());
    setSlugTouched(false);
    setError("");
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm(config.toForm(item));
    setSlugTouched(true);
    setError("");
    setOpen(true);
  };

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const onTitle = (value) =>
    setForm((f) => ({
      ...f,
      title: value,
      slug: slugTouched ? f.slug : slugify(value),
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = config.toPayload(form);
      if (editing) await update({ id: editing._id, ...payload }).unwrap();
      else await create({ site: siteId, ...payload }).unwrap();
      setOpen(false);
    } catch (err) {
      setError(err?.data?.error || `Unable to save ${singular.toLowerCase()}`);
    }
  };

  const onDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`)) return;
    try {
      await remove(item._id).unwrap();
    } catch (err) {
      window.alert(err?.data?.error || `Unable to delete ${singular.toLowerCase()}`);
    }
  };

  const noSites = !sitesLoading && sites.length === 0;

  return (
    <AdminLayout>
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{plural}</h1>
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          </div>

          <button
            onClick={openCreate}
            disabled={!siteId}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            New {singular.toLowerCase()}
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <SiteSelect sites={sites} value={siteId} onChange={select} />

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
            <Search size={19} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${plural.toLowerCase()} by title or slug...`}
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-sm">
            {["all", "published", "draft"].map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-lg px-3 py-2 font-medium capitalize ${
                  status === s ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {noSites ? (
          <EmptyState
            icon={Icon}
            title="No websites yet"
            text={`Add a website first, then you can create ${plural.toLowerCase()} for it.`}
          />
        ) : isLoading || sitesLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-blue-600" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            Unable to load {plural.toLowerCase()}. Check your API connection and permissions.
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Icon}
            title={`No ${plural.toLowerCase()} found`}
            text={
              items.length === 0
                ? `Create the first ${singular.toLowerCase()} for ${site?.name || "this website"}.`
                : "Try a different search or filter."
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Last updated</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">/{item.slug}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.published
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(item.updatedAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(item)}
                            title={`Edit ${singular.toLowerCase()}`}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => onDelete(item)}
                            title={`Delete ${singular.toLowerCase()}`}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {open && (
        <Modal
          size="xl"
          title={editing ? `Edit ${singular.toLowerCase()}` : `New ${singular.toLowerCase()}`}
          subtitle={site ? `For ${site.name}` : undefined}
          onClose={() => setOpen(false)}
        >
          <form onSubmit={submit} className="space-y-4 p-5">
            <Field
              label="Title"
              required
              value={form.title}
              onChange={(e) => onTitle(e.target.value)}
              placeholder={kind === "page" ? "About us" : "Our latest news"}
            />
            <Field
              label="Slug"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
              hint="Used in the URL. Lowercase letters, numbers and hyphens only."
            />

            {kind === "post" && (
              <>
                <Field
                  label="Excerpt"
                  textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => set("excerpt", e.target.value)}
                  placeholder="A short summary shown in post lists"
                />
                <Field
                  label="Featured image URL"
                  value={form.image}
                  onChange={(e) => set("image", e.target.value)}
                  placeholder="Paste a link from the Media Library"
                />
              </>
            )}

            <Field
              label="Content"
              textarea
              rows={10}
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              placeholder="Write your content here (HTML or Markdown, depending on your website)"
            />

            {kind === "page" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="SEO title"
                  value={form.seoTitle}
                  onChange={(e) => set("seoTitle", e.target.value)}
                />
                <Field
                  label="SEO description"
                  value={form.seoDescription}
                  onChange={(e) => set("seoDescription", e.target.value)}
                />
              </div>
            )}

            <Toggle
              label="Published"
              description="Visitors can only see published content."
              checked={form.published}
              onChange={(v) => set("published", v)}
            />

            <FormError message={error} />
            <ModalActions
              onCancel={() => setOpen(false)}
              loading={creating || updating}
              submitLabel={editing ? "Save changes" : `Create ${singular.toLowerCase()}`}
            />
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
}