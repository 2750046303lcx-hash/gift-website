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
- 取得发布批准后，先将仍带 noindex 的 V3 部署到生产分支。确认生产部署为 V3，再在 Pages 的 Custom domains 添加根域 `formvoya.com`，核对向导所列的 DNS 变更，等待 HTTPS 生效。
- 首页 canonical、Open Graph URL、结构化数据和 `sitemap.xml` 已统一指向 `https://formvoya.com/`。在正式域的首页和站点地图都返回 HTTP 200 后，仅在生产分支移除首页的 robots 元标签和 `_headers` 的全站预览 `X-Robots-Tag`，保留 404 页自己的 noindex。
- 在生产分支的 `robots.txt` 增加 `Sitemap: https://formvoya.com/sitemap.xml`。再次检查正式页可索引、站点地图可访问、根域和 `www` 的 HTTP/HTTPS 跳转正确。预览分支继续保留禁止索引。

### 域名跳转配置

根域 HTTPS 生效后，在 Cloudflare DNS 为 `www` 添加代理 A 记录 `192.0.2.1`，并启用以下 Single Redirect。该地址只用于接收 Cloudflare 边缘跳转。若届时已有 `www` 记录，先核对现有用途。

```text
Match  (http.host eq "www.formvoya.com") or (http.host eq "formvoya.com" and not ssl)
Target concat("https://formvoya.com", http.request.uri.path)
Code   301
Preserve query string  On
```

验收时用 HTTP 根域及 HTTP、HTTPS 的 `www` 访问 `/sitemap.xml?check=1`，三者应跳转到同一 HTTPS 根域路径并保留查询参数。
