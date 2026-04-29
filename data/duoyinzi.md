# 古诗文多音字数据库

> 来源：基于 pinyin-pro 字典 + 古诗文常见字补充

## 使用格式

```
字: 拼音1 拼音2 拼音3
```

## 多音字列表

```
石: shí dàn
灰: huī
吟: yín
锤: chuí
凿: záo zuò
深: shēn
山: shān
烈: liè
火: huǒ
焚: fén
烧: shāo
若: ruò rě
闲: xián
粉: fěn
骨: gǔ gū
碎: suì
身: shēn
浑: hún gǔn
怕: pà
要: yào yāo
留: liú
清: qīng
白: bái
在: zài
人: rén
间: jiān jiàn
床: chuáng
前: qián
明: míng
月: yuè
疑: yí
霜: shuāng
举: jǔ
头: tóu
望: wàng
低: dī
故: gù
乡: xiāng
知: zhī zhì
绿: lǜ lù
入: rù
春: chūn
晓: xiǎo
夜: yè
思: sī sāi
静: jìng
唐: táng
宋: sòng
元: yuán
明: míng
清: qīng
诗: shī
词: cí
曲: qū qǔ
书: shū
读: dú dòu
写: xiě
记: jì
语: yǔ yù
文: wén
音: yīn
画: huà
琴: qín
棋: qí
酒: jiǔ
花: huā
草: cǎo
木: mù
树: shù
林: lín
风: fēng fěng
雨: yǔ yù
雪: xuě
云: yún
烟: yān
雾: wù
河: hé
江: jiāng
湖: hú
海: hǎi
泉: quán
溪: xī
土: tǔ
金: jīn
银: yín
玉: yù
珠: zhū
心: xīn
情: qíng
意: yì
念: niàn
梦: mèng
魂: hún
泪: lèi
声: shēng
色: sè shǎi
光: guāng
影: yǐng
窗: chuāng
门: mén
楼: lóu
房: fáng
屋: wū
桌: zhuō
椅: yǐ
茶: chá
梅: méi
兰: lán
竹: zhú
菊: jú
松: sōng
柳: liǔ
桃: táo
杏: xìng
鸟: niǎo
鱼: yú
虫: chóng
```

## 常用多音字速查

### 必须标记的30个高频多音字

| 字 | 拼音 | 说明 |
|----|------|------|
| 石 | shí dàn | 石灰读shí |
| 要 | yào yāo | 重要读yào |
| 间 | jiān jiàn | 人间读jiān |
| 不 | bù fǒu | 不是读bù |
| 为 | wèi wéi | 因为读wèi |
| 发 | fā fà | 发生读fā |
| 重 | zhòng chóng | 重要读zhòng |
| 行 | xíng háng | 行动读xíng |
| 得 | dé děi de | 得到读dé |
| 教 | jiào jiāo | 教育读jiào |
| 觉 | jué jiào | 感觉读jué |
| 落 | luò là lào | 部落读luò |
| 还 | hái huán | 还有读hái |
| 朝 | cháo zhāo | 朝代读cháo |
| 骑 | qí jì | 骑马读qí |
| 丧 | sāng sàng | 丧事读sāng |
| 似 | sì shì | 似乎读sì |
| 绿 | lǜ lù | 绿色读lǜ |
| 塞 | sài sāi sè | 边塞读sài |
| 扁 | biǎn piān | 扁担读biǎn |
| 骨 | gǔ gū | 骨头读gǔ |
| 浑 | hún gǔn | 浑身读hún |
| 干 | gān gàn | 干净读gān |
| 调 | diào tiáo | 调走读diào |
| 冠 | guān guàn | 衣冠读guān |
| 脏 | zāng zàng | 脏乱读zāng |
| 缝 | féng fèng | 缝合读féng |
| 难 | nán nàn | 困难读nán |
| 切 | qiē qiè | 切开读qiē |
| 散 | sàn sǎn | 散开读sàn |

## AI生成提示

生成古诗文HTML时：

1. **读取数据库** - 查找每个字是否在多音字列表中
2. **判断多音字** - 如果有多个拼音，标记为红色
3. **生成HTML** - 使用以下格式

### 多音字HTML格式
```html
<span class="word-container" data-char="石" data-duoyin="shí(石灰)|dàn(一石)">
  <span class="pinyin">shí</span>
  <span class="hanzi duoyinzi">石</span>
</span>
```

### 单音字HTML格式
```html
<span class="word-container" data-char="山">
  <span class="pinyin">shān</span>
  <span class="hanzi">山</span>
</span>
```