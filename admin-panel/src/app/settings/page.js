
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Palette,
  Globe,
  Phone,
  Share2,
  Search,
  Image as ImageIcon,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import AdminLayout from "@/components/layout/AdminLayout";
import SiteSelect from "@/components/common/SiteSelect";

import useSelectedSite from "@/hooks/useSelectedSite";

import {
  useGetSiteByIdQuery,
  useUpdateSiteMutation,
} from "@/redux/api/siteApiSlice";

const defaultSettings = {
  logo: "",
  favicon: "",
  primaryColor: "#2563eb",
  secondaryColor: "#64748b",
  tagline: "",
  contactEmail: "",
  contactPhone: "",
  address: "",

  socialLinks: {
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
  },

  seo: {
    title: "",
    description: "",
    keywords: [],
  },
};

export default function SettingsPage() {
  const {
    sites,
    siteId,
    select,
    isLoading: sitesLoading,
  } = useSelectedSite();

  const {
    data: siteResponse,
    isLoading: siteLoading,
    isFetching,
    error: siteError,
  } = useGetSiteByIdQuery(siteId, {
    skip: !siteId,
  });

  const [updateSite, { isLoading: isSaving }] =
    useUpdateSiteMutation();

  const [form, setForm] = useState(defaultSettings);
  const [keywordsText, setKeywordsText] = useState("");

  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  // Support both { site: {...} } and direct site responses.
  const currentSite =
    siteResponse?.site ||
    siteResponse?.data?.site ||
    siteResponse?.data ||
    siteResponse ||
    null;

  // Load settings whenever the selected website changes.
  useEffect(() => {
    if (!currentSite || currentSite._id !== siteId) return;

    const settings = currentSite.settings || {};

    const nextSettings = {
      ...defaultSettings,
      ...settings,

      socialLinks: {
        ...defaultSettings.socialLinks,
        ...(settings.socialLinks || {}),
      },

      seo: {
        ...defaultSettings.seo,
        ...(settings.seo || {}),
      },
    };

    setForm(nextSettings);
    setKeywordsText(
      Array.isArray(nextSettings.seo.keywords)
        ? nextSettings.seo.keywords.join(", ")
        : ""
    );

    setFeedback({
      type: "",
      message: "",
    });
  }, [currentSite, siteId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [name]: value,
      },
    }));
  };

  const handleSeoChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [name]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!siteId) return;

    setFeedback({
      type: "",
      message: "",
    });

    const keywords = keywordsText
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    const settingsPayload = {
      ...form,

      socialLinks: {
        ...form.socialLinks,
      },

      seo: {
        ...form.seo,
        keywords,
      },
    };

    try {
      await updateSite({
        id: siteId,
        settings: settingsPayload,
      }).unwrap();

      setFeedback({
        type: "success",
        message: "Website settings saved successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.data?.message ||
          "Unable to save website settings. Please try again.",
      });
    }
  };

  const isLoading = sitesLoading || siteLoading;

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Settings className="text-blue-600" size={23} />
              <h1 className="text-2xl font-bold text-slate-900">
                Website Settings
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Manage branding, contact details, social links and SEO.
            </p>
          </div>

          <button
            type="submit"
            form="website-settings-form"
            disabled={!siteId || isLoading || isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>

        {/* Website selector */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Website
          </label>

          <div className="max-w-sm">
            <SiteSelect
              sites={sites}
              value={siteId}
              onChange={select}
            />
          </div>

          {currentSite && (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Globe size={14} />
              {currentSite.domain || currentSite.slug}
            </p>
          )}
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div
            className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
              feedback.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}

            {feedback.message}
          </div>
        )}

        {isLoading || isFetching ? (
          <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-20">
            <Loader2 size={30} className="animate-spin text-blue-600" />
          </div>
        ) : !siteId ? (
          <EmptyMessage message="Select a website to manage its settings." />
        ) : siteError ? (
          <EmptyMessage message="Unable to load website settings. Please check your API." />
        ) : (
          <form
            id="website-settings-form"
            onSubmit={handleSave}
            className="space-y-6"
          >

            {/* Branding */}
            <Section
              icon={Palette}
              title="Branding & Appearance"
              description="Customize the visual identity of your website."
            >
              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <FieldLabel>Website Logo URL</FieldLabel>
                  <input
                    name="logo"
                    value={form.logo}
                    onChange={handleChange}
                    placeholder="https://example.com/logo.png"
                    className={inputClass}
                  />

                  <ImagePreview
                    src={form.logo}
                    label="Logo Preview"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Paste a logo URL from your Media Library.
                  </p>
                </div>

                <div>
                  <FieldLabel>Favicon URL</FieldLabel>
                  <input
                    name="favicon"
                    value={form.favicon}
                    onChange={handleChange}
                    placeholder="https://example.com/favicon.ico"
                    className={inputClass}
                  />

                  <ImagePreview
                    src={form.favicon}
                    label="Favicon Preview"
                    small
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Use a square favicon image or ICO file.
                  </p>
                </div>

                <div>
                  <FieldLabel>Website Tagline</FieldLabel>
                  <input
                    name="tagline"
                    value={form.tagline}
                    onChange={handleChange}
                    placeholder="Your website tagline"
                    className={inputClass}
                  />
                </div>

                <div>
                  <FieldLabel>Primary Color</FieldLabel>
                  <ColorField
                    name="primaryColor"
                    value={form.primaryColor}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <FieldLabel>Secondary Color</FieldLabel>
                  <ColorField
                    name="secondaryColor"
                    value={form.secondaryColor}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </Section>

            {/* Contact */}
            <Section
              icon={Phone}
              title="Contact Information"
              description="Manage the contact details displayed on your website."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <FieldLabel>Contact Email</FieldLabel>
                  <input
                    type="email"
                    name="contactEmail"
                    value={form.contactEmail}
                    onChange={handleChange}
                    placeholder="contact@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <FieldLabel>Contact Phone</FieldLabel>
                  <input
                    name="contactPhone"
                    value={form.contactPhone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <FieldLabel>Address</FieldLabel>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter website/company address"
                    rows={3}
                    className={inputClass}
                  />
                </div>
              </div>
            </Section>

            {/* Social links */}
            <Section
              icon={Share2}
              title="Social Media Links"
              description="Add the social media profiles for this website."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <SocialField
                  label="Facebook"
                  name="facebook"
                  value={form.socialLinks.facebook}
                  onChange={handleSocialChange}
                  placeholder="https://facebook.com/yourpage"
                />

                <SocialField
                  label="Instagram"
                  name="instagram"
                  value={form.socialLinks.instagram}
                  onChange={handleSocialChange}
                  placeholder="https://instagram.com/yourpage"
                />

                <SocialField
                  label="LinkedIn"
                  name="linkedin"
                  value={form.socialLinks.linkedin}
                  onChange={handleSocialChange}
                  placeholder="https://linkedin.com/company/yourcompany"
                />

                <SocialField
                  label="YouTube"
                  name="youtube"
                  value={form.socialLinks.youtube}
                  onChange={handleSocialChange}
                  placeholder="https://youtube.com/@yourchannel"
                />
              </div>
            </Section>

            {/* SEO */}
            <Section
              icon={Search}
              title="SEO Settings"
              description="Configure search engine metadata for this website."
            >
              <div className="space-y-5">
                <div>
                  <FieldLabel>SEO Title</FieldLabel>
                  <input
                    name="title"
                    value={form.seo.title}
                    onChange={handleSeoChange}
                    placeholder="Website title for search engines"
                    maxLength={70}
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    {form.seo.title.length}/70 characters
                  </p>
                </div>

                <div>
                  <FieldLabel>SEO Description</FieldLabel>
                  <textarea
                    name="description"
                    value={form.seo.description}
                    onChange={handleSeoChange}
                    placeholder="Describe your website for search engines..."
                    rows={3}
                    maxLength={320}
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    {form.seo.description.length}/320 characters
                  </p>
                </div>

                <div>
                  <FieldLabel>SEO Keywords</FieldLabel>
                  <textarea
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                    placeholder="web design, development, digital agency"
                    rows={3}
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Separate keywords with commas.
                  </p>
                </div>
              </div>
            </Section>

            {/* Bottom save */}
            <div className="flex justify-end border-t border-slate-200 pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {isSaving ? "Saving..." : "Save Website Settings"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

function FieldLabel({ children }) {
  return (
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}

function ColorField({ name, value, onChange }) {
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(value)
    ? value
    : "#000000";

  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        name={name}
        value={safeColor}
        onChange={onChange}
        className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
      />

      <input
        name={name}
        value={value}
        onChange={onChange}
        placeholder="#2563eb"
        className={inputClass}
      />
    </div>
  );
}

function ImagePreview({ src, label, small = false }) {
  return (
    <div className="mt-3 flex min-h-20 items-center gap-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3">
      {src ? (
        <img
          src={src}
          alt={label}
          className={`rounded-md bg-white object-contain ${
            small ? "h-12 w-12" : "h-16 w-32"
          }`}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-slate-300">
          <ImageIcon size={23} />
        </div>
      )}

      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}

function SocialField({
  label,
  name,
  value,
  onChange,
  placeholder,
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="relative">
        <input
          type="url"
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`${inputClass} pr-10`}
        />
        <ExternalLink
          size={15}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}

function EmptyMessage({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <Settings className="mx-auto mb-3 text-slate-400" size={36} />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
