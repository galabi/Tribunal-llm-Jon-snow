// Opens the database at server start, so keys exist and cut-off trials are marked before any request.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { deps } = await import("./lib/server.ts");
    deps();
  }
}
