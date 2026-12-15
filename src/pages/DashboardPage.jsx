import { useUser } from "../context/UserContext";

export default function DashboardPage() {
  const { user } = useUser();

  return (
    <section>
      <h1 className="text-2xl font-semibold text-fg">Welcome, {user.firstName}</h1>
    </section>
  );
}
