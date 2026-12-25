# Kế hoạch commit hằng tuần cho thành viên

Mục tiêu: **mỗi thành viên có ít nhất 1 commit mỗi tuần**, commit có nội dung thật (không commit rỗng), nằm trên nhánh riêng và được merge vào `main` để tính vào biểu đồ đóng góp GitHub.

Đọc kèm: [HUONG-DAN-SUA-NOI-DUNG.md](HUONG-DAN-SUA-NOI-DUNG.md)

---

## 1. Nguyên tắc bắt buộc

1. Mỗi người dùng **tài khoản GitHub của chính mình**, không nhờ người khác commit hộ.
2. Commit phải được **merge vào `main`** — commit chỉ nằm trên nhánh lẻ có thể không được tính vào biểu đồ đóng góp.
3. **Không sửa** các file: `sitemap.xml`, `robots.txt`, `vercel.json`, `.env.local`, `js/store.js` (giá/tên sản phẩm), khối `<script type="application/ld+json">` trong mọi trang.
4. **Hai người không sửa cùng một file trong cùng một tuần** — làm theo bảng phân công bên dưới để tránh xung đột.
5. Không commit rỗng, không sửa khoảng trắng cho có. Giảng viên mở lịch sử là thấy ngay.

---

## 2. Chuẩn bị một lần (tuần 0)

**Chủ dự án làm trên GitHub:**
1. Mở `https://github.com/oscalhaune1904/oscalgear-store/settings/access`
2. Bấm **Add people** → nhập username/email GitHub của từng bạn → chọn **Write** → **Add**.
3. Gửi link repo cho nhóm.

**Mỗi thành viên làm:**
1. Mở email, bấm **Accept invitation** (kiểm tra cả mục Spam).
2. Đọc `docs/HUONG-DAN-SUA-NOI-DUNG.md`.
3. Commit làm quen: tạo file riêng `docs/thanh-vien/<ten-cua-ban>.md` ghi 3 dòng giới thiệu + phần mình phụ trách.
   - Commit message: `thanh-vien: them ho so <ten>`
   - Mỗi người một file riêng nên không bao giờ xung đột.

---

## 3. Nhịp làm việc mỗi tuần

| Thời điểm | Việc làm |
| :--- | :--- |
| Thứ 2 | Nhận việc theo bảng phân công, tạo nhánh mới |
| Thứ 2 – Thứ 4 | Sửa file trên nhánh, commit (có thể nhiều commit nhỏ) |
| Thứ 5 | Tạo Pull Request, tự xem **Files changed** |
| Thứ 6 | Chủ dự án review → bấm **Merge pull request** |
| Thứ 7 | Mở web thật kiểm tra; xem Vercel → Deployments báo **Ready** |

---

## 4. Thao tác chi tiết trên GitHub (làm trên web, không cần cài gì)

**Bước 1 — Tạo nhánh cho tuần này**
1. Mở repo → bấm ô nhánh đang ghi `main` (góc trái danh sách file).
2. Gõ tên nhánh, ví dụ `tuan-02/chinh-ta-viper` → bấm **Create branch: tuan-02/... from main**.

**Bước 2 — Sửa file**
1. Vào file cần sửa → bấm biểu tượng **bút chì** (Edit this file).
2. `Ctrl + F` tìm đoạn chữ → sửa **chỉ phần chữ**, giữ nguyên thẻ HTML.
3. Bấm **Preview** để soát.

**Bước 3 — Commit**
1. Cuộn xuống mục **Commit changes**.
2. Ghi message theo mẫu ở mục 6.
3. Bấm **Commit changes**.

**Bước 4 — Tạo Pull Request**
1. Bấm **Compare & pull request** (hiện ngay sau khi commit).
2. Ghi mô tả 3 dòng:
   ```
   - Sửa: <việc gì>
   - File: <đường dẫn file>
   - Đã xem Preview: có/không
   ```
3. Bấm **Create pull request**.

**Bước 5 — Chủ dự án merge**
1. Mở PR → tab **Files changed** xem lại → bấm **Merge pull request** → **Confirm merge**.
2. Bấm **Delete branch** cho gọn.
3. Mở Vercel → **Deployments** → chờ bản mới **Ready** → **Visit** kiểm tra.

---

## 5. Phân công 4 tuần mẫu (nhóm 4 người)

Mỗi tuần mỗi người một việc, không trùng file. Cứ hết 4 tuần thì lặp lại với nhóm bài viết/trang tiếp theo (26 bài đủ dùng khoảng 13 tuần).

