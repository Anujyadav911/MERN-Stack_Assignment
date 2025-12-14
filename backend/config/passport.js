const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");
require("dotenv").config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email =
          profile.emails && profile.emails[0] && profile.emails[0].value;

        const name =
          profile.displayName ||
          (profile.name &&
            `${profile.name.givenName} ${profile.name.familyName}`) ||
          "Google User";

        if (!email) return done(new Error("Google account has no email"));

        let user = await User.findOne({ where: { email } });

        if (!user) {
          user = await User.create({
            name,
            email,
            password: null,
            profileImage: profile.photos && profile.photos[0] ? profile.photos[0].value : null,
            isVerified: true,
          });
        } else {
          if (!user.isVerified) {
            user.isVerified = true;
            await user.save();
          }
        }

        return done(null, user);
      } catch (err) {
        console.error("Google auth error:", err);
        return done(err, null);
      }
    }
  )
);

module.exports = passport;
