import type { Alert, Consent, Role } from "./types";

/** Who may see what. Patient always sees their own record; others only with consent. */
export function canView(role: Role, what: "readings" | "alerts" | "record", consent: Consent): boolean {
  if (role === "patient") return true;
  if (role === "doctor") return consent.shareWithDoctor;
  // caregiver
  if (what === "alerts") return consent.caregiverAlerts;
  if (what === "readings") return consent.caregiverSeesReadings;
  return false;
}

/** Route an alert to the roles allowed to receive it. */
export function routeAlert(kind: Alert["kind"], severity: Alert["severity"], consent: Consent): Role[] {
  const roles: Role[] = ["patient"];
  if (consent.caregiverAlerts && kind !== "sustained-high-bp") roles.push("caregiver");
  if (consent.shareWithDoctor) roles.push("doctor");
  void severity;
  return roles;
}
