/**
 * 古诗文多音字数据库
 * 与 pinyin-pro 兼容，支持多种查询方式
 * 
 * @使用方法
 * import { DICT, DUOYINZI, getPinyin, isDuoyinzi } from './pinyin-data';
 */

// ============================================
// 基础字典：与 pinyin-pro 完全兼容
// ============================================
export const DICT: { [char: string]: string } = {
  // 常见汉字拼音
  的: 'de dì dí dī',
  一: 'yī yí yì',
  国: 'guó',
  在: 'zài',
  人: 'rén',
  了: 'le liǎo',
  有: 'yǒu yòu',
  中: 'zhōng zhòng',
  是: 'shì',
  年: 'nián',
  和: 'hé hè huó huò hú',
  大: 'dà dài',
  要: 'yào yāo',
  不: 'bù fǒu',
  为: 'wèi wéi',
  发: 'fā fà',
  会: 'huì kuài',
  经: 'jīng jìng',
  上: 'shàng shǎng',
  地: 'dì de',
  这: 'zhè',
  出: 'chū',
  行: 'xíng háng hàng héng',
  作: 'zuò zuō',
  生: 'shēng',
  家: 'jiā jia',
  以: 'yǐ',
  成: 'chéng',
  到: 'dào',
  日: 'rì',
  民: 'mín',
  来: 'lái',
  我: 'wǒ',
  部: 'bù',
  对: 'duì',
  进: 'jìn',
  多: 'duō',
  建: 'jiàn',
  他: 'tā',
  公: 'gōng',
  开: 'kāi',
  场: 'chǎng cháng',
  时: 'shí',
  现: 'xiàn',
  本: 'běn',
  月: 'yuè',
  定: 'dìng',
  加: 'jiā',
  动: 'dòng',
  合: 'hé gě',
  重: 'zhòng chóng',
  分: 'fēn fèn',
  力: 'lì',
  自: 'zì',
  外: 'wài',
  能: 'néng nài',
  等: 'děng dēng',
  体: 'tǐ tī',
  万: 'wàn mò',
  过: 'guò guo',
  前: 'qián',
  农: 'nóng',
  得: 'dé děi de',
  与: 'yǔ yù',
  说: 'shuō shuì',
  员: 'yuán yùn',
  务: 'wù',
  学: 'xué',
  报: 'bào',
  政: 'zhèng',
  济: 'jì jǐ',
  用: 'yòng',
  同: 'tóng tòng',
  于: 'yú',
  法: 'fǎ',
  高: 'gāo',
  长: 'cháng zhǎng',
  调: 'diào tiáo',
  思: 'sī sāi',
  场: 'chǎng cháng',
  见: 'jiàn xiàn',
  传: 'chuán zhuàn',
  解: 'jiě jiè xiè',
  质: 'zhì',
  几: 'jǐ jī',
  看: 'kàn kān',
  没: 'méi mò',
  服: 'fú fù',
  只: 'zhī zhǐ',
  被: 'bèi pī',
  少: 'shǎo shào',
  数: 'shù shǔ shuò',
  单: 'dān shàn chán',
  还: 'hái huán',
  教: 'jiào jiāo',
  落: 'luò là lào',
  应: 'yìng yīng',
  使: 'shǐ',
  根: 'gēn',
  据: 'jù jū',
  料: 'liào',
  感: 'gǎn',
  快: 'kuài',
  李: 'lǐ',
  参: 'cān shēn cēn',
  干: 'gān gàn',
  少: 'shǎo shào',
  了: 'le liǎo',
  都: 'dōu dū',
  着: 'zhe zhuó zháo',
  把: 'bǎ bà',
  角: 'jiǎo jué',
  塞: 'sāi sài sè',
  乐: 'lè yuè',
  空: 'kōng kòng',
  弹: 'tán dàn',
  丧: 'sàng sāng',
  累: 'lèi léi lěi',
  绿: 'lǜ lù',
  校: 'xiào jiào',
  涨: 'zhǎng zhàng',
  血: 'xuè xiě',
  禁: 'jìn jīn',
  亲: 'qīn qìng',
  似: 'sì shì',
  曾: 'céng zēng',
  宁: 'níng nìng',
  相: 'xiāng xiàng',
  横: 'héng hèng',
  间: 'jiān jiàn',
  担: 'dān dàn',
  调: 'tiáo diào zhōu',
  朝: 'cháo zhāo',
  塞: 'sāi sài sè',
  燕: 'yàn yān',
  省: 'shěng xǐng',
  济: 'jì jǐ',
  将: 'jiāng jiàng qiāng',
  称: 'chēng chèn',
  任: 'rèn rén',
  骨: 'gǔ gū',
  尽: 'jìn jǐn',
  冠: 'guān guàn',
  漂: 'piāo piào piǎo',
  坊: 'fāng fáng',
  禁: 'jìn jīn',
  扁: 'biǎn piān',
  杆: 'gān gǎn',
  切: 'qiē qiè',
  散: 'sàn sǎn',
  便: 'biàn pián',
  缝: 'féng fèng',
  难: 'nán nàn nuó',
  脏: 'zāng zàng',
  识: 'shí zhì',
  饮: 'yǐn yìn',
  亲: 'qīn qìng',
  脏: 'zāng zàng',
  场: 'chǎng cháng',
  省: 'shěng xǐng',
  否: 'fǒu pǐ',
  假: 'jiǎ jià',
  差: 'chā chà chāi cī',
  脏: 'zāng zàng',
  扎: 'zhā zā zhá',
  落: 'luò là lào',
  剥: 'bō bāo',
  叉: 'chā chá chǎi',
  颤: 'chàn zhàn',
  澄: 'chéng dèng',
  处: 'chù chǔ',
  揣: 'chuāi chuǎi chuài',
  ild: 'cuī duó',
  叨: 'dāo dáo',
  了解: 'liǎojiě liào',
  俩: 'liǎ',
  撩: 'liāo liáo',
  燎: 'liáo liǎo',
  令: 'lìng líng',
  笼: 'lóng lǒng',
  陸: 'lù liù',
  抹: 'mā mǒ mò',
  吗: 'ma má mǎ',
  么: 'me mó ma',
  闷: 'mēn mèn',
  蒙: 'mēng méng měng',
  秘: 'mì bì',
  缪: 'miào móu miù',
  模: 'mó mú',
  娜: 'nà nuó',
  呢: 'ne ní',
  迫: 'pò pǎi',
  胖: 'pàng pán',
  剥: 'bō bāo',
  片: 'piàn piān',
  奇: 'qí jī',
  悄: 'qiāo qiǎo',
  翘: 'qiào qiáo',
  亲: 'qīn qìng',
  曲: 'qū qǔ',
  塞: 'sāi sài sè',
  散: 'sàn sǎn',
  丧: 'sàng sāng',
  省: 'shěng xǐng',
  似: 'sì shì',
  伺: 'cì sì',
  踏: 'tā tà',
  调: 'diào tiáo zhōu',
  尾: 'wěi yǐ',
  细: 'xì',
  兴: 'xīng xìng',
  旋: 'xuán xuàn',
  咽: 'yān yàn yè',
  应: 'yìng yīng',
  载: 'zǎi zài',
  择: 'zé zhái',
  涨: 'zhǎng zhàng',
  着: 'zhe zhuó zháo',
  震: 'zhèn',
  正: 'zhèng zhēng',
  猪: 'zhū',
  转: 'zhuǎn zhuàn',
  壮: 'zhuàng',
  钻: 'zuān zuàn',
  // 古诗文常见字
  石: 'shí dàn',
  灰: 'huī',
  吟: 'yín',
  锤: 'chuí',
  凿: 'záo zuò',
  深: 'shēn',
  山: 'shān',
  烈: 'liè',
  火: 'huǒ',
  焚: 'fén',
  烧: 'shāo',
  若: 'ruò rě',
  闲: 'xián',
  粉: 'fěn',
  骨: 'gǔ gū',
  碎: 'suì',
  身: 'shēn',
  浑: 'hún gǔn',
  怕: 'pà',
  留: 'liú',
  清: 'qīng',
  白: 'bái',
  在: 'zài',
  人: 'rén',
  间: 'jiān jiàn',
  床: 'chuáng',
  前: 'qián',
  明: 'míng',
  月: 'yuè',
  疑: 'yí',
  霜: 'shuāng',
  举: 'jǔ',
  头: 'tóu',
  望: 'wàng',
  低: 'dī',
  故: 'gù',
  乡: 'xiāng',
  知: 'zhī zhì',
  绿: 'lǜ lù',
  入: 'rù',
  春: 'chūn',
  晓: 'xiǎo',
  夜: 'yè',
  思: 'sī',
  静: 'jìng',
  唐: 'táng',
  宋: 'sòng',
  元: 'yuán',
  明: 'míng',
  清: 'qīng',
  诗: 'shī',
  词: 'cí',
  曲: 'qū qǔ',
  书: 'shū',
  读: 'dú dòu',
  写: 'xiě',
  记: 'jì',
  语: 'yǔ yù',
  文: 'wén',
  音: 'yīn',
  画: 'huà',
  琴: 'qín',
  棋: 'qí',
  书: 'shū',
  酒: 'jiǔ',
  花: 'huā',
  草: 'cǎo',
  木: 'mù',
  树: 'shù',
  林: 'lín',
  风: 'fēng fěng',
  雨: 'yǔ yù',
  雪: 'xuě',
  云: 'yún',
  烟: 'yān',
  雾: 'wù',
  河: 'hé',
  江: 'jiāng',
  湖: 'hú',
  海: 'hǎi',
  泉: 'quán',
  溪: 'xī',
  石: 'shí dàn',
  土: 'tǔ',
  金: 'jīn',
  银: 'yín',
  玉: 'yù',
  珠: 'zhū',
  心: 'xīn',
  情: 'qíng',
  意: 'yì',
  思: 'sī',
  念: 'niàn',
  ��: 'mèng',
  魂: 'hún',
  泪: 'lèi',
  血: 'xuè xiě',
  声: 'shēng',
  色: 'sè shǎi',
  光: 'guāng',
  影: 'yǐng',
  窗: 'chuāng',
  门: 'mén',
  楼: 'lóu',
  房: 'fáng',
  屋: 'wū',
  床: 'chuáng',
  桌: 'zhuō',
  椅: 'yǐ',
  茶: 'chá',
  酒: 'jiǔ',
  花: 'huā',
  梅: 'méi',
  兰: 'lán',
  竹: 'zhú',
  菊: 'jú',
  松: 'sōng',
  柳: 'liǔ',
  桃: 'táo',
  杏: 'xìng',
  鸟: 'niǎo',
  鱼: 'yú',
  虫: 'chóng',
};

