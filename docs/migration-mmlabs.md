# Kế hoạch chuyển Hapitown sang DB chung, SSO và CI/CD của mmlabs

Ngày 29/12/2026 · Trạng thái: **Ming đã duyệt 29/12/2026** · Ticket nằm trong `work/backlog.md`.

**Kết quả cần đạt** — Người chơi mở `https://hapitown.mmlabs.online`, đăng nhập bằng tài khoản mmlabs và chơi tiếp nhân vật cũ. Dữ liệu nằm trong Postgres chung. Ra bản mới chỉ cần hai thao tác của Ming: đẩy nhánh `release/X.Y.Z` và merge PR triển khai.

## 1. Quyết định đã chốt

Ming chốt cả sáu mặc định ngày 29/12/2026 (`work/decisions.md`, D1 đến D6).

| # | Điểm | Đã chốt | Nếu sau này đổi |
|---|---|---|---|
| Q1 | Cách lưu | Cả phố là một khối JSON trong Postgres, có bản theo ngày | Tách bảng: phải sửa phần lớn `live.js`, cần kế hoạch riêng |
| Q2 | Số khu phố | Một phố chung (`org_mode = none`) | Mỗi tổ chức một phố: HAP-003, 004, 005 phải làm lại phần phạm vi dữ liệu |
| Q3 | Ai được vào | Mọi tài khoản đã xác minh email (`join_policy = open`) | Duyệt từng người: đổi `join_policy`, thêm màn hình chờ duyệt |
| Q4 | Nhân vật cũ | Giữ. Đăng nhập rồi nhập mã khôi phục do GM cấp | Phố mới: bỏ HAP-011 |
| Q5 | Repo gốc | `mmlabs-online/hapitown` | Gộp mã từ `vicdang/hapitown` trước khi bắt đầu |
| Q6 | Bản staging | Chưa làm ở đợt đầu | Thêm `apps/hapitown-staging/`, database và hostname riêng |

## 2. Kiến trúc đích

```text
Trình duyệt ── đăng nhập, xin token ──▶ api.mmlabs.online (org-admin-api = mmlabs Identity)
     │
     └─ POST /api, Authorization: Bearer ──▶ Cloudflare Tunnel ──▶ hapitown:3000 (một container)
                                                                     ├─ kiểm tra token (JWKS, ES256)
                                                                     ├─ live.js: luật chơi, trạng thái trong bộ nhớ
                                                                     └─ Postgres chung, database và role `hapitown`
```

- **Luật chơi giữ nguyên.** `live.js` vẫn chạy đồng bộ, giữ trạng thái trong bộ nhớ. Chỉ thay nơi ghi và cách nhận ra người chơi.
- **Chỉ một tiến trình được ghi.** Hai container cùng chạy sẽ ghi đè dữ liệu của nhau, nên máy chủ giữ một khoá Postgres (advisory lock) suốt lúc chạy.
- **Chế độ cá nhân** (mở `index.html`) vẫn chơi không cần đăng nhập.
- **Máy của lập trình viên và kiểm thử** vẫn dùng `TOWN_FILE` và mã phiên cũ. Khi `NODE_ENV=production`, thiếu `DATABASE_URL` hoặc `MM_IDENTITY_ISSUER` thì máy chủ không khởi động.
- **Thư viện mới ở máy chủ:** `pg` và `jose`, giống simap. Hapitown lần đầu có `package.json` và lockfile. Trình duyệt vẫn không có bước build.

## 3. Các ticket

Cỡ S dưới nửa ngày công, M khoảng một ngày công.

| Thứ tự | Ticket | Nội dung | Cỡ | Chờ |
|---|---|---|---|---|
| 1 | HAP-003 | Lưu vào Postgres | M | — |
| 2 | HAP-008 | CI, Docker, kiểm tra sức khoẻ, tắt an toàn | M | 003 |
| 3 | HAP-009 | Workflow release | S | 008 |
| 4 | HAP-010 | Thiết lập CD ở repo `deployment` | M | 008 |
| — | *Mốc A* | *Phát hành 0.1.0, chưa mở hostname, để thử cả đường ống* | | 009, 010 |
| 5 | HAP-004 | Kiểm tra token và gắn tài khoản với nhân vật | M | 003 |
| 6 | HAP-005 | Màn hình đăng nhập, chọn tài khoản, đăng xuất | M | 004 |
| 7 | HAP-006 | Đăng ký, xác minh email, quên và đặt lại mật khẩu | M | 005 |
| 8 | HAP-007 | Quyền GM theo role | S | 004 |
| 9 | HAP-011 | Chuyển dữ liệu cũ và hướng dẫn chuyển đổi | S | 003, 004 |
| — | *Mốc B* | *Mở `hapitown.mmlabs.online`* | | tất cả |
| 10 | HAP-002 | Chơi thử nhiều máy, chạy trên bản mới | S | Mốc B |

