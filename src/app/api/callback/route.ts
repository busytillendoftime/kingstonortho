import { POST as contactPOST } from '../contact/route';
export const runtime = 'nodejs';
export async function POST(req: Request) { return contactPOST(req); }
