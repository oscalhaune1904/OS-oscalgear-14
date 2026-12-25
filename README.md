# OSCAL GEAR — Website Gaming Gear & Blog Đánh Giá Chuẩn SEO/GEO oscalgear

> **OSCAL GEAR** là website bán lẻ gaming gear tại Việt Nam (Hà Nội & TP.HCM), xây dựng bằng HTML/CSS/JavaScript tĩnh và triển khai trên Vercel tại **https://www.phamnguyenduchau.id.vn**. Website gồm **26 sản phẩm** (chuột gaming, bàn phím Hall Effect, tai nghe IEM, màn hình QD-OLED, phụ kiện), **26 bài đánh giá chuyên sâu**, giỏ hàng, mã giảm giá, thanh toán COD/VietQR (chế độ thử nghiệm) và được tối ưu cho cả SEO truyền thống lẫn GEO (Generative Engine Optimization).

## Thông tin nhanh

| Mục | Nội dung |
| --- | --- |
| Tên dự án | OSCAL GEAR |
| Loại hình | Website thương mại điện tử + blog đánh giá (đồ án sinh viên) |
| Website | https://www.phamnguyenduchau.id.vn |
| Mã nguồn | https://github.com/oscalhaune1904/oscalgear-store |
| Công nghệ | HTML5, CSS3, JavaScript thuần — không database, không framework |
| Triển khai | Vercel (static hosting), tên miền riêng, HTTPS |
| Quy mô nội dung | 26 sản phẩm / 5 nhóm, 26 bài viết, 54 trang nội dung |
| Ngôn ngữ | Tiếng Việt |
| Giấy phép | MIT (xem [LICENSE](LICENSE)) |
| Cập nhật lần cuối | 08/12/2026 |

## 1. OSCAL GEAR là gì?

OSCAL GEAR là cửa hàng gaming gear theo phong cách boutique, tập trung vào hai bảng màu **Đen Obsidian** và **Hồng Pastel**. Danh mục gồm 5 nhóm: chuột gaming không dây 4000–8000Hz, bàn phím cơ Hall Effect/Gasket, tai nghe IEM và không dây, màn hình QD-OLED 240–360Hz, phụ kiện và ghế công thái học.

Website phục vụ hai mục đích:

1. **Bán hàng:** xem sản phẩm, lọc theo nhóm/giá/màu, tìm kiếm, thêm giỏ, áp mã giảm giá, đặt hàng COD hoặc chuyển khoản VietQR.
2. **Nội dung:** 26 bài đánh giá chi tiết 6 phần kèm bảng đo kiểm, trả lời câu hỏi của người mua và hỗ trợ SEO.

> Đây là đồ án học tập. Đơn hàng và thanh toán chạy ở chế độ thử nghiệm: không gửi đơn thật, không trừ tiền.

## 2. Tính năng chính

### 2.1. Mua sắm

- 26 sản phẩm, 5 nhóm; lọc theo danh mục, khoảng giá, màu sắc; sắp xếp và tìm kiếm nhanh.
- Giỏ hàng lưu bằng `localStorage` — tải lại trang không mất.
- Mã giảm giá: `OSCAL10` (giảm 10%) và `ESPORTS200` (giảm 200.000₫).
- Thanh toán: COD (nhận hàng trả tiền) và VietQR 24/7, ở chế độ thử nghiệm.

### 2.2. Blog và nội dung

- 26 bài đánh giá tương ứng 26 sản phẩm, mỗi bài 6 phần + bảng đo kiểm.
- Lọc chuyên mục, tìm kiếm bài viết theo thời gian thực (hỗ trợ tiếng Việt không dấu).
- Khối "Bài viết liên quan" ở cuối mỗi bài; mỗi bài có dòng "Nguồn ảnh".

### 2.3. Giao diện

- Responsive trên máy tính và điện thoại; thanh menu mobile đồng bộ toàn site.
- Giao diện trắng – hồng pastel cố định, nền ngoài trơn, không có nút chuyển màu.

### 2.4. Liên hệ

- Form tư vấn trên trang chủ, nút Zalo và Facebook trên mọi trang.

## 3. Kiến trúc và công nghệ

- **Static site:** 54 trang nội dung sinh sẵn (1 trang chủ, 26 trang sản phẩm, 1 trang chuyên mục, 26 bài viết), không cần build, không database.
- **Dữ liệu sản phẩm** nằm trong `js/store.js`; giao diện và logic trong `css/`, `js/`; ảnh trong `images/` và `assets/images/`.
- **Triển khai:** push lên nhánh `main` → Vercel tự deploy bản tĩnh; tên miền chính dùng `www`, tên miền gốc chuyển hướng 308 về `www`.
- **Không có trang quản trị** trên web thật, nên giảm rủi ro bị dò mật khẩu.

## 4. Tối ưu SEO và GEO

