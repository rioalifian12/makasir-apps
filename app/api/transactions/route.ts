// app/api/transactions/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();
  const { items } = body;

  let total = 0;
  const txItems = await Promise.all(
    items.map(async (item: any) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) throw new Error("Produk tidak ditemukan");

      const subtotal = product.price * item.quantity;
      total += subtotal;

      return {
        productId: product.id,
        quantity: item.quantity,
        subtotal,
      };
    })
  );

  const transaction = await prisma.transaction.create({
    data: {
      userId: user.id,
      total,
      items: {
        create: txItems,
      },
    },
  });

  return NextResponse.json(transaction);
}
