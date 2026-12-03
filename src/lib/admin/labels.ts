import { parseRequestType, requestTypeLabels } from "@/lib/enquiry";

/**
 * Facility types from the first version of the enquiry form. New enquiries
 * no longer ask for one, but rows saved before the change still have it.
 */
const legacyFacilityLabels: Record<string, string> = {
  office: "Office & commercial",
  warehouse: "Warehouse & industrial",
  datacentre: "Data centre / cleanroom",
  retail: "Retail & hospitality",
  strata: "Body corporate / common areas",
  other: "Other",
};

export function facilityLabel(value: string | null): string | null {
  if (!value) return null;
  return legacyFacilityLabels[value] ?? value;
}

/** "Quote request", "Site assessment", or "Website enquiry" for older rows. */
export function requestLabel(value: string | null): string {
  return value ? requestTypeLabels[parseRequestType(value)] : "Website enquiry";
}

/** One line for the dashboard: what was asked for. */
export function requestSummary(row: {
  request_type: string | null;
  service: string | null;
  facility_type: string | null;
}): { label: string; detail: string | null } {
  return {
    label: requestLabel(row.request_type),
    detail: row.service ?? facilityLabel(row.facility_type),
  };
}
