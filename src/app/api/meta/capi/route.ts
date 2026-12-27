import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { META_CAPI_ALLOWED_EVENTS, META_PIXEL_ID } from "@/lib/meta-pixel";

const META_GRAPH_API_VERSION = "v21.0";
const ALLOWED_EVENT_SET = new Set<string>(META_CAPI_ALLOWED_EVENTS);

interface CapiUserDataPayload {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizeText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase();
  return cleaned.length > 0 ? cleaned : null;
}

function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 6 ? digits : null;
}

function extractFbclidFbc(eventSourceUrl?: string): string | undefined {
  if (!eventSourceUrl) return undefined;
  try {
    const url = new URL(eventSourceUrl);
    const fbclid = url.searchParams.get("fbclid");
    if (fbclid && fbclid.trim().length > 0) {
      return `fb.1.${Date.now()}.${fbclid.trim()}`;
    }
  } catch {
    // Ignore malformed URLs
  }
  return undefined;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const eventName =
      typeof body.eventName === "string" ? body.eventName.trim().slice(0, 80) : "";
    const eventId =
      typeof body.eventId === "string" ? body.eventId.trim().slice(0, 128) : "";
    const eventSourceUrl =
      typeof body.eventSourceUrl === "string"
        ? body.eventSourceUrl.trim().slice(0, 1000)
        : undefined;

    if (!eventName || !eventId) {
      return NextResponse.json(
        { error: "eventName and eventId are required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_EVENT_SET.has(eventName)) {
      return NextResponse.json(
        { error: `Unsupported eventName: ${eventName}` },
        { status: 400 }
      );
    }

    const accessToken =
      process.env.META_CAPI_ACCESS_TOKEN ||
      process.env.FACEBOOK_CAPI_ACCESS_TOKEN ||
      "";

    if (!accessToken) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "META_CAPI_ACCESS_TOKEN not configured",
      });
    }

    const pixelId = process.env.META_PIXEL_ID || META_PIXEL_ID;

    const forwardedFor = req.headers.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      undefined;
    const clientUserAgent = req.headers.get("user-agent") || undefined;
    const fbp = req.cookies.get("_fbp")?.value || undefined;
    const fbc =
      req.cookies.get("_fbc")?.value || extractFbclidFbc(eventSourceUrl);

    const rawUser: CapiUserDataPayload =
      body.userData && typeof body.userData === "object" ? body.userData : {};

    const userData: Record<string, unknown> = {};
    if (clientIp) userData.client_ip_address = clientIp;
    if (clientUserAgent) userData.client_user_agent = clientUserAgent;
    if (fbp) userData.fbp = fbp;
    if (fbc) userData.fbc = fbc;

    const em = normalizeText(rawUser.email);
    if (em) userData.em = [sha256(em)];

    const ph = normalizePhone(rawUser.phone);
    if (ph) userData.ph = [sha256(ph)];

    const fn = normalizeText(rawUser.firstName);
    if (fn) userData.fn = [sha256(fn)];

    const ln = normalizeText(rawUser.lastName);
    if (ln) userData.ln = [sha256(ln)];

    const ct = normalizeText(rawUser.city)?.replace(/\s+/g, "");
    if (ct) userData.ct = [sha256(ct)];

    const st = normalizeText(rawUser.state);
    if (st) userData.st = [sha256(st)];

    const zp = normalizeText(rawUser.postalCode)?.replace(/\s+/g, "");
    if (zp) userData.zp = [sha256(zp)];

    const country = normalizeText(rawUser.country);
    if (country && /^[a-z]{2}$/.test(country)) userData.country = [sha256(country)];

    const customData =
      body.customData && typeof body.customData === "object"
        ? body.customData
        : undefined;

    const eventPayload: Record<string, unknown> = {
      event_name: eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: "website",
      user_data: userData,
    };

    if (eventSourceUrl) {
      eventPayload.event_source_url = eventSourceUrl;
    }
    if (customData && Object.keys(customData).length > 0) {
      eventPayload.custom_data = customData;
    }

    const requestPayload: Record<string, unknown> = {
      data: [eventPayload],
    };

    const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();
    if (testEventCode) {
      requestPayload.test_event_code = testEventCode;
    }

    const metaUrl = `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${encodeURIComponent(
      pixelId
    )}/events?access_token=${encodeURIComponent(accessToken)}`;

    const metaRes = await fetch(metaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestPayload),
    });

    const metaJson = await metaRes.json().catch(() => null);

    if (!metaRes.ok) {
      console.error("Meta CAPI error:", metaRes.status, metaJson);
      return NextResponse.json(
        { ok: false, error: "Meta CAPI request failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      events_received: metaJson?.events_received ?? 1,
    });
  } catch (err) {
    console.error("Meta CAPI route error:", err);
    return NextResponse.json(
      { ok: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
