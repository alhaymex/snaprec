// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_pretty_miek.sql';
import m0001 from './0001_parallel_fixer.sql';
import m0002 from './0002_needy_starfox.sql';
import m0003 from './0003_mysterious_king_bedlam.sql';
import m0004 from './0004_sharp_black_cat.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004
    }
  }
  