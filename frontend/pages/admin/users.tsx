// ====================
// 1. Imports
// ====================
// Importing Bootstrap CSS and icons for styling
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../../styles/admin.css';

// Importing components and hooks used in this page
import AdminLayout from '../../components/admin/AdminLayout';
import UsersTable from '../../components/admin/UsersTable';
import UserModals from '../../components/admin/UserModals';
import { useUsers } from '../../hooks/useUsers';
import { useState } from 'react';

// ====================
// 2. Users Page Component
// ====================
export default function UsersPage() {
  // ====================
  // 2a. Custom Hook: User Data
  // ====================
  // useUsers provides user data, loading state, success messages, and CRUD functions
  const { users, loading, successMessage, setSuccessMessage, deleteUser, updateUser, createUser } = useUsers();

  // ====================
  // 2b. Local UI State
  // ====================
  // State for currently editing user
  const [editingUser, setEditingUser] = useState<any | null>(null);
  // State to show/hide the Add User modal
  const [showAddUser, setShowAddUser] = useState(false);
  // State to hold data for the new user form
  const [newUserData, setNewUserData] = useState({ username: '', email: '', password: '', role: '' });

  // ====================
  // 2c. Event Handlers
  // ====================
  // Save changes to an existing user
  const handleSaveEdit = async () => {
    if (!editingUser) return;
    await updateUser(editingUser.id, {
      username: editingUser.username,
      email: editingUser.email,
      role: editingUser.role,
    });
    setEditingUser(null); // Close the edit modal
  };

  // Add a new user
  const handleAddUser = async () => {
    await createUser(newUserData);
    setShowAddUser(false); // Close the Add User modal
    setNewUserData({ username: '', email: '', password: '', role: '' }); // Reset form
  };

  // ====================
  // 2d. Render JSX
  // ====================
  return (
    <AdminLayout title="Users"> {/* Layout wrapper with page title */}

      {/* ====================
          2d-i. Success Message
      ==================== */}
      {successMessage && <div className="alert alert-success py-2">{successMessage}</div>}

      {/* ====================
          2d-ii. Add User Button
      ==================== */}
      <div className="mb-3 text-end">
        <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowAddUser(true)}>
          <i className="bi bi-plus-lg me-1" /> Add user
        </button>
      </div>

      {/* ====================
          2d-iii. Users Table / Loading State
      ==================== */}
      <div className="admin-card">
        {loading ? (
          // Show spinner while loading
          <div className="text-center py-5">
            <div className="spinner-border" />
          </div>
        ) : (
          // Render the UsersTable when data is loaded
          <UsersTable users={users} onEdit={setEditingUser} onDelete={deleteUser} />
        )}
      </div>

      {/* ====================
          2d-iv. Modals for Editing and Adding Users
      ==================== */}
      <UserModals
        editingUser={editingUser}
        setEditingUser={setEditingUser}
        handleSaveEdit={handleSaveEdit}
        showAddUser={showAddUser}
        setShowAddUser={setShowAddUser}
        newUserData={newUserData}
        setNewUserData={setNewUserData}
        handleAddUser={handleAddUser}
      />
    </AdminLayout>
  );
}