import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChalkboardTeacher,
  CheckCircle,
  EnvelopeSimple,
  LockKey,
  Student,
  User,
  WarningCircle
} from '@phosphor-icons/react';
import KemLogo from '../components/KemLogo';
import { PreloaderShader } from '../components/KemShaders';
import {
  fetchUserProfile,
  isSupabaseConfigured,
  signInWithBackend,
  signUpWithBackend
} from '../lib/supabase';

/**
 * Trang Dang nhap & Dang ky cung 1 tab.
 * - Dang ky giu gon dung 4 o: Ho ten, Email, Mat khau, Vai tro (Nguoi hoc / Nguoi huong dan).
 * - Tat ca xac thuc & phan quyen Admin nam hoan toan tren Supabase Backend (khong luu o FE).
 */
export default function AuthPage({ mode = 'login', defaultRole = 'student', navigate, onAuthSuccess }) {
  const [activeMode, setActiveMode] = useState(mode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(defaultRole === 'tutor' ? 'tutor' : 'student');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    setActiveMode(mode);
    setErrorMsg('');
    setInfoMsg('');
  }, [mode]);

  useEffect(() => {
    if (defaultRole === 'tutor' || defaultRole === 'student') {
      setRole(defaultRole);
    }
  }, [defaultRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    if (activeMode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Vui lòng nhập họ tên đầy đủ của bạn.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }

    setLoading(true);

    try {
      if (activeMode === 'register') {
        const { data, error } = await signUpWithBackend({
          fullName: fullName.trim(),
          email: cleanEmail,
          password,
          role
        });

        if (error) {
          setErrorMsg(error.message || 'Không thể đăng ký tài khoản lúc này.');
          setLoading(false);
          return;
        }

        if (data?.session && data?.user) {
          const profile = (await fetchUserProfile(data.user.id)) || {
            id: data.user.id,
            full_name: fullName.trim(),
            email: cleanEmail,
            role
          };
          onAuthSuccess(profile);
          navigate('/app');
        } else {
          setInfoMsg(
            'Đăng ký thành công. Vui lòng kiểm tra hộp thư email để xác nhận tài khoản rồi đăng nhập.'
          );
        }
      } else {
        const { data, error } = await signInWithBackend({
          email: cleanEmail,
          password
        });

        if (error) {
          setErrorMsg('Email hoặc mật khẩu chưa chính xác, hoặc tài khoản chưa được xác nhận.');
          setLoading(false);
          return;
        }

        if (data?.user) {
          const profile = (await fetchUserProfile(data.user.id)) || {
            id: data.user.id,
            full_name: data.user.user_metadata?.full_name || cleanEmail.split('@')[0],
            email: cleanEmail,
            role: data.user.user_metadata?.role || 'student'
          };
          onAuthSuccess(profile);
          navigate('/app');
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Đã có lỗi kết nối. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="kem-auth-page">
      <div className="kem-auth-visual">
        <PreloaderShader />
        <div className="kem-auth-visual-inner">
          <button
            type="button"
            className="kem-auth-back-link"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={18} weight="bold" />
            <span>Quay lại trang giới thiệu</span>
          </button>

          <div className="kem-auth-brand-block">
            <KemLogo color="#F8FAFC" height={54} />
            <h2>“kèm” bạn từ những điều nhỏ nhất</h2>
            <p>
              Kết nối trực tiếp với anh/chị khóa trên hoặc bạn cùng khóa đã đạt điểm cao chính học
              phần bạn cần ôn tập.
            </p>
          </div>

          <div className="kem-auth-pillars">
            <span>
              <CheckCircle size={17} weight="duotone" /> Xác minh kết quả học phần
            </span>
            <span>
              <CheckCircle size={17} weight="duotone" /> Giữ học phí & hỗ trợ hoàn tiền
            </span>
            <span>
              <CheckCircle size={17} weight="duotone" /> Học online hoặc tại khu tự học của trường
            </span>
          </div>
        </div>
      </div>

      <div className="kem-auth-form-pane">
        <div className="kem-auth-card">
          <div className="kem-auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'login'}
              className={activeMode === 'login' ? 'is-active' : ''}
              onClick={() => {
                setActiveMode('login');
                navigate('/login');
              }}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'register'}
              className={activeMode === 'register' ? 'is-active' : ''}
              onClick={() => {
                setActiveMode('register');
                navigate('/register');
              }}
            >
              Đăng ký
            </button>
          </div>

          <h1>{activeMode === 'login' ? 'Chào mừng quay lại' : 'Tạo tài khoản mới'}</h1>
          <p className="kem-auth-subtitle">
            {activeMode === 'login'
              ? 'Đăng nhập để truy cập nền tảng học tập, lịch học và tin nhắn của bạn.'
              : 'Chỉ mất vài giây để bắt đầu kết nối trên nền tảng Kèm.'}
          </p>

          {!isSupabaseConfigured && (
            <div className="kem-alert kem-alert--warn">
              <WarningCircle size={20} weight="duotone" />
              <span>Hệ thống đăng nhập tạm thời chưa sẵn sàng. Vui lòng thử lại sau.</span>
            </div>
          )}

          {errorMsg && (
            <div className="kem-alert kem-alert--error">
              <WarningCircle size={20} weight="duotone" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="kem-alert kem-alert--success">
              <CheckCircle size={20} weight="duotone" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="kem-auth-form" noValidate>
            {activeMode === 'register' && (
              <label className="kem-field">
                <span>Họ và tên</span>
                <div className="kem-input-wrap">
                  <User size={18} weight="duotone" />
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn An"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </label>
            )}

            <label className="kem-field">
              <span>Email</span>
              <div className="kem-input-wrap">
                <EnvelopeSimple size={18} weight="duotone" />
                <input
                  type="email"
                  required
                  placeholder="ban@ufm.edu.vn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </label>

            <label className="kem-field">
              <span>Mật khẩu</span>
              <div className="kem-input-wrap">
                <LockKey size={18} weight="duotone" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Tối thiểu 6 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </label>

            {activeMode === 'register' && (
              <div className="kem-field">
                <span>Vai trò của bạn</span>
                <div className="kem-role-selector">
                  <button
                    type="button"
                    className={`kem-role-option ${role === 'student' ? 'is-selected' : ''}`}
                    onClick={() => setRole('student')}
                  >
                    <Student size={20} weight="duotone" />
                    <span>Người học</span>
                  </button>
                  <button
                    type="button"
                    className={`kem-role-option ${role === 'tutor' ? 'is-selected' : ''}`}
                    onClick={() => setRole('tutor')}
                  >
                    <ChalkboardTeacher size={20} weight="duotone" />
                    <span>Người hướng dẫn</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="kem-btn kem-btn--navy kem-btn--full kem-btn--lg"
              disabled={loading}
            >
              <span>
                {loading
                  ? 'Đang xử lý...'
                  : activeMode === 'login'
                  ? 'Đăng nhập vào nền tảng'
                  : 'Tạo tài khoản & bắt đầu'}
              </span>
              {!loading && <ArrowRight size={18} weight="bold" />}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
