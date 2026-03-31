import { TwitterApi } from "twitter-api-v2";
import { BskyAgent } from "@atproto/api";

interface PlatformConnection {
  platform: string;
  username: string;
  accessToken: string;
  accessSecret: string | null;
  metadata: Record<string, string> | null;
}

export interface PostResult {
  platform: string;
  success: boolean;
  error?: string;
  url?: string;
}

export async function postToX(
  connection: PlatformConnection,
  content: string
): Promise<PostResult> {
  try {
    const meta = connection.metadata as Record<string, string> | null;
    if (!meta?.apiKey || !meta?.apiSecret) {
      return {
        platform: "x",
        success: false,
        error: "X API key and secret are required. Please reconnect your X account.",
      };
    }
    const client = new TwitterApi({
      appKey: meta.apiKey,
      appSecret: meta.apiSecret,
      accessToken: connection.accessToken,
      accessSecret: connection.accessSecret ?? "",
    });
    const tweet = await client.v2.tweet(content.slice(0, 280));
    return {
      platform: "x",
      success: true,
      url: `https://x.com/${connection.username}/status/${tweet.data.id}`,
    };
  } catch (err: any) {
    return {
      platform: "x",
      success: false,
      error: err?.message ?? "Failed to post to X",
    };
  }
}

export async function postToBluesky(
  connection: PlatformConnection,
  content: string
): Promise<PostResult> {
  try {
    const agent = new BskyAgent({ service: "https://bsky.social" });
    await agent.login({
      identifier: connection.username,
      password: connection.accessToken,
    });
    const post = await agent.post({
      text: content.slice(0, 300),
      createdAt: new Date().toISOString(),
    });
    const rkey = post.uri.split("/").pop();
    return {
      platform: "bluesky",
      success: true,
      url: `https://bsky.app/profile/${connection.username}/post/${rkey}`,
    };
  } catch (err: any) {
    return {
      platform: "bluesky",
      success: false,
      error: err?.message ?? "Failed to post to Bluesky",
    };
  }
}

export async function postToLinkedIn(
  connection: PlatformConnection,
  content: string
): Promise<PostResult> {
  try {
    const meRes = await fetch("https://api.linkedin.com/v2/me", {
      headers: { Authorization: `Bearer ${connection.accessToken}` },
    });
    if (!meRes.ok) {
      throw new Error(`Failed to fetch LinkedIn profile: ${meRes.statusText}`);
    }
    const me = (await meRes.json()) as { id: string };
    const authorUrn = `urn:li:person:${me.id}`;

    const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${connection.accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: authorUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: content.slice(0, 3000) },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });

    if (!postRes.ok) {
      const errBody = await postRes.text();
      throw new Error(`LinkedIn API error: ${postRes.statusText} — ${errBody}`);
    }

    const result = (await postRes.json()) as { id: string };
    return {
      platform: "linkedin",
      success: true,
      url: `https://www.linkedin.com/feed/update/${result.id}`,
    };
  } catch (err: any) {
    return {
      platform: "linkedin",
      success: false,
      error: err?.message ?? "Failed to post to LinkedIn",
    };
  }
}

export async function publishToAllPlatforms(
  connections: PlatformConnection[],
  content: string,
  targetPlatforms: string[]
): Promise<PostResult[]> {
  const eligible = connections.filter(
    (c) => c.connected && targetPlatforms.includes(c.platform)
  );

  const results = await Promise.all(
    eligible.map((conn) => {
      if (conn.platform === "x") return postToX(conn, content);
      if (conn.platform === "bluesky") return postToBluesky(conn, content);
      if (conn.platform === "linkedin") return postToLinkedIn(conn, content);
      return Promise.resolve({
        platform: conn.platform,
        success: false,
        error: "Unknown platform",
      });
    })
  );

  return results;
}
