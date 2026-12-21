# BoxGrid V40 — triển khai Cloudflare Workers Free + D1

Đây là bản chuyển đổi để tự lưu trữ BoxGrid, từ bộ V40 hosting trước đó. Không cần VPS, hosting Node chạy thường trực, GitHub hay tên miền trả phí. Chỉ dùng gói Workers Free và D1 Free. Không mở gói Paid hoặc liên kết thanh toán nếu chỉ dùng bản miễn phí. Hạn mức có thể thay đổi; xem tài liệu Cloudflare bên dưới. Mã tính khuôn, tính giấy, PDF và giao diện được giữ nguyên từ bản V40 hosting.

## 1. Chuẩn bị trên máy Windows

1. Giải nén toàn bộ thư mục vào ví dụ `C:\BoxGrid_Cloudflare_Free`. Phải nhìn thấy `wrangler.toml`, `package.json`, `dist`, `worker` và `migrations` trong cùng một thư mục.
2. Cài Node.js 24 LTS (https://nodejs.org/en/download/). Giữ lựa chọn thêm Node vào PATH. Sau khi cài, mở Command Prompt (CMD) mới.
3. Tạo tài khoản Cloudflare ở https://dash.cloudflare.com/sign-up hoặc đăng nhập tài khoản có sẵn. Xác nhận email, chọn Workers Free. Không cần mua tên miền. Nếu đang có tài khoản Paid, nên dùng tài khoản Free riêng để tránh phát sinh phí.
4. Trong CMD, chạy từng lệnh, Enter sau mỗi lệnh:

```bat
cd /d C:\BoxGrid_Cloudflare_Free
node -v
npm -v
npm install
npx wrangler login
```

Nếu thư mục giải nén có thêm một tầng, dùng đường dẫn thực tế chứa package.json. Nếu cần, chọn Allow trong cửa sổ Cloudflare cấp quyền cho Wrangler, rồi quay lại CMD. Có thể từ chối các gợi ý cài công cụ bổ sung. Kiểm tra tài khoản bằng `npx wrangler whoami`.

## 2. Tạo cơ sở dữ liệu

```bat
npx wrangler d1 create boxgrid-db
```

Sao chép database ID (UUID) hiện ở kết quả lệnh. Mở `wrangler.toml` bằng Notepad, sửa duy nhất giá trị database_id đang là 00000000-0000-0000-0000-000000000000. Nếu Wrangler tự điền binding, kiểm tra chỉ có một [[d1_databases]] tên DB và đúng database ID. Nếu tên boxgrid-db đã có từ trước, kiểm tra và sử dụng chính xác DB muốn triển khai, hoặc tạo tên mới và sửa database_name. Đừng ghi đè cấu hình của website khác.

```bat
npx wrangler d1 migrations apply boxgrid-db --remote
```

Chọn Yes nếu hỏi xác nhận. Hai migrations khởi tạo bảng thành viên và phiên đăng nhập. Nếu đã đổi tên DB, thay lệnh theo đúng tên mới. D1 lưu bền vững tài khoản, quyền và phiên đăng nhập; không chứa file khuôn PDF.

## 3. Tạo website miễn phí

```bat
npx wrangler deploy
```

Cloudflare sẽ trả lại địa chỉ https://boxgrid.<subdomain>.workers.dev. Nếu được hỏi, tạo một workers.dev subdomain miễn phí, hoặc mở Workers & Pages trên Dashboard để thiết lập. Nếu tài khoản đã có Worker tên boxgrid, đổi name trong wrangler.toml trước khi deploy nếu không muốn ghi đè Worker cũ. Lần deploy đầu trang có thể báo 503 Chưa cấu hình máy chủ: đây là hành vi chủ đích vì chưa có khóa Google.

Mở wrangler.toml, thay APP_ORIGIN bằng URL thật vừa nhận, không thêm dấu / cuối, không giữ YOUR-SUBDOMAIN. Ví dụ minh họa nếu tài khoản có subdomain thanh-dai:

```toml
APP_ORIGIN = "https://boxgrid.thanh-dai.workers.dev"
```

Giữ workers_dev = true, preview_urls = false. Các file CAD được Worker bảo vệ; không bỏ run_worker_first hoặc chuyển dist thành hosting tĩnh.

## 4. Cấu hình đăng nhập Google

1. Mở https://console.cloud.google.com/ và tạo dự án BoxGrid.
2. Vào Google Auth Platform; làm Get started/Branding nếu chưa thiết lập. Tên ứng dụng BoxGrid, email hỗ trợ và email liên hệ của quản trị.
3. Audience: chọn External cho Gmail thông thường. Dùng Testing và thêm Gmail của chủ sở hữu cùng tài khoản thử nghiệm trong Test users nếu giao diện yêu cầu. Chỉ đưa sang In production nếu cần cho thêm thành viên và đã kiểm tra yêu cầu Google; chế độ này không có nghĩa là tự cấp quyền trong BoxGrid. Với tài khoản Workspace nội bộ có thể dùng Internal nếu phù hợp.
4. Clients > Create client > Web application, Name: BoxGrid Hosting.
5. Authorized redirect URIs > Add URI. Điền URL chính xác như sau (thay tên miền minh họa bằng domain của anh):

   https://boxgrid.thanh-dai.workers.dev/auth/google/callback

   Không thêm dấu / cuối. Nếu Google yêu cầu Authorized JavaScript origins, điền origin https://boxgrid.thanh-dai.workers.dev; bản này xử lý OAuth ở server nên chỉ redirect URI là thiết yếu. Nếu Google không chấp nhận miền này hoặc yêu cầu xác minh, xử lý theo yêu cầu hiển thị của Google; không bỏ xác minh để chạy tạm.
6. Create, giữ Client ID và Client Secret riêng tư. Không gửi chúng qua chat, không đưa vào dist, wrangler.toml hay Git.

Chỉ dùng scope openid, email, profile; không bật API tính phí, không cần bật Drive API cho cơ chế đăng nhập này. Google có thể yêu cầu xác minh/thiết lập riêng tùy cấu hình.

## 5. Lưu cấu hình bí mật lên Worker

Trong CMD (đúng thư mục dự án):

```bat
npx wrangler secret put BOXGRID_OWNER_EMAIL
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
```

Chạy từng lệnh và nhập giá trị tương ứng khi công cụ hỏi. Email owner phải là Gmail hoặc Google Workspace hợp lệ, đúng email anh sẽ đăng nhập. Không gõ giá trị ngay sau lệnh. Sau đó:

```bat
npx wrangler deploy
```

Mở URL thật -> Đăng nhập bằng tài khoản Google -> chọn đúng email quản trị -> Vào không gian làm việc.

## 6. Thêm thành viên và kiểm thử

- Trong BoxGrid, mở mục tài khoản/quản lý thành viên. Nhập email, tên và vai trò Quản lý / Thiết kế / Sản xuất. Lưu và gửi đường dẫn website thủ công cho họ. Không có gửi thư mời tự động.
- Thành viên tự đăng nhập Google bằng đúng email được mời. Người chưa được cấp quyền bị từ chối. Thử một email chưa mời; sau đó mời một email thử, đổi quyền và thu hồi.
- Thử vẽ mẫu khuôn, tính khổ RAM/cuộn, xuất PDF khuôn 1:1 và phiếu kỹ thuật A4. Kiểm tra lưu kho và mở lại.
- Đăng nhập trên iPhone bằng Safari trước. Chia sẻ > Thêm vào MH chính. Mở app có Internet và chờ Sẵn sàng offline. Nếu Safari và PWA không dùng chung phiên, đăng nhập lại trong PWA.
- Chế độ offline không xác minh quyền qua máy chủ và dùng vùng dữ liệu offline riêng. Chỉ cài offline trên thiết bị được tin cậy; không thể thu hồi từ xa dữ liệu đã tải về khi thiết bị mất mạng.

## 7. Kho Google Drive và dữ liệu cũ

- Trong Drive tổng của Thành Đại, tạo/cấp quyền thư mục riêng theo email cho từng nhân viên. Không cấp quyền toàn bộ thư mục mẹ nếu muốn cách ly. Kiểm tra bằng tài khoản nhân viên thực tế.
- Chọn thư mục đó trong quy trình lưu kho của BoxGrid trên máy hỗ trợ chọn thư mục (ví dụ Drive for desktop trên Windows/Mac). Trên iPhone, sử dụng chia sẻ/lưu file vào Google Drive theo quyền đã cấp. Bản này không tự cấp quyền Drive qua OAuth, không tự chuyển file qua Drive API; Google login chỉ xác minh email. Nếu cần tự động đồng bộ máy chủ, đó là nâng cấp riêng cần kiểm tra quyền Drive.
- Website mới có origin khác, không kế thừa localStorage, cookie, tài khoản, thư mục Drive đã chọn hoặc cache offline từ website cũ. Sao lưu và xuất hồ sơ của từng tài khoản từ website cũ trước khi chuyển. Nhập hồ sơ và chọn lại thư mục ở website mới. Mời lại thành viên. Không xóa website cũ trước khi chắc chắn dữ liệu đã chuyển.
- Sao lưu riêng các file khuôn, hồ sơ và phiếu kỹ thuật; D1 chỉ lưu thành viên/phiên, không lưu các bản PDF.

## 8. Bảo trì và khắc phục

```bat
npm test
npx wrangler d1 export boxgrid-db --remote --table=boxgrid_members --output=boxgrid-members-backup.sql
npx wrangler deploy
```

Không lưu file backup chứa thông tin thành viên vào thư mục dist hoặc nơi công khai. Khi sửa file HTML/JS/CSS/asset, chạy `npm run refresh-offline` trước khi deploy để đổi checksum PWA. Không thay đổi APP_ORIGIN nếu không đổi URL thật và callback Google.

- 503 sau deploy: kiểm tra APP_ORIGIN, 3 secrets, migration D1 và binding DB.
- redirect_uri_mismatch: sửa Redirect URI trong Google đúng đường dẫn /auth/google/callback. So từng ký tự với URL thật.
- Email chưa được cấp quyền: xác minh đúng email chủ sở hữu hoặc thêm email thành viên; kiểm tra trạng thái test user của Google.
- 404/401 khi tải CAD: thử đăng nhập lại đúng email, kiểm tra cấu hình assets và phiên. Không bỏ lớp bảo vệ.
- Nếu gặp lỗi giới hạn CPU/lượt truy cập, kiểm tra Logs/Metrics trong Cloudflare. Workers Free có 100.000 yêu cầu/ngày và 10 ms CPU/yêu cầu, D1 Free 5 triệu hàng đọc và 100.000 hàng ghi/ngày, 5 GB tổng dung lượng theo tài khoản. Vượt hạn mức có thể tạm gián đoạn. Không cần tự nâng gói trả phí. Tài liệu: https://developers.cloudflare.com/workers/platform/limits/ và https://developers.cloudflare.com/d1/platform/pricing/.

Bản chuyển đổi được kiểm thử bằng Node.js 24, SQLite mô phỏng giao diện D1 và Google OAuth giả lập. Không có triển khai thử lên tài khoản Cloudflare/Google thật trong quá trình đóng gói; cần kiểm thử đăng nhập thực tế, giới hạn CPU, PWA iPhone và phân quyền Drive trước khi sử dụng chính thức.

Tài liệu chính thức:
- https://developers.cloudflare.com/workers/get-started/guide/
- https://developers.cloudflare.com/d1/get-started/
- https://developers.cloudflare.com/d1/cli-commands/
- https://developers.google.com/workspace/guides/create-credentials
