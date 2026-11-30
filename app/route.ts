import fs from 'fs';
import path from 'path';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const host = (headers().get('host') || '').toLowerCase();
  const isNexus = host.includes('nexus.');
  const filePath = path.join(
    process.cwd(),
    'public',
    isNexus ? 'marketplace/index.html' : 'agency-home.html'
  );
  const html = fs.readFileSync(filePath, 'utf8');
  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
