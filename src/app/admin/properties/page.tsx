"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import rawEnquiries from "@/data/enquiries.json";
import {
  IconMail,
  IconPhone,
  IconPlus,
  IconSearch,
  IconX,
} from "@/components/Icons";

interface EnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  enquiryType: string;
  interestedProject?: string | null;
  preferredLocation?: string | null;
  budgetRange?: string | null;
  message: string;
  propertySlug?: string | null;
  propertyName?: string | null;
  source: string;
  status: "NEW" | "IN_PROGRESS" | "CONTACTED" | "CLOSED";
  createdAt: string;
}

export default function AdminPropertiesPage() {
  const [activeTab, setActiveTab] = useState<"properties" | "enquiries">("properties");

  // Properties State
  const [properties, setProperties] = useState<Property[]>(rawProperties as unknown as Property[]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");

  // Enquiries State
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(rawEnquiries as EnquiryItem[]);
  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState("ALL");

  // Modal State for Add / Edit Property
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formBuilder, setFormBuilder] = useState("");
  const [formCity, setFormCity] = useState("Greater Noida East");
  const [formLocality, setFormLocality] = useState("");
  const [formPriceLakh, setFormPriceLakh] = useState("150");
  const [formPriceLabel, setFormPriceLabel] = useState("₹1.50 Cr – ₹2.50 Cr");
  const [formConfigs, setFormConfigs] = useState("3 BHK, 4 BHK");
  const [formPossession, setFormPossession] = useState("Under Construction");
  const [formCategory, setFormCategory] = useState("Luxury");
  const [formImage, setFormImage] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSaving, setFormSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const refreshProperties = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/properties?all=true");
      const data = await res.json();
      if (data.properties) {
        setProperties(data.properties);
      }
    } catch (err) {
      console.error("Failed to load properties:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnquiries = async () => {
    try {
      const res = await fetch("/api/enquiry");
      const data = await res.json();
      if (data.enquiries) {
        setEnquiries(data.enquiries);
      }
    } catch (err) {
      console.error("Failed to load enquiries:", err);
    }
  };

  const openAddModal = () => {
    setEditingProperty(null);
    setFormName("");
    setFormSlug("");
    setFormBuilder("");
    setFormCity("Greater Noida East");
    setFormLocality("");
    setFormPriceLakh("150");
    setFormPriceLabel("₹1.50 Cr – ₹2.50 Cr");
    setFormConfigs("3 BHK, 4 BHK");
    setFormPossession("Under Construction");
    setFormCategory("Luxury");
    setFormImage("/images/properties/default-prop.jpg");
    setFormDescription("");
    setFeedbackMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (prop: Property) => {
    setEditingProperty(prop);
    setFormName(prop.name);
    setFormSlug(prop.slug);
    setFormBuilder(prop.builder?.name || "");
    setFormCity(prop.city);
    setFormLocality(prop.locality || "");
    setFormPriceLakh(String(prop.priceLakh || 150));
    setFormPriceLabel(prop.priceRangeLabel);
    setFormConfigs(prop.configs);
    setFormPossession(prop.possession);
    setFormCategory(prop.category);
    setFormImage(prop.image);
    setFormDescription(prop.description);
    setFeedbackMsg("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSaving(true);
    setFeedbackMsg("");

    const payload = {
      name: formName,
      slug: formSlug || formName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      builder: { name: formBuilder },
      city: formCity,
      locality: formLocality,
      priceLakh: parseFloat(formPriceLakh) || 150,
      priceRangeLabel: formPriceLabel,
      configs: formConfigs,
      possession: formPossession,
      category: formCategory,
      image: formImage,
      description: formDescription,
    };

    try {
      if (editingProperty) {
        // Update
        const res = await fetch(`/api/properties/${editingProperty.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update property");
        setFeedbackMsg("Property updated successfully!");
      } else {
        // Create
        const res = await fetch("/api/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create property");
        setFeedbackMsg("Property created successfully!");
      }

      await refreshProperties();
      setTimeout(() => setIsModalOpen(false), 900);
    } catch (err: unknown) {
      setFeedbackMsg(err instanceof Error ? err.message : "Error saving property");
    } finally {
      setFormSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        await refreshProperties();
      } else {
        alert("Failed to delete property");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch("/api/enquiry", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        await fetchEnquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter properties
  const filtered = properties.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.builder?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase());
    const matchesCity = selectedCity === "all" || p.city.toLowerCase() === selectedCity.toLowerCase();
    return matchesSearch && matchesCity;
  });

  // Filter enquiries
  const filteredEnquiries = enquiries.filter((e) => {
    const q = enquirySearch.toLowerCase().trim();
    const matchesQuery =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.phone.includes(q) ||
      (e.email && e.email.toLowerCase().includes(q)) ||
      (e.interestedProject && e.interestedProject.toLowerCase().includes(q)) ||
      (e.preferredLocation && e.preferredLocation.toLowerCase().includes(q)) ||
      e.enquiryType.toLowerCase().includes(q);

    const matchesStatus =
      enquiryStatusFilter === "ALL" || e.status === enquiryStatusFilter;

    return matchesQuery && matchesStatus;
  });

  const uniqueCities = Array.from(new Set(properties.map((p) => p.city).filter(Boolean))).sort();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-foreground">
      {/* Admin Top Header */}
      <header className="border-b border-[var(--border)] bg-[var(--primary)] py-4 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-extrabold text-white text-lg tracking-tight">
              Aastha Realators Homes
            </Link>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
              Admin Control Center
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/properties" className="text-white/80 hover:text-white">
              Properties List →
            </Link>
            <Link href="/contact" className="text-white/80 hover:text-white">
              Contact Page →
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-4 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("properties")}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === "properties"
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-muted-foreground hover:bg-[var(--bg)] hover:text-foreground"
            }`}
          >
            Active Properties ({properties.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("enquiries")}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === "enquiries"
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-muted-foreground hover:bg-[var(--bg)] hover:text-foreground"
            }`}
          >
            Lead Enquiries ({enquiries.length})
          </button>
        </div>

        {/* TAB 1: PROPERTIES MANAGEMENT */}
        {activeTab === "properties" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  Property Listings Management
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Total Managed Inventory: <strong className="text-primary">{properties.length} Active Developments</strong> across Delhi NCR
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-xs font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
              >
                <IconPlus className="h-4 w-4" />
                Add New Property
              </button>
            </div>

            {/* Search & Filters */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[260px] max-w-md">
                <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by name, builder, or city..."
                  className="w-full rounded-full border border-[var(--border)] bg-white py-2 pl-10 pr-4 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">City:</span>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="all">All Corridors ({uniqueCities.length})</option>
                  {uniqueCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Properties Table */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs">
              {loading ? (
                <div className="p-12 text-center text-sm text-muted-foreground">
                  Loading properties database...
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-12 text-center text-sm text-muted-foreground">
                  No matching properties found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-muted-foreground font-semibold">
                        <th className="p-3.5 pl-5">Property</th>
                        <th className="p-3.5">Developer</th>
                        <th className="p-3.5">Location</th>
                        <th className="p-3.5">Pricing</th>
                        <th className="p-3.5">Configs</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 pr-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {filtered.map((p) => (
                        <tr key={p.id} className="hover:bg-[var(--bg)]/70 transition-colors">
                          <td className="p-3.5 pl-5">
                            <div className="flex items-center gap-3">
                              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-muted">
                                <Image
                                  src={p.image || "/images/properties/default-prop.jpg"}
                                  alt={p.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <span className="font-bold text-foreground text-sm block line-clamp-1">
                                  {p.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-mono">
                                  /properties/{p.slug}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 font-semibold text-primary">{p.builder?.name}</td>
                          <td className="p-3.5 text-muted-foreground">
                            {p.locality ? `${p.locality}, ` : ""}{p.city}
                          </td>
                          <td className="p-3.5 font-bold text-foreground">{p.priceRangeLabel}</td>
                          <td className="p-3.5 text-muted-foreground">{p.configs}</td>
                          <td className="p-3.5">
                            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                              {p.possession}
                            </span>
                          </td>
                          <td className="p-3.5 pr-5 text-right space-x-2">
                            <Link
                              href={`/properties/${p.slug}`}
                              target="_blank"
                              className="inline-flex rounded-lg bg-[var(--bg)] px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-[var(--border)]"
                            >
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="inline-flex rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary hover:text-white transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id, p.name)}
                              className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-600 hover:text-white transition-colors"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRIES & LEAD MANAGEMENT */}
        {activeTab === "enquiries" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  Customer Enquiries &amp; Site Tour Requests
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Manage incoming client requirements, project requests, and scheduled consultations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchEnquiries}
                  className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Refresh Enquiries
                </button>
              </div>
            </div>

            {/* Enquiries Filter Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[260px] max-w-md">
                <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search customer name, phone, project..."
                  className="w-full rounded-full border border-[var(--border)] bg-white py-2 pl-10 pr-4 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Status:</span>
                <select
                  value={enquiryStatusFilter}
                  onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                  className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="ALL">All Statuses ({enquiries.length})</option>
                  <option value="NEW">New</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            </div>

            {/* Enquiries Table */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs">
              {filteredEnquiries.length === 0 ? (
                <div className="p-12 text-center text-sm text-muted-foreground">
                  No enquiries recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-muted-foreground font-semibold">
                        <th className="p-3.5 pl-5">Date</th>
                        <th className="p-3.5">Customer</th>
                        <th className="p-3.5">Type &amp; Budget</th>
                        <th className="p-3.5">Project / Location</th>
                        <th className="p-3.5">Requirement Message</th>
                        <th className="p-3.5 pr-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {filteredEnquiries.map((enq) => (
                        <tr key={enq.id} className="hover:bg-[var(--bg)]/70 transition-colors">
                          <td className="p-3.5 pl-5 text-muted-foreground font-mono text-[11px] whitespace-nowrap">
                            {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-foreground text-sm block">
                              {enq.name}
                            </span>
                            <div className="mt-1 flex flex-col gap-0.5 text-muted-foreground">
                              <a
                                href={`tel:${enq.phone}`}
                                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                              >
                                <IconPhone className="h-3 w-3" />
                                {enq.phone}
                              </a>
                              {enq.email && (
                                <a
                                  href={`mailto:${enq.email}`}
                                  className="inline-flex items-center gap-1 text-[11px] hover:underline"
                                >
                                  <IconMail className="h-3 w-3" />
                                  {enq.email}
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span className="inline-block rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                              {enq.enquiryType}
                            </span>
                            {enq.budgetRange && (
                              <span className="block mt-1 font-semibold text-foreground">
                                {enq.budgetRange}
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 text-muted-foreground">
                            {enq.interestedProject && (
                              <span className="font-bold text-foreground block">
                                {enq.interestedProject}
                              </span>
                            )}
                            {enq.preferredLocation && (
                              <span className="text-[11px] text-muted-foreground block">
                                {enq.preferredLocation}
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 max-w-xs">
                            <p className="text-muted-foreground line-clamp-3 leading-relaxed">
                              {enq.message}
                            </p>
                          </td>
                          <td className="p-3.5 pr-5">
                            <select
                              value={enq.status}
                              onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                              className={`rounded-full px-2.5 py-1 text-xs font-bold border focus:outline-none ${
                                enq.status === "NEW"
                                  ? "bg-amber-100 text-amber-800 border-amber-300"
                                  : enq.status === "IN_PROGRESS"
                                  ? "bg-blue-100 text-blue-800 border-blue-300"
                                  : enq.status === "CONTACTED"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                  : "bg-gray-100 text-gray-800 border-gray-300"
                              }`}
                            >
                              <option value="NEW">NEW</option>
                              <option value="IN_PROGRESS">IN_PROGRESS</option>
                              <option value="CONTACTED">CONTACTED</option>
                              <option value="CLOSED">CLOSED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Property Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <h2 className="text-lg font-bold text-foreground">
                {editingProperty ? `Edit "${editingProperty.name}"` : "Add New Property Listing"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>

            {feedbackMsg && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {feedbackMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-foreground mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-foreground mb-1">Developer Name *</label>
                  <input
                    type="text"
                    required
                    value={formBuilder}
                    onChange={(e) => setFormBuilder(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-foreground mb-1">City / Corridor *</label>
                  <input
                    type="text"
                    required
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-foreground mb-1">Locality</label>
                  <input
                    type="text"
                    value={formLocality}
                    onChange={(e) => setFormLocality(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-foreground mb-1">Price Label *</label>
                  <input
                    type="text"
                    required
                    value={formPriceLabel}
                    onChange={(e) => setFormPriceLabel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-foreground mb-1">Price (in Lakhs)</label>
                  <input
                    type="number"
                    value={formPriceLakh}
                    onChange={(e) => setFormPriceLakh(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-foreground mb-1">Configurations *</label>
                  <input
                    type="text"
                    required
                    value={formConfigs}
                    onChange={(e) => setFormConfigs(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-foreground mb-1">Construction Status</label>
                  <select
                    value={formPossession}
                    onChange={(e) => setFormPossession(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="Under Construction">Under Construction</option>
                    <option value="New Launch">New Launch</option>
                    <option value="Pre Launch">Pre Launch</option>
                    <option value="Ready to Move">Ready to Move</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-foreground mb-1">Segment / Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="Luxury">Luxury</option>
                    <option value="Ultra Luxury">Ultra Luxury</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Cover Image Path / URL</label>
                <input
                  type="text"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="/images/properties/..."
                  className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] p-2.5 text-foreground focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full border border-[var(--border)] px-5 py-2 font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSaving}
                  className="rounded-full bg-primary px-6 py-2 font-bold text-white shadow-md hover:bg-primary/90 disabled:opacity-50"
                >
                  {formSaving ? "Saving..." : editingProperty ? "Save Changes" : "Create Property"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
