import { auth } from "@clerk/nextjs/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST() {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = await adminAuth.createCustomToken(userId);

  return Response.json(
    {
      token,
      uid: userId,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
