import { getUsers } from "@/lib/users";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default async function userPage() {
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <h2 className="mb-4 text-lg font-medium">Users</h2>
      <Separator className="mb-6" />

      <div className="mt-4 overflow-x-auto border rounded-lg">
        {users.length === 0 ? (
          <p className="p-4 text-center text-muted-foreground">
            No users available.
          </p>
        ) : (
          <table className="min-w-full text-sm text-left table-auto">
            <thead className="text-gray-700 uppercase bg-gray-100 dark:bg-gray-800 dark:text-gray-200">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => (
                <tr
                  key={user.id}
                  className="transition border-t hover:bg-muted/50"
                >
                  <td className="px-4 py-2">{i + 1}</td>
                  <td className="px-4 py-2">{user.name}</td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.role}</td>
                  <td className="px-4 py-2">{user.createdAt.toDateString()}</td>
                  <td className="px-4 py-2 space-x-2 text-right">
                    <Link href={`/dashboard/users/edit/${user.id}`}>
                      <Button
                        className="cursor-pointer"
                        size="sm"
                        variant="outline"
                      >
                        Edit
                      </Button>
                    </Link>
                    <form
                      action={`/dashboard/users/delete/${user.id}`}
                      method="POST"
                      className="inline"
                    >
                      <Button
                        className="cursor-pointer"
                        size="sm"
                        variant="destructive"
                        type="submit"
                      >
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
