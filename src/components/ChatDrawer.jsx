import React, { useEffect, useRef, useState } from 'react';
import { PaperPlaneTilt, X, ShieldCheck } from '@phosphor-icons/react';

export default function ChatDrawer({ target, user, messages, onSend, onClose }) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, target]);

  if (!target) return null;

  const filtered = messages.filter((m) => m.tutor_id === target.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    await onSend(target, text);
    setDraft('');
    setSending(false);
  };

  return (
    <div className="kem-drawer-overlay" onClick={onClose}>
      <aside className="kem-chat-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="kem-chat-head">
          <div>
            <h4>{target.name}</h4>
            <p>{target.subtitle || 'Trao đổi trực tiếp trên nền tảng kèm'}</p>
          </div>
          <button type="button" className="kem-icon-close" onClick={onClose} aria-label="Đóng chat">
            <X size={20} />
          </button>
        </div>

        <div className="kem-chat-safety-note">
          <ShieldCheck size={16} weight="duotone" />
          <span>
            Để bảo vệ quyền lợi hoàn tiền, mọi thỏa thuận đặt lịch và thanh toán chỉ nên thực hiện
            trực tiếp qua nền tảng Kèm.
          </span>
        </div>

        <div className="kem-chat-messages">
          {filtered.length === 0 ? (
            <div className="kem-chat-empty">
              <p>Chưa có tin nhắn nào với {target.name}.</p>
              <span>
                Bạn có thể hỏi trước về nội dung cần ôn, tài liệu cần chuẩn bị hoặc khung giờ phù
                hợp.
              </span>
            </div>
          ) : (
            filtered.map((m) => {
              const isMe = m.sender_id === user?.id;
              return (
                <div
                  key={m.id}
                  className={`kem-chat-bubble ${isMe ? 'is-me' : 'is-other'}`}
                >
                  <div className="kem-chat-sender">{isMe ? 'Bạn' : m.sender_name}</div>
                  <p>{m.content}</p>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form className="kem-chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nhập câu hỏi gửi người hướng dẫn..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={sending}
          />
          <button type="submit" className="kem-btn kem-btn--navy" disabled={sending || !draft.trim()}>
            <PaperPlaneTilt size={18} weight="fill" />
          </button>
        </form>
      </aside>
    </div>
  );
}