| Tuần | Thành viên A — Nội dung | Thành viên B — Kiểm thử | Thành viên C — Ảnh & Alt | Thành viên D — Số liệu |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Sửa chính tả/diễn đạt 2 bài: `news/danh-gia-chuot-oscal-viper-x-pro-8k.html`, `news/so-sanh-chuot-oscal-ergo-z1-va-aero-mini.html` | Tạo `docs/kiem-thu/tuan-01.md`: checklist desktop (menu, tìm kiếm, giỏ hàng, mã OSCAL10) | Bổ sung `alt` mô tả cho ảnh 2 trang sản phẩm: `products/oscal-viper-x-pro.html`, `products/oscal-aero-mini-mg.html` | Tạo `docs/bao-cao/tuan-01.md`: số trang index trong GSC, điểm PageSpeed mobile/desktop, bạn bè truy cập GA4 Realtime |
| 2 | 2 bài: `news/danh-gia-oscal-aero-mini-mg.html`, `news/rapid-trigger-hall-effect-oscal-apex-75-he.html` | `docs/kiem-thu/tuan-02.md`: checklist mobile (menu hamburger, bảng sản phẩm cuộn ngang, form liên hệ) | `alt` cho 2 trang: `products/oscal-apex-75-he.html`, `products/oscal-rapid-60-pro-he.html` | `docs/bao-cao/tuan-02.md`: top từ khóa GSC, số click/impression, ảnh chụp biểu đồ |
| 3 | 2 bài: `news/danh-gia-oscal-rapid-60-pro-he.html`, `news/ban-phim-custom-gasket-oscal-studio-98.html` | `docs/kiem-thu/tuan-03.md`: kiểm tra toàn bộ link trong menu + footer; ghi link hỏng nếu có | `alt` cho 2 trang: `products/oscal-studio-98-gasket.html`, `products/oscal-pulse-wireless-pro.html` | `docs/bao-cao/tuan-03.md`: kiểm tra lại Rich Results (số lỗi phải = 0), ghi chú |
| 4 | 2 bài: `news/man-hinh-qd-oled-240hz-oscal-vision-27.html`, `news/danh-gia-oscal-hyper-27-oled-360.html` | `docs/kiem-thu/tuan-04.md`: đặt thử 1 đơn COD + 1 đơn VietQR (chế độ thử), ghi kết quả | `alt` cho 2 trang: `products/oscal-vision-27-oled.html`, `products/oscal-hyper-27-oled-360.html` | `docs/bao-cao/tuan-04.md`: tổng hợp 4 tuần, so sánh index tuần 1 vs tuần 4 |

Ghi chú:
- Thành viên A: chỉ sửa chữ trong `<p>`, `<li>`, `<h2>`; không đụng bảng thông số nếu không chắc.
- Thành viên C: chỉ sửa thuộc tính `alt="..."` trong thẻ `<img>`, không đổi `src`.
- Thành viên D: không sửa file web, chỉ tạo file báo cáo.
- Nhóm đông hơn: thêm thành viên E làm "tài liệu" (cập nhật `README.md` mỗi 2 tuần) và F làm "ảnh nguồn" (rà dòng **Nguồn ảnh** cuối bài).

---

## 6. Mẫu commit message

```
tuan-01: sua chinh ta bai viper
tuan-01: them alt text trang viper
tuan-02: ghi nhan kiem thu mobile
tuan-03: bao cao so lieu GSC tuan 3
thanh-vien: them ho so nguyen-van-a
```

Quy tắc: bắt đầu bằng `tuan-XX:` để giảng viên lọc lịch sử nhanh.

---

## 7. Mẫu file ghi chú kiểm thử (`docs/kiem-thu/tuan-XX.md`)

```markdown
# Kiểm thử tuần XX
- Ngày: 2026-12-XX
- Thiết bị/trình duyệt: iPhone Safari / Chrome Android / Edge desktop
- Người thực hiện: <tên>

| Hạng mục | Kết quả | Ghi chú |
| :--- | :--- | :--- |
| Menu điều hướng | Đạt | |
| Tìm kiếm sản phẩm | Đạt | |
| Thêm vào giỏ + mã OSCAL10 | Đạt | Giảm 10% đúng |
| Form liên hệ | Đạt | |
| Dark mode mặc định | Đạt | |
| Ảnh tải đủ | Đạt | |
```

---

## 8. Bảng theo dõi (chủ dự án điền sau mỗi tuần)

| Tuần | Thành viên | Nhánh | PR | Đã merge | Vercel Ready |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | A | | | | |
| 1 | B | | | | |
| 1 | C | | | | |
| 1 | D | | | | |
| 2 | A | | | | |
| … | | | | | |

---

## 9. Tự kiểm tra commit đã được ghi nhận

1. Mở `https://github.com/oscalhaune1904/oscalgear-store/graphs/contributors` — phải thấy tên từng bạn tăng commit.
2. Mở tab **Commits** của repo — commit của bạn phải nằm trên `main` (sau khi merge).
3. Nếu PR chưa merge: commit **chưa** được tính vào biểu đồ đóng góp.

---

## 10. Xử lý sự cố

- **GitHub báo conflict khi tạo PR:** xóa nhánh đó, tạo nhánh mới từ `main` hiện tại, làm lại thay đổi — nhanh hơn sửa conflict.
- **Đã merge nhưng web sai:** báo chủ dự án vào Vercel → **Deployments** → bản trước → **Promote to Production**.
- **Sửa nhầm nội dung:** mở commit vừa rồi trên GitHub → **Revert** → tạo PR hoàn tác.
- **Không thấy PR/commit:** kiểm tra đang ở đúng repo `oscalhaune1904/oscalgear-store` và đúng nhánh mình tạo.