// ============================================
// 多音字索引：用于快速判断
// ============================================
export const DUOYINZI: Set<string> = new Set(
  Object.entries(DICT)
    .filter(([_, pinyins]) => pinyins.split(' ').length > 1)
    .map(([char, _]) => char)
);

// ============================================
// 工具函数
// ============================================

/**
 * 获取单个汉字的所有拼音
 */
export function getPinyin(char: string): string[] {
  const pinyins = DICT[char];
  return pinyins ? pinyins.split(' ').filter(p => p) : [];
}

/**
 * 判断是否为多音字
 */
export function isDuoyinzi(char: string): boolean {
  return DUOYINZI.has(char);
}

/**
 * 获取默认拼音（第一个）
 */
export function getDefaultPinyin(char: string): string | null {
  const pinyins = getPinyin(char);
  return pinyins.length > 0 ? pinyins[0] : null;
}

/**
 * 生成HTML标记（用于古诗文生成）
 */
export function genWordHTML(char: string): string {
  const pinyins = getPinyin(char);
  const isMulti = pinyins.length > 1;
  const defaultPinyin = pinyins[0] || '';

  if (isMulti) {
    const duoyinAttr = pinyins.map(p => {
      const examples = ''; // 可以后续添加组词
      return `${p}(${examples.replace(/,$/, '')})`;
    }).join(' | ');

    return `<span class="word-container" data-char="${char}" data-duoyin="${duoyinAttr}">
  <span class="pinyin">${defaultPinyin}</span>
  <span class="hanzi duoyinzi">${char}</span>
</span>`;
  }

  return `<span class="word-container" data-char="${char}">
  <span class="pinyin">${defaultPinyin}</span>
  <span class="hanzi">${char}</span>
</span>`;
}

