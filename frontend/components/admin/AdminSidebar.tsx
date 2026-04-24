import { useRouter } from 'next/router';

export default function AdminSidebar() {
  const router = useRouter();

  const link = (path: string) =>
    router.pathname === path ? 'active' : '';

  return (
    <aside className="admin-sidebar">
      <h6>Admin</h6>

      <a className={link('/admin/users')} onClick={() => router.push('/admin/users')}>
        <i className="bi bi-people" /> Users
      </a>

    </aside>
  );
}