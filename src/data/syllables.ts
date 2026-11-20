// The standard Putonghua syllable inventory (toneless pinyin), grouped by initial.
// Interjections (ê, o, m, n, ng, ei) and erhua are left out, as the design doc says.
// Every syllable here must convert cleanly by Lin's rules; tests/lib.test.ts checks that.

const byInitial: Record<string, string> = {
  '': 'a ai an ang ao e en er ou',
  y: 'yi ya yao ye you yan yin yang ying yong yu yue yuan yun',
  w: 'wu wa wo wai wei wan wen wang weng',
  b: 'ba bo bai bei bao ban ben bang beng bi biao bie bian bin bing bu',
  p: 'pa po pai pei pao pou pan pen pang peng pi piao pie pian pin ping pu',
  m: 'ma mo me mai mei mao mou man men mang meng mi miao mie miu mian min ming mu',
  f: 'fa fo fei fou fan fen fang feng fu',
  d: 'da de dai dei dao dou dan den dang deng dong di dia diao die diu dian ding du duo dui duan dun',
  t: 'ta te tai tao tou tan tang teng tong ti tiao tie tian ting tu tuo tui tuan tun',
  n: 'na ne nai nei nao nou nan nen nang neng nong ni niao nie niu nian nin niang ning nu nuo nuan nü nüe',
  l: 'la le lai lei lao lou lan lang leng long li lia liao lie liu lian lin liang ling lu luo luan lun lü lüe',
  g: 'ga ge gai gei gao gou gan gen gang geng gong gu gua guo guai gui guan gun guang',
  k: 'ka ke kai kao kou kan ken kang keng kong ku kua kuo kuai kui kuan kun kuang',
  h: 'ha he hai hei hao hou han hen hang heng hong hu hua huo huai hui huan hun huang',
  j: 'ji jia jiao jie jiu jian jin jiang jing jiong ju jue juan jun',
  q: 'qi qia qiao qie qiu qian qin qiang qing qiong qu que quan qun',
  x: 'xi xia xiao xie xiu xian xin xiang xing xiong xu xue xuan xun',
  zh: 'zhi zha zhe zhai zhei zhao zhou zhan zhen zhang zheng zhong zhu zhua zhuo zhuai zhui zhuan zhun zhuang',
  ch: 'chi cha che chai chao chou chan chen chang cheng chong chu chua chuo chuai chui chuan chun chuang',
  sh: 'shi sha she shai shei shao shou shan shen shang sheng shu shua shuo shuai shui shuan shun shuang',
  r: 'ri re rao rou ran ren rang reng rong ru ruo rui ruan run',
  z: 'zi za ze zai zei zao zou zan zen zang zeng zong zu zuo zui zuan zun',
  c: 'ci ca ce cai cao cou can cen cang ceng cong cu cuo cui cuan cun',
  s: 'si sa se sai sao sou san sen sang seng song su suo sui suan sun',
};

export const SYLLABLES: string[] = Object.values(byInitial).flatMap((s) => s.split(' '));
export const SYLLABLE_SET = new Set(SYLLABLES);
