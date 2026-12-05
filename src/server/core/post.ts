import { context, redis, reddit } from '@devvit/web/server';

const DAILY_POST_LOCK_MILLISECONDS = 5 * 60 * 1000;
const DAILY_POST_KEY_MILLISECONDS = 400 * 24 * 60 * 60 * 1000;
const POST_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const createPost = async (puzzleDate = getCurrentUtcDay()) => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('Subreddit name is required to create a daily post');
  }

  return await reddit.submitCustomPost({
    subredditName,
    title: `Twistie - ${POST_DATE_FORMATTER.format(
      new Date(`${puzzleDate}T00:00:00.000Z`)
    )}`,
    entry: 'default',
    postData: { puzzleDate },
  });
};

export const createDailyPostIfMissing = async (
  puzzleDate = getCurrentUtcDay()
) => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('Subreddit name is required to create a daily post');
  }

  const key = `daily-post:${subredditName}:${puzzleDate}`;
  const claim = await redis.set(key, 'creating', {
    nx: true,
    expiration: new Date(Date.now() + DAILY_POST_LOCK_MILLISECONDS),
  });
  if (claim !== 'OK') {
    return undefined;
  }

  try {
    const post = await createPost(puzzleDate);
    await redis.set(key, post.id, {
      expiration: new Date(Date.now() + DAILY_POST_KEY_MILLISECONDS),
    });
    return post;
  } catch (error) {
    await redis.del(key);
    throw error;
  }
};

function getCurrentUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}
