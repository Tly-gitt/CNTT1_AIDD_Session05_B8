# Nhật ký giao việc - Bài 8 (`starter-booking-app`)

## 1. Bảng số lịch đúng đối chiếu từ `npm run show:bookings` (trước khi giao)

| Phòng (`room_id`) | Ngày `2026-12-14` | Ngày `2026-12-15` |
|---|---|---|
| Phòng Sen (`1`) | **1** (`id = 1`, `09:00–10:00`, `cancelled_at = null`) | **0** |
| Phòng Trúc (`2`) | **1** (`id = 3`, `13:30–14:30`, `cancelled_at = null`) | **0** |
| Phòng Mai (`3`) | **0** | **1** (`id = 2`, `14:00–15:30`, `cancelled_at = null`) |

## 2. Lời giao có phạm vi đã dùng (`efa55ea1-ef39-4009-90a1-69e8ffc763e7`)

| Lần | Lời giao (tóm tắt / nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Giao phạm vi (`Rooms.jsx`, `styles.css`, mở rộng API `server/index.js`), nguồn dữ liệu thật SQLite (`cancelled_at IS NULL`), phần không được đụng (`db.js`, `show-bookings.js`, `BookingForm.jsx`, `MyBookings.jsx`, `main.jsx`, không ảnh/bộ lọc/tìm kiếm), và **yêu cầu nêu cách làm trước khi sửa**. | Agent đọc mã nguồn và đề xuất phương án `GET /api/rooms?date=YYYY-MM-DD` (dùng `LEFT JOIN` đếm `cancelled_at IS NULL`, giữ nguyên khi không truyền `date`), state `selectedDate` mặc định `2026-12-14`, dùng `AbortController`. | Kiểm tra phương án: đồng ý cách dùng `LEFT JOIN` và `cancelled_at IS NULL`; chỉnh 2 điểm: thống nhất nhãn `"${count} lịch trong ngày"` và không hiện `0` giả khi ô ngày bị xóa rỗng. |
| 2 | Duyệt phương án kèm 2 điểm chỉnh nhỏ ở trên, yêu cầu chỉ sửa đúng 3 tệp và kiểm tra `npm run build` + API `14/12` và `15/12`. | Agent sửa đúng 3 tệp (`server/index.js`, `src/Rooms.jsx`, `src/styles.css`), không đụng tệp ngoài phạm vi, và báo cáo kết quả `npm run build` + API checks. | Đọc trực tiếp 3 tệp đã sửa, chạy `npm run build`, đối chiếu với bảng `14/12` & `15/12`, hủy `id = 1` rồi đặt thêm 1 lịch cho `roomId = 3` ngày `14/12` và kiểm lại bằng `GET /api/rooms?date=...` + `npm run show:bookings`. |

## 3. Kết quả kiểm chứng sau khi sửa

- **So với bảng ban đầu:**
  - `GET /api/rooms?date=2026-12-14`: `Phòng Sen: 1`, `Phòng Trúc: 1`, `Phòng Mai: 0` (khớp 100%).
  - `GET /api/rooms?date=2026-12-15`: `Phòng Sen: 0`, `Phòng Trúc: 0`, `Phòng Mai: 1` (khớp 100%).
- **Hủy một lịch (`PATCH /api/bookings/1/cancel` -> `200`):**
  - `GET /api/rooms?date=2026-12-14` cập nhật thành `Phòng Sen: 0`, `Phòng Trúc: 1`, `Phòng Mai: 0`.
- **Đặt thêm một lịch (`POST /api/bookings` cho Phòng Mai `roomId = 3` ngày `2026-12-14` `10:00–11:00` -> `201`):**
  - `GET /api/rooms?date=2026-12-14` cập nhật thành `Phòng Sen: 0`, `Phòng Trúc: 1`, `Phòng Mai: 1`.
  - `npm run show:bookings` xác nhận `id = 1` có `cancelled_at` khác null và `id = 4` mới được thêm với `cancelled_at = null`.

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện lệch phạm vi hay sai sót nghiệp vụ nào (chỉ có điểm cần chốt ở bước duyệt là thống nhất nhãn `"${count} lịch trong ngày"` và xử lý trạng thái ô ngày rỗng để không hiện `0` giả — đã xử lý trước khi viết code).
- Phát hiện bằng cách nào: Đọc phương án đề xuất ở lượt 1 trước khi cho sửa, sau đó đọc diff/mã nguồn 3 tệp và chạy kiểm chứng API + `npm run show:bookings`.
- Đã xử lý và kiểm lại ra sao: `npm run build` thoát mã `0`; kiểm chứng khớp cả bảng ban đầu và sau thao tác hủy + đặt thêm lịch.
