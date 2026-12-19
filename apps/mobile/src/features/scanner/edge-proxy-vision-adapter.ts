import {
  assertExifStripped,
  type ScanRequest,
  type ScanResponse,
  type VisionRecognitionPort,
} from '@app-sinhton/core';

export interface EdgeProxyErrorResponse {
  requestId?: string;
  errorCode?: string;
  messageVi?: string;
  retryAfterSeconds?: number;
}

export class EdgeProxyScanError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly retryAfterSeconds?: number;

  constructor(code: string, messageVi: string, status?: number, retryAfterSeconds?: number) {
    super(messageVi);
    this.name = 'EdgeProxyScanError';
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface HttpResponseLike {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type FetchLike = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: unknown;
  },
) => Promise<HttpResponseLike>;

export interface EdgeProxyVisionAdapterOptions {
  supabaseUrl: string;
  anonKey: string;
  clientInstallId?: string;
  timeoutMs?: number;
  fetchImpl?: FetchLike;
  isOnline?: () => Promise<boolean>;
}

/**
 * Phase 1 VisionRecognitionPort calling Supabase Edge Function `POST /functions/v1/scan-identify`.
 * Contains zero third-party AI API keys; enforces client-side EXIF guard before sending.
 */
export class EdgeProxyVisionAdapter implements VisionRecognitionPort {
  readonly adapterId = 'supabase-edge-proxy-v1';
  readonly mode = 'online_proxy' as const;

  private readonly endpointUrl: string;
  private readonly anonKey: string;
  private readonly clientInstallId?: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: FetchLike;
  private readonly isOnlineFn?: () => Promise<boolean>;

  constructor(options: EdgeProxyVisionAdapterOptions) {
    this.endpointUrl = `${options.supabaseUrl.replace(/\/+$/, '')}/functions/v1/scan-identify`;
    this.anonKey = options.anonKey;
    this.clientInstallId = options.clientInstallId;
    this.timeoutMs = options.timeoutMs ?? 20_000;
    const defaultFetch = (globalThis as unknown as { fetch?: FetchLike }).fetch;
    if (!options.fetchImpl && !defaultFetch) {
      throw new Error('No fetch implementation available for EdgeProxyVisionAdapter.');
    }
    this.fetchImpl = options.fetchImpl ?? defaultFetch!;
    this.isOnlineFn = options.isOnline;
  }

  async isAvailable(): Promise<boolean> {
    if (!this.endpointUrl || !this.anonKey) return false;
    if (this.isOnlineFn) {
      return this.isOnlineFn();
    }
    return true;
  }

  async identify(request: ScanRequest): Promise<ScanResponse> {
    // Defense-in-depth: verify EXIF GPS stripped BEFORE sending over network.
    assertExifStripped(request);

    if (this.isOnlineFn && !(await this.isOnlineFn())) {
      throw new EdgeProxyScanError(
        'NETWORK_OFFLINE',
        'Không có sóng mạng — Bạn có thể lưu ảnh sạch vào hàng đợi hoặc duyệt danh mục thủ công.',
      );
    }

    const AbortCtor = (
      globalThis as unknown as {
        AbortController?: new () => { signal: unknown; abort: () => void };
      }
    ).AbortController;
    const setTimer = (
      globalThis as unknown as {
        setTimeout?: (cb: () => void, ms: number) => unknown;
      }
    ).setTimeout;
    const clearTimer = (
      globalThis as unknown as {
        clearTimeout?: (handle: unknown) => void;
      }
    ).clearTimeout;

    const controller = AbortCtor ? new AbortCtor() : undefined;
    const timer =
      controller && setTimer ? setTimer(() => controller.abort(), this.timeoutMs) : undefined;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.anonKey}`,
    };
    if (this.clientInstallId) {
      headers['X-Client-Install-Id'] = this.clientInstallId;
    }

    try {
      const response = await this.fetchImpl(this.endpointUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(request),
        signal: controller?.signal,
      });

      const body = (await response.json()) as ScanResponse & EdgeProxyErrorResponse;
      if (!response.ok) {
        throw new EdgeProxyScanError(
          body.errorCode ?? 'INTERNAL_ERROR',
          body.messageVi ?? 'Dịch vụ nhận diện tạm gián đoạn. Vui lòng thử lại sau.',
          response.status,
          body.retryAfterSeconds,
        );
      }
      return body;
    } catch (err) {
      if (err instanceof EdgeProxyScanError) {
        throw err;
      }
      const name = err instanceof Error ? err.name : '';
      if (name === 'AbortError') {
        throw new EdgeProxyScanError(
          'TIMEOUT',
          'Quá thời gian chờ phản hồi nhận diện (20 giây). Vui lòng thử lại hoặc lưu hàng đợi.',
        );
      }
      throw new EdgeProxyScanError(
        'NETWORK_OFFLINE',
        'Không thể kết nối máy chủ nhận diện. Ảnh sạch đã được giữ lại để thử lại sau.',
      );
    } finally {
      if (timer !== undefined && clearTimer) {
        clearTimer(timer);
      }
    }
  }
}
