import { NextRequest, NextResponse } from "next/server";
import * as overviewHandler from "@/lib/admin-v2/overview";
import * as ordersHandler from "@/lib/admin-v2/orders";
import * as catalogHandler from "@/lib/admin-v2/catalog";
import * as promosHandler from "@/lib/admin-v2/promos";
import * as academyHandler from "@/lib/admin-v2/academy";
import * as studentsHandler from "@/lib/admin-v2/students";
import * as talentHandler from "@/lib/admin-v2/talent";
import * as leadsHandler from "@/lib/admin-v2/leads";
import * as clientsHandler from "@/lib/admin-v2/clients";
import * as securityHandler from "@/lib/admin-v2/security";

type RouteHandlerModule = {
  GET?: (req: NextRequest) => Promise<Response>;
  POST?: (req: NextRequest) => Promise<Response>;
  PUT?: (req: NextRequest) => Promise<Response>;
  DELETE?: (req: NextRequest) => Promise<Response>;
};

const handlers: Record<string, RouteHandlerModule> = {
  overview: overviewHandler,
  orders: ordersHandler,
  catalog: catalogHandler,
  promos: promosHandler,
  academy: academyHandler,
  students: studentsHandler,
  talent: talentHandler,
  leads: leadsHandler,
  clients: clientsHandler,
  security: securityHandler,
};

export async function GET(req: NextRequest, { params }: { params: { module: string } }) {
  const handler = handlers[params.module];
  if (!handler || !handler.GET) {
    return NextResponse.json({ error: `Module '${params.module}' not found or does not support GET` }, { status: 404 });
  }
  return handler.GET(req);
}

export async function POST(req: NextRequest, { params }: { params: { module: string } }) {
  const handler = handlers[params.module];
  if (!handler || !handler.POST) {
    return NextResponse.json({ error: `Module '${params.module}' not found or does not support POST` }, { status: 405 });
  }
  return handler.POST(req);
}

export async function PUT(req: NextRequest, { params }: { params: { module: string } }) {
  const handler = handlers[params.module];
  if (!handler || !handler.PUT) {
    return NextResponse.json({ error: `Module '${params.module}' not found or does not support PUT` }, { status: 405 });
  }
  return handler.PUT(req);
}

export async function DELETE(req: NextRequest, { params }: { params: { module: string } }) {
  const handler = handlers[params.module];
  if (!handler || !handler.DELETE) {
    return NextResponse.json({ error: `Module '${params.module}' not found or does not support DELETE` }, { status: 405 });
  }
  return handler.DELETE(req);
}