/**
 * 批量处理诗句
 */
export function processPoem(text: string): string {
  return text.split('').map(char => {
    // 跳过标点符号
    if (/[，。、！？；：""''（）【】《》]/.test(char)) {
      return `<span class="punctuation">${char}</span>`;
    }
    return genWordHTML(char);
  }).join('');
}

/**
 * 导出给AI使用的简化格式
 */
export function getDuoyinziInfo(char: string): string | null {
  if (!isDuoyinzi(char)) return null;

  const pinyins = getPinyin(char);
  return `多音字 [${char}]: ${pinyins.join(' | ')}`;
}

// ============================================
// AI 提示词用的数据
// ============================================

/**
 * AI使用的快速查询表
 */
export const AI_QUICK_REF = `
# 古诗文多音字速查表

## 常见多音字（必须标记）

| 字 | 读音 | 用法 |
|----|------|------|
| 石 | shí/dàn | 石灰(前), 一石米(后) |
| 要 | yào/yāo | 要留(前), 要求(后) |
| 间 | jiān/jiàn | 人间(前), 间隔(后) |
| 不 | bù/fǒu | 不是(前), 否则(后) |
| 为 | wèi/wéi | 因为(前), 成为(后) |
| 发 | fā/fà | 发生(前), 头发(后) |
| 重 | zhòng/chóng | 重要(前), 重复(后) |
| 行 | xíng/háng | 行动(前), 银行(后) |
| 得 | dé/děi/de | 得到(前), 得要(后) |
| 教 | jiào/jiāo | 教育(前), 教书(后) |
| 觉 | jué/jiào | 感觉(前), 睡觉(后) |
| 落 | luò/là/lào | 部落(前), 落下(后) |
| 还 | hái/huán | 还有(前), 还乡(后) |
| 朝 | cháo/zhāo | 朝代(前), 今朝(后) |
| 骑 | qí/jì | 骑马(前), 骑缝(后) |
| 丧 | sāng/sàng | 丧事(前), 丧失(后) |
| 似 | sì/shì | 似乎(前), 似的(后) |
| 绿 | lǜ/lù | 绿色(前), 绿林(后) |
| 塞 | sài/sāi/sè | 边塞(前), 塞住(后) |
| 扁 | biǎn/piān | 扁担(前), 扁舟(后) |
| 骨 | gǔ/gū | 骨头(前), 骨朵(后) |
| 浑 | hún/gǔn | 浑身(前), 浑珠子(后) |
| 凿 | záo/zuò | 开凿(前), 确凿(后) |
| 干 | gān/gàn | 干净(前), 干活(后) |
| 调 | diào/tiáo | 调走(前), 调节(后) |
| 冠 | guān/guàn | 衣冠(前), 冠军(后) |
| 磅 | bàng/páng | 磅秤(前), 磅礴(后) |
| 脏 | zāng/zàng | 脏乱(前), 心脏(后) |
| 缝 | féng/fèng | 缝合(前), 裂缝(后) |
| 难 | nán/nàn | 困难(前), 灾难(后) |
`;

export default {
  DICT,
  DUOYINZI,
  getPinyin,
  isDuoyinzi,
  getDefaultPinyin,
  genWordHTML,
  processPoem,
  getDuoyinziInfo,
  AI_QUICK_REF
};