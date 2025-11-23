import React, { useState } from 'react';
import { User } from '../types';
import { authAPI } from '../services/api/index.js';

interface AuthProps {
  onLogin: (user: User, token: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let response;

      if (isRegister) {
        // Register new user
        response = await authAPI.register({
          studentId,
          email,
          password,
          nickname: username || studentId
        });
      } else {
        // Login existing user
        response = await authAPI.login(email || studentId, password);
      }

      const user: User = {
        id: response.user.id,
        username: response.user.nickname,
        handle: response.user.handle || `@${response.user.nickname.toLowerCase().replace(/\s+/g, '')}`,
        studentId: response.user.studentId,
        email: response.user.email,
        avatar: response.user.avatar,
        isOnline: true,
      };

      onLogin(user, response.token);
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F3F0EA] relative overflow-hidden">

      {/* Background Decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[-10%] right-[-10%] w-[35rem] h-[35rem] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-[35rem] h-[35rem] bg-yellow-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="bg-white/80 backdrop-blur-lg p-8 rounded-3xl shadow-2xl w-full max-w-md z-10 border border-white/50">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-200 text-white mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
              <path fillRule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            {isRegister ? 'Join UniVibe' : 'Welcome Back'}
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Connect with your campus community
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
             <div>
                <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Nickname</label>
                <input
                  type="text"
                  required={isRegister}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                  placeholder="CoolStudent99"
                />
             </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Student ID</label>
            <input
              type="text"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
              placeholder="20230001"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Campus Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
              placeholder="you@university.edu"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-gray-900 text-white font-semibold shadow-lg hover:bg-gray-800 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex justify-center items-center"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
               isRegister ? 'Create Account' : 'Sign In'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#FBFDFD] text-gray-400">Or continue with</span>
            </div>
          </div>

          <button className="w-full py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition flex items-center justify-center gap-2 text-gray-600 font-medium">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M24 12.276c0-.85-.076-1.666-.217-2.453H12.276v4.64h6.576c-.283 1.486-1.13 2.742-2.406 3.596v2.99h3.895c2.28-2.097 3.596-5.185 3.596-8.773z" />
              <path fill="#34A853" d="M12.276 24c3.297 0 6.067-1.093 8.086-2.958l-3.895-2.99c-1.094.733-2.493 1.167-4.19 1.167-3.235 0-5.974-2.186-6.952-5.125H1.266v3.07C3.336 21.278 7.556 24 12.276 24z" />
              <path fill="#FBBC05" d="M5.324 14.1c-.247-.743-.39-1.54-.39-2.36s.143-1.617.39-2.36V6.31H1.266C.46 7.915 0 9.726 0 12.26c0 2.534.46 4.344 1.266 5.95l4.058-3.07z" />
              <path fill="#4285F4" d="M12.276 4.84c1.793 0 3.404.617 4.668 1.826l3.504-3.504C18.338 1.17 15.568 0 12.276 0 7.556 0 3.336 2.722 1.266 6.31l4.058 3.07c.978-2.94 3.717-5.126 6.952-5.126z" />
            </svg>
            Gmail
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          {isRegister ? "Already have an account?" : "New to campus?"}{" "}
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-green-600 font-semibold hover:underline"
          >
            {isRegister ? "Sign In" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
