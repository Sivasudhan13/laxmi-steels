import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettingsPage() {
  const { admin } = useAuth();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/password', passwords);
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Settings</h1>
        <p className="text-sm text-charcoal/65">Manage your administrator account security.</p>
      </div>

      <div className="card-luxury p-6">
        <h2 className="font-serif text-xl font-semibold">Admin Account</h2>
        <p className="mt-2 text-sm text-charcoal/80">Name: {admin?.name}</p>
        <p className="text-sm text-charcoal/80">Email: {admin?.email}</p>
        <p className="text-xs text-bronze mt-1 uppercase tracking-wider">Role: {admin?.role}</p>
      </div>

      <form onSubmit={handlePasswordChange} className="card-luxury p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">Change Password</h2>
        <div>
          <label className="mb-1 block text-xs font-medium">Current Password</label>
          <input
            type="password"
            required
            className="input-luxury"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">New Password (min 8 characters)</label>
          <input
            type="password"
            required
            minLength={8}
            className="input-luxury"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
