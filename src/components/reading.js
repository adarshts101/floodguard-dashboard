export function alertLevel(value) {
  if (typeof value !== "string") return "neutral";
  switch (value.trim().toLowerCase()) {
    case "safe":
      return "safe";
    case "warning":
      return "warning";
    case "flood":
    case "flood detected":
      return "danger";
    default:
      return "neutral";
  }
}

export function validLocation(point) {
  return Number.isFinite(point?.lat) && Math.abs(point.lat) <= 90 &&
    Number.isFinite(point?.lng) && Math.abs(point.lng) <= 180;
}
