# ローカル環境構築手順

`next-app-podcast` をローカルで動作させるためのセットアップ手順です。

## 前提条件

以下のツールがインストールされている必要があります。

| ツール   | 推奨バージョン | 備考                                                |
| -------- | -------------- | --------------------------------------------------- |
| Node.js  | 22.x (LTS)     | `Dockerfile` の `NODE_VERSION=22-alpine` に準拠     |
| npm      | 10.x 以上      | Node.js に同梱                                      |
| Git      | 任意           | サブモジュール (`.gitmodules`) を含むため必須       |
| Docker   | 任意 (任意)    | コンテナで動かす場合のみ                            |

確認コマンド:

```bash
node --version   # v22.x.x
npm --version    # 10.x.x
git --version
```

## 1. リポジトリの取得

サブモジュールを含めて clone します。

```bash
git clone --recurse-submodules <repository-url>
cd next-app-podcast
```

すでに clone 済みでサブモジュールが空の場合:

```bash
git submodule update --init --recursive
```

## 2. 依存パッケージのインストール

```bash
npm ci
```

`postinstall` で `prisma generate` が自動実行され、Prisma Client が生成されます。

> `npm install` でも可ですが、`package-lock.json` と完全一致させるため `npm ci` を推奨します。

## 3. 環境変数の設定

`.env.example` を `.env.local` にコピーして値を編集します。

```bash
cp .env.example .env.local
```

最低限ローカル開発で必要な項目:

| 変数              | 用途                       | 例                                                 |
| ----------------- | -------------------------- | -------------------------------------------------- |
| `NODE_ENV`        | 実行モード                 | `development`                                      |
| `DATABASE_URL`    | Prisma の接続先            | `file:./dev.db` (SQLite)                           |
| `NEXTAUTH_SECRET` | NextAuth セッション暗号化  | `openssl rand -base64 32` で生成                   |
| `NEXTAUTH_URL`    | アプリのベース URL         | `http://localhost:3000`                            |
| `NEXT_PUBLIC_APP_URL` | クライアント側ベース URL | `http://localhost:3000`                          |

OAuth (Google/GitHub)、SMTP、Stripe を使う機能を触らないなら空のままで起動できます。

`NEXTAUTH_SECRET` の生成例:

```bash
openssl rand -base64 32
```

> Windows で `openssl` が無い場合は WSL もしくは Git Bash 同梱のものを使うか、Node で代替できます。
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
> ```

## 4. データベースの初期化

ローカル開発では SQLite (`prisma/dev.db`) を使用します。

```bash
npm run db:migrate:dev
```

このコマンドは以下を行います。

- `prisma/migrations` の内容を SQLite DB に適用
- Prisma Client を再生成

マイグレーション状態の確認:

```bash
npm run db:migrate:status
```

## テストデータの投入（開発用・任意）

ローカルですぐに動作確認できるよう、開発用シードでテストデータを一括投入できます。

```bash
npm run db:seed
```

`NODE_ENV=development` のとき自動的に開発用データが投入されます。明示的に指定することもできます。

| コマンド | 内容 |
| --- | --- |
| `npm run db:seed` | `NODE_ENV` で自動判定（development → 開発用データ） |
| `npm run db:seed:dev` | 開発用データを明示投入 |
| `npm run db:seed:prod` | マスタデータのみ投入（本番向け） |

冪等設計のため、何度実行しても重複しません。

### 開発用ログイン情報

| ユーザー | メールアドレス | パスワード |
| --- | --- | --- |
| Alice | `alice@example.com` | `password123` |
| Bob | `bob@example.com` | `password123` |

> **セキュリティ注意**: これらは開発専用アカウントです。本番環境では絶対に使用しないでください。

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

## 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで <http://localhost:3000> を開きます。

## 6. 動作確認

| 用途             | コマンド               |
| ---------------- | ---------------------- |
| Lint             | `npm run lint`         |
| フォーマット     | `npm run format`       |
| フォーマット確認 | `npm run format:check` |
| 単体テスト (watch) | `npm run test`       |
| 単体テスト (1回) | `npm run test:run`     |
| E2E テスト       | `npm run test:e2e`     |
| バンドル解析     | `npm run analyze`      |

E2E テストの初回実行時は Playwright のブラウザバイナリが必要です。

```bash
npx playwright install
```

## 7. Docker で起動する場合（任意）

ルートの `Dockerfile` でビルドして起動できます。

```bash
docker build -t next-app-podcast .
docker run --rm -p 3000:3000 --env-file .env.local next-app-podcast
```

ヘルスチェックは `http://localhost:3000/api/health` に対して行われます。

## トラブルシューティング

### `prisma generate` が失敗する

