# ローカル環境構築手順

`next-app-podcast` をローカルで動作させるためのセットアップ手順です。

## 前提条件

| ツール | 推奨バージョン | 備考 |
| --- | --- | --- |
| Node.js | 22.x (LTS) | `Dockerfile` の `NODE_VERSION=22-alpine` に準拠 |
| npm | 10.x 以上 | Node.js に同梱 |
| Docker | 任意 | PostgreSQL・MinIO のコンテナ起動に必要 |

```bash
node --version   # v22.x.x
npm --version    # 10.x.x
docker version
```

---

## 1. リポジトリの取得

```bash
git clone --recurse-submodules <repository-url>
cd next-app-podcast
```

clone 済みでサブモジュールが空の場合:

```bash
git submodule update --init --recursive
```

## 2. 依存パッケージのインストール

```bash
npm ci
```

`postinstall` で `prisma generate` が自動実行され、Prisma Client が生成されます。

## 3. 環境変数の設定

`.env.example` を `.env` にコピーして値を編集します。

```bash
cp .env.example .env
```

最低限ローカル開発で必要な項目:

| 変数 | 用途 | 例 |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL 接続先 | `postgresql://app:app@localhost:54334/app?schema=public` |
| `NEXTAUTH_SECRET` | セッション暗号化キー（32文字以上） | `openssl rand -base64 48` で生成 |
| `NEXTAUTH_URL` | アプリのベース URL | `http://localhost:3000` |

`NEXTAUTH_SECRET` の生成:

```bash
openssl rand -base64 48
```

### 画像ストレージ (MinIO / R2)

`R2_*` を 4 つすべて設定すると MinIO（ローカル）または Cloudflare R2（本番）に画像を保存します。  
未設定時は `public/uploads/` にフォールバックします。

**ローカル開発 (MinIO):**

```dotenv
R2_ACCESS_KEY_ID="minioadmin"
R2_SECRET_ACCESS_KEY="minioadmin"
R2_BUCKET_NAME="podcast"
R2_ENDPOINT="http://localhost:9000"
R2_PUBLIC_URL="http://localhost:9000/podcast"
```

OAuth (Google/GitHub)・SMTP を使わないなら、それらは空のまま起動できます。

### Stripe 決済 (stripe-mock)

`docker compose up -d` で **stripe-mock** (`localhost:12111`) も自動起動します。  
実際の Stripe ダッシュボードは不要です。以下の値を `.env` にコピーしてください:

```dotenv
STRIPE_SECRET_KEY="sk_test_mock_local"
STRIPE_PUBLISHABLE_KEY="pk_test_mock_local"
STRIPE_WEBHOOK_SECRET="whsec_test_mock_local_placeholder"
STRIPE_BASIC_PRICE_ID="price_basic_monthly"
STRIPE_PREMIUM_PRICE_ID="price_premium_monthly"
STRIPE_MOCK_HOST="localhost"
```

`STRIPE_MOCK_HOST` を設定すると、Stripe SDK のリクエスト先が自動的に `localhost:12111` に切り替わります。

#### Webhook のローカルシミュレーション

