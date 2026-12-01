import QRCode from "qrcode";
import {
  CreateChallengeInput,
  ChallengeStatusResponse,
  createGhostKeyClient,
  GhostKeyClientOptions,
} from "@ghostkey/core";

export { createGhostKeyClient };
export type { CreateChallengeInput, ChallengeStatusResponse, GhostKeyClientOptions };

export interface MountGhostKeyOptions extends GhostKeyClientOptions, CreateChallengeInput {
  buttonText?: string;
  title?: string;
  subtitle?: string;
  successMessage?: string;
  successDelayMs?: number;
  redirectOnVerified?: string | ((result: ChallengeStatusResponse) => string | void);
  onVerified?: (result: ChallengeStatusResponse) => void;
  onFailed?: (result: ChallengeStatusResponse) => void;
  onExpired?: (result: ChallengeStatusResponse) => void;
  onError?: (error: unknown) => void;
}

function ensureElement(target: string | HTMLElement): HTMLElement {
  if (typeof target === "string") {
    const el = document.querySelector<HTMLElement>(target);
    if (!el) throw new Error(`Target element not found: ${target}`);
    return el;
  }
  return target;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createModal(title: string, subtitle: string): {
  overlay: HTMLDivElement;
  body: HTMLDivElement;
  status: HTMLDivElement;
  close: () => void;
  onClose: (fn: () => void) => void;
} {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.background = "rgba(0,0,0,0.72)";
  overlay.style.display = "grid";
  overlay.style.placeItems = "center";
  overlay.style.zIndex = "2147483647";

  const card = document.createElement("div");
  card.style.width = "min(92vw, 420px)";
  card.style.background = "#080c0f";
  card.style.border = "1px solid rgba(0,255,200,0.35)";
  card.style.borderRadius = "12px";
  card.style.padding = "20px";
  card.style.color = "#e8f0ee";
  card.style.fontFamily = "system-ui, -apple-system, Segoe UI, sans-serif";

  const h = document.createElement("h3");
  h.textContent = title;
  h.style.margin = "0 0 8px";

  const p = document.createElement("p");
  p.textContent = subtitle;
  p.style.margin = "0 0 16px";
  p.style.color = "#4a6060";
  p.style.fontSize = "14px";

  const body = document.createElement("div");
  body.style.display = "grid";
  body.style.placeItems = "center";
  body.style.gap = "12px";

  const status = document.createElement("div");
  status.style.fontSize = "13px";
  status.style.color = "#4a6060";
  status.style.textAlign = "center";
  status.textContent = "Waiting for verification...";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "Close";
  closeButton.style.marginTop = "16px";
  closeButton.style.padding = "10px 12px";
  closeButton.style.borderRadius = "8px";
  closeButton.style.border = "1px solid rgba(255,45,120,0.35)";
  closeButton.style.background = "rgba(255,45,120,0.12)";
  closeButton.style.color = "#ff2d78";
  closeButton.style.cursor = "pointer";

  const closeHandlers: Array<() => void> = [];

  const close = () => {
    closeHandlers.forEach((fn) => fn());
    if (overlay.parentElement) {
      overlay.parentElement.removeChild(overlay);
    }
  };

  const onClose = (fn: () => void) => {
    closeHandlers.push(fn);
  };

  closeButton.onclick = close;
  overlay.onclick = (e) => {
    if (e.target === overlay) close();
  };

  card.appendChild(h);
  card.appendChild(p);
  card.appendChild(body);
  card.appendChild(status);
  card.appendChild(closeButton);
  overlay.appendChild(card);

  return { overlay, body, status, close, onClose };
}

function toReasonText(result: ChallengeStatusResponse): string {
  if (result.reasons && result.reasons.length > 0) {
    return result.reasons.join(", ");
  }
  if (result.status === "expired") {
    return "Verification timed out. Please try again.";
  }
  return "Verification failed. Please try again.";
}

export async function mountGhostKeyButton(target: string | HTMLElement, options: MountGhostKeyOptions): Promise<void> {
  const host = ensureElement(target);
  const client = createGhostKeyClient(options);

  let activeAbort: AbortController | null = null;

  const button = document.createElement("button");
  button.textContent = options.buttonText || "Verify with GhostKey";
  button.type = "button";
  button.style.padding = "10px 14px";
  button.style.borderRadius = "10px";
  button.style.border = "1px solid rgba(0,255,200,0.35)";
  button.style.background = "rgba(0,255,200,0.12)";
  button.style.color = "#00ffc8";
  button.style.cursor = "pointer";
  button.style.fontWeight = "600";

  button.onclick = async () => {
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }

    const abortController = new AbortController();
    activeAbort = abortController;

    try {
      button.disabled = true;
      button.textContent = "Preparing verification...";

      const challenge = await client.createChallenge({
        audience: options.audience,
        minAge: options.minAge,
        ttlSeconds: options.ttlSeconds,
        mode: options.mode,
      });

      const { overlay, body, status, close, onClose } = createModal(
        options.title || "Verify with GhostKey",
        options.subtitle || "Scan this QR code with the GhostKey app."
      );

      onClose(() => abortController.abort());

      const qrImg = document.createElement("img");
      qrImg.alt = "GhostKey QR";
      qrImg.style.width = "220px";
      qrImg.style.height = "220px";
      qrImg.src = await QRCode.toDataURL(challenge.qrPayload, { margin: 1, width: 220 });

      const openLink = document.createElement("a");
      openLink.href = challenge.deepLink;
      openLink.textContent = "Open on this device";
      openLink.style.color = "#00ffc8";
      openLink.style.textDecoration = "none";
      openLink.style.fontSize = "14px";

      body.appendChild(qrImg);
      body.appendChild(openLink);
      document.body.appendChild(overlay);

      status.textContent = "Waiting for verification in app...";

      const result = await client.waitForResult(challenge.challengeId, { signal: abortController.signal });

      if (result.status === "verified") {
        options.onVerified?.(result);

        const redirectTarget =
          typeof options.redirectOnVerified === "function"
            ? options.redirectOnVerified(result)
            : options.redirectOnVerified;

        status.style.color = "#00ffc8";
        status.textContent = options.successMessage || "Verification complete. Redirecting...";

        await delay(options.successDelayMs ?? 700);

        if (abortController.signal.aborted) return;
        if (redirectTarget && typeof redirectTarget === "string") {
          window.location.assign(redirectTarget);
          return;
        }

        close();
      } else if (result.status === "expired") {
        status.style.color = "#ff2d78";
        status.textContent = toReasonText(result);
        options.onExpired?.(result);
      } else {
        status.style.color = "#ff2d78";
        status.textContent = toReasonText(result);
        options.onFailed?.(result);
      }
    } catch (error) {
      if (!abortController.signal.aborted) {
        options.onError?.(error);
      }
    } finally {
      if (activeAbort === abortController) {
        activeAbort = null;
      }
      button.disabled = false;
      button.textContent = options.buttonText || "Verify with GhostKey";
    }
  };

  host.innerHTML = "";
  host.appendChild(button);
}
