import { getLog } from "../../../lib/api.ts";
import { deps } from "../../../lib/server.ts";

export const dynamic = "force-dynamic";
export const GET = (request: Request) => getLog(deps(), request);
