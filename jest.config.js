process.env.TZ = 'Asia/Kolkata'; // the app's calendar-day logic is local time

// Every test runs under both platforms' presets, so Platform branches are covered.
const shared = {
  testMatch: ['<rootDir>/test/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // Solar ships ES modules behind package exports; Jest needs the file path.
    '^@solar-icons/react-native/(linear|bold)/(.*)$': '<rootDir>/node_modules/@solar-icons/react-native/dist/icons/$1/$2.mjs',
  },
  transform: { '\\.mjs$': 'babel-jest' },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-svg|@solar-icons/.*|@gorhom/.*))',
  ],
};

module.exports = {
  projects: [
    { ...shared, preset: 'jest-expo/ios' },
    { ...shared, preset: 'jest-expo/android' },
  ],
};
