import { getTrials, postTrial } from "../../../lib/api.ts";
import { deps } from "../../../lib/server.ts";

export const dynamic = "force-dynamic";
export const GET = (request: Request) => getTrials(deps(), request);
export const POST = (request: Request) => postTrial(deps(), request);