CI/CD làm trước SSO để lỗi triển khai lộ ra sớm, khi chưa có người chơi nào phụ thuộc.

**HAP-001 (tự sao lưu)** tạm hoãn (D7): Postgres chung đã sao lưu 2 giờ sáng mỗi ngày, chép ra ngoài máy và có sẵn cách khôi phục.

### HAP-003 · Lưu vào Postgres

- Bảng `town_state`: một dòng, gồm `revision`, `state`, `saved_at`. Bảng `town_history`: một bản mỗi ngày, giữ 14 ngày.
- Cột `state` dùng kiểu `json`, không dùng `jsonb`, để giữ nguyên thứ tự khoá như tệp cũ.
- `persist()` chỉ đánh dấu cần ghi. Máy chủ gộp các lần ghi, mỗi lúc một lệnh ghi, luôn ghi bản mới nhất, chậm nhất 1 giây.
- Mất kết nối: thử lại, `/readyz` báo lỗi. Quá 30 giây chưa ghi được thì tạm từ chối thao tác, để người chơi không mất nhiều tiến độ.
- Migration SQL chỉ đi tới, theo mẫu `db/migrator.js` của simap. Ứng dụng không tự chạy migration.
- **Xong khi:** khởi động lại giữ nguyên dữ liệu; tiến trình thứ hai không ghi được; mất kết nối 10 giây không mất thao tác nào; kiểm thử với Postgres thật chạy trong CI.

### HAP-004 · Kiểm tra token và gắn tài khoản

- Theo danh sách kiểm tra backend trong `org-admin-api/docs/consumers.md` và mẫu `src/server/identity` của simap: chỉ ES256, `iss` đúng, `aud = "hapitown"`, `typ = at+jwt`, `email_verified`, khoá công khai lấy từ JWKS và lưu tạm.
- Nhân vật có trường mới `account`, giá trị là `sub` của token. Không lưu email trong dữ liệu phố.
- Ở bản chung, máy chủ bỏ qua mã phiên cũ do trình duyệt gửi, và không trả `token` về trình duyệt.
- Đăng nhập lần đầu: tạo nhân vật mới, hoặc nhập mã khôi phục để nhận nhân vật cũ. Mỗi tài khoản một nhân vật.
- **Xong khi:** token giả, hết hạn hoặc của app khác đều bị từ chối; hai tài khoản không nhận cùng một nhân vật; lệnh cấm của GM có hiệu lực ngay.

### HAP-005 và HAP-006 · Giao diện tài khoản

- Dùng `@mmlabs/auth-client` bản phát hành, đối chiếu SHA-256 rồi chép vào repo. Token chỉ nằm trong bộ nhớ trang.
- 005: "Tiếp tục với…", đăng nhập, đổi tài khoản, đăng xuất, tự xin lại token, thông báo khi Identity lỗi.
- 006: đăng ký, xác minh email, quên mật khẩu, và hai trang bắt buộc `/verify-email`, `/reset-password`. Có Turnstile.
- Tệp và đường dẫn mới phải vào danh sách cho phép trong `server.js`.
- **Xong khi:** người đã đăng nhập simap vào Hapitown không phải nhập lại mật khẩu; luồng chạy được trên điện thoại.

### HAP-007 · Quyền GM theo role

- Role `hapitown:gm` trong Identity thay cho `GM_KEY` ở bản chung. Chế độ cá nhân giữ như cũ.
- Token sống tới 12 giờ, nên thao tác GM quan trọng yêu cầu token mới cấp trong 15 phút.
- **Xong khi:** `GM9999` không dùng được ở bản chung; người không có role bị từ chối mọi hành động GM.

### HAP-011 · Chuyển dữ liệu cũ

