import React, { useState, useEffect } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import * as authApi from './api/auth.js';

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const [formReady, setFormReady] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setMounted(true), 100);
    const t2 = setTimeout(() => setLogoReady(true), 400);
    const t3 = setTimeout(() => setFormReady(true), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Ingresa tu correo y contraseña');
      return;
    }

    setIsLoading(true);
    try {
      const { user, org } = await authApi.login(email, password);
      onLogin({ user, org });
    } catch (err) {
      // Mensajes amigables según el tipo de error
      if (err.code === 'INVALID_CREDENTIALS') {
        setError('Credenciales incorrectas. Verifica tu correo y contraseña.');
      } else if (err.status === 0 || err.message.includes('fetch')) {
        setError('No se pudo conectar al servidor. Verifica que el backend esté corriendo.');
      } else if (err.code === 'VALIDATION_ERROR') {
        setError('Formato de correo inválido.');
      } else {
        setError(err.message || 'Error al iniciar sesión.');
      }
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes loginFadeIn {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes loginGlowPulse {
          0% { box-shadow: 0 0 20px rgba(0,123,255,0.05); }
          50% { box-shadow: 0 0 60px rgba(0,123,255,0.15), 0 0 120px rgba(0,123,255,0.05); }
          100% { box-shadow: 0 0 20px rgba(0,123,255,0.05); }
        }
        @keyframes orbFloat1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.1); }
          66% { transform: translate(-20px, 15px) scale(0.95); }
        }
        @keyframes orbFloat2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-25px, 25px) scale(1.05); }
          66% { transform: translate(15px, -30px) scale(0.9); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes spinnerRotate {
          to { transform: rotate(360deg); }
        }
        .login-fade-in {
          opacity: 0;
          animation: loginFadeIn 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .login-glow { animation: loginGlowPulse 3s infinite ease-in-out; }
        .orb-1 { animation: orbFloat1 8s infinite ease-in-out; }
        .orb-2 { animation: orbFloat2 10s infinite ease-in-out; }
        .shimmer-text {
          background: linear-gradient(90deg, #007bff 0%, #3395ff 40%, #ffffff 50%, #3395ff 60%, #007bff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite;
        }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spinnerRotate 0.6s linear infinite;
        }
      `}</style>

      <div className="min-h-screen bg-black text-white selection:bg-[#007bff]/30 flex items-center justify-center relative overflow-hidden">

        {/* Orbes de fondo */}
        <div className="orb-1 absolute top-1/4 -left-32 w-96 h-96 bg-[#007bff]/[0.03] rounded-full blur-3xl pointer-events-none" />
        <div className="orb-2 absolute bottom-1/4 -right-32 w-80 h-80 bg-[#007bff]/[0.04] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#007bff]/20 to-transparent" />

        {/* Grid sutil de fondo */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        {/* Card principal */}
        <div className={`relative z-10 w-full max-w-md mx-4 transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

          <div className="login-glow bg-zinc-950/80 backdrop-blur-2xl border border-zinc-800/80 rounded-3xl p-8 sm:p-10 relative overflow-hidden">

            {/* Glow superior */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-[#007bff]/40 to-transparent" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-24 bg-[#007bff]/[0.03] blur-2xl rounded-full" />

            {/* Logo y título */}
            <div className={`text-center mb-8 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-200 ${logoReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className="w-16 h-16 mx-auto mb-5 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(0,123,255,0.5)]" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="loginHeadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#004e9a" />
                      <stop offset="100%" stopColor="#007bff" />
                    </linearGradient>
                    <linearGradient id="loginBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0056b3" />
                      <stop offset="100%" stopColor="#3395ff" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="28" r="16" fill="url(#loginHeadGrad)" />
                  <path d="M50 48 C25 48, 15 65, 15 80 Q15 95, 50 95 Q85 95, 85 80 C85 65, 75 48, 50 48Z" fill="url(#loginBodyGrad)" />
                  <circle cx="50" cy="72" r="8" fill="none" stroke="white" strokeWidth="2" opacity="0.6" />
                  <path d="M50 64 L50 80 M44 72 L56 72" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
                </svg>
              </div>
              <h1 className="text-2xl font-light tracking-tight text-white">
                Bienvenido a <span className="font-semibold shimmer-text">BizOS</span>
              </h1>
              <p className="text-sm text-zinc-500 mt-2">Centro de Control Empresarial</p>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className={`space-y-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-500 ${formReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2 tracking-wide uppercase">Correo Electrónico</label>
                <div className="relative group">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder="tu@empresa.com"
                    className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/50 focus:ring-1 focus:ring-[#007bff]/20 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-zinc-700"
                    autoComplete="email"
                  />
                  <div className="absolute inset-0 rounded-xl bg-[#007bff]/[0.02] opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-zinc-400 tracking-wide uppercase">Contraseña</label>
                  <button type="button" className="text-[11px] text-[#007bff]/70 hover:text-[#007bff] transition-colors duration-300">¿Olvidaste tu contraseña?</button>
                </div>
                <div className="relative group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/50 focus:ring-1 focus:ring-[#007bff]/20 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] pr-11 hover:border-zinc-700"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors duration-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <div className="absolute inset-0 rounded-xl bg-[#007bff]/[0.02] opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="login-fade-in flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <ShieldAlert size={14} className="text-red-400 shrink-0" />
                  <p className="text-xs text-red-400">{error}</p>
                </div>
              )}

              {/* Botón de Login */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#007bff] text-white rounded-xl text-sm font-medium flex items-center justify-center space-x-2 hover:bg-[#0062cc] transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_0_20px_rgba(0,123,255,0.3)] hover:shadow-[0_0_30px_rgba(0,123,255,0.5)] disabled:opacity-70 disabled:cursor-not-allowed group relative overflow-hidden"
              >
                {isLoading ? (
                  <>
                    <div className="spinner" />
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <>
                    <span>Ingresar al Centro de Control</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
                  </>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </button>
            </form>

            {/* Separador */}
            <div className={`mt-8 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-700 ${formReady ? 'opacity-100' : 'opacity-0'}`}>
              <div className="flex items-center space-x-3 mb-6">
                <div className="flex-1 h-px bg-zinc-800/80" />
                <span className="text-[10px] text-zinc-600 uppercase tracking-widest">o continúa con</span>
                <div className="flex-1 h-px bg-zinc-800/80" />
              </div>

              {/* Botones SSO */}
              <div className="grid grid-cols-2 gap-3">
                <button className="py-2.5 px-4 bg-black border border-zinc-800 rounded-xl text-xs text-zinc-400 hover:text-white hover:border-zinc-700 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  <span>Google</span>
                </button>
                <button className="py-2.5 px-4 bg-black border border-zinc-800 rounded-xl text-xs text-zinc-400 hover:text-white hover:border-zinc-700 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                  <span>Apple</span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className={`mt-8 text-center transition-all duration-[850ms] delay-1000 ${formReady ? 'opacity-100' : 'opacity-0'}`}>
              <div className="flex items-center justify-center space-x-1.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#007bff] animate-pulse" />
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">System Online</span>
              </div>
              <p className="text-[11px] text-[#007bff]/60 tracking-wide">Inteligencia que cierra ventas.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
