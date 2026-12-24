const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/Users");

//steps of what is the below code :

// 1. We provide our **Client ID and Client Secret** obtained from Google Cloud Console to identify and authenticate our application.
// 2. Passport redirects the user to Google.
// 3. Google asks the user to select an account and verifies their identity.
// 4. After successful authentication, Google redirects the user to our specified **callback URL**.
// 5. Passport receives the user's Google profile.

// **Remember:** Client ID and Secret identify our application, not the user. Google verifies the user's identity.

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/api/auth/google/callback",
    },
    async function (accessToken, refreshToken, profile, done) {
      try {
        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
          const email = profile.emails[0].value;
          user = await User.findOne({ email: email });
          if (!user) {
            user = await User.create({
              googleId: profile.id,
              name: profile.displayName,
              email: email,
              profilePicture: profile.photos?.[0]?.value,
            });
          } else {
            user.googleId = profile.id;
            user.profilePicture = profile.photos?.[0]?.value;

            await user.save();
          }
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

module.exports = passport;
