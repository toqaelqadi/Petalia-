export function validateData(requiredFields, payload) {
  // A missing or non-object body (for example an empty request) counts as "all fields missing".
  const data = payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};

  const missing = requiredFields.filter((key) => {
    const value = data[key];
    return (
      value === undefined ||
      value === null ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === "string" && value.trim() === "")
    );
  });

  if (missing.length > 0) {
    return {
      valid: false,
      missing,
    };
  }

  return {
    valid: true,
    missing: [],
  };
}
