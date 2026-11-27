import { NextRequest, NextResponse } from "next/server";
import { DEMO_MODE } from "@/lib/demo/demo-mode";

const BACKEND_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

type Params = Promise<{ path: string[] }>;

async function handler(req: NextRequest, { params }: { params: Params }) {
    const { path: pathSegments } = await params;
    const targetPath = pathSegments.join("/");

    // The portfolio demo never calls an external service.
    if (DEMO_MODE) {
        if (targetPath.includes("prefund")) {
            return NextResponse.json({
                success: true,
                message: "Demo payment order created",
                data: { paymentUrl: "/parking-payment-complete?demo=1" },
            });
        }
        return NextResponse.json({ success: true, message: "Demo data", data: [] });
    }

    const search = req.nextUrl.search || "";
    const targetUrl = `${BACKEND_BASE}/${targetPath}${search}`;

    const forwardHeaders: Record<string, string> = {};
    req.headers.forEach((value, key) => {
        if (!["host", "connection", "transfer-encoding"].includes(key.toLowerCase())) {
            forwardHeaders[key] = value;
        }
    });

    let body: ArrayBuffer | undefined;
    if (!["GET", "HEAD"].includes(req.method)) {
        body = await req.arrayBuffer();
    }

    try {
        const backendRes = await fetch(targetUrl, {
            method: req.method,
            headers: forwardHeaders,
            body: body ?? undefined,
        });

        const responseHeaders = new Headers();
        backendRes.headers.forEach((value, key) => {
            if (!["transfer-encoding", "connection"].includes(key.toLowerCase())) {
                responseHeaders.set(key, value);
            }
        });
        responseHeaders.set("Access-Control-Expose-Headers", "x-new-token");

        const responseBody = await backendRes.arrayBuffer();
        return new NextResponse(responseBody, {
            status: backendRes.status,
            statusText: backendRes.statusText,
            headers: responseHeaders,
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown proxy error";
        return NextResponse.json({ message: `Proxy error: ${message}` }, { status: 502 });
    }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
