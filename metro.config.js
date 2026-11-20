/**
 * Metro configuration for React Native
 * https://github.com/facebook/react-native
 *
 * @format
 */

// Load environment variables from `.env` file if not already set
process.env.ENVFILE = process.env.ENVFILE || ".env"; // Default to `.env`

module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};
