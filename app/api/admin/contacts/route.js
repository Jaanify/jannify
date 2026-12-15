import { requireAdminApi } from "../../../../lib/auth";
import { listContactQueries } from "../../../../lib/data-service";

export async function GET(request) {
  const { errorResponse } = await requireAdminApi("contacts");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search") || "";

  const allQueries = await listContactQueries();
  const filteredQueries =
    status === "all" && !search
      ? allQueries
      : await listContactQueries({ status, search });

  const counts = {
    all: allQueries.length,
    unread: allQueries.filter((q) => q.status === "unread").length,
    read: allQueries.filter((q) => q.status === "read").length,
    archived: allQueries.filter((q) => q.status === "archived").length,
  };

  return Response.json({ queries: filteredQueries, counts });
}
