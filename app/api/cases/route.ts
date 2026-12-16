import { getCases, postCase } from "../../../lib/api.ts";
import { deps } from "../../../lib/server.ts";

export const dynamic = "force-dynamic";
export const GET = (request: Request) => getCases(deps(), request);
export const POST = (request: Request) => postCase(deps(), request);
