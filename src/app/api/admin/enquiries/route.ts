import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/admin/auth";
import { getAllEnquiries, updateEnquiry } from "@/lib/admin/db";
import { EnquiryStatus } from "@/lib/admin/types";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const user = await verifyAdminToken(token);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.toLowerCase().trim() || "";
  const status = searchParams.get("status") || "ALL";
  const property = searchParams.get("property") || "ALL";
  const sort = searchParams.get("sort") || "newest";

  let list = getAllEnquiries();

  // Search filter
  if (search) {
    list = list.filter(
      (e) =>
        e.name.toLowerCase().includes(search) ||
        e.phone.includes(search) ||
        (e.email && e.email.toLowerCase().includes(search)) ||
        (e.propertyName && e.propertyName.toLowerCase().includes(search))
    );
  }

  // Status filter
  if (status !== "ALL") {
    list = list.filter((e) => e.status.toLowerCase() === status.toLowerCase());
  }

  // Property filter
  if (property !== "ALL") {
    list = list.filter(
      (e) =>
        e.propertySlug === property ||
        e.propertyId === property ||
        (e.propertyName && e.propertyName.toLowerCase() === property.toLowerCase())
    );
  }

  // Sort
  if (sort === "oldest") {
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else {
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return NextResponse.json({ enquiries: list, total: list.length });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const user = await verifyAdminToken(token);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const { id, status, newNote, assignedAdmin } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Missing enquiry id" }, { status: 400 });
    }

    const updated = updateEnquiry(id, {
      status: status as EnquiryStatus,
      assignedAdmin,
      newNote: newNote ? { text: newNote, admin: user.name } : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, enquiry: updated });
  } catch (error) {
    console.error("PATCH /api/admin/enquiries error:", error);
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 });
  }
}