- Lệnh nhập chạy một lần, đọc tệp `.town.live.json` và từ chối nếu database đã có phố.
- In số cư dân, tổng tem, số nhà trước và sau để đối chiếu. Không in mã phiên.
- **Xong khi:** thử trọn vẹn trên dữ liệu giả; có hướng dẫn từng bước cho Ming.

## 4. CI/CD

Theo loại `server-db` trong chuẩn của spaceM, cùng luồng với simap.

```text
PR vào main ─▶ ci.yml: cú pháp, kiểm thử, kiểm thử với Postgres, dựng thử image
                 │ Ming merge
                 ▼
Ming đẩy nhánh release/X.Y.Z từ main
                 │ release.yml (repo hapitown)
                 ▼
tag vX.Y.Z ─▶ dựng image ─▶ Docker Hub ─▶ chạy thử image ─▶ PR ở repo deployment
                                                              │ Ming merge
                                                              ▼
deploy-hapitown.yml trên macbook-runner:
sao lưu DB ─▶ migration ─▶ thay container ─▶ /readyz ─┬─ tốt: xong
                                                      └─ lỗi: tự quay về bản trước
```

Mọi bước tự động, trừ hai chỗ Ming quyết định: thời điểm phát hành và merge PR triển khai. Đây là luật chung của mmlabs cho production.

### 4.1 Repo `hapitown` (HAP-008, HAP-009)

| Tệp | Nội dung |
|---|---|
| `.github/workflows/ci.yml` | Chạy cho PR và `main`, trên máy của GitHub. `node --check`, mọi `*.test.js`, kiểm thử DB với Postgres 17, dựng image và chạy thử |
| `.github/workflows/release.yml` | Chép từ simap: kiểm tra phiên bản, tạo tag, dựng `linux/amd64`, đẩy image, chạy thử đúng digest, mở PR triển khai, ghi nhật ký phát hành |
| `Dockerfile` | `node:22-bookworm-slim`, chạy bằng user `node`, cổng 3000. Chỉ chép tệp cần để chạy |
| `.dockerignore` | Loại `.town*.json*`, `.env*`, `assets/kho`, `playtest`, `work`, kiểm thử |
| `server.js` | `/healthz` (còn sống), `/readyz` (đã giữ khoá và ghi được DB). Khi nhận SIGTERM: ngừng nhận thao tác, ghi nốt, nhả khoá, thoát |
| `scripts/check-image.sh` | Chạy thử image trước khi mở PR triển khai |
| `.claude/loop.config.md`, `risk-tiers.yml` | Khai báo mục CI/CD, thêm phần xác thực vào nhóm High (migration đã thêm ở HAP-003) |

### 4.2 Repo `deployment` (HAP-010)

Một PR thiết lập, **không** đặt tên nhánh `release/…` vì `pr-scope` chỉ cho nhánh đó sửa trong `apps/<app>/`.

| Tệp | Nội dung |
|---|---|
| `apps/hapitown/compose.yml` | Service `hapitown` (mạng `web` và `db`, không mở cổng, `/readyz`, `stop_grace_period: 30s`) và service `migrate` chạy một lần, chỉ ở mạng `db` |
| `.github/workflows/deploy-hapitown.yml` | Chép từ `deploy-simap.yml`, bỏ phần Google Drive và AI. Ghi `DATABASE_URL` vào `~/.config/hapitown/hapitown.env` |
| `postgres/config/databases`, `postgres/secrets/apps/hapitown.password` | Do `add-app-db.sh hapitown` sinh ra. **Ming chạy lệnh này**, agent không xử lý mật khẩu |
| `.github/CODEOWNERS` | Thêm `/apps/hapitown/` |

- `apps/hapitown/release.env` không nằm trong PR này. Workflow release tạo tệp đó, và khi chưa có tệp thì deploy tự bỏ qua.
- PR này merge trước, chờ `deploy-postgres` chạy xong và tạo database, rồi mới phát hành 0.1.0.
- Mỗi lần triển khai, game gián đoạn vài giây vì container cũ phải dừng trước khi bản mới giữ khoá. Trình duyệt tự kết nối lại.
- Tự quay về bản trước chỉ đổi image, **không** hoàn tác database. Migration và trường mới trong dữ liệu phố phải để bản liền trước vẫn đọc được.
- Lần phát hành đầu tiên chưa có bản trước để quay về.

## 5. Việc của Ming

