import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { FileText, Lock, Mail, User as UserIcon, ArrowLeft } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginUser, setIsOnboardingModalOpen } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('ali.ahmadi@example.com');
  const [password, setPassword] = useState('••••••••');
  const [name, setName] = useState('علی احمدی');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser(email);
    onClose();
    if (isSignUp) {
      setIsOnboardingModalOpen(true);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="text-center pb-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-blue-600/25 mb-3">
          <FileText className="w-7 h-7 stroke-[2.2]" />
        </div>
        <h3 className="text-xl font-black text-slate-900">
          {isSignUp ? 'ثبت‌نام در فاکتورپرو' : 'ورود به فاکتورپرو'}
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          {isSignUp
            ? 'به جمع هزاران کسب‌وکار ایرانی بپیوندید'
            : 'برای ادامه و مدیریت فاکتورها، وارد شوید'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {isSignUp && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام و نام خانوادگی
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً علی احمدی"
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-blue-500 outline-none"
              />
              <UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            ایمیل یا شماره موبایل
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@domain.com"
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-blue-500 outline-none text-left"
              dir="ltr"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            رمز عبور
          </label>
          <div className="relative">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-blue-500 outline-none text-left"
              dir="ltr"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-1.5"
        >
          <span>{isSignUp ? 'ایجاد حساب کاربری رایگان' : 'ورود به پنل کاربری'}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-4 pt-4 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
        >
          {isSignUp
            ? 'قبلاً حساب کاربری داشته‌اید؟ ورود به سیستم'
            : 'حساب کاربری ندارید؟ ثبت‌نام رایگان'}
        </button>
      </div>
    </Modal>
  );
};
