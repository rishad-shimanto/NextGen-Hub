import React, { useState } from 'react';
import { Loader2, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { assignUserRole, removeAdminRecord } from '../../services/firestoreService';
import {
  ROLE_LABELS,
  USER_ROLES,
  type AdminRoleRecord,
  type UserProfile,
  type UserRole,
} from '../../types';

interface UsersTabProps {
  users: UserProfile[];
  adminRoles: AdminRoleRecord[];
  currentUserId: string;
  isFullAdmin: boolean;
  onRefresh: () => Promise<void>;
}

export const UsersTab: React.FC<UsersTabProps> = ({
  users,
  adminRoles,
  currentUserId,
  isFullAdmin,
  onRefresh,
}) => {
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'staff'>('staff');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!isFullAdmin) {
    return (
      <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-8 text-center">
        <p className="text-base font-semibold text-white mb-1">শুধুমাত্র সুপার অ্যাডমিনের জন্য</p>
        <p className="text-sm text-[#9bb2c4]">
          ইউজার ও রোল ম্যানেজমেন্ট শুধুমাত্র সুপার অ্যাডমিন পরিবর্তন করতে পারবেন।
        </p>
      </div>
    );
  }

  const handleRoleUpdate = async (user: UserProfile, nextRole: UserRole) => {
    setBusyId(user.id);
    setNotice(null);
    try {
      await assignUserRole({
        uid: user.id,
        email: user.email,
        displayName: user.displayName,
        role: nextRole,
        isActive: user.isActive,
        userDocExists: true,
      });
      await onRefresh();
      setNotice({
        type: 'ok',
        text: `${user.displayName}-এর রোল আপডেট হয়েছে: ${ROLE_LABELS[nextRole]}`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'রোল আপডেট করতে সমস্যা হয়েছে।',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (user: UserProfile) => {
    setBusyId(user.id);
    setNotice(null);
    try {
      await assignUserRole({
        uid: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        isActive: !user.isActive,
        userDocExists: true,
      });
      await onRefresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleGrantByUid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim()) return;
    setBusyId('add-role');
    setNotice(null);
    try {
      const existsInUsers = users.some((u) => u.id === newUid.trim());
      await assignUserRole({
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newName.trim() || newEmail.split('@')[0],
        role: newRole,
        isActive: true,
        userDocExists: existsInUsers,
      });
      setNewUid('');
      setNewEmail('');
      setNewName('');
      await onRefresh();
      setNotice({ type: 'ok', text: 'নতুন অ্যাডমিন/স্টাফ রোল সফলভাবে যুক্ত হয়েছে!' });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'রোল যুক্ত করতে সমস্যা হয়েছে।',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setBusyId(uid);
    try {
      await removeAdminRecord(uid);
      await onRefresh();
      setNotice({ type: 'ok', text: 'রোলটি বাতিল করা হয়েছে।' });
    } finally {
      setBusyId(null);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-lg border border-[#1f3d52] text-sm text-[#eaf3fa] placeholder:text-[#68879e] bg-[#091520] focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark]';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">ইউজার ও রোল ম্যানেজমেন্ট</h2>
        <p className="text-sm text-[#9bb2c4]">
          নিবন্ধিত ব্যবহারকারী দেখুন এবং সুপার অ্যাডমিন, স্টাফ বা শিক্ষার্থী রোল নিয়ন্ত্রণ করুন।
        </p>
      </div>

      {notice && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
            notice.type === 'ok'
              ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-200'
              : 'bg-red-950/60 border-red-500/40 text-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Role Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-4">
          <p className="text-sm font-bold text-[#38f2e8] mb-1">সুপার অ্যাডমিন</p>
          <p className="text-xs text-[#9bb2c4] leading-relaxed">
            পেজ এডিট, পেমেন্ট গেটওয়ে, লেনদেন যাচাই, ইউজার রোল ও সকল রেকর্ড নিয়ন্ত্রণ।
          </p>
        </div>
        <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-4">
          <p className="text-sm font-bold text-white mb-1">স্টাফ / ম্যানেজার</p>
          <p className="text-xs text-[#9bb2c4] leading-relaxed">
            ভর্তি আবেদন দেখা, স্ট্যাটাস আপডেট করা ও ফলো-আপ নোট যুক্ত করতে পারবেন।
          </p>
        </div>
        <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-4">
          <p className="text-sm font-bold text-white mb-1">শিক্ষার্থী</p>
          <p className="text-xs text-[#9bb2c4] leading-relaxed">
            শুধুমাত্র নিজের আবেদন ও পেমেন্টের তথ্য দেখতে পারবেন, অ্যাডমিন প্যানেলে প্রবেশ নেই।
          </p>
        </div>
      </div>

      {/* Add Admin / Staff Form */}
      <form
        onSubmit={handleGrantByUid}
        className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <UserPlus className="w-4 h-4 text-[#38f2e8]" />
          নতুন অ্যাডমিন বা স্টাফ যুক্ত করুন
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            className={`${inputClass} font-mono placeholder:font-sans`}
            placeholder="User UID"
            value={newUid}
            onChange={(e) => setNewUid(e.target.value)}
          />
          <input
            required
            type="email"
            className={inputClass}
            placeholder="ইমেইল ঠিকানা"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="নাম"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <select
            className={inputClass}
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as 'admin' | 'staff')}
          >
            <option value="staff" className="bg-[#0e202e] text-[#eaf3fa]">
              স্টাফ / ম্যানেজার
            </option>
            <option value="admin" className="bg-[#0e202e] text-[#eaf3fa]">
              সুপার অ্যাডমিন
            </option>
          </select>
        </div>
        <button
          type="submit"
          disabled={busyId === 'add-role'}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] hover:shadow-[0_0_20px_rgba(56,242,232,0.3)] text-[#06131c] text-sm font-bold transition-all cursor-pointer"
        >
          {busyId === 'add-role' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ShieldCheck className="w-4 h-4" />
          )}
          রোল প্রদান করুন
        </button>
      </form>

      {/* Active Admin Roster */}
      <div className="bg-[#0e202e] border border-[#1f3d52] rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#183244] bg-[#0b1924] text-sm font-bold text-white">
          সক্রিয় অ্যাডমিন ও স্টাফ তালিকা ({adminRoles.length})
        </div>
        {adminRoles.length === 0 ? (
          <div className="p-6 text-sm text-[#7f9cb2]">
            বর্তমানে বুটস্ট্র্যাপ সুপার অ্যাডমিন ছাড়া অতিরিক্ত কোনো রোল এন্ট্রি নেই।
          </div>
        ) : (
          <div className="divide-y divide-[#183244]">
            {adminRoles.map((ar) => (
              <div
                key={ar.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-white">{ar.displayName || ar.email}</p>
                  <p className="text-xs text-[#7f9cb2] font-mono">
                    {ar.email} · {ar.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#38f2e8] bg-[#38f2e8]/10 border border-[#38f2e8]/25 px-2.5 py-0.5 rounded-full">
                    {ROLE_LABELS[ar.role]}
                  </span>
                  {ar.id !== currentUserId && (
                    <button
                      type="button"
                      disabled={busyId === ar.id}
                      onClick={() => handleRemoveAdmin(ar.id)}
                      className="p-1.5 rounded-lg text-[#ef4444]/80 hover:text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
                      aria-label="রোল মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Registered Users */}
      <div className="bg-[#0e202e] border border-[#1f3d52] rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#183244] bg-[#0b1924] text-sm font-bold text-white">
          সকল নিবন্ধিত ব্যবহারকারী ({users.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0b1924]/70 border-b border-[#183244] text-xs uppercase tracking-wider text-[#88a5ba]">
              <tr>
                <th className="px-4 py-3 font-semibold">নাম ও ইমেইল</th>
                <th className="px-4 py-3 font-semibold">UID</th>
                <th className="px-4 py-3 font-semibold">রোল</th>
                <th className="px-4 py-3 font-semibold">অবস্থা</th>
                <th className="px-4 py-3 font-semibold text-right">নিয়ন্ত্রণ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183244]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#13293a]/55">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{u.displayName}</p>
                    <p className="text-xs text-[#9bb2c4]">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#7f9cb2] max-w-[160px] truncate">
                    {u.id}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busyId === u.id || u.id === currentUserId}
                      value={u.role}
                      onChange={(e) => handleRoleUpdate(u, e.target.value as UserRole)}
                      className="px-2.5 py-1.5 rounded-md border border-[#1f3d52] text-xs bg-[#091520] text-[#eaf3fa] font-medium [color-scheme:dark] focus:outline-none focus:border-[#38f2e8]"
                    >
                      {USER_ROLES.map((r) => (
                        <option key={r} value={r} className="bg-[#0e202e] text-[#eaf3fa]">
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        u.isActive ? 'text-emerald-400' : 'text-[#ef4444]'
                      }`}
                    >
                      {u.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== currentUserId && (
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleToggleActive(u)}
                        className="px-3 py-1.5 rounded-md border border-[#1f3d52] bg-[#13293a] text-xs font-semibold text-[#dcebf5] hover:bg-[#1a374d] cursor-pointer"
                      >
                        {u.isActive ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
