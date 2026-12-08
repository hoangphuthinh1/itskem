import React, { useEffect } from 'react';
import { X, ShieldCheck, FileText } from '@phosphor-icons/react';

export default function LegalModal({ type, onClose }) {
  useEffect(() => {
    if (!type) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div className="kem-modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="kem-modal-card kem-legal-modal" onClick={(e) => e.stopPropagation()}>
        <div className="kem-modal-header">
          <div className="kem-modal-title-row">
            {isPrivacy ? (
              <ShieldCheck size={24} weight="duotone" color="#1E3A8A" />
            ) : (
              <FileText size={24} weight="duotone" color="#1E3A8A" />
            )}
            <h3>{isPrivacy ? 'Chính sách bảo mật' : 'Điều khoản dịch vụ'}</h3>
          </div>
          <button type="button" className="kem-icon-close" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>

        <div className="kem-modal-body kem-legal-body">
          {isPrivacy ? (
            <>
              <p className="kem-legal-lead">
                Kèm tôn trọng quyền riêng tư của người học và người hướng dẫn, tuân thủ các nguyên
                tắc của Luật Bảo vệ dữ liệu cá nhân năm 2025 (số 91/2025/QH15).
              </p>

              <h4>1. Dữ liệu chúng tôi thu thập</h4>
              <p>
                Khi bạn tạo tài khoản, Kèm thu thập họ tên, địa chỉ email và vai trò sử dụng (người
                học hoặc người hướng dẫn). Đối với người hướng dẫn, hệ thống thu thập thêm minh
                chứng điểm học phần và điểm tích lũy để thực hiện xác minh năng lực môn học.
              </p>

              <h4>2. Mục đích sử dụng dữ liệu</h4>
              <p>
                Dữ liệu cá nhân chỉ dùng để vận hành việc kết nối đặt lịch, xác minh kết quả học tập
                của người hướng dẫn, bảo vệ giao dịch giữ học phí, giải quyết tranh chấp hoàn tiền
                và cải thiện chất lượng nền tảng.
              </p>

              <h4>3. Bảo mật và lưu trữ</h4>
              <p>
                Thông tin đăng nhập và phân quyền tài khoản được quản lý và bảo vệ nghiêm ngặt trên
                hệ thống máy chủ. Minh chứng điểm học phần của người hướng dẫn không được chia sẻ
                công khai bản gốc cho bên thứ ba; người học chỉ xem thấy kết quả đã xác minh.
              </p>

              <h4>4. Quyền của người dùng</h4>
              <p>
                Bạn có quyền xem lại, cập nhật thông tin cá nhân trong mục Hồ sơ hoặc yêu cầu xóa
                dữ liệu tài khoản khi không còn nhu cầu sử dụng dịch vụ.
              </p>
            </>
          ) : (
            <>
              <p className="kem-legal-lead">
                Khi sử dụng nền tảng Kèm, người học và người hướng dẫn đồng ý tuân thủ các quy định
                về trung thực học thuật, an toàn địa điểm học và thanh toán minh bạch dưới đây.
              </p>

              <h4>1. Phạm vi dịch vụ và vai trò người hướng dẫn</h4>
              <p>
                Kèm là nền tảng kết nối sinh viên cần ôn thi, ôn kiểm tra với các anh/chị khóa trên
                hoặc bạn cùng khóa đã học chính học phần đó và đạt điểm cao. Kèm không phải cơ sở
                đào tạo chính quy và người hướng dẫn không đại diện cho giảng viên nhà trường.
              </p>

              <h4>2. Nguyên tắc liêm chính học thuật</h4>
              <p>
                Nghiêm cấm sử dụng đề thi thật, chia sẻ trái phép tài liệu có bản quyền, cam kết
                điểm số hoặc làm bài hộ, thi hộ dưới mọi hình thức. Nội dung ôn tập phải do người
                hướng dẫn tự tổng hợp và giải thích kiến thức nền tảng.
              </p>

              <h4>3. Địa điểm học và an toàn</h4>
              <p>
                Các buổi học trực tiếp (offline) chỉ được tổ chức tại khu tự học trong khuôn viên
                trường (cơ sở Tân Thuận và cơ sở Long Trường). Các buổi học trực tuyến diễn ra qua
                Google Meet hoặc Zoom.
              </p>

              <h4>4. Giữ học phí, hoàn tiền và chống giao dịch ngoài nền tảng</h4>
              <p>
                Học phí được thanh toán và tạm giữ qua nền tảng cho đến khi buổi học hoàn thành đúng
                cam kết. Nếu buổi học không đúng mô tả, người học có quyền yêu cầu xem xét hoàn
                tiền. Người hướng dẫn rủ người học giao dịch riêng ngoài nền tảng sẽ chịu chế tài
                tăng dần theo quy định vận hành của Kèm.
              </p>
            </>
          )}
        </div>

        <div className="kem-modal-footer">
          <button type="button" className="kem-btn kem-btn--navy" onClick={onClose}>
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
