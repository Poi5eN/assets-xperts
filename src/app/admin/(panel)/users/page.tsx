import { NewUserForm, UserActiveButton } from "@/components/admin/settings-forms";
import { userList } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";
import { titleCase } from "@/modules/shared/format";

export default async function Users() {
  const actor = await requireActor("user:manage");
  const users = await userList(actor);
  return (
    <>
      <h1 className="display text-3xl">Users</h1>
      <ul className="panel mt-6">
        {users.map((user) => (
          <li
            key={user.id}
            className="border-line flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-0"
          >
            <span className="text-sm">
              <strong>{user.name}</strong> · {user.email} · {titleCase(user.role)}
              {user.isActive ? "" : " · Deactivated"}
            </span>
            {user.id !== actor.id && <UserActiveButton id={user.id} active={user.isActive} />}
          </li>
        ))}
      </ul>
      <section className="panel mt-5">
        <h2 className="text-lg font-semibold">Add a user</h2>
        <NewUserForm />
      </section>
    </>
  );
}
