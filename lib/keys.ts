export const keys = {
  user: (id: string) => `user:${id}`,
  userEmail: (email: string) => `user:email:${email.toLowerCase()}`,
  userPosts: (userId: string) => `user:${userId}:posts`,
  userTotalClicks: (userId: string) => `user:${userId}:total_clicks`,

  post: (id: string) => `post:${id}`,
  postSlug: (slug: string) => `post:slug:${slug}`,
  postEvents: (postId: string) => `post:${postId}:events`,
  postClicks: (postId: string) => `post:${postId}:clicks`,
  postCrawlerViews: (postId: string) => `post:${postId}:crawler_views`,

  event: (id: string) => `event:${id}`,
};
