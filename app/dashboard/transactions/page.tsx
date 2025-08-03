import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const transactions = await prisma.transaction.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="mb-4 text-lg font-medium">My Transactions</h2>
      <Separator className="mb-6" />

      <Link href="/dashboard/transactions/create">
        <Button
          className="cursor-pointer bg-emerald-500 hover:bg-emerald-600"
          size="sm"
          variant="default"
        >
          Add Transaction
        </Button>
      </Link>

      <div className="mt-4 overflow-x-auto border rounded-lg">
        {transactions.length === 0 ? (
          <p className="p-4 text-center text-muted-foreground">
            No transactions available.
          </p>
        ) : (
          <table className="min-w-full text-sm text-left table-auto">
            <thead className="text-gray-700 uppercase bg-gray-100 dark:bg-gray-800 dark:text-gray-200">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, i) => (
                <tr
                  key={transaction.id}
                  className="transition border-t hover:bg-muted/50"
                >
                  <td className="px-4 py-2">{i + 1}</td>
                  <td className="px-4 py-2">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    {transaction.items
                      .map((item) => `${item.product.name} (${item.quantity})`)
                      .join(", ")}
                  </td>
                  <td className="px-4 py-2">
                    Rp
                    {transaction.items
                      .reduce(
                        (sum, item) => sum + item.quantity * item.product.price,
                        0
                      )
                      .toLocaleString()}
                  </td>
                  <td className="px-4 py-2 space-x-2 text-right">
                    <Link
                      href={`/dashboard/transactions/edit/${transaction.id}`}
                    >
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Link>
                    <form
                      action={`/dashboard/transactions/delete/${transaction.id}`}
                      method="POST"
                      className="inline"
                    >
                      <Button type="submit" size="sm" variant="destructive">
                        Delete
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
