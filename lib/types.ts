export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
};

export type PostStatus = "active" | "disabled" | "deleted";

export type Post = {
  id: string;
  userId: string;
  slug: string;
  affiliateUrl: string;
  title: string;
  description: string;
  imageUrl: string;
  publicUrl: string;
  status: PostStatus;
  createdAt: string;
  updatedAt: string;
};

export type ClickEvent = {
  id: string;
  postId: string;
  ownerUserId: string;
  eventType: "click";
  referrer: string;
  device: string;
  browser: string;
  os: string;
  createdAt: string;
};
