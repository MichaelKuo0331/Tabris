import { type ApiDataBlockBase, ApiDataBlockType } from './type'
import styles from './_styles/youtube-block.module.scss'
import { extractYoutubeId } from '~/utils'

/** YouTube block content: youtubeId + description */
type ContentYoutube = {
  youtubeId: string
  description: string
}

export interface ApiDataYoutube extends ApiDataBlockBase {
  type: ApiDataBlockType.Youtube
  id: string
  content: [ContentYoutube]
  alignment: 'center'
  styles: Record<string, string>
}

const YoutubeBlock = ({ data }: { data: ApiDataYoutube }) => {
  const youtubeData = data.content[0]
  const rawYoutubeId = youtubeData.youtubeId
  const youtubeDescription = youtubeData.description

  let youtubeId = rawYoutubeId?.trim() || ''

  if (youtubeId.includes('youtube.com') || youtubeId.includes('youtu.be')) {
    youtubeId = extractYoutubeId(youtubeId)
  } else {
    youtubeId = youtubeId.replace(/^\/+|\/+$/g, '')
    youtubeId = youtubeId.split(/[?&]/)[0].slice(0, 11) // 只取前 11 碼（YouTube ID 固定長度）
  }
  if (!youtubeId) return null
  const youtubeUrl = `https://www.youtube.com/embed/${youtubeId}${
    youtubeDescription ? `?si=${youtubeDescription}` : ''
  }`

  return (
    <div className={styles.youtubeContainer}>
      <iframe
        src={youtubeUrl}
        title={youtubeDescription}
        className={styles.youtubeIframe}
      />
    </div>
  )
}

export default YoutubeBlock
