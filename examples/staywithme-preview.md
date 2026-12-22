# StayWithMe · 雨夜观测手记

在 Typora 中依次切换 Dark 和 Light。按 Ctrl+F 搜索「雨声」，比较正文、列表和表格里的命中效果。打开大纲可对照下面的目录。

[TOC]

## 夜间记录

### 五月十六日 · 小雨

#### 东侧阳台

##### 录音机 A · Stereo

###### 第 03 段 · 22:14:08

雨声从屋檐移到窗台，低处传来一阵自行车铃。录音机的屏幕亮了几秒，显示剩余时间还有 02:17:35。等远处的车开过桥，才听清落在铁栏杆上的水滴，一轻一重，间隔大约半秒。

The quick brown fox jumps over the lazy dog. 0123456789  
相似字符对照　Il1| O0o　→　`Il1| O0o {} [] () != => ~/雨夜/03.wav`

**铁栏杆**、*远处的车铃*、***突然响起的雷声***、<u>近处的水滴</u>、~~风噪~~、==保留这一段==、<mark>HTML 高亮</mark>。

[跳到采样表](#采样表) · [Typora](https://typora.io/) · <https://typora.io/> · 转义字符 \*星号\* 和 \# 井号

---

## 现场清单

- 雨声
  - 窗台上的散点
  - 屋檐下连续的水流
    - **左声道** 靠近排水管
    - **右声道** 朝向街道
- 环境声与行内代码 `ambient.wav` 混排，继续写一段足够长的说明，缩窄窗口后观察列表换行时的缩进、标记和下划线。

1. 架好录音机。
2. 调整增益。
   1. 监听十秒。
   2. 确认峰值低于 `-6 dB`。
3. 记录开始时间。

- [x] 备份原始录音
- [ ] 剪掉开头的按键声
- [ ] 导出试听版

> 雨声最密的时候，反倒听不清单独的一滴水。
>
> > 复听笔记 · 戴上耳机，留意第 **17 秒**。
>
> 结尾留两秒静音。[^tail]

## 采样表

把鼠标依次移到表头和各行，观察背景色、文字和边框。三列分别左对齐、居中和右对齐。

| 声源 | 复听标记 | 时长（秒） |
| :--- | :---: | ---: |
| 雨声 | **保留** | 125.40 |
| 车铃 | `bell` | 3.08 |
| 风噪 | ~~删除~~ | 12.50 |
| 水滴 | *待定* | 0.75 |

## 代码与字体

行内路径 `~/audio/night 03.wav`，带反引号的代码 `` `sample` ``。

```python
from pathlib import Path

# 按文件名排序，保留中文路径
def recordings(folder: Path) -> list[str]:
    return [p.name for p in sorted(folder.glob("*.wav")) if p.stat().st_size > 0]

print(recordings(Path("雨声")))
```

```css
#write a:hover {
    color: var(--swm-color-primary);
    text-decoration: underline;
}
```

```text
00:00  ├── 雨声     ████████░░
00:17  └── 车铃     ██░░░░░░░░
       0O 1lI  {} []  <>  ->  !=  ==  &&  ||    
```

## 图片与阴影

本机图标，观察透明边缘和投影。

![FileZilla 图标](/usr/share/pixmaps/filezilla.png "本机 PNG")

## Typora 扩展

部分语法需要在偏好设置中启用。试读 H~2~O、x^2^、:umbrella: 和行内公式 $f=1/T$。

$$
x_{\mathrm{rms}}=\sqrt{\frac{1}{N}\sum_{i=1}^{N}x_i^2}
$$

```mermaid
graph LR
    A[录音] --> B{有杂音吗}
    B -->|是| C[剪辑]
    B -->|否| D[归档]
    C --> D
```

[^tail]: 保留尾部环境声，便于和下一段自然衔接。
