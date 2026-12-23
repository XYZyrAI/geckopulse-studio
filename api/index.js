import { createAppHandler } from "../src/server/app.js";
import { createReferralReadinessChecker, loadReferralSettings } from "../src/solana/referralConfig.js";

const referralChecker = createReferralReadinessChecker({
  settings: loadReferralSettings(process.env),
});

export default createAppHandler({ referralChecker });
