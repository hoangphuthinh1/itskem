import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  FloppyDisk,
  GraduationCap,
  MapPin,
  User,
  WarningCircle
} from '@phosphor-icons/react';
import { CAMPUSES, MAJORS } from '../data/mockData';
import { supabase } from '../lib/supabase';

/**
 * Trang rieng de chinh sua ho so ca nhan (luu truc tiep len bang profiles o Supabase Backend).
 */
export default function EditProfilePage({ user, navigate, onProfileUpdated }) {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [major, setMajor] = useState(user?.major || MAJORS[0]);
  const [campus, setCampus] = useState(user?.campus || CAMPUSES[0]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!user) {
    return (
      <main className="kem-profile-page">
        <div className="kem-profile-card">
          <h2>Bạn chưa đăng nhập</h2>
          <p>Vui lòng đăng nhập để chỉnh sửa hồ sơ cá nhân.</p>
          <button
            type="button"
            className="kem-btn kem-btn--navy"
            onClick={() => navigate('/login')}
          >
            Đi tới trang Đăng nhập
          </button>
        </div>
      </main>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Họ và tên cần ít nhất 2 ký tự.');
      return;
    }

    if (!supabase) {
      setErrorMsg('Hệ thống tạm thời chưa sẵn sàng. Vui lòng thử lại sau.');
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: trimmedName,
          major,
          campus
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        setErrorMsg(`Không thể lưu thay đổi: ${error.message}`);
        setSaving(false);
        return;
      }

      // Dong bo them ten hien thi vao auth metadata
      await supabase.auth.updateUser({
        data: { full_name: trimmedName }
      });

      onProfileUpdated(data || { ...user, full_name: trimmedName, major, campus });
      setSuccessMsg('Đã lưu cập nhật hồ sơ lên hệ thống.');
    } catch (err) {
      setErrorMsg(err?.message || 'Đã có lỗi khi lưu thông tin.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="kem-profile-page">
      <div className="kem-profile-card">
        <button
          type="button"
          className="kem-back-inline"
          onClick={() => navigate('/profile')}
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Quay lại Hồ sơ</span>
        </button>

        <h1 className="kem-edit-title">Chỉnh sửa hồ sơ</h1>
        <p className="kem-auth-subtitle">
          Cập nhật thông tin cá nhân hiển thị trên nền tảng Kèm.
        </p>

        {errorMsg && (
          <div className="kem-alert kem-alert--error">
            <WarningCircle size={20} weight="duotone" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="kem-alert kem-alert--success">
            <CheckCircle size={20} weight="duotone" />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="kem-simple-form" onSubmit={handleSave}>
          <label className="kem-field">
            <span>Họ và tên</span>
            <div className="kem-input-wrap">
              <User size={18} weight="duotone" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nhập họ và tên của bạn"
              />
            </div>
          </label>

          <label className="kem-field">
            <span>Email (cố định theo tài khoản)</span>
            <input type="email" value={user.email} disabled />
          </label>

          <div className="kem-form-2col">
            <label className="kem-field">
              <span>
                <GraduationCap size={15} weight="duotone" /> Ngành học
              </span>
              <select value={major} onChange={(e) => setMajor(e.target.value)}>
                {MAJORS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="kem-field">
              <span>
                <MapPin size={15} weight="duotone" /> Cơ sở học chính
              </span>
              <select value={campus} onChange={(e) => setCampus(e.target.value)}>
                {CAMPUSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="kem-profile-actions" style={{ marginTop: 8 }}>
            <button type="submit" className="kem-btn kem-btn--navy" disabled={saving}>
              <FloppyDisk size={18} weight="duotone" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
            <button
              type="button"
              className="kem-btn kem-btn--outline-dark"
              onClick={() => navigate('/profile')}
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
