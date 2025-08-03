import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.user.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.redirect(new URL("/dashboard/users", request.url));
  } catch (error) {
    console.error("Failed to delete user:", error);
    return new NextResponse("Failed to delete user", { status: 500 });
  }
}
