# 插画展示网站

这是一个适合部署到 GitHub Pages 的个人插画展示网站模板，使用：

- `Vite`
- `React`
- `TypeScript`
- `React Router` 的 `HashRouter`

它已经支持：

- 首页 hero gallery，大图手动左右切换
- 首页主题分类入口
- 主题页角色分类入口
- 角色页缩略图墙
- 大图预览 lightbox
- `push` 到 `main` 后自动部署到 GitHub Pages

## 本地开发

先安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

打包构建：

```bash
npm run build
```

运行测试：

```bash
npm test
```

## 图片和数据怎么放

作品目录在 `public/artworks/` 下，按“主题 -> 角色 -> 图片”组织：

```text
public/
  artworks/
    cardcaptor-sakura/
      _theme.json
      _characters.json
      sakura/
        _character.json
        sakura-spring.svg
        sakura-bloom.svg
```

现在支持两种维护方式：

1. **最省事模式**：只建文件夹、只放图片，不写任何元信息
2. **覆盖模式**：需要更准确的中文名、排序、封面时，再补配置文件

也就是说，`_theme.json` 和 `_character.json` 都是**可选**的。

### 不写元信息时会自动补全什么

如果你什么都不写，脚本会自动推断：

- `theme.title`: 用主题文件夹名生成，例如 `honkai-star-rail` -> `Honkai Star Rail`
- `character.title`: 用角色文件夹名生成，例如 `silver-wolf` -> `Silver Wolf`
- `image.title`: 用图片文件名生成，例如 `night-scene.png` -> `Night Scene`
- `coverImage`: 默认取该目录下按文件名排序后的第一张图
- `heroImages`: 默认取主题下前 3 个角色的封面图
- `order`: 默认是 `999`

所以最简单的新增作品方式，就是：

```text
public/artworks/
  honkai-star-rail/
    kafka/
      night-scene.png
      city-lights.png
```

这样网站也能正常显示。

### 主题元信息 `_theme.json`

```json
{
  "title": "魔卡少女樱",
  "order": 1,
  "coverImage": "sakura/sakura-spring.svg",
  "heroImages": [
    "sakura/sakura-spring.svg",
    "tomoyo/tomoyo-stage.svg"
  ]
}
```

字段说明：

- `title`: 页面显示名
- `order`: 排序，数字越小越靠前
- `coverImage`: 主题封面
- `heroImages`: 首页 hero 使用的大图

这个文件是可选的。适合你想手动指定：

- 主题中文名
- 主题排序
- 首页 hero 大图顺序
- 主题封面图

### 角色元信息 `_character.json`

```json
{
  "title": "小樱",
  "order": 1,
  "coverImage": "sakura-spring.svg"
}
```

字段说明：

- `title`: 页面显示名
- `order`: 排序
- `coverImage`: 角色卡片封面

这个文件也是可选的。适合你想手动指定某个角色的：

- 中文名
- 角色排序
- 角色封面图

## 更省事的中文名集中配置

如果你不想每个角色目录都放一个 `_character.json`，现在支持在**主题目录**下放一个 `_characters.json`，集中写角色中文名。

### 最简单写法

```json
{
  "sakura": "小樱",
  "tomoyo": "知世"
}
```

这里的键必须和角色文件夹名一致。

### 进阶写法

如果你还想顺手指定排序或封面，也可以写成对象：

```json
{
  "sakura": "小樱",
  "tomoyo": {
    "title": "知世",
    "order": 1,
    "coverImage": "tomoyo-stage.png"
  }
}
```

说明：

- `coverImage` 在这里写**角色目录里的文件名**
- `order` 越小越靠前
- 这个集中配置主要是给角色补中文名和轻量排序

### 配置优先级

从高到低是这样：

1. 角色目录里的 `_character.json`
2. 主题目录里的 `_characters.json`
3. 自动补全默认值

所以你完全可以这样维护：

- 平时新增图片：直接丢图片
- 新增角色中文名：改一次 `_characters.json`
- 某个角色需要特殊封面或特殊排序：再单独补 `_character.json`

## 数据生成方式

运行下面的脚本后，会自动扫描 `public/artworks/`，生成前端读取的数据文件：

```bash
npm run generate:gallery
```

输出文件是：

- `src/data/gallery.generated.json`

这个文件是自动生成的，已经加入 `.gitignore`，不需要手动编辑。

## GitHub Pages 部署

仓库里已经包含：

- `.github/workflows/deploy-pages.yml`

你需要在 GitHub 仓库设置里确认两件事：

1. 把默认分支设为 `main`
2. 在 `Settings -> Pages` 中启用 `GitHub Actions` 作为部署来源

之后每次 push 到 `main`，GitHub Actions 会自动：

1. 安装依赖
2. 生成 gallery 数据
3. 执行前端构建
4. 发布到 GitHub Pages

## 后续你怎么加作品

以后新增作品时，通常只要做这几步：

1. 在 `public/artworks/` 里新增主题或角色文件夹
2. 把图片放进去
3. 按需要修改 `_theme.json` / `_characters.json` / `_character.json`
4. `git add .`
5. `git commit`
6. `git push`

如果你后面换成自己的 PNG/JPG/WebP 作品图，网站结构不用改。
