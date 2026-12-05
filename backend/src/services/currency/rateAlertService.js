
const RateAlert = require("../../models/RateAlert");
const Notification = require("../../models/Notification");
const { getLatestRates } = require("./currencyService");

const checkRateAlerts = async () => {
  const alerts = await RateAlert.find({
    isActive: true,
    isTriggered: false,
  }).lean();

  if (!alerts.length) return;

  const cached = await getLatestRates();
  const rates = Object.fromEntries(cached.rates);

  for (const alert of alerts) {
    const fromRate = rates[alert.from];
    const toRate = rates[alert.to];

    if (
      !Number.isFinite(fromRate) ||
      !Number.isFinite(toRate) ||
      fromRate <= 0 ||
      toRate <= 0
    ) {
      continue;
    }

    const currentRate = toRate / fromRate;

    const reached =
      alert.condition === "above"
        ? currentRate >= alert.targetRate
        : currentRate <= alert.targetRate;

    if (!reached) continue;

    const updated = await RateAlert.findOneAndUpdate(
      {
        _id: alert._id,
        isActive: true,
        isTriggered: false,
      },
      {
        $set: {
          isTriggered: true,
          isActive: false,
          triggeredAt: new Date(),
          lastCheckedRate: currentRate,
        },
      },
      { new: true }
    );

    if (!updated) continue;

    await Notification.create({
      user: alert.user,
      type: "rate_alert",
      title: "Currency Rate Alert Triggered",
      message: `1 ${alert.from} = ${currentRate.toFixed(4)} ${alert.to}. Your target was ${alert.condition} ${alert.targetRate}.`,
      relatedAlert: alert._id,
    });
  }
};

let monitoringTimer = null;

const startRateAlertMonitoringJob = () => {
  if (monitoringTimer) return;

  const runCheck = () => {
    checkRateAlerts().catch((error) => {
      console.error("Rate alert monitoring failed:", error.message);
    });
  };

  runCheck();

  monitoringTimer = setInterval(runCheck, 5 * 60 * 1000);
  monitoringTimer.unref();
};

module.exports = {
  checkRateAlerts,
  startRateAlertMonitoringJob,
};
