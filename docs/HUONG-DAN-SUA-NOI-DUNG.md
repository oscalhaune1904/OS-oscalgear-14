# Hướng dẫn sửa nội dung website cho thành viên nhóm

Tài liệu dành cho các bạn **không chuyên code** vẫn có thể cập nhật nội dung và có commit riêng trên GitHub.

Repo: https://github.com/oscalhaune1904/oscalgear-store
Website: https://www.phamnguyenduchau.id.vn

---

## 1. Nguyên tắc vàng (đọc trước khi sửa)

1. **Chỉ sửa chữ tiếng Việt**, không sửa/xóa các ký hiệu `< >`, dấu `"` trong thẻ HTML.
2. **Không sửa** nội dung nằm trong `<script> ... </script>` và `<style> ... </style>`.
3. **Không đổi tên file, không di chuyển file, không xóa file** nếu chưa hỏi chủ dự án.
4. **Không đụng** các file: `.env.local`, `.vercel/`, `sitemap.xml`, `robots.txt`, `vercel.json`, `oscalgear-wordpress-complete.html`.
5. Phần JSON-LD (khối `<script type="application/ld+json">`) là dữ liệu SEO — **không tự sửa**, báo chủ dự án.
6. Mỗi lần chỉ nên sửa **một nhóm nội dung nhỏ**, commit riêng để dễ hoàn tác.
7. Mọi thay đổi đều lưu lịch sử trên GitHub — sửa sai có thể khôi phục, nhưng vẫn phải cẩn thận.

---

## 2. Các file thường sửa

| Việc cần làm | File |
| :--- | :--- |
| Sửa chữ trang chủ (giới thiệu, FAQ, liên hệ) | `index.html` |
| Sửa mô tả/thông số một sản phẩm | `products/oscal-<ten-san-pham>.html` |
| Sửa nội dung một bài đánh giá | `news/<ten-bai-viet>.html` |
| Sửa tên, giá, màu, từ khóa sản phẩm trong danh mục | `js/store.js` (hỏi chủ dự án trước) |
| Cập nhật giới thiệu nhóm/tài liệu | `README.md`, thư mục `docs/` |
| Thêm ảnh | thư mục `images/` |

Gợi ý tìm file theo tên: mở repo → Ctrl+F trên trang GitHub, hoặc xem danh sách trong `products/` và `news/`.

---

## 3. Sửa trực tiếp trên GitHub (không cần cài gì)

1. Mở `https://github.com/oscalhaune1904/oscalgear-store`.
2. Vào thư mục và file cần sửa (ví dụ `news/` → chọn bài).
3. Bấm biểu tượng **bút chì** (Edit this file).
4. Dùng `Ctrl + F` tìm đoạn chữ cần sửa.
5. Sửa **chỉ phần chữ**, giữ nguyên thẻ bao quanh.

Ví dụ trước:
```html
<p>Giá bán: <strong>2.890.000₫</strong></p>
```
Sau (đổi giá):
```html
<p>Giá bán: <strong>2.990.000₫</strong></p>
```

6. Bấm **Preview** để xem nhanh (nếu có).
7. Cuộn xuống, ghi commit message theo mẫu ở mục 6, bấm **Commit changes**.

> Nếu sửa nhiều file cùng lúc: chọn nhánh riêng ở mục 5 (khuyến khích), không commit thẳng vào `main`.

---

## 4. Kiểm tra thay đổi trước khi lên web chính

- Nếu đã bật Vercel–GitHub: mỗi commit tạo **Preview Deployment** (với nhánh/PR).
- Vào Vercel → **Deployments** → bản mới nhất → bấm **Visit** để xem trước.
- Chỉ khi ưng ý mới Merge vào `main` (hoặc nhờ chủ dự án kiểm tra).
- Sau khi lên `main`, mở website thật và nhấn `Ctrl + F5`.

---

## 5. Làm việc theo nhánh + Pull Request (an toàn cho nhóm)

1. Trên GitHub, vào repo → bấm ô chọn nhánh (đang ghi `main`) → gõ tên nhánh mới, ví dụ:
   `noi-dung/ten-ban-sua-gia`
2. Bấm **Create branch ...**.
3. Sửa file trên nhánh đó → **Commit changes**.
4. Bấm **Compare & pull request** → ghi mô tả ngắn → **Create pull request**.
5. Chủ dự án (hoặc người được phân công) xem **Files changed** → **Merge pull request**.

Nhánh `main` luôn là bản chạy chính thức, nên hạn chế sửa trực tiếp để tránh làm hỏng site.

---

## 6. Quy ước commit message

Ghi ngắn gọn, tiếng Việt không dấu hoặc có dấu đều được, theo mẫu:

- `noi-dung: sua gia Oscal Viper X Pro`
- `noi-dung: cap nhat mo ta bai danh gia Ergo Z1`
- `anh: them anh san pham nova`
- `docs: cap nhat README`
- `kiem-thu: ghi chu ket qua test mobile`

Mỗi commit = một việc. Không gộp 10 thay đổi không liên quan vào 1 commit.

---

## 7. Những việc phải hỏi chủ dự án (không tự làm)

- Đổi **giá bán**: phải sửa đồng bộ ở `js/store.js`, trang sản phẩm và JSON-LD — dễ lệch dữ liệu.
- Thêm **sản phẩm mới** hoặc **bài viết mới**: cần tạo file từ mẫu, cập nhật canonical, meta, sitemap, ảnh.
- Sửa **canonical, meta description, Open Graph, JSON-LD**.
- Thêm/xóa mục menu, đổi cấu trúc trang, đổi màu giao diện.
- Sửa file trong `wp-plugin/`, `sitemap.xml`, `robots.txt`, `vercel.json`.

---

## 8. Khi có sự cố

- **Web hiện sai/hỏng sau khi merge:** vào Vercel → **Deployments** → chọn bản trước đó → menu `...` → **Promote to Production** (hoặc Rollback).
- **Sửa nhầm file:** trên GitHub mở commit gần nhất → **Revert** để tạo commit hoàn tác, hoặc nhờ chủ dự án.
- **Không thấy web cập nhật:** chờ 1–2 phút, `Ctrl + F5`; kiểm tra Vercel Deployments có bản mới chưa; nếu chưa, kiểm tra đã push đúng nhánh `main` chưa.

---

## 9. Ghi nhận đóng góp (yêu cầu môn học)

- Mỗi thành viên dùng **tài khoản GitHub của mình** khi sửa/commit, không commit thay người khác.
- Nên commit đều mỗi tuần (nội dung, ảnh, tài liệu, kiểm thử) để lịch sử thể hiện tiến độ nhóm.
- Việc sửa tài liệu/ảnh/ghi chú kiểm thử cũng là đóng góp hợp lệ, không bắt buộc phải sửa code.
