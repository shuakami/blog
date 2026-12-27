interface Game {
  id: string;
  title: string;
  quote: string;
  description: string;
  video: string;
  startTime?: number;
  accentColor?: string;
  steam?: string;
  link?: { url: string; label: string };
  videoHeight?: string;
}

export const games: Game[] = [
  {
    id: 'cyberpunk-2077',
    title: '赛博朋克 2077',
    quote: '这是我最喜欢的游戏。没有之一。',
    description:
      '这座城市里面发生的事情，V，强尼银手，再到后来的百灵鸟，李德...每个人，每段故事都让我欲罢不能。说实话刚发售的时候非常的差，但直到往日之影DLC，它已经是传奇了。我非常推荐你玩玩它（包括DLC）',
    video:
      'https://1500015089.vod2.myqcloud.com/439635e7vodtranscq1500015089/7a6d228a1397757899027001433/v.f100800.mp4',
    startTime: 6,
    accentColor: '#F4E600',
    steam: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
  },
  {
    id: 'the-last-of-us',
    title: '最后生还者',
    quote: '对我来说绝对是神作之一。',
    description:
      '一作和二作我都玩了。对于我来说，哪个都缺一不可。它足够身临其境，画面优美，足够扣人心弦。一开始或许会有些无聊。到后面你就离不开它了。',
    video: 'https://video.akamai.steamstatic.com/store_trailers/256936971/movie_max_vp9.webm?t=1680015399',
    startTime: 10,
    accentColor: '#4A7C59',
    steam: 'https://store.steampowered.com/app/1888930/The_Last_of_Us_Part_I/',
  },
  {
    id: 'the-last-of-us-part-ii',
    title: '最后生还者 Part II',
    quote: '虽然有争议，但不妨碍它还是神作。',
    description: '二代算是比较有争议的。我一开始玩的很伤心很痛苦，但不妨碍它还是神作。',
    video: 'https://cdn.akamai.steamstatic.com/steam/apps/257121063/movie_max_vp9.webm?t=1746152569',
    startTime: 8,
    accentColor: '#8B4513',
    steam: 'https://store.steampowered.com/app/2531310/The_Last_of_Us_Part_II_Remastered/',
    videoHeight: '65vh',
  },
  {
    id: 'the-finals',
    title: 'THE FINALS',
    quote: '画面很好看，玩法新颖，但可能不太适合新手。',
    description:
      '长TTK的FPS游戏，国内叫终极角逐。Steam现在已经锁国区了（不过可以用xbox）。画面很好看，但可能不太适合新手，尤其是匹配机制，容易被大佬往死里干。不过如果你有足够的时间和耐心，而且很喜欢这种画风或者玩法，那我推荐你来试试。',
    video: 'https://cdn.fastly.steamstatic.com/steam/apps/257102318/movie_max_vp9.webm?t=1742475028',
    startTime: 0,
    accentColor: '#FF4655',
    link: { url: 'https://www.xbox.com/zh-CN/games/store/the-finals/9PGD71CMDS0Z', label: 'Xbox' },
  },
  {
    id: 'palworld',
    title: '幻兽帕鲁',
    quote: '和朋友玩再好不过了。',
    description:
      '相信你知道"兄弟兄弟"这个梗，原型就是这里面一个帕鲁。这个游戏我买了很久了，居然还在更新。虽然到处都有点简陋的感觉，但不妨碍它对得起这个价格，而且足够好玩。主要是捉帕鲁，建房子，打boss。Xbox可以咸鱼特价区几十块钱一份。',
    video: 'https://cdn.akamai.steamstatic.com/steam/apps/257063169/movie_max_vp9.webm?t=1728458616',
    startTime: 0,
    accentColor: '#5DADE2',
    steam: 'https://store.steampowered.com/app/1623730/Palworld/',
  },
  {
    id: 'detroit-become-human',
    title: '底特律：变人',
    quote: '每一个选择都会改变结局。',
    description:
      '一款互动电影式的剧情游戏，讲述仿生人觉醒的故事。三条主线交织，你的每个决定都会影响剧情走向和角色命运。画面精美，剧情扣人心弦，多周目体验完全不同的结局。Steam特价才13.60，绝对值得一玩。',
    video: 'https://cdn.akamai.steamstatic.com/steam/apps/256784014/movie_max_vp9.webm?t=1590429401',
    startTime: 7,
    accentColor: '#00BFFF',
    steam: 'https://store.steampowered.com/app/1222140/Detroit_Become_Human/',
  },
];
