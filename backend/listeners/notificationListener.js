const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} | Parcel ${trackingId} to ${destinationCity} (${email})`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} | SMS notification sent for ${trackingId}`);
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | Failed for ${trackingId}: ${err.message}`);
  }
});
