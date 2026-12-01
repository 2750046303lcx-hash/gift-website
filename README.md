# FORMVOYA | Chromatic Gallery

基于已批准的 V3。站点可直接由 Cloudflare Pages 静态托管，日常维护无需重做页面。

## 本地预览

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 `http://127.0.0.1:8000/`。浏览站点无需安装依赖或运行构建。

## 更新作品和图片

1. 将图片放入 `assets/`，用小写 URL 安全文件名。保持实物、样品与设计概念的标签准确，并确认素材发布权。
2. 在 `content/gallery.json` 找到对应位置，更新图名、替代文字和图片固有尺寸。已有 JPEG 可搭配同一裁切和尺寸的 WebP。新增展品时在 `exhibitions` 复制一个条目并更新文字、图片及来源类型，现有网格会自动排布。
3. 运行 `node scripts/update-gallery.mjs` 生成静态 HTML，再运行 `node scripts/update-gallery.mjs --check`。一起提交素材、清单和 `index.html`。页面无需等待 JavaScript 才显示作品。

## 联系方式

在 `assets/contact.js` 填写已批准公开的商务邮箱、含国家代码的 WhatsApp 号码或 Instagram 资料页 HTTPS 地址。空值继续显示待上线提示。填写后在预览中逐个验证链接。

## Cloudflare Pages

复用 `formvoya` Pages 项目的 Git 集成。框架选 `None`，构建命令和根目录留空，静态输出为仓库根目录。原包 `public/` 的站点文件已移到这里，以匹配项目已经使用的输出目录。

推送 `formvoya-v3` 会更新 [分支预览](https://formvoya-v3.formvoya.pages.dev/)。HTML 的 robots 元标签和 `_headers` 响应头保留 `noindex, nofollow`。`robots.txt` 允许读取这些指令。禁止索引不会限制持有链接的人访问预览。

## 正式上线前

- 验收获准公开的联系方式、素材、工艺说明与供货范围。
- 在 Pages 验证 `formvoya.com` 自定义域和 HTTPS。
- 取得发布批准后，在正式分支设置 canonical 和 sitemap，移除该分支的预览 noindex，并验证正式域响应。预览分支继续保留禁止索引。