**Trước Mốc A**
- [x] Chốt Q1 đến Q6 (29/12/2026).
- [ ] Tạo repo `mingming21400/hapitown` trên Docker Hub.
- [ ] Thêm Actions secrets ở repo `hapitown`: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `DEPLOY_REPO_TOKEN`.
- [ ] Chạy `bash postgres/scripts/add-app-db.sh hapitown` trên nhánh của PR thiết lập, rồi commit.
- [ ] Merge PR thiết lập, xem `deploy-postgres` xanh.
- [ ] Đẩy `release/0.1.0`, merge PR triển khai.

**Trước Mốc B**
- [ ] Repo `deployment` → Actions → `ops-org-admin-api` → `register-app`: key `hapitown`, origin `https://hapitown.mmlabs.online`, `open`, `none`. Chạy `dry_run` trước.
- [ ] Tạo role `hapitown:gm` và gán cho người làm GM.
- [ ] Cho phép hostname trong Turnstile.
- [ ] Tuỳ chọn: secret `MMLABS_RELEASE_CREDENTIAL` ở repo `hapitown` cho nhật ký phát hành. Thiếu secret này vẫn phát hành được.
- [ ] Chuyển đổi theo mục 6. Tạo hostname Cloudflare ở bước cuối.

## 6. Ngày chuyển đổi

1. Báo người chơi giờ dừng.
2. Phát hành bản có đủ SSO và GM theo role, vẫn chưa mở hostname.
3. Dừng máy chủ 3210. Chép `.town.live.json` ra nơi an toàn.
4. Nhập dữ liệu và đối chiếu số cư dân, tem, nhà. Nếu bản triển khai đã tạo phố trống ở Mốc A thì xoá phố trống đó trước, sau khi chắc chắn không có người chơi.
5. Tạo hostname Cloudflare `hapitown` → `http://hapitown:3000`.
6. Ming đăng nhập, nhận nhân vật của mình, cấp mã khôi phục cho từng người. Mã dùng một lần, hết hạn sau 24 giờ.
7. Theo dõi một ngày. Giữ tệp cũ ít nhất 30 ngày.

**Đường lui:** trước bước 6, tắt hostname và chạy lại máy chủ cũ bằng tệp cũ. Sau bước 6, quay lại sẽ mất tiến độ chơi từ lúc chuyển.

## 7. Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Mất tối đa khoảng 1 giây thao tác nếu máy chủ chết đột ngột | Ghi gộp tối đa 1 giây, ghi nốt khi tắt bình thường |
| Hỏng cả máy: mất tối đa một ngày dữ liệu | Theo sao lưu chung của mmlabs. Chưa có khôi phục theo thời điểm |
| Bản mới ghi dữ liệu mà bản cũ không đọc được | Trường mới luôn có giá trị mặc định; kiểm thử đọc bản lưu của bản trước |
| Identity ngừng: không đăng nhập mới được | Người đang chơi tiếp tục đến khi token hết hạn; khoá công khai được lưu tạm |
| Mỗi trình duyệt hỏi máy chủ mỗi 750 ms qua Cloudflare | HAP-002 đo độ trễ và dung lượng, rồi quyết định T-17 |
| Game ra Internet: spam, phá phố | Tài khoản đã xác minh, cấm và khoá của GM, giới hạn tần suất gọi `/api` (thêm vào HAP-004) |

## 8. Cần cập nhật khi thực hiện

- `TECHNICAL_SPEC.md` §1 đang ghi tài khoản và công khai ra Internet là ngoài phạm vi. Đã thêm ghi chú trỏ tới kế hoạch này; mỗi ticket cập nhật phần mình đổi.
- `README.md`, `AGENTS.md`: `main` không còn là bản đang chơi trên cổng 3210. Bản đang chơi là bản phát hành gần nhất.
- `TODO.md`: T-03 và Q-04 được giải quyết ở Mốc B, T-04 ở Mốc A.

## Nguồn

- `mmlabs-online/org-admin-api`: `docs/consumers.md`, `docs/deploy.md`
- `mmlabs-online/mmlabs-auth`: `ts/README.md`
- `mmlabs-online/deployment`: `README.md`, `deploy-simap.yml`, `pr-scope.yml`, `apps/simap/`
- `mmlabs-online/simap`: `release.yml`, `Dockerfile`, `db/`, `src/server/identity/`
- `mmlabs-online/spaceM`: `project-kit/docs/cicd.md`, `context/workflows/new-app-guide.md`
