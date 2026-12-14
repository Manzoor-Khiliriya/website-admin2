
"use client";

import { useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  KeyRound,
  X,
  Loader2,
  ShieldCheck,
  Globe,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";

import AdminLayout from "@/components/layout/AdminLayout";

import { useGetSitesQuery } from "@/redux/api/siteApiSlice";

import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useResetUserPasswordMutation,
  useDeleteUserMutation,
} from "@/redux/api/userApiSlice";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "editor",
  sites: [],
};

export default function UsersPage() {
  const {
    data: usersResponse,
    isLoading: usersLoading,
    error: usersError,
  } = useGetUsersQuery();

  const {
    data: sitesResponse,
    isLoading: sitesLoading,
  } = useGetSitesQuery();

  const [createUser, { isLoading: isCreating }] =
    useCreateUserMutation();

  const [updateUser, { isLoading: isUpdating }] =
    useUpdateUserMutation();

  const [resetUserPassword, { isLoading: isResetting }] =
    useResetUserPasswordMutation();

  const [deleteUser, { isLoading: isDeleting }] =
    useDeleteUserMutation();

  const users = Array.isArray(usersResponse)
    ? usersResponse
    : usersResponse?.users || usersResponse?.data || [];

  const sites = Array.isArray(sitesResponse)
    ? sitesResponse
    : sitesResponse?.sites || sitesResponse?.data || [];

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [passwordUser, setPasswordUser] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [newPassword, setNewPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchValue) ||
        (user.email || "").toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(initialForm);
    setErrorMessage("");
    setShowPassword(false);
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);

    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "editor",
      sites: (user.sites || []).map((site) =>
        typeof site === "object" ? site._id : site
      ),
    });

    setErrorMessage("");
    setShowPassword(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setForm(initialForm);
    setErrorMessage("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSiteToggle = (siteId) => {
    setForm((prev) => ({
      ...prev,
      sites: prev.sites.includes(siteId)
        ? prev.sites.filter((id) => id !== siteId)
        : [...prev.sites, siteId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.name.trim() || !form.email.trim()) {
      setErrorMessage("Name and email are required.");
      return;
    }

    if (!editingUser && !form.password.trim()) {
      setErrorMessage("Password is required for a new user.");
      return;
    }

    if (form.role === "editor" && form.sites.length === 0) {
      setErrorMessage("Please assign at least one website to the editor.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      sites: form.role === "superadmin" ? [] : form.sites,
    };

    try {
      if (editingUser) {
        await updateUser({
          id: editingUser._id,
          ...payload,
        }).unwrap();
      } else {
        await createUser({
          ...payload,
          password: form.password,
        }).unwrap();
      }

      closeModal();
      alert(editingUser ? "User updated successfully." : "User created successfully.");
    } catch (err) {
      setErrorMessage(
        err?.data?.message || "Unable to save user. Please try again."
      );
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) return;

    try {
      await deleteUser(user._id).unwrap();
      alert("User deleted successfully.");
    } catch (err) {
      alert(err?.data?.message || "Unable to delete user.");
    }
  };

  const openPasswordModal = (user) => {
    setPasswordUser(user);
    setNewPassword("");
    setErrorMessage("");
    setShowPasswordModal(true);
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (newPassword.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    try {
      await resetUserPassword({
        id: passwordUser._id,
        password: newPassword,
      }).unwrap();

      setShowPasswordModal(false);
      setPasswordUser(null);
      setNewPassword("");
      alert("Password reset successfully.");
    } catch (err) {
      setErrorMessage(
        err?.data?.message || "Unable to reset password."
      );
    }
  };

  const getSiteNames = (user) => {
    if (user.role === "superadmin") return "All websites";

    return (user.sites || [])
      .map((assignedSite) => {
        if (typeof assignedSite === "object") {
          return assignedSite.name || assignedSite.slug;
        }

        return sites.find((site) => site._id === assignedSite)?.name;
      })
      .filter(Boolean)
      .join(", ") || "No websites assigned";
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* Page header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              User Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage admin users and their website permissions.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <UserPlus size={18} />
            Add User
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={Users}
            title="Total Users"
            value={users.length}
          />

          <StatCard
            icon={ShieldCheck}
            title="Superadmins"
            value={users.filter((u) => u.role === "superadmin").length}
          />

          <StatCard
            icon={Globe}
            title="Editors"
            value={users.filter((u) => u.role === "editor").length}
          />
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Roles</option>
            <option value="superadmin">Superadmin</option>
            <option value="editor">Editor</option>
          </select>
        </div>

        {/* Users table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {usersLoading || sitesLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-blue-600" size={30} />
            </div>
          ) : usersError ? (
            <div className="p-8 text-center text-sm text-red-600">
              Failed to load users. Check your API response and permissions.
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto mb-3 text-slate-300" size={38} />
              <h3 className="font-semibold text-slate-800">
                No users found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add a user or change your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Assigned Websites</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                            {getInitials(user.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="font-medium text-slate-800">
                              {user.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                              <Mail size={12} />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            user.role === "superadmin"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {user.role === "superadmin"
                            ? "Superadmin"
                            : "Editor"}
                        </span>
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate text-sm text-slate-600">
                          {getSiteNames(user)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            title="Edit user"
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openPasswordModal(user)}
                            title="Reset password"
                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                          >
                            <KeyRound size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            title="Delete user"
                            disabled={isDeleting}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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
          )}

          {!usersLoading && users.length > 0 && (
            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit modal */}
      {showModal && (
        <Modal onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <ModalHeader
              title={editingUser ? "Edit User" : "Create User"}
              subtitle={
                editingUser
                  ? "Update user details and website permissions."
                  : "Create a new CMS admin account."
              }
              onClose={closeModal}
            />

            {errorMessage && <ErrorMessage message={errorMessage} />}

            <div className="space-y-4">
              <FormField label="Full Name">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                  className={inputClass}
                />
              </FormField>

              <FormField label="Email Address">
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                  className={inputClass}
                />
              </FormField>

              {!editingUser && (
                <FormField label="Password">
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Create password"
                      required
                      minLength={8}
                      className={`${inputClass} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Use at least 8 characters.
                  </p>
                </FormField>
              )}

              <FormField label="User Role">
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="editor">Editor</option>
                  <option value="superadmin">Superadmin</option>
                </select>
              </FormField>

              {form.role === "editor" && (
                <FormField label="Assign Websites">
                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                    {sites.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No websites available.
                      </p>
                    ) : (
                      sites.map((site) => (
                        <label
                          key={site._id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.sites.includes(site._id)}
                            onChange={() => handleSiteToggle(site._id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />

                          <span className="text-sm font-medium text-slate-700">
                            {site.name}
                          </span>

                          <span className="ml-auto text-xs text-slate-400">
                            {site.domain}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Editors can access only the websites selected here.
                  </p>
                </FormField>
              )}

              {form.role === "superadmin" && (
                <div className="rounded-lg bg-purple-50 p-3 text-sm text-purple-700">
                  Superadmins have access to all websites. Individual website
                  assignments are not required.
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isCreating || isUpdating}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {(isCreating || isUpdating) && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {editingUser ? "Save Changes" : "Create User"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reset password modal */}
      {showPasswordModal && (
        <Modal onClose={() => setShowPasswordModal(false)}>
          <form onSubmit={handlePasswordReset} className="space-y-5">
            <ModalHeader
              title="Reset Password"
              subtitle={`Set a new password for ${passwordUser?.name || "this user"}.`}
              onClose={() => setShowPasswordModal(false)}
            />

            {errorMessage && <ErrorMessage message={errorMessage} />}

            <FormField label="New Password">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                minLength={8}
                required
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                Password must contain at least 8 characters.
              </p>
            </FormField>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isResetting}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {isResetting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Reset Password
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function StatCard({ icon: Icon, title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <Icon size={21} />
        </div>
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        {children}
      </div>
    </div>
  );
}

function ModalHeader({ title, subtitle, onClose }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X size={19} />
      </button>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function ErrorMessage({ message }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
      {message}
    </div>
  );
}
