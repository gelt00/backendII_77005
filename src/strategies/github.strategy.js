import { Strategy as GitHubStrategy } from 'passport-github2';

import UserModel from '../models/User.js';

export const buildGithubStrategy = () => {
  const clientID = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const callbackURL = process.env.GITHUB_CALLBACK_URL || 'http://localhost:8080/api/v1/auth/github/callback';

  if (!clientID || !clientSecret) {
    return null;
  }

  return new GitHubStrategy(
    {
      clientID,
      clientSecret,
      callbackURL,
      scope: ['user:email']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const primaryEmail = profile.emails?.[0]?.value || `${profile.username}@github.local`;
        let user = await UserModel.findOne({
          $or: [{ githubId: profile.id }, { email: primaryEmail }]
        });

        if (!user) {
          user = await UserModel.create({
            first_name: profile.displayName || profile.username,
            last_name: 'GitHub',
            email: primaryEmail,
            githubId: profile.id,
            provider: 'github',
            role: 'user'
          });
        } else if (!user.githubId) {
          user.githubId = profile.id;
          user.provider = user.provider || 'github';
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  );
};
