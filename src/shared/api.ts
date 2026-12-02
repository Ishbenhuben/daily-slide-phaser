export type InitResponse = {
  type: "init";
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: "increment";
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: "decrement";
  postId: string;
  count: number;
};

export type LeaderboardMode = "standard" | "challenge";

export type LeaderboardEntry = {
  rank: number;
  username: string;
  moves: number;
};

export type LeaderboardResponse = {
  day: string;
  mode: LeaderboardMode;
  entries: LeaderboardEntry[];
};

export type SubmitLeaderboardScoreRequest = {
  mode: LeaderboardMode;
  moves: number;
};

export type SubmitLeaderboardScoreResponse = LeaderboardResponse & {
  bestScore: number;
  isPersonalBest: boolean;
};
