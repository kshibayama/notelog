# Notelog

Next.js、SQLite、Markdown で動く個人ブログCMSです。UIは日本語と英語を切り替えられ、デフォルトは日本語です。

## Local Development

```sh
pnpm install
ADMIN_PASSWORD=change-me SESSION_SECRET=replace-with-at-least-32-random-characters pnpm dev
```

アプリは `http://localhost:3000` に起動し、`/ja/admin` から管理画面に入れます。データベースはデフォルトで `./data/notelog.sqlite` に作成されます。

主な環境変数:

- `ADMIN_PASSWORD`: 管理画面ログイン用パスワード
- `SESSION_SECRET`: 32文字以上のセッション署名用シークレット
- `DATABASE_PATH`: SQLiteファイルの保存先。未指定時は `./data/notelog.sqlite`
- `NEXT_PUBLIC_APP_URL`: デプロイ先URL

## Hosting

このアプリはローカルSQLiteファイルを使うため、Vercelのようなサーバーレス実行環境ではなく、永続ディスクを持つ Node.js / Docker ホストで動かします。

推奨構成:

- Docker または長時間起動する Node.js プロセスで `next start` / standalone server を実行
- 永続ボリュームを `/data` にマウント
- `DATABASE_PATH=/data/notelog.sqlite` を設定
- 初期版では書き込み可能なアプリインスタンスを1つに限定
- `/data/notelog.sqlite` と WAL ファイルを定期バックアップ

Docker例:

```sh
docker build -t notelog .
docker run --rm -p 3000:3000 \
  -e ADMIN_PASSWORD=change-me \
  -e SESSION_SECRET=replace-with-at-least-32-random-characters \
  -e DATABASE_PATH=/data/notelog.sqlite \
  -v notelog-data:/data \
  notelog
```

## Scripts

```sh
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm typecheck
pnpm test
```
