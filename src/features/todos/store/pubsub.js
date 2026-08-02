const events = new Map();

const pubsub = {
  subscribe(eventName, callback) {
    if (!events.has(eventName)) {
      events.set(eventName, new Set());
    }

    events.get(eventName).add(callback);
    return () => pubsub.unsubscribe(eventName, callback);
  },

  publish(eventName, payload) {
    const listeners = events.get(eventName);
    if (!listeners) {
      return;
    }

    listeners.forEach((callback) => callback(payload));
  },

  unsubscribe(eventName, callback) {
    const listeners = events.get(eventName);
    if (!listeners) {
      return;
    }

    listeners.delete(callback);
    if (listeners.size === 0) {
      events.delete(eventName);
    }
  },
};

export default pubsub;
