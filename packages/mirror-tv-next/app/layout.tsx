import { DataProvider } from '~/context/data-context'
import { GoogleTagManager } from '@next/third-parties/google'
import type { Metadata } from 'next'
import Script from 'next/script'
import Footer from '~/components/layout/footer'
import MainHeader from '~/components/layout/header/main-header'
import PromoteTopic from '~/components/promote-topic'
import { ReferrerProvider } from '~/context/referrer-context'
import { META_DESCRIPTION, SITE_TITLE } from '~/constants/constant'
import { HEADER_FILENAME } from '~/constants/json-filenames'
import { GTM_ID, SITE_URL } from '~/constants/environment-variables'
import '~/styles/global.css'
import TagManagerWrapper from '~/app/tag-manager'
import { fetchPopularPosts } from '~/app/_actions/popular-data'
import { type RawPopularPost } from '~/types/popular-post'
import { getLatestPostsAside } from '~/app/_actions/share/get-latest-posts'
import { type PostCardItem } from '~/graphql/query/posts'
import type { HeaderData, RawHeaderJson, RawSponsor } from '~/types/header'
import { handleResponse } from '~/utils'
import { fetchStaticJson } from '~/utils/fetch-static-json'
import styles from '../styles/pages/layout.module.scss'
import AuAdRefresh from '~/components/ads/au-ad-refresh'
import GptHiddenSlot from '~/components/ads/gpt/gpt-hidden-slot'
import GptAnchor from '~/components/ads/gpt/gpt-anchor'
import FontLoader from '~/app/font-loader'

const NOTO_SANS_TC_STYLESHEET =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300..900&display=swap'

export const revalidate = 0

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: META_DESCRIPTION,
  openGraph: {
    images: {
      url: '/images/default-og-img.jpg',
    },
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let initialPopularPosts: RawPopularPost[] = []
  let initialLatestPosts: PostCardItem[] = []
  let initialHeaderData: HeaderData = {
    allCategories: [],
    allShows: [],
    allSponsors: [],
  }

  const [popularPostsResult, latestPostsResult] = await Promise.allSettled([
    fetchPopularPosts(),
    getLatestPostsAside(),
  ])

  const getDataFromPopularPostsResult = (
    value: Awaited<ReturnType<typeof fetchPopularPosts>> | undefined
  ) => value?.data || []
  const getAllPostsFromLatestPostsResult = (
    value: Record<string, unknown> | undefined
  ) => {
    const data = value as
      Awaited<ReturnType<typeof getLatestPostsAside>> | undefined
    return data?.data?.allPosts || []
  }

  initialPopularPosts = handleResponse(
    popularPostsResult,
    getDataFromPopularPostsResult,
    'Error occurs while fetching popular posts'
  )
  initialLatestPosts = handleResponse(
    latestPostsResult as PromiseSettledResult<Record<string, unknown>>,
    getAllPostsFromLatestPostsResult,
    'Error occurs while fetching latest posts'
  )
  try {
    const data = await fetchStaticJson<RawHeaderJson>(HEADER_FILENAME)

    // Transform new JSON format { categories, shows, sponsors } to HeaderData format { allCategories, allShows, allSponsors }
    initialHeaderData = {
      allCategories: data.categories || [],
      allShows: data.shows || [],
      allSponsors: (data.sponsors || []).map((sponsor: RawSponsor) => ({
        id: sponsor.id,
        title: sponsor.title,
        url: sponsor.url,
        logo: sponsor.logo,
        mobile: sponsor.mobile,
        tablet: sponsor.tablet,
        topic: sponsor.topic,
      })),
    }
  } catch (error) {
    console.error('Failed to fetch header data:', error)
  }

  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <FontLoader href={NOTO_SANS_TC_STYLESHEET} />
      </head>
      <GoogleTagManager gtmId={GTM_ID} />
      <Script
        id="au-js"
        strategy="beforeInteractive"
        async
        src="https://au.adhacker.online/js/au.js"
      />
      <Script
        async
        src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
      />
      <Script id="gpt-setup">
        {`
        window.googletag = window.googletag || {cmd: []};
        window.googletag.cmd.push(() => {
          /**
           * Do not use lazy loading with SRA.
           *
           * With lazy loading in SRA,
           * GPT will fetching multiple ads at the same time,
           * which cause the call for the first ad and all other ad slots is made.
           * https://developers.google.com/doubleclick-gpt/reference#googletag.PubAdsService_enableSingleRequest
           */
          // window.googletag.setConfig({ singleRequest: true })

          window.googletag.setConfig({
            lazyLoad: {
              // Fetch slots within 1.5 viewports.
              fetchMarginPercent: 150,

              // Render slots within 1 viewports.
              renderMarginPercent: 100,

              /**
               * Double the above values on mobile, where viewports are smaller
               * and users tend to scroll faster.
               */
              mobileScaling: 2.0,
            },
          })
          window.googletag.enableServices()

          
        })`}
      </Script>
      <Script id="comscore">
        {`var _comscore = _comscore || [];
        _comscore.push({
        c1: "2", c2: "35880649", cs_ucfr: "1",
        options: {
        enableFirstPartyCookie: true
        }
        });
        (function() {
        var s = document.createElement("script"), el =
        document.getElementsByTagName("script")[0];
        s.async = true;
        s.src = "https://sb.scorecardresearch.com/cs/CLIENT_ID/beacon.js";
        el.parentNode.insertBefore(s, el);
        })();`}
      </Script>
      <Script
        async
        src="https://cdn.jsdelivr.net/npm/@miso.ai/client-sdk@1.11.4/dist/umd/miso.min.js"
      />
      <body>
        <ReferrerProvider>
          <DataProvider
            initialPopularPosts={initialPopularPosts}
            initialLatestPosts={initialLatestPosts}
            initialHeaderData={initialHeaderData}
          >
            <MainHeader />
            <TagManagerWrapper />
            <PromoteTopic />
            <div className={styles.main}>{children}</div>
            <Footer />
            <GptHiddenSlot adUnit="mnews_refresh" />
            <GptAnchor />
            <AuAdRefresh />
          </DataProvider>
        </ReferrerProvider>
      </body>
    </html>
  )
}