stripe-mock は Webhook を発行しません。Webhook のテストには [Stripe CLI](https://stripe.com/docs/stripe-cli) を別途インストールして使います:

```bash
# 1. インストール (macOS)
brew install stripe/stripe-cli/stripe

# 2. Webhook をローカルアプリに転送
stripe listen --forward-to localhost:3000/api/stripe/webhook
#  => Ready! Your webhook signing secret is whsec_xxxxxx...
```

表示された `whsec_...` を `.env` の `STRIPE_WEBHOOK_SECRET` に設定すると署名検証が通ります。

イベントの手動発火:

```bash
stripe trigger checkout.session.completed
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted
```

## 4. Docker サービスの起動

PostgreSQL と MinIO をバックグラウンドで起動します。

```bash
docker compose up -d
```

起動確認（`STATUS` が `Up (healthy)` になれば OK）:

```bash
docker compose ps
```

初回はイメージ pull で 1〜2 分かかります。`(starting)` の間は接続失敗するため、`(healthy)` になるまで待ってください。

> **MinIO コンソール**: http://localhost:9001  
> ユーザー名 / パスワード: `minioadmin` / `minioadmin`

> **stripe-mock API**: http://localhost:12111  
> Stripe SDK の向き先として使用します。ブラウザで直接操作するコンソールはありません。

## 5. データベースの初期化

```bash
npm run db:migrate:dev
```

`prisma/migrations` の内容を PostgreSQL に適用し、Prisma Client を再生成します。

新しいマイグレーションを作成するときは `--name` を渡します:

```bash
npm run db:migrate:dev -- --name <name>
```

## 6. テストデータの投入（任意）

```bash
npm run db:seed:dev
```

冪等設計のため、何度実行しても重複しません。

### 開発用ログイン情報

| ユーザー | メールアドレス | パスワード |
| --- | --- | --- |
| Alice | `alice@example.com` | `password123` |
| Bob | `bob@example.com` | `password123` |

> これらは開発専用アカウントです。本番環境では絶対に使用しないでください。

### 投入されるテストデータ

| 種別 | 件数 | 内容 |
| --- | --- | --- |
| ジャンル | 8 | Technology, Science, Business, Comedy 等 |
| ユーザー | 2 | Alice Wonderland, Bob Builder |
| ポッドキャスト | 3 | DevCast Weekly, Curious Science, Startup Stories |
| エピソード | 9 | 各ポッドキャスト 3 件 |
| 投稿 | 6 | 各ユーザー 3 件 |
| コメント | 6 | 相互コメント（Alice ↔ Bob） |
| フォロー | 2 | 相互フォロー（Alice ↔ Bob） |
| サブスクリプション | 4 | Alice: DevCast/Science, Bob: Science/Startup |

## 7. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアプリが起動します。

---

## コマンドリファレンス

### 開発

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー起動 |
| `npm run lint` | Lint |
| `npm run format` | フォーマット |
| `npm run format:check` | フォーマット確認（CI 用） |

### テスト

| コマンド | 内容 |
| --- | --- |
| `npm run test` | ユニットテスト（watch モード） |
| `npm run test:run` | ユニットテスト（1 回実行） |
| `npm run test:e2e` | E2E テスト（要 Playwright ブラウザ） |
| `npm run analyze` | バンドル解析 |

E2E テストの初回実行前に Playwright のブラウザバイナリをインストールしてください:

```bash
npx playwright install
```

### データベース

| コマンド | 内容 |
| --- | --- |
| `npm run db:migrate:dev` | マイグレーション適用（開発） |
| `npm run db:migrate:deploy` | マイグレーション適用（CI / 本番） |
| `npm run db:migrate:status` | マイグレーション状態確認 |
| `npm run db:seed` | `NODE_ENV` で自動判定してシード投入 |
| `npm run db:seed:dev` | 開発用テストデータ投入 |
| `npm run db:seed:prod` | マスタデータのみ投入 |
| `npm run prisma:studio` | Prisma Studio を http://localhost:5555 で起動 |

### Docker ライフサイクル

| 操作 | コマンド | 備考 |
| --- | --- | --- |
| 起動 | `docker compose up -d` | db / minio / stripe-mock |
| 停止（データ保持） | `docker compose stop` | 次回 `start` で即復帰 |
| 再開 | `docker compose start` | |
| 停止＋コンテナ削除 | `docker compose down` | ボリュームは残る |
| **DB・ストレージを完全リセット** | `docker compose down -v` | ⚠ 全データ消失 |
| ログ確認 | `docker compose logs -f db` | |
| stripe-mock ログ確認 | `docker compose logs -f stripe-mock` | |

---

## トラブルシューティング

### DB を完全リセットしたい

```bash
docker compose down -v
docker compose up -d
npm run db:migrate:dev
npm run db:seed:dev
```

### ポート 3000 が使用中

`PORT` を指定して起動し、`NEXTAUTH_URL` / `NEXT_PUBLIC_APP_URL` も合わせて変更します:

```bash
PORT=3001 npm run dev
```

### `port is already allocated`

他のサービスが 9000・9001・54334 を使用しています。  
`docker compose down` してから再起動するか、該当プロセスを停止してください。

### `P1001: Can't reach database server`

コンテナがまだ `healthy` になっていないか、`.env` の `DATABASE_URL` のポートが `docker-compose.yml` の publish ポートと不一致です。  
`docker compose ps` で状態を確認し、`healthy` になるまで待ってください。

### マイグレーションが破綻した

dev 環境で発生しやすいです。DB をリセットして再適用します:

```bash
docker compose down -v && docker compose up -d
npm run db:migrate:dev
```

### `prisma generate` が失敗する

Linux / WSL 環境で `openssl` が不足している場合はパッケージマネージャで導入してください。  
Windows ネイティブで失敗する場合は WSL での実行を推奨します。

### stripe-mock に接続できない / `STRIPE_MOCK_HOST` を設定したのに実 Stripe に行く

`docker compose ps` で `stripe-mock` コンテナが `Up` になっているか確認してください。

```bash
docker compose ps stripe-mock
```

起動していない場合は `docker compose up -d stripe-mock` で単独起動できます。  
`STRIPE_MOCK_HOST` を設定していても、`STRIPE_SECRET_KEY` が空だと Stripe クライアント自体が初期化されないため、Stripe 機能は無効になります。

### `npm ci` が遅い / 失敗する

```bash
rm -rf node_modules
npm ci
```

### 複数の `next-app-*` プロジェクトを同時に起動する場合

各プロジェクトは `docker-compose.yml` の `name:` と DB ポートが固有割当のため、コンテナは並走できます。  
使わないプロジェクトは `docker compose stop` しておくとメモリを節約できます。

```bash
docker ps --filter "name=next-app-" --format "table {{.Names}}\t{{.Ports}}\t{{.Status}}"
```
