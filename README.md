# Crate Crew

Game giải đố đẩy thùng nhiều robot, chạy trên trình duyệt, không cần cài thư viện.

- **Chơi:** mở `game/index.html`.
- **Phát hành:** xem [PUBLISH.md](PUBLISH.md).

| Thư mục | Nội dung |
| --- | --- |
| `game/game.js` | Luật chơi, vẽ hình, hiệu ứng, âm thanh, điều khiển, quảng cáo |
| `game/solver.js` | Bộ giải cho nút **Giải hộ**, chạy ngay trên máy người chơi |
| `game/levels.js` | Các màn chơi, kèm số bước tối ưu đã được chứng minh |
| `game/tools/` | Sinh màn mới, chơi thử tự động, xuất icon và ảnh chụp |
| `New folder/` | Bản Python ban đầu; `make_levels.py` dùng bộ giải ở đây để sinh màn |

## Lệnh thường dùng

```bash
python game/tools/make_levels.py            # kiểm tra mọi màn đều giải được và số bước tối ưu là đúng
python game/tools/make_levels.py --new 100  # sinh lại toàn bộ màn, khoảng 10 phút với 4 nhân
node game/tools/check.js                    # chơi hết mọi màn trên trình duyệt thật (cần Playwright)
node game/tools/check.js --pictures store   # xuất icon và ảnh chụp cho trang bán (tạo thư mục store trước)
(cd game && zip -r ../crate-crew.zip . -x 'tools/*')   # gói để tải lên itch.io, CrazyGames
```

## Bộ giải hoạt động thế nào

Mỗi bước đi tốn 1 dù robot nào đi, nên các robot thay thế được cho nhau. Một thế cờ chỉ còn là vị trí các thùng và vị trí các robot.

1. **Tìm theo lượt đẩy.** Lớp thứ *k* chứa các thế cờ sau *k* lần đẩy. Mỗi lớp chỉ giữ những thế cờ tốt nhất. Bộ giải lặp lại với số lượng giữ lại tăng dần và giữ lời giải ngắn nhất.
2. **Ước lượng.** Ghép thùng với đích sao cho tổng chi phí nhỏ nhất (thuật toán Hungary), cộng quãng đường robot phải vòng quanh thùng.
3. **Bỏ sớm thế bế tắc.** Ô chết, thùng kẹt cứng, hoặc không còn cách ghép thùng với đích.
4. **Lối sắp bị bịt.** Khi một cú đẩy chia đôi kho, bộ giải xét thêm việc cho robot khác sang bên kia trước.
5. **Người chơi đã bế tắc.** Tìm nhị phân trong lịch sử để lùi về nước gần nhất còn giải được, rồi giải tiếp từ đó.
