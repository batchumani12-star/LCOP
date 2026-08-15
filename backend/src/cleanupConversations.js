const Conversation = require("./models/Conversation");
const Message = require("./models/Message");

function startCleanupJob() {
  const MILLIS_IN_DAY = 24 * 60 * 60 * 1000;
  async function cleanup() {
    try {
      const cutoff = new Date(Date.now() - 30 * MILLIS_IN_DAY);
      const oldConvs = await Conversation.find({ lastMessageAt: { $lt: cutoff } }).select("_id");
      if (!oldConvs.length) return;
      const ids = oldConvs.map((c) => c._id);
      await Message.deleteMany({ conversationId: { $in: ids } });
      await Conversation.deleteMany({ _id: { $in: ids } });
      console.log(`Cleanup job: deleted ${ids.length} old conversations and their messages`);
    } catch (err) {
      console.error("Cleanup job failed", err);
    }
  }

  // run once now, then every day
  cleanup();
  setInterval(cleanup, MILLIS_IN_DAY);
}

module.exports = { startCleanupJob };