- **Canonical:** mỗi trang khai báo URL chuẩn `https://www.phamnguyenduchau.id.vn/...`; tên miền gốc chuyển hướng 308.
- **Sitemap:** `sitemap.xml` khai báo 56 đường dẫn (trang chủ, 26 sản phẩm, trang chuyên mục, 26 bài viết, `llms.txt`, `llms-full.txt`).
- **Robots:** `robots.txt` cho phép bot tìm kiếm và 7 bot AI (GPTBot, OAI-SearchBot, ChatGPT-User, Google-Extended, PerplexityBot, ClaudeBot, Applebot-Extended), chặn tham số lọc gây trùng nội dung.
- **Cho AI đọc:** `llms.txt` tóm tắt 26 sản phẩm kèm giá, `llms-full.txt` là bản đầy đủ cho mô hình ngôn ngữ.
- **Dữ liệu có cấu trúc (JSON-LD):** trang sản phẩm có `Product`, `Offer`, `BreadcrumbList`; bài viết có `TechArticle`, `FAQPage`, `BreadcrumbList`, `Person`, `Organization`.
- **Đo lường:** Google Analytics 4 (`G-BK349MGZC8`) và Google Search Console (thẻ xác minh meta) gắn trên toàn bộ 54 trang.
- **Open Graph/Twitter Card:** đầy đủ tiêu đề, mô tả, ảnh chia sẻ.

## 5. Hiệu năng và bảo mật

- Ảnh sản phẩm định dạng WebP (~900px), preload ảnh lớn đầu trang, ảnh dưới màn hình `loading="lazy"`.
- PageSpeed Insights mobile ngày 07/12/2026: **Hiệu năng 75 · Trợ năng 92 · Best Practices 100 · SEO 100**.
- `vercel.json` bật HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`; cache 7 ngày cho `/images/` và `/assets/`.
- `.gitignore` chặn `.env`, `wp-config.php`, file `.sql`/`.zip` và log khỏi Git.
- Sao lưu: 1 file zip toàn site, 1 file zip HTML, 1 file HTML gộp mở offline (thư mục `backup/`, không đẩy lên Git).

## 6. Plugin WordPress tự phát triển

Thư mục [`wp-plugin/oscalgear-seo-toolkit/`](wp-plugin/oscalgear-seo-toolkit/) chứa plugin WordPress do nhóm tự viết (GPL-2.0+, có hỗ trợ của AI):

- Chèn mã Google Analytics 4 và thẻ xác minh Search Console.
- Tự sinh Schema `Article` JSON-LD cho bài viết.
- Tính thời gian đọc và hiển thị "Bài viết liên quan" qua shortcode `[oscal_related_posts]`.
- Cài đặt: copy thư mục vào `wp-content/plugins/` → kích hoạt → **Cài đặt → OSCAL SEO & Analytics**.

Chi tiết từng hàm xem tại [README của plugin](wp-plugin/oscalgear-seo-toolkit/README.md).

## 7. Giấy phép và nguồn (không dùng bản nulled)

| Thành phần | Tên / Nguồn | Giấy phép | Ghi chú |
| --- | --- | --- | --- |
| Mã nguồn website | OSCAL GEAR Team | MIT | Xem file `LICENSE` |
| Giao diện | OSCAL GEAR Custom Theme (HTML/CSS/JS) | MIT | Nhóm tự xây dựng, không dùng theme bẻ khóa |
| Plugin WordPress | `oscalgear-seo-toolkit` v1.0.0 | GPL-2.0+ | Nhóm tự phát triển (có sự hỗ trợ của AI) |
| Phông chữ | Be Vietnam Pro, Plus Jakarta Sans, JetBrains Mono (Google Fonts) | SIL Open Font License 1.1 | Nguồn chính thức từ Google Fonts |
| Hình ảnh | `assets/images/`, `images/` | Tư liệu sản phẩm & render của hãng / OSCAL Studio | Ghi nguồn ở cuối cả 26 bài viết |

> **Ghi chú bản quyền ảnh:** Ảnh minh họa được tổng hợp từ tư liệu/render của hãng và các trang bán lẻ tham khảo (GearVN, Sông Phương, OSCAL Lab) cho mục đích demo đồ án. Mỗi bài viết có dòng "Nguồn ảnh" ở cuối; 26 trang sản phẩm dùng chung nguồn ảnh này. Khi chạy production chính thức, nên thay bằng ảnh tự chụp hoặc ảnh đã xin phép.

## 8. Câu hỏi thường gặp (FAQ)

**Website có bán hàng thật không?**
Không. Đây là đồ án học tập, đơn hàng và thanh toán chỉ mô phỏng.

**Website có bao nhiêu sản phẩm và bài viết?**
26 sản phẩm chia 5 nhóm và 26 bài đánh giá, tổng cộng 54 trang nội dung.

**Website làm bằng công nghệ gì?**
HTML5, CSS3, JavaScript thuần; không database, không framework; triển khai tĩnh trên Vercel.

**Đã tối ưu SEO/GEO những gì?**
Canonical, sitemap 56 URL, robots.txt cho bot AI, llms.txt/llms-full.txt, JSON-LD, Open Graph, GA4 và Search Console.

**Các con số đánh giá (sao, lượt đánh giá) có phải thật không?**
Không. Đó là dữ liệu mẫu để thử nghiệm rich results, sẽ được thay bằng đánh giá thật khi chạy production.

**Liên hệ ở đâu?**
Form tư vấn trên trang chủ, nút Zalo và Facebook trên mọi trang.

**Mã nguồn ở đâu?**
Tại https://github.com/oscalhaune1904/oscalgear-store.

## 9. Liên hệ và cập nhật

- Website: https://www.phamnguyenduchau.id.vn
- Mã nguồn: https://github.com/oscalhaune1904/oscalgear-store
- Cập nhật lần cuối: 08/12/2026
