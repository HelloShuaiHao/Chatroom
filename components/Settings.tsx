import React from 'react';
import { User, Bell, Shield, Monitor, LogOut, HelpCircle, ChevronRight } from 'lucide-react';

interface SettingsProps {
  onEditProfile?: () => void;
  onLogout?: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onEditProfile, onLogout }) => {
  return (
    <div className="h-full overflow-y-auto px-8 py-6 animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

      <div className="space-y-6 max-w-2xl">
        
        <section>
           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">Account</h3>
           <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <SettingItem icon={<User size={18} />} label="Personal Information" onClick={onEditProfile} />
              <div className="h-px bg-gray-50 mx-4" />
              <SettingItem icon={<Shield size={18} />} label="Security & Privacy" />
           </div>
        </section>

        <section>
           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">App Settings</h3>
           <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <SettingItem icon={<Bell size={18} />} label="Notifications" value="On" />
              <div className="h-px bg-gray-50 mx-4" />
              <SettingItem icon={<Monitor size={18} />} label="Appearance" value="Light" />
              <div className="h-px bg-gray-50 mx-4" />
              <SettingItem icon={<HelpCircle size={18} />} label="Help & Support" />
           </div>
        </section>

        <button
          onClick={onLogout}
          className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-medium py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>

      </div>
    </div>
  );
};

const SettingItem = ({ icon, label, value, onClick }: { icon: React.ReactNode, label: string, value?: string, onClick?: () => void }) => (
  <div
    onClick={onClick}
    className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer transition-colors"
  >
    <div className="flex items-center gap-3">
      <div className="text-gray-400">{icon}</div>
      <span className="text-gray-700 font-medium">{label}</span>
    </div>
    <div className="flex items-center gap-2">
       {value && <span className="text-sm text-gray-400">{value}</span>}
       <ChevronRight size={16} className="text-gray-300" />
    </div>
  </div>
);

export default Settings;