import { redirect } from "next/navigation";

export default function AdminVisitorsRedirectPage() {
  redirect("/admin/enquiries");
}
