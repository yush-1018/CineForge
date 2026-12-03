import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { env } from '../config/env';
import { User } from '../models/User';
import { AppError, UnauthorizedError } from '../utils/errors';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const verifyGoogleTokenAndGetUser = async (token: string) => {
  let payload: TokenPayload | undefined;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error: any) {
    const rawMsg = error?.message || String(error);
    console.error('[auth] Google ID token verification failed:', rawMsg);

    if (/wrong recipient|audience/i.test(rawMsg)) {
      throw new UnauthorizedError(
        'Google token audience mismatch: frontend VITE_GOOGLE_CLIENT_ID does not match backend GOOGLE_CLIENT_ID'
      );
    }
    if (/expired|used too late/i.test(rawMsg)) {
      throw new UnauthorizedError('Google ID token has expired. Please try signing in again.');
    }
    throw new UnauthorizedError(`Invalid Google ID token: ${rawMsg}`);
  }

  if (!payload || !payload.email) {
    console.error('[auth] Google token payload missing email or payload');
    throw new UnauthorizedError('Invalid Google token payload: missing email');
  }

  const { sub: googleId, email, name, picture: avatarUrl } = payload;

  try {
    let user = await User.findOne({ googleId });
    if (!user) {
      // Check if user exists with the same email but different provider
      user = await User.findOne({ email });
      if (user) {
        user.googleId = googleId;
        user.avatarUrl = avatarUrl || user.avatarUrl;
        await user.save();
      } else {
        user = await User.create({
          googleId,
          email,
          name: name || 'User',
          avatarUrl,
        });
      }
    }

    return user;
  } catch (dbError: any) {
    console.error('[auth] Database error during user lookup/creation:', dbError);
    throw new AppError(
      `Database error while signing in user: ${dbError?.message || 'MongoDB unavailable'}`,
      500
    );
  }
};
