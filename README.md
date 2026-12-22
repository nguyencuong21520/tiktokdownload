# 🎬 MediaSave - TikTok, YouTube & SoundCloud Downloader (GitHub Pages Ready)

Ứng dụng web tĩnh đa nền tảng giúp tải video **TikTok không dính logo (Watermark)** và **YouTube (MP4 HD, MP3 Audio)** nhanh chóng, trực quan và sẵn sàng deploy lên **GitHub Pages**, **Vercel**, **Netlify** hoàn toàn miễn phí.

---

## 🌟 Tính năng chính

- 🎵 **TikTok Downloader**:
  - 🚀 Tải video MP4 sắc nét nguyên bản từ TikTok **không dính logo (Watermark-free)**.
  - ✨ Tải video chất lượng HD nguyên gốc.
  - 🎵 Tải và tách riêng file nhạc nền MP3.
- 🔴 **YouTube Downloader**:
  - 🎬 Tải video YouTube & YouTube Shorts định dạng MP4 HD (1080p, 720p).
  - 🎵 Tải nhạc và âm thanh chất lượng cao MP3 từ YouTube.
- ☁️ **SoundCloud**: Dán link bài nhạc dạng `https://soundcloud.com/nghe-si/ten-bai` vào tab Tự Động hoặc SoundCloud. Bấm **Tải xuống** trên bản Node.js để tạo và lưu file MP3.
- ⚡ **Bản tĩnh**: Chạy 100% bằng HTML/CSS/JavaScript thuần trên trình duyệt, không cần cài đặt hay chạy Python server.
- 🌐 **Sẵn sàng Deploy GitHub Pages**: Đẩy file lên GitHub là có ngay website sử dụng.

---

## Tải SoundCloud thành MP3 trên máy

Cài Node.js 22 trở lên, yt-dlp và FFmpeg. Trên macOS dùng Homebrew:

```sh
brew install node yt-dlp ffmpeg
node server.mjs
```

Mở [MediaSave trên máy](http://127.0.0.1:8787), dán link một bài SoundCloud, chọn **Tải xuống**. Khi file sẵn sàng, trình duyệt bắt đầu tải và trang hiện nút **Lưu file MP3**. Server gọi yt-dlp với `-x --audio-format mp3 --audio-quality 0 --embed-thumbnail --embed-metadata` và gửi file về trình duyệt. Ảnh bìa và thông tin nhúng phụ thuộc vào dữ liệu của bài.

## Tải MP3 từ trang GitHub Pages

GitHub Pages phục vụ giao diện. Một web service chạy Node.js, yt-dlp và FFmpeg để tạo file khi người xem bấm **Tải xuống**.

1. Đưa `index.html`, `server.mjs` và `Dockerfile` lên repo GitHub.
2. Trong Render, tạo **Web Service** từ repo, chọn runtime **Docker**. Đặt biến môi trường `PAGES_ORIGIN=https://nguyencuong21520.github.io`. Nếu dùng tên miền riêng, điền origin HTTPS của trang, không thêm đường dẫn repo hoặc dấu `/` ở cuối.
3. Deploy service. Sao chép URL HTTPS thực tế của service vào thuộc tính `content` của thẻ `<meta name="soundcloud-api-origin" content="">` trong `index.html`, bỏ dấu `/` ở cuối. Push thay đổi lên nhánh dùng cho Pages.
4. Trong **Settings → Pages**, chọn nhánh chứa `index.html` và thư mục `/ (root)`. Mở trang Pages, dán link bài SoundCloud và chọn **Tải xuống**. File MP3 được gửi thẳng về trình duyệt của người xem.

Bạn cũng có thể mở URL của web service để dùng giao diện và API cùng một nơi.

## 👤 Tác giả

- **Phát triển bởi**: Nguyen Cuong
- **Email**: [nguyencuong21520@gmail.com](mailto:nguyencuong21520@gmail.com)
