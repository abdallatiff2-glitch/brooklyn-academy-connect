export function isPasswordSetupLink(hash: string) {
  const type = new URLSearchParams(hash.replace(/^#/, "")).get("type");
  return type === "recovery" || type === "invite";
}