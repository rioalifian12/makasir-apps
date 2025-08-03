import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import UserForm from "@/components/UserForm";

interface EditUserPageProps {
  params: {
    id: string;
  };
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const user = await prisma.user.findUnique({
    where: { id: params.id },
  });

  if (!user) {
    return notFound();
  }

  return (
    <div>
      <UserForm user={user} />
    </div>
  );
}
