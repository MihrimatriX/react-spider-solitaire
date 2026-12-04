/** Minimal toast: one message at a time, announced politely to screen readers. */
let region: HTMLElement | undefined;

const toast = (kind: "error" | "info", text: string, ms: number): void => {
  if (!region?.isConnected) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("role", "status");
    document.body.append(region);
  }
  const el = document.createElement("div");
  el.className = `toast toast-${kind}`;
  el.textContent = text;
  el.style.setProperty("--toast-ms", `${ms}ms`);
  region.replaceChildren(el);
  setTimeout(() => el.remove(), ms);
};

export const showError = (message: string): void => toast("error", message, 3000);

export const showInfo = (message: string): void => toast("info", message, 5000);
