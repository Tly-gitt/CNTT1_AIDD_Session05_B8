import {useEffect, useState} from 'react';

const DEFAULT_DATE = '2026-12-14';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function Rooms({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasValidDate = DATE_PATTERN.test(selectedDate);

  useEffect(() => {
    if (!DATE_PATTERN.test(selectedDate)) {
      setError('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        setRooms(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [selectedDate]);

  if (loading && rooms.length === 0) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (error && rooms.length === 0) {
    return <p className="error-text">{error}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  return (
    <section aria-label="Danh sách phòng họp">
      <div className="rooms-toolbar">
        <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
        <label className="rooms-date-filter">
          <span>Ngày xem lịch</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </label>
      </div>
      {error && <p className="error-text">{error}</p>}
      {!hasValidDate && (
        <p className="status-text rooms-date-hint">Chưa chọn ngày — vui lòng chọn ngày để xem số lịch.</p>
      )}
      <div className="room-grid">
        {rooms.map((room) => {
          const count = Number(room.bookingCount ?? 0);
          const badgeText = hasValidDate ? `${count} lịch trong ngày` : 'Chưa chọn ngày';
          const isEmpty = !hasValidDate || count === 0;

          return (
            <article key={room.id} className="room-card">
              <div className="room-card-info">
                <div className="room-card-header">
                  <h2 className="room-name">{room.name}</h2>
                  <span className={isEmpty ? 'room-booking-badge is-empty' : 'room-booking-badge'}>
                    {badgeText}
                  </span>
                </div>
                <p className="room-capacity">Sức chứa: {room.capacity} người</p>
              </div>
              <button
                type="button"
                className="btn-primary room-book-btn"
                onClick={() => onBookRoom(room.id)}
              >
                Đặt phòng này
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
