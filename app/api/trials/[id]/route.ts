import { getOneTrial } from "../../../../lib/api.ts";
import { deps } from "../../../../lib/server.ts";

export const dynamic = "force-dynamic";
export const GET = async (request: Request, context: { params: Promise<{ id: string }> }) =>
  getOneTrial(deps(), request, (await context.params).id);
