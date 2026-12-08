import React, { useMemo, useState } from 'react';
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  MapPin,
  User
} from '@phosphor-icons/react';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const STATUS_TEXT = {
  pending: 'Chờ xác nhận',
  escrow_held: 'Đang giữ học phí',
  confirmed: 'Đã xác nhận',
  completed: 'Đã hoàn thành',
  refund_requested: 'Đang xét hoàn tiền',
  refunded: 'Đã hoàn tiền',
  cancelled: 'Đã hủy'
};

/**
 * Lich tich hop chung cho ca Nguoi hoc va Nguoi huong dan.
 * Khi re chuot vao ngay co lich, thong tin chi tiet (mon hoc, voi ai, o dau, bat dau - ket thuc) se hien len ngay.
 */
export default function ScheduleCalendar({ sessions = [], role = 'student' }) {
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed -> 11 la Thang 12/2026
  const [hoveredDate, setHoveredDate] = useState(null);

  const sessionsByDate = useMemo(() => {
    const map = {};
    sessions.forEach((s) => {
      if (!s.date) return;
      if (!map[s.date]) map[s.date] = [];
      map[s.date].push(s);
    });
    return map;
  }, [sessions]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Chuyen CN=0..T7=6 thanh T2=0..CN=6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push({ empty: true, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const mm = String(viewMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${viewYear}-${mm}-${dd}`;
      cells.push({
        empty: false,
        day: d,
        iso,
        key: iso,
        items: sessionsByDate[iso] || []
      });
    }
    return cells;
  }, [viewYear, viewMonth, sessionsByDate]);

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="kem-calendar-card">
      <div className="kem-calendar-head">
        <div>
          <h3>
            <CalendarBlank size={22} weight="duotone" />
            <span>{role === 'tutor' ? 'Lịch dạy của bạn' : 'Lịch học của bạn'}</span>
          </h3>
          <p>
            Trỏ chuột vào các ngày được đánh dấu để xem nhanh môn học, người đồng hành, địa điểm và
            khung giờ bắt đầu - kết thúc.
          </p>
        </div>

        <div className="kem-calendar-nav">
          <button type="button" onClick={goPrev} aria-label="Tháng trước">
            <CaretLeft size={18} weight="bold" />
          </button>
          <strong>
            Tháng {viewMonth + 1} / {viewYear}
          </strong>
          <button type="button" onClick={goNext} aria-label="Tháng sau">
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
      </div>

      <div className="kem-calendar-weekdays">
        {WEEKDAYS.map((w) => (
          <div key={w} className="kem-calendar-weekday">
            {w}
          </div>
        ))}
      </div>

      <div className="kem-calendar-grid">
        {calendarCells.map((cell) => {
          if (cell.empty) {
            return <div key={cell.key} className="kem-calendar-cell is-empty" />;
          }

          const hasSessions = cell.items.length > 0;
          const isHovered = hoveredDate === cell.iso;

          return (
            <div
              key={cell.key}
              className={`kem-calendar-cell ${hasSessions ? 'has-sessions' : ''} ${
                isHovered ? 'is-hovered' : ''
              }`}
              tabIndex={hasSessions ? 0 : -1}
              onMouseEnter={() => hasSessions && setHoveredDate(cell.iso)}
              onMouseLeave={() => setHoveredDate((cur) => (cur === cell.iso ? null : cur))}
              onFocus={() => hasSessions && setHoveredDate(cell.iso)}
              onBlur={() => setHoveredDate((cur) => (cur === cell.iso ? null : cur))}
              onClick={() =>
                hasSessions && setHoveredDate((cur) => (cur === cell.iso ? null : cell.iso))
              }
            >
              <span className="kem-calendar-day-num">{cell.day}</span>

              {hasSessions && (
                <div className="kem-calendar-pills">
                  {cell.items.slice(0, 2).map((item) => (
                    <span key={item.id} className="kem-calendar-mini-pill">
                      {item.startTime} · {item.subject}
                    </span>
                  ))}
                  {cell.items.length > 2 && (
                    <span className="kem-calendar-more">+{cell.items.length - 2} buổi</span>
                  )}
                </div>
              )}

              {/* Tooltip chi tiet khi re chuot */}
              {hasSessions && isHovered && (
                <div className="kem-calendar-popover" role="tooltip">
                  <div className="kem-calendar-popover-date">
                    Ngày {cell.day}/{viewMonth + 1}/{viewYear} ({cell.items.length} buổi)
                  </div>
                  <div className="kem-calendar-popover-list">
                    {cell.items.map((item) => (
                      <div key={item.id} className="kem-calendar-popover-item">
                        <div className="kem-popover-top">
                          <strong>{item.subject}</strong>
                          <span className="kem-status-chip">
                            {STATUS_TEXT[item.status] || 'Đã lên lịch'}
                          </span>
                        </div>
                        <div className="kem-popover-meta">
                          <span>
                            <User size={14} weight="duotone" />{' '}
                            {role === 'tutor'
                              ? `Học viên: ${item.studentName}`
                              : `Người hướng dẫn: ${item.tutorName}`}
                          </span>
                          <span>
                            <Clock size={14} weight="duotone" /> {item.startTime} - {item.endTime} (
                            {item.format})
                          </span>
                          <span>
                            <MapPin size={14} weight="duotone" /> {item.location || item.campus}
                          </span>
                        </div>
                        {item.isSample && (
                          <span className="kem-sample-inline-tag">Lịch minh họa</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