`openssl` / `libc6-compat` 等のネイティブ依存が要求されることがあります。Linux/WSL で動かない場合はパッケージマネージャで `openssl` を導入してください。Windows ネイティブで失敗する場合は WSL での実行を推奨します。

### `dev.db` を作り直したい

```bash
rm prisma/dev.db
npm run db:migrate:dev
```

### ポート 3000 が使用中

`PORT` を指定して起動します。

```bash
PORT=3001 npm run dev
```

`NEXTAUTH_URL` と `NEXT_PUBLIC_APP_URL` も合わせて変更してください。

### サブモジュールが空のまま

```bash
git submodule update --init --recursive
```

### `npm ci` が遅い / 失敗する

`node_modules` を消してから再実行します。

```bash
rm -rf node_modules
npm ci
```

---

## PostgreSQL 構築・運用手順

このプロジェクトは独立した PostgreSQL コンテナを `docker-compose.yml` で持つ設計です。本プロジェクトの DB は **ホスト側ポート `54334`** で公開されます (他の `next-app-*` プロジェクトとは衝突しないよう個別に割り当て済み)。

### 前提

- **Docker Desktop** が起動していること (`docker version` が通る)
- `.env` に `DATABASE_URL` が入っていること
- `npm install` 完了

### 1. PostgreSQL コンテナを起動

プロジェクトのルートで:

```powershell
docker compose up -d
```

- `-d` でバックグラウンド起動
- 初回はイメージ pull で 1〜2 分かかる
- 2 回目以降は数秒で立ち上がる

起動確認:

```powershell
docker compose ps
```

`STATUS` 列が `Up (healthy)` になっていれば OK (compose の healthcheck で `pg_isready` を見ている)。`(starting)` の間は接続失敗するので、healthy になるまで数秒待つ。

### 2. マイグレーション適用

スキーマを DB に反映 (初回 = テーブル作成、2 回目以降 = 差分適用):

```powershell
npm run db:migrate:dev
```

新しい migration を生成したいときは `--name` を渡す:

```powershell
npm run db:migrate:dev -- --name <name>
```

CI / 本番系では対話処理を伴わない deploy 系を使う:

```powershell
npm run db:migrate:deploy
```

### 3. SEED 投入 (任意)

開発用テストデータを投入:

```powershell
npm run db:seed:dev
```

冪等なので何度実行しても重複しません。

開発用ログイン情報・投入データの詳細は [テストデータの投入](#テストデータの投入開発用任意) を参照してください。

### 4. アプリ起動

```powershell
npm run dev
```

`http://localhost:3000` にアクセスして動作確認。

### 5. データ確認・操作

GUI で中身を見たい場合:

```powershell
npm run prisma:studio
```

`http://localhost:5555` で Prisma Studio が開きます。

CLI で直接 psql に入りたい場合:

```powershell
docker compose exec db psql -U app -d app
```

### ライフサイクル運用

| 操作 | コマンド | 備考 |
| --- | --- | --- |
| 停止 (データ保持) | `docker compose stop` | 次回 `start` で即復帰 |
| 再開 | `docker compose start` | |
| 完全停止＋コンテナ削除 | `docker compose down` | ボリュームは残る |
| **DB を完全リセット** | `docker compose down -v` | ⚠ 全データ消失 |
| ログ追跡 | `docker compose logs -f db` | エラー調査時 |

ハマったときの定番リセット手順:

```powershell
docker compose down -v
docker compose up -d
npm run db:migrate:dev
npm run db:seed:dev
```

### 複数プロジェクトを同時に起動する場合

`docker-compose.yml` の `name:` フィールドが各プロジェクトで異なるため、コンテナは独立して並走できます。ホスト側ポートも 54321〜54342 で固有割当なので衝突しません。

すべて起動するとメモリ消費が積み上がるので、使わないものは `docker compose stop` しておくのが無難です。

全プロジェクトの DB を一覧:

```powershell
docker ps --filter "name=next-app-" --format "table {{.Names}}\t{{.Ports}}\t{{.Status}}"
```

### トラブルシューティング

| 症状 | 原因 | 対処 |
| --- | --- | --- |
| `port is already allocated` | 該当ポートが他のサービスで使用中 | `docker compose down`、または `netstat -ano \| Select-String "54334"` で犯人を特定 |
| `P1001: Can't reach database server` | コンテナがまだ healthy でない、もしくは `.env` の `DATABASE_URL` のポートと `docker-compose.yml` の publish ポートが不一致 | healthcheck 完了を待つ / `.env` を確認 |
| マイグレーションが破綻 | dev 環境で発生する典型 | `docker compose down -v` で DB をリセットしてから `npm run db:migrate:dev` |
