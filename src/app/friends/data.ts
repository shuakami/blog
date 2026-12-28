export interface Friend {
  id: string;
  name: string;
  note?: string;
  avatar: string;
  link: string;
}

export const FRIENDS: Friend[] = [
  {
    id: 'shuakami',
    name: 'Shuakami',
    avatar: '/friends/assets/avatars/shuakami.jpg',
    link: 'https://github.com/shuakami',
  },
  {
    id: 'xiaoyueyoqwq',
    name: 'xiaoyueyoqwq',
    avatar: '/friends/assets/avatars/xiaoyueyoqwq.jpg',
    link: 'https://xiaoyue.vaiiya.org',
  },
  {
    id: 'darf',
    name: 'Darf',
    note: 'Xiaoxian',
    avatar: 'https://static.xiaoxian.org/DeepArc.png',
    link: 'https://xiaoxian.org',
  },
  {
    id: 'mrsunny',
    name: 'Mrsunny',
    avatar: '/friends/assets/avatars/mrsunny.jpg',
    link: 'https://mrsunny.top',
  },
  {
    id: 'shanshui',
    name: 'Shanshui',
    note: '量子猫步',
    avatar: '/friends/assets/avatars/shanshui.jpg',
    link: 'https://blog.shanshui.site',
  },
];

export const hostOf = (link: string) => new URL(link).hostname;
