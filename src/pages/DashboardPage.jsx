import { useUser } from "../context/UserContext";

export default function DashboardPage() {
  const { user, logout } = useUser();

  return (
    <div className="p-6">
      <h1 className="text-2xl">Welcome, {user.firstName}</h1>
      <button onClick={logout} className="mt-4 border border-line-strong bg-surface-2 p-2 text-fg">Log out</button>
    </div>
  );
}
