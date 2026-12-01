export interface GhostKeyChallenge {
  nonce: string;
  aud: string;
  minAge: number;
  exp: number;
  challengeId: string;
}

export interface CreateChallengeResponse {
  challengeId: string;
  challenge: GhostKeyChallenge;
  deepLink: string;
  qrPayload: string;
  callbackUrl: string;
  expiresAt: number;
}

export interface ChallengeStatusResponse {
  status: "pending" | "verified" | "failed" | "expired" | "not_found";
  challengeId: string;
  token?: string;
  reasons?: string[];
  expiresAt?: number;
}

export interface GhostKeyClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface PollOptions {
  intervalMs?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface CreateChallengeInput {
  audience: string;
  minAge?: number;
  ttlSeconds?: number;
  mode?: "age" | "human" | "age+human";
}

function toBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

export function createGhostKeyClient(options: GhostKeyClientOptions = {}) {
  const baseUrl = toBaseUrl(options.baseUrl || "/api/ghostkey");
  const fetchImpl = options.fetchImpl || fetch;
  const defaultTimeoutMs = options.timeoutMs ?? 120000;

  return {
    async createChallenge(input: CreateChallengeInput): Promise<CreateChallengeResponse> {
      const response = await fetchImpl(`${baseUrl}/challenge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        throw new Error(`Challenge creation failed (${response.status})`);
      }

      return (await response.json()) as CreateChallengeResponse;
    },

    async getStatus(challengeId: string, signal?: AbortSignal): Promise<ChallengeStatusResponse> {
      const response = await fetchImpl(`${baseUrl}/status/${encodeURIComponent(challengeId)}`, {
        cache: "no-store",
        signal,
      });

      if (!response.ok && response.status !== 404) {
        throw new Error(`Status request failed (${response.status})`);
      }

      const status = (await response.json()) as ChallengeStatusResponse;
      return { ...status, challengeId: status.challengeId ?? challengeId };
    },

    async waitForResult(challengeId: string, poll: PollOptions = {}): Promise<ChallengeStatusResponse> {
      const intervalMs = poll.intervalMs ?? 1500;
      const timeoutMs = poll.timeoutMs ?? defaultTimeoutMs;
      const startedAt = Date.now();

      while (true) {
        if (poll.signal?.aborted) {
          throw new Error("Polling aborted");
        }

        const status = await this.getStatus(challengeId, poll.signal);

        if (status.status === "verified" || status.status === "failed" || status.status === "expired" || status.status === "not_found") {
          return status;
        }

        if (Date.now() - startedAt > timeoutMs) {
          return {
            status: "expired",
            challengeId,
            reasons: ["Polling timeout"],
          };
        }

        await new Promise((resolve) => setTimeout(resolve, intervalMs));
      }
    },
  };
}
