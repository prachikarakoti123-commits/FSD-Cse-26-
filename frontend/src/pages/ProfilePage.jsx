import { useState } from 'react';
import { User, Mail, Shield, Save, Calendar } from 'lucide-react';
import { updateProfile } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { CURRENCIES } from '../utils/constants';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters long.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfile({ name: name.trim(), currency });
      updateUser(res.data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Please fill in both password fields.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      {/* User Summary Card */}
      <div className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-xl font-extrabold text-white shadow-md">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-bold text-slate-900 dark:text-white">
            {user?.name}
          </h2>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
            {user?.email}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5" />
            Member since {formatDate(user?.createdAt)}
          </div>
        </div>
      </div>

      {/* Account Preferences */}
      <div className="card p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <User className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Account Preferences
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your display name and default currency.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="profile-name"
              label="Full Name"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="profile-email"
              label="Email Address"
              icon={Mail}
              value={user?.email || ''}
              disabled
              className="cursor-not-allowed opacity-70"
            />
          </div>

          <Select
            id="profile-currency"
            label="Preferred Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
          />

          <div className="flex justify-end pt-1">
            <Button type="submit" icon={Save} loading={savingProfile}>
              Save Preferences
            </Button>
          </div>
        </form>
      </div>

      {/* Security / Change Password */}
      <div className="card p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Change Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Passwords are securely hashed using bcrypt.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <Input
            id="sec-current"
            type="password"
            label="Current Password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="sec-new"
              type="password"
              label="New Password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="sec-confirm"
              type="password"
              label="Confirm New Password"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="secondary" loading={savingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
