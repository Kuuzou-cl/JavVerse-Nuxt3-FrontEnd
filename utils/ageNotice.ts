// Texts of the age notice (components/AgeGate.vue), the only part of the site that is translated:
// most of the visitors who do not read English leave there. All of them say the same.
export type NoticeLanguage = 'en' | 'zh-Hant' | 'zh-Hans';

export const ageNotice: Record<NoticeLanguage, {
    title: string; text: string; enter: string; leave: string;
    legal: string; terms: string; and: string; privacy: string; end: string;
}> = {
    en: {
        title: 'Are you 18 or older?',
        text: 'This site has sexually explicit videos and images. To enter you must be at least 18 years old, or the age of majority where you live if it is higher.',
        enter: 'I am 18 or older: enter',
        leave: 'Leave',
        legal: 'By entering you accept the ', terms: 'terms', and: ' and the ', privacy: 'privacy policy', end: '.',
    },
    'zh-Hant': {
        title: '您是否已年滿 18 歲？',
        text: '本網站含有露骨的色情影片和圖片。您必須年滿 18 歲才能進入；如果您居住地的法定成年年齡更高，則須達到該年齡。',
        enter: '我已年滿 18 歲，進入',
        leave: '離開',
        legal: '進入即表示您接受', terms: '使用條款', and: '和', privacy: '隱私權政策', end: '（英文）。',
    },
    'zh-Hans': {
        title: '您是否已年满 18 岁？',
        text: '本网站含有露骨的色情视频和图片。您必须年满 18 岁才能进入；如果您居住地的法定成年年龄更高，则须达到该年龄。',
        enter: '我已年满 18 岁，进入',
        leave: '离开',
        legal: '进入即表示您接受', terms: '使用条款', and: '和', privacy: '隐私政策', end: '（英文）。',
    },
};

/** Language of the notice for the first language of the browser: "zh-TW,zh;q=0.9" -> "zh-Hant". */
export function noticeLanguage(accepted: string | undefined): NoticeLanguage {
    const first = (accepted ?? '').split(/[,;]/)[0]!.trim();
    if (!/^zh(-|$)/i.test(first)) return 'en';
    if (/-hans(-|$)/i.test(first)) return 'zh-Hans';
    return /-(hant|tw|hk|mo)(-|$)/i.test(first) ? 'zh-Hant' : 'zh-Hans';
}
