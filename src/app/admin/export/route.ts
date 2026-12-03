import { NextResponse, type NextRequest } from "next/server";
import { listEnquiriesForExport } from "@/lib/admin/enquiries";
import { formatDateTime, toCsv } from "@/lib/admin/format";
import { requireAdmin } from "@/lib/admin/session";
import { parseView, statusLabel } from "@/lib/admin/statuses";
import { facilityLabel, requestLabel } from "@/lib/admin/labels";
import { isAdminConfigured } from "@/lib/supabase/config";

/** Downloads the current dashboard view as a spreadsheet-ready CSV file. */
export async function GET(request: NextRequest) {
  if (!isAdminConfigured()) return new NextResponse("Not configured", { status: 503 });
  const { supabase } = await requireAdmin();

  const params = request.nextUrl.searchParams;
  const view = parseView(params.get("status"));
  const query = (params.get("q") ?? "").trim().slice(0, 80);

  const rows = await listEnquiriesForExport(supabase, { view, query });

  const csv = toCsv(
    [
      "Reference",
      "Received",
      "Status",
      "Request",
      "Service",
      "Name",
      "Phone",
      "Email",
      "Requirement",
      "Company (older form)",
      "Facility type (older form)",
      "Site location (older form)",
      "Internal notes",
    ],
    rows.map((row) => [
      row.reference,
      formatDateTime(row.received_at),
      statusLabel(row.status),
      requestLabel(row.request_type),
      row.service,
      row.name,
      row.phone,
      row.email,
      row.message,
      row.company,
      facilityLabel(row.facility_type),
      row.location,
      row.notes,
    ]),
  );

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nexgen-enquiries-${date}.csv"`,
      // Personal information: never store this response in any cache.
      "Cache-Control": "private, no-store",
    },
  });
}
