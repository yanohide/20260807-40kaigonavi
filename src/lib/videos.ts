export type Video = {
  /** YouTube の URL の v= の後ろ */
  youtubeId: string;
  title: string;
  description: string;
  /** public/images/videos/ に置いたサムネイル（1280×720） */
  thumbnail: string;
  /** 公開日 YYYY-MM-DD */
  publishedAt: string;
  /** 再生時間（例 "18:36"） */
  duration: string;
};

/** 「動画」ページ（/pages/videos）に載せる動画。並びは公開日の新しい順に自動でそろう */
const VIDEOS: Video[] = [
  {
    youtubeId: "NeBfdaZM658",
    title:
      "同居の家族がいると、ヘルパーに家事は頼めない？国が3度「一律に断らないで」と伝えた話【介護保険の生活援助】",
    description:
      "同居の家族がいると、ヘルパーさんに料理や掃除は頼めないのでしょうか。80代のお母さんと働く娘さんの物語で、3つの手がかりを順番に見ていきます。",
    thumbnail: "/images/videos/helper-living-with-family.jpg",
    publishedAt: "2026-12-16",
    duration: "18:36",
  },
];

export function getAllVideos(): Video[] {
  return [...VIDEOS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function youtubeUrl(video: Video): string {
  return `https://www.youtube.com/watch?v=${video.youtubeId}`;
}
