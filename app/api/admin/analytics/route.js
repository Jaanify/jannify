import { requireAdminApi } from "../../../../lib/auth";
import { getDashboardAnalytics } from "../../../../lib/data-service";

export async function GET() {
  const { errorResponse } = await requireAdminApi("dashboard");
  if (errorResponse) return errorResponse;

  const analytics = await getDashboardAnalytics();
  return Response.json(analytics);
}
