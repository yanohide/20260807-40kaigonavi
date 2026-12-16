import { formatDateJa } from "@/lib/formatDate";
import { youtubeUrl, type Video } from "@/lib/videos";

/** サムネイル付きの動画カード。YouTube を別タブで開く */
export function VideoCard({ video }: { video: Video }) {
  return (
    <a
      href={youtubeUrl(video)}
      target="_blank"
      rel="noopener noreferrer"
      className="post-card"
    >
      <div className="post-card-media">
        <div className="post-card-media-frame video-card-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={video.thumbnail} alt="" width={1280} height={720} />
          <span className="video-card-duration">
            <span aria-hidden="true">▶ </span>
            {video.duration}
          </span>
        </div>
      </div>
      <div className="post-card-body">
        <h3 className="post-card-title">{video.title}</h3>
        <p className="post-card-excerpt">{video.description}</p>
        <p className="post-meta">
          <time dateTime={video.publishedAt}>{formatDateJa(video.publishedAt)}</time>
          　YouTubeで見る（別タブ）
        </p>
      </div>
    </a>
  );
}
