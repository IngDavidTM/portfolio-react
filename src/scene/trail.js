// The walk loads after the page and may never load (no WebGL), so components
// talk to it through this: calls made before it exists, or without it, do nothing.
const trail = {
  scene: null,
  topic: 0,
  show(topic) {
    this.topic = topic;
    this.call('show', topic);
  },
  call(method, ...args) {
    if (this.scene) this.scene[method](...args);
  },
};

export default trail;